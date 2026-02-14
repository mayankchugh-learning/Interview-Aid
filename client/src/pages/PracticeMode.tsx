import { useState, useEffect } from "react";
import { useQuestions, useSubmitAnswer, useAIHelper } from "@/hooks/use-interview";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ArrowRight, 
  ArrowLeft, 
  Send, 
  CheckCircle, 
  RotateCcw,
  Sparkles,
  MessageSquare
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import confetti from "canvas-confetti";
import { Skeleton } from "@/components/ui/skeleton";

export default function PracticeMode() {
  const { data: questions, isLoading } = useQuestions();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState("");
  const [showSample, setShowSample] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const { mutate: submitAnswer, isPending: isSubmitting } = useSubmitAnswer();
  const { mutate: generateAI, isPending: aiLoading } = useAIHelper();
  const { toast } = useToast();

  const currentQuestion = questions ? questions[currentIndex] : null;

  useEffect(() => {
    if (isCompleted) {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
    }
  }, [isCompleted]);

  const handleNext = () => {
    // Save current answer if typed
    if (userAnswer.trim() && currentQuestion) {
      submitAnswer({
        questionId: currentQuestion.id,
        answer: userAnswer,
      });
    }

    if (questions && currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setUserAnswer("");
      setShowSample(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      setIsCompleted(true);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
      setUserAnswer(""); // Ideally, we'd fetch the previous answer here
      setShowSample(false);
    }
  };

  const handleAIHelp = () => {
    if (!currentQuestion) return;
    generateAI(
      `Give me a hint for answering this interview question: "${currentQuestion.question}". Keep it brief and encouraging.`,
      {
        onSuccess: (data) => {
          toast({
            title: "AI Hint",
            description: data.content,
            duration: 6000,
          });
        }
      }
    );
  };

  if (isLoading || !currentQuestion) {
    return <div className="p-8"><Skeleton className="h-96 w-full rounded-2xl" /></div>;
  }

  if (isCompleted) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-6">
        <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mb-4">
          <CheckCircle className="w-12 h-12 text-green-600" />
        </div>
        <h2 className="text-3xl font-display font-bold text-slate-900">Session Complete!</h2>
        <p className="text-slate-600 max-w-md">
          Great job! You've worked through the question set. Consistency is key to acing the interview.
        </p>
        <Button 
          onClick={() => {
            setIsCompleted(false);
            setCurrentIndex(0);
            setUserAnswer("");
            setShowSample(false);
          }}
          size="lg"
          className="mt-6"
        >
          <RotateCcw className="w-4 h-4 mr-2" /> Start Over
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto pb-12">
      {/* Progress Bar */}
      <div className="mb-8">
        <div className="flex justify-between text-sm text-slate-500 mb-2">
          <span>Question {currentIndex + 1} of {questions.length}</span>
          <span>{Math.round(((currentIndex + 1) / questions.length) * 100)}% Complete</span>
        </div>
        <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
          <motion.div 
            className="h-full bg-primary"
            initial={{ width: 0 }}
            animate={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Question Panel */}
        <div className="space-y-6">
          <motion.div
            key={`q-${currentQuestion.id}`}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm min-h-[300px] flex flex-col"
          >
            <span className="inline-block px-3 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-semibold w-fit mb-4">
              {currentQuestion.category}
            </span>
            <h2 className="text-2xl font-bold font-display text-slate-900 leading-tight mb-6">
              {currentQuestion.question}
            </h2>
            
            {currentQuestion.strategy && (
              <div className="mt-auto p-4 bg-blue-50/50 border border-blue-100 rounded-xl text-blue-900 text-sm">
                <span className="font-bold block mb-1">Strategy Tip:</span>
                {currentQuestion.strategy}
              </div>
            )}
          </motion.div>

          <div className="flex gap-4">
            <Button 
              variant="outline" 
              onClick={() => setShowSample(!showSample)}
              className="w-full"
            >
              {showSample ? "Hide Answer" : "See Sample Answer"}
            </Button>
            <Button 
              variant="secondary"
              onClick={handleAIHelp}
              disabled={aiLoading}
              className="w-full bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border-indigo-200"
            >
              {aiLoading ? <Sparkles className="w-4 h-4 mr-2 animate-spin" /> : <Sparkles className="w-4 h-4 mr-2" />}
              AI Hint
            </Button>
          </div>

          <AnimatePresence>
            {showSample && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="bg-slate-900 text-slate-200 p-6 rounded-2xl shadow-lg border border-slate-800"
              >
                <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3">Expert Answer</h4>
                <p className="leading-relaxed whitespace-pre-wrap">{currentQuestion.sampleAnswer}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Input Panel */}
        <div className="flex flex-col h-full">
          <div className="flex-1 bg-white rounded-3xl border border-slate-200 shadow-sm p-1 overflow-hidden flex flex-col">
            <div className="bg-slate-50 border-b border-slate-100 p-3 flex items-center gap-2 text-slate-500 text-sm font-medium">
              <MessageSquare className="w-4 h-4" />
              Your Response
            </div>
            <Textarea 
              placeholder="Type your answer here to practice, or speak it out loud..." 
              className="flex-1 border-0 focus-visible:ring-0 resize-none p-6 text-lg leading-relaxed shadow-none"
              value={userAnswer}
              onChange={(e) => setUserAnswer(e.target.value)}
            />
            <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end">
              <span className="text-xs text-slate-400">
                {userAnswer.length} chars
              </span>
            </div>
          </div>

          <div className="flex justify-between items-center mt-6">
            <Button 
              variant="ghost" 
              onClick={handlePrev} 
              disabled={currentIndex === 0}
              className="text-slate-500 hover:text-slate-900"
            >
              <ArrowLeft className="w-4 h-4 mr-2" /> Previous
            </Button>
            
            <Button 
              size="lg" 
              onClick={handleNext} 
              className="px-8 shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all"
            >
              {currentIndex === questions.length - 1 ? "Finish Session" : "Next Question"}
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
