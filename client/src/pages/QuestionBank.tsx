import { useState } from "react";
import { useQuestions, useToggleFavorite } from "@/hooks/use-interview";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Search, 
  Filter, 
  ChevronDown, 
  Star, 
  Eye, 
  EyeOff,
  Copy,
  Check
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";

export default function QuestionBank() {
  const { data: questions, isLoading } = useQuestions();
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  
  // Extract unique categories
  const categories = Array.from(new Set(questions?.map(q => q.category) || []));

  const filteredQuestions = questions?.filter(q => {
    const matchesSearch = q.question.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = selectedCategory ? q.category === selectedCategory : true;
    return matchesSearch && matchesCategory;
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-12 w-full max-w-md rounded-xl" />
        <div className="space-y-4">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-32 w-full rounded-xl" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-slate-900">Question Bank</h1>
          <p className="text-slate-500 mt-2">
            Review common questions and master your responses.
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
          <Input 
            placeholder="Search questions..." 
            className="pl-10 h-11 bg-slate-50 border-slate-200 focus:bg-white transition-all"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0 scrollbar-hide">
          <Button 
            variant={selectedCategory === null ? "default" : "outline"}
            onClick={() => setSelectedCategory(null)}
            className="rounded-xl whitespace-nowrap"
          >
            All Questions
          </Button>
          {categories.map(cat => (
            <Button
              key={cat}
              variant={selectedCategory === cat ? "default" : "outline"}
              onClick={() => setSelectedCategory(cat)}
              className="rounded-xl whitespace-nowrap"
            >
              {cat}
            </Button>
          ))}
        </div>
      </div>

      {/* Questions List */}
      <div className="space-y-4">
        <AnimatePresence>
          {filteredQuestions?.map((question, index) => (
            <QuestionCard key={question.id} question={question} index={index} />
          ))}
          {filteredQuestions?.length === 0 && (
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }}
              className="text-center py-20 bg-white rounded-2xl border border-dashed border-slate-300"
            >
              <p className="text-slate-500">No questions found matching your criteria.</p>
              <Button 
                variant="link" 
                onClick={() => { setSearch(""); setSelectedCategory(null); }}
                className="mt-2"
              >
                Clear Filters
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function QuestionCard({ question, index }: { question: any, index: number }) {
  const [isOpen, setIsOpen] = useState(false);
  const { mutate: toggleFavorite } = useToggleFavorite();
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(question.sampleAnswer);
    setCopied(true);
    toast({ description: "Answer copied to clipboard" });
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ delay: index * 0.05 }}
      className={`group bg-white rounded-2xl border transition-all duration-300 overflow-hidden ${
        isOpen ? 'border-primary/50 shadow-md ring-1 ring-primary/10' : 'border-slate-200 hover:border-slate-300 shadow-sm'
      }`}
    >
      <div className="p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-3">
              <Badge variant="secondary" className="bg-slate-100 text-slate-600 hover:bg-slate-200">
                {question.category}
              </Badge>
              {question.isFavorite && (
                <Badge variant="default" className="bg-amber-100 text-amber-700 hover:bg-amber-200 border-0">
                  <Star className="w-3 h-3 mr-1 fill-amber-700" /> Favorite
                </Badge>
              )}
            </div>
            <h3 className="text-lg font-bold text-slate-900 leading-snug">
              {question.question}
            </h3>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => toggleFavorite({ id: question.id, isFavorite: !question.isFavorite })}
            className={question.isFavorite ? "text-amber-500" : "text-slate-300 hover:text-amber-500"}
          >
            <Star className={`w-5 h-5 ${question.isFavorite ? "fill-current" : ""}`} />
          </Button>
        </div>

        {question.strategy && (
          <div className="mt-4 p-4 bg-blue-50 rounded-xl border border-blue-100 text-blue-800 text-sm">
            <span className="font-bold mr-1">💡 Strategy:</span> 
            {question.strategy}
          </div>
        )}

        <div className="mt-6 flex items-center justify-between">
          <Button 
            variant="ghost" 
            onClick={() => setIsOpen(!isOpen)}
            className="text-slate-600 hover:text-primary hover:bg-primary/5 pl-0"
          >
            {isOpen ? <ChevronDown className="w-4 h-4 mr-2 rotate-180 transition-transform" /> : <ChevronDown className="w-4 h-4 mr-2 transition-transform" />}
            {isOpen ? "Hide Sample Answer" : "Reveal Sample Answer"}
          </Button>
        </div>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="bg-slate-50 border-t border-slate-100"
          >
            <div className="p-6">
              <div className="flex justify-between items-center mb-3">
                <h4 className="font-semibold text-slate-900">Sample Answer</h4>
                <Button variant="ghost" size="sm" onClick={handleCopy} className="h-8">
                  {copied ? <Check className="w-4 h-4 mr-1 text-green-600" /> : <Copy className="w-4 h-4 mr-1" />}
                  {copied ? "Copied" : "Copy"}
                </Button>
              </div>
              <div className="prose prose-slate max-w-none text-slate-700 leading-relaxed whitespace-pre-wrap">
                {question.sampleAnswer}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
