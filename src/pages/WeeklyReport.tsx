import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FileText, Loader2, RefreshCw, Trophy, Lightbulb, TrendingUp,
  Clock, CheckCircle2, Target, Zap, Brain, AlertTriangle, Sparkles, BarChart3,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface WeeklyReportData {
  stats: {
    totalFocusHours: string;
    sessionsCount: number;
    tasksCompleted: number;
    totalTasks: number;
    pendingTasks: number;
    completionRate: number;
    avgGoalProgress: number;
    goalsCount: number;
    peakHour: string;
    peakHourMinutes: number;
    hourlyFocus: Record<string, number>;
  };
  aiReport: {
    executiveSummary: string;
    keyWins: string[];
    recommendations: string[];
    habitInsight: string;
    productivityScore: number;
    goalAlignmentScore: number;
  } | null;
}

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.08, duration: 0.5, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

export default function WeeklyReport() {
  const [report, setReport] = useState<WeeklyReportData | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const generateReport = async () => {
    setIsLoading(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error("Not authenticated");

      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/weekly-report`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({}),
        }
      );

      if (!response.ok) throw new Error("Failed to generate report");
      const data = await response.json();
      setReport(data);
    } catch (error: any) {
      toast.error(error.message || "Failed to generate report");
    } finally {
      setIsLoading(false);
    }
  };

  const ScoreRing = ({ score, label, color, size = 100 }: { score: number; label: string; color: string; size?: number }) => {
    const radius = (size - 12) / 2;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference * (1 - score / 100);
    return (
      <div className="flex flex-col items-center">
        <div className="relative">
          <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
            <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="hsl(var(--secondary))" strokeWidth="5" />
            <motion.circle
              cx={size / 2} cy={size / 2} r={radius} fill="none" stroke={color} strokeWidth="5"
              strokeLinecap="round" strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset: offset }}
              transition={{ duration: 1.5, ease: "easeOut", delay: 0.3 }}
              style={{ filter: `drop-shadow(0 0 6px ${color}40)` }}
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-xl font-bold font-display text-foreground">{score}</span>
          </div>
        </div>
        <p className="text-xs text-muted-foreground mt-2 font-medium">{label}</p>
      </div>
    );
  };

  if (!report) {
    return (
      <div className="p-6 lg:p-8 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="text-center py-24 space-y-8"
        >
          <motion.div
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="h-20 w-20 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto border border-primary/20 shadow-[0_0_40px_-10px_hsl(var(--primary)/0.3)]"
          >
            <FileText className="h-10 w-10 text-primary" />
          </motion.div>
          <div>
            <h1 className="text-3xl lg:text-4xl font-bold font-display text-foreground">
              Weekly Strategy Report
            </h1>
            <p className="text-muted-foreground mt-3 max-w-lg mx-auto leading-relaxed">
              Your AI Chief of Staff analyzes focus hours, task completion, goal progress, and energy patterns to deliver a strategic briefing.
            </p>
          </div>
          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Button
              onClick={generateReport}
              disabled={isLoading}
              size="lg"
              className="gap-2.5 h-12 px-8 bg-primary hover:bg-primary/90 shadow-[0_0_25px_-5px_hsl(var(--primary)/0.5)] hover:shadow-[0_0_35px_-5px_hsl(var(--primary)/0.6)] transition-all duration-500"
            >
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Brain className="h-4 w-4" />}
              Generate Weekly Report
            </Button>
          </motion.div>
          <div className="flex items-center justify-center gap-6 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5"><Clock className="h-3 w-3" /> ~10 seconds</span>
            <span className="flex items-center gap-1.5"><Sparkles className="h-3 w-3" /> AI-powered</span>
            <span className="flex items-center gap-1.5"><BarChart3 className="h-3 w-3" /> 7 day analysis</span>
          </div>
        </motion.div>
      </div>
    );
  }

  const { stats, aiReport } = report;

  return (
    <div className="p-6 lg:p-8 max-w-5xl mx-auto space-y-6">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold font-display text-foreground">Weekly Strategy Report</h1>
          <p className="text-sm text-muted-foreground mt-1">AI-generated analysis of your week.</p>
        </div>
        <Button variant="outline" size="sm" onClick={generateReport} disabled={isLoading} className="gap-1.5">
          {isLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : <RefreshCw className="h-3 w-3" />}
          Refresh
        </Button>
      </motion.div>

      {/* Executive Summary */}
      {aiReport && (
        <motion.div custom={0} variants={fadeUp} initial="hidden" animate="visible" className="glass-card rounded-xl p-6 glow-border relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-[60px] pointer-events-none" />
          <div className="flex items-center gap-2 mb-3 relative z-10">
            <Brain className="h-4 w-4 text-primary" />
            <span className="text-xs text-primary font-medium uppercase tracking-[0.15em]">Executive Summary</span>
          </div>
          <p className="text-sm text-foreground leading-relaxed relative z-10">{aiReport.executiveSummary}</p>
        </motion.div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Focus Hours", value: `${stats.totalFocusHours}h`, icon: Clock, color: "text-chief-blue", bg: "bg-chief-blue/10" },
          { label: "Tasks Completed", value: stats.tasksCompleted.toString(), icon: CheckCircle2, color: "text-primary", bg: "bg-primary/10" },
          { label: "Completion Rate", value: `${stats.completionRate}%`, icon: TrendingUp, color: "text-chief-amber", bg: "bg-chief-amber/10" },
          { label: "Goal Progress", value: `${stats.avgGoalProgress}%`, icon: Target, color: "text-chief-purple", bg: "bg-chief-purple/10" },
        ].map((stat, i) => (
          <motion.div key={stat.label} custom={i + 1} variants={fadeUp} initial="hidden" animate="visible" className="stat-card rounded-xl group hover:border-border/40 transition-all duration-300">
            <div className={`h-9 w-9 rounded-xl ${stat.bg} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-300`}>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </div>
            <p className="text-2xl font-bold font-display text-foreground">{stat.value}</p>
            <p className="text-[11px] text-muted-foreground uppercase tracking-wider">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Scores + Energy Pattern */}
      <div className="grid lg:grid-cols-2 gap-4">
        {aiReport && (
          <motion.div custom={5} variants={fadeUp} initial="hidden" animate="visible" className="glass-card rounded-xl p-6">
            <h2 className="text-sm font-semibold font-display text-foreground mb-6">Performance Scores</h2>
            <div className="flex justify-around">
              <ScoreRing score={aiReport.productivityScore} label="Productivity" color="hsl(var(--primary))" />
              <ScoreRing score={aiReport.goalAlignmentScore} label="Goal Alignment" color="hsl(var(--chief-purple))" />
            </div>
          </motion.div>
        )}

        <motion.div custom={6} variants={fadeUp} initial="hidden" animate="visible" className="glass-card rounded-xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <Zap className="h-4 w-4 text-chief-amber" />
            <h2 className="text-sm font-semibold font-display text-foreground">Peak Energy</h2>
          </div>
          <div className="text-center py-3">
            <p className="text-4xl font-bold font-display text-foreground">{stats.peakHour}</p>
            <p className="text-xs text-muted-foreground mt-1">Most productive hour</p>
            <p className="text-xs text-chief-amber mt-2 font-medium">{stats.peakHourMinutes} min focused</p>
          </div>
          <div className="flex gap-0.5 mt-4 justify-center">
            {Array.from({ length: 24 }, (_, h) => {
              const mins = stats.hourlyFocus[h] || 0;
              const maxMins = Math.max(...Object.values(stats.hourlyFocus), 1);
              const opacity = mins > 0 ? 0.2 + (mins / maxMins) * 0.8 : 0.05;
              return (
                <motion.div
                  key={h}
                  initial={{ height: 4 }}
                  animate={{ height: mins > 0 ? 8 + (mins / maxMins) * 24 : 4 }}
                  transition={{ duration: 0.6, delay: h * 0.02 }}
                  className="w-2.5 rounded-sm"
                  style={{ backgroundColor: `hsl(var(--primary) / ${opacity})` }}
                  title={`${h}:00 — ${mins}min`}
                />
              );
            })}
          </div>
          <div className="flex justify-between text-[9px] text-muted-foreground mt-1.5 px-1">
            <span>12am</span><span>6am</span><span>12pm</span><span>6pm</span><span>11pm</span>
          </div>
        </motion.div>
      </div>

      {/* AI Insights */}
      {aiReport && (
        <div className="grid lg:grid-cols-3 gap-4">
          <motion.div custom={7} variants={fadeUp} initial="hidden" animate="visible" className="glass-card rounded-xl p-5">
            <div className="flex items-center gap-2 mb-4">
              <Trophy className="h-4 w-4 text-chief-amber" />
              <h2 className="text-sm font-semibold font-display text-foreground">Key Wins</h2>
            </div>
            <ul className="space-y-3">
              {aiReport.keyWins.map((win, i) => (
                <motion.li
                  key={i}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + i * 0.1 }}
                  className="flex gap-2.5 text-xs text-muted-foreground"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-primary flex-shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{win}</span>
                </motion.li>
              ))}
            </ul>
          </motion.div>

          <motion.div custom={8} variants={fadeUp} initial="hidden" animate="visible" className="glass-card rounded-xl p-5">
            <div className="flex items-center gap-2 mb-4">
              <Lightbulb className="h-4 w-4 text-chief-purple" />
              <h2 className="text-sm font-semibold font-display text-foreground">Recommendations</h2>
            </div>
            <ul className="space-y-3">
              {aiReport.recommendations.map((rec, i) => (
                <motion.li
                  key={i}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.6 + i * 0.1 }}
                  className="flex gap-2.5 text-xs text-muted-foreground"
                >
                  <AlertTriangle className="h-3.5 w-3.5 text-chief-amber flex-shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{rec}</span>
                </motion.li>
              ))}
            </ul>
          </motion.div>

          <motion.div custom={9} variants={fadeUp} initial="hidden" animate="visible" className="glass-card rounded-xl p-5">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="h-4 w-4 text-chief-blue" />
              <h2 className="text-sm font-semibold font-display text-foreground">Habit Insight</h2>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">{aiReport.habitInsight}</p>
            <div className="mt-4 p-3 rounded-lg bg-chief-blue/5 border border-chief-blue/10">
              <p className="text-[11px] text-chief-blue font-medium">
                💡 Track consistently for more accurate insights
              </p>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
