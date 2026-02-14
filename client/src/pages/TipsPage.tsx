import { useTips } from "@/hooks/use-interview";
import { motion } from "framer-motion";
import { Video, Lightbulb, Check, AlertCircle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function TipsPage() {
  const { data: tips, isLoading } = useTips();

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-64 w-full rounded-2xl" />)}
      </div>
    );
  }

  const videoTips = tips?.filter(t => t.category === "Video Recording") || [];
  const generalTips = tips?.filter(t => t.category === "General") || [];

  return (
    <div className="space-y-12 pb-12">
      <div>
        <h1 className="text-3xl font-display font-bold text-slate-900">Expert Tips</h1>
        <p className="text-slate-500 mt-2 text-lg">
          Master the nuances of the interview process with these curated insights.
        </p>
      </div>

      <section>
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 rounded-xl bg-red-100 text-red-600">
            <Video className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900">Video Interview Setup</h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {videoTips.map((tip, idx) => (
            <TipCard key={tip.id} tip={tip} index={idx} color="red" />
          ))}
        </div>
      </section>

      <section>
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 rounded-xl bg-indigo-100 text-indigo-600">
            <Lightbulb className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900">General Advice</h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {generalTips.map((tip, idx) => (
            <TipCard key={tip.id} tip={tip} index={idx} color="indigo" />
          ))}
        </div>
      </section>
    </div>
  );
}

function TipCard({ tip, index, color }: { tip: any, index: number, color: string }) {
  const bgClasses = {
    red: "bg-red-50 hover:bg-red-100/80 border-red-100",
    indigo: "bg-indigo-50 hover:bg-indigo-100/80 border-indigo-100",
  };
  
  const iconClasses = {
    red: "text-red-600 bg-red-200/50",
    indigo: "text-indigo-600 bg-indigo-200/50",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className={`p-6 rounded-2xl border transition-all duration-300 h-full flex flex-col ${bgClasses[color as keyof typeof bgClasses]}`}
    >
      <div className="flex items-start justify-between mb-4">
        <h3 className="font-bold text-slate-900 text-lg leading-tight">{tip.title}</h3>
        {index < 2 && (
          <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider ${iconClasses[color as keyof typeof iconClasses]}`}>
            Essential
          </span>
        )}
      </div>
      <p className="text-slate-700 leading-relaxed flex-1">
        {tip.content}
      </p>
    </motion.div>
  );
}
