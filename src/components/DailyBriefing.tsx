import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Brain, Loader2, RefreshCw, Sparkles, Sun, Coffee, Moon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useChiefAI } from "@/hooks/useChiefAI";
import { useEnergyPatterns } from "@/hooks/useEnergyPatterns";

interface Props {
  incompleteTasks: Array<{ title: string; priority?: string | null }>;
  goals: Array<{ title: string; progress: number }>;
  completedCount: number;
  totalCount: number;
  totalHours: number;
  avgHoursPerDay: number;
}

export default function DailyBriefing({ incompleteTasks, goals, completedCount, totalCount, totalHours, avgHoursPerDay }: Props) {
  const [advice, setAdvice] = useState("");
  const [loading, setLoading] = useState(false);
  const { getStrategicAdvice } = useChiefAI();
  const energy = useEnergyPatterns();

  const hour = new Date().getHours();
  const timeIcon = hour < 12 ? Sun : hour < 17 ? Coffee : Moon;
  const TimeIcon = timeIcon;
  const timeLabel = hour < 12 ? "Morning Briefing" : hour < 17 ? "Afternoon Check-in" : "Evening Review";
  const avgGoalProgress = goals.length ? Math.round(goals.reduce((a, g) => a + g.progress, 0) / goals.length) : 0;

  const fetchBriefing = async () => {
    setLoading(true);
    setAdvice("");
    const taskStr = incompleteTasks.slice(0, 5).map(t => `${t.title} (${t.priority || "normal"})`).join(", ") || "none";
    const goalStr = goals.slice(0, 5).map(g => `${g.title} (${g.progress}%)`).join(", ") || "none";
    const timeContext = hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening";
    const peakStr = energy.peakHours.length ? `Peak hours: ${energy.peakHours.join(", ")}` : "";

    await getStrategicAdvice(
      `Give me a ${timeContext} strategic briefing as my AI Chief of Staff.
Tasks: ${taskStr}
Goals: ${goalStr}
Progress: ${avgGoalProgress}% avg | ${completedCount}/${totalCount} tasks done
Focus: ${totalHours}h total, ${avgHoursPerDay}h/day
${peakStr}

Format as exactly 3 bullets:
🎯 Top priority right now (1 sentence)
⚡ Strategic insight from my data (1 sentence)  
💡 Actionable tip for this ${timeContext} (1 sentence)`,
      (chunk) => setAdvice(prev => prev + chunk)
    );
    setLoading(false);
  };

  useEffect(() => {
    if (!advice && incompleteTasks.length > 0) fetchBriefing();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      className="glass-card rounded-xl p-5 relative overflow-hidden"
    >
      <div className="absolute top-0 right-0 w-32 h-32 bg-chief-amber/5 rounded-full blur-[60px] pointer-events-none" />

      <div className="flex items-center justify-between mb-4 relative z-10">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-lg bg-chief-amber/10 flex items-center justify-center border border-chief-amber/15">
            <TimeIcon className="h-4 w-4 text-chief-amber" />
          </div>
          <div>
            <h2 className="text-sm font-semibold font-display text-foreground">{timeLabel}</h2>
            <p className="text-[10px] text-muted-foreground">AI-powered strategic advice</p>
          </div>
        </div>
        <Button variant="ghost" size="sm" onClick={fetchBriefing} disabled={loading} className="h-7 w-7 p-0">
          {loading ? <Loader2 className="h-3 w-3 animate-spin" /> : <RefreshCw className="h-3 w-3" />}
        </Button>
      </div>

      {advice ? (
        <div className="p-4 rounded-xl bg-primary/5 border border-primary/10 relative z-10">
          <p className="text-xs text-muted-foreground leading-relaxed whitespace-pre-wrap">{advice}</p>
        </div>
      ) : loading ? (
        <div className="flex items-center justify-center py-8 gap-2">
          <Loader2 className="h-4 w-4 animate-spin text-chief-amber" />
          <span className="text-xs text-muted-foreground">Analyzing your data...</span>
        </div>
      ) : (
        <div className="text-center py-6 relative z-10">
          <Sparkles className="h-5 w-5 text-chief-amber mx-auto mb-2" />
          <p className="text-xs text-muted-foreground">Add tasks to get your daily briefing</p>
          <Button variant="outline" size="sm" onClick={fetchBriefing} disabled={loading} className="mt-3 gap-1.5 text-xs border-chief-amber/20 hover:bg-chief-amber/5">
            <Brain className="h-3 w-3" /> Generate Briefing
          </Button>
        </div>
      )}

      {energy.peakHours.length > 0 && (
        <div className="mt-3 flex items-center gap-2 px-3 py-2 rounded-lg bg-secondary/30 relative z-10">
          <Sparkles className="h-3 w-3 text-primary flex-shrink-0" />
          <span className="text-[10px] text-muted-foreground">{energy.recommendation}</span>
        </div>
      )}
    </motion.div>
  );
}
