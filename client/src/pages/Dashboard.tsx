import { useQuestions, useTips } from "@/hooks/use-interview";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { 
  CheckCircle2, 
  Target, 
  Clock, 
  Award, 
  ArrowRight,
  Sparkles
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

function StatCard({ icon: Icon, label, value, color }: any) {
  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-all duration-300">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <h3 className="text-2xl font-bold mt-2 text-slate-900">{value}</h3>
        </div>
        <div className={`p-3 rounded-xl ${color} bg-opacity-10`}>
          <Icon className={`w-5 h-5 ${color.replace('bg-', 'text-')}`} />
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { data: questions, isLoading: qLoading } = useQuestions();
  const { data: tips, isLoading: tLoading } = useTips();

  if (qLoading || tLoading) {
    return (
      <div className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-32 w-full rounded-2xl" />)}
        </div>
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    );
  }

  const totalQuestions = questions?.length || 0;
  const favorites = questions?.filter(q => q.isFavorite).length || 0;
  // Simulating practice count for demo
  const practiced = Math.floor(totalQuestions * 0.3); 

  return (
    <div className="space-y-10 pb-12">
      <header>
        <h1 className="text-4xl font-display font-bold text-slate-900">
          Welcome back, Candidate
        </h1>
        <p className="text-lg text-slate-600 mt-2 max-w-2xl">
          You're preparing for the <span className="font-semibold text-primary">ESF Data Migration Role</span>. 
          Keep your momentum going!
        </p>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          icon={Target} 
          label="Total Questions" 
          value={totalQuestions} 
          color="bg-blue-500 text-blue-600"
        />
        <StatCard 
          icon={CheckCircle2} 
          label="Practiced" 
          value={practiced} 
          color="bg-green-500 text-green-600"
        />
        <StatCard 
          icon={Award} 
          label="Favorites" 
          value={favorites} 
          color="bg-amber-500 text-amber-600"
        />
        <StatCard 
          icon={Clock} 
          label="Avg. Time" 
          value="2m 30s" 
          color="bg-purple-500 text-purple-600"
        />
      </div>

      {/* Main Action Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Main CTA */}
        <div className="lg:col-span-2">
          <div className="bg-gradient-to-br from-indigo-600 to-blue-700 rounded-3xl p-8 text-white shadow-xl shadow-blue-900/20 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-32 -mt-32 transition-transform duration-700 group-hover:scale-110" />
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-black/10 rounded-full blur-2xl -ml-24 -mb-24 transition-transform duration-700 group-hover:scale-110" />
            
            <div className="relative z-10">
              <div className="flex items-center gap-2 text-blue-200 mb-4 font-medium">
                <Sparkles className="w-5 h-5" />
                <span>Recommended Next Step</span>
              </div>
              <h2 className="text-3xl font-bold font-display mb-4">
                Mock Interview Session
              </h2>
              <p className="text-blue-100 mb-8 max-w-lg leading-relaxed">
                Start a simulated interview session with 5 random questions from the migration and soft skills categories.
              </p>
              <Link href="/practice">
                <Button size="lg" className="bg-white text-blue-700 hover:bg-blue-50 font-bold border-0 shadow-lg hover:shadow-xl transition-all hover:-translate-y-1">
                  Start Practice Session
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Right Column - Quick Tips */}
        <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-slate-900">Quick Tips</h3>
            <Link href="/tips" className="text-sm font-medium text-primary hover:underline">View All</Link>
          </div>
          
          <div className="space-y-4">
            {tips?.slice(0, 3).map((tip, i) => (
              <motion.div 
                key={tip.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className="p-4 rounded-xl bg-slate-50 border border-slate-100 hover:border-slate-200 transition-colors"
              >
                <div className="flex gap-3">
                  <div className="mt-1 min-w-[24px]">
                    <span className="flex items-center justify-center w-6 h-6 rounded-full bg-blue-100 text-blue-700 text-xs font-bold">
                      {i + 1}
                    </span>
                  </div>
                  <div>
                    <h4 className="font-semibold text-slate-800 text-sm">{tip.title}</h4>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2">{tip.content}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
