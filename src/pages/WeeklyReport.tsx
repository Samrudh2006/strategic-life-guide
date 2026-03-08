import { useState } from "react";
import { motion } from "framer-motion";
import {
  FileText, Loader2, RefreshCw, Trophy, Lightbulb, TrendingUp,
  Clock, CheckCircle2, Target, Zap, Brain, AlertTriangle,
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
  hidden: { opacity: 0, y: 16 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.1, duration: 0.4 },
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

  const ScoreRing = ({ score, label, color }: { score: number; label: string; color: string }) => {
    const circumference = 2 * Math.PI * 36;
    const offset = circumference * (1 - score / 100);
    return (
      <div className="flex flex-col items-center">
        <svg width="88" height="88" viewBox="0 0 88 88" className="-rotate-90">
          <circle cx="44" cy="44" r="36" fill="none" stroke="hsl(var(--secondary))" strokeWidth="5" />
          <motion.circle
            cx="44" cy="44" r="36" fill="none" stroke={color} strokeWidth="5"
            strokeLinecap="round" strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.2, ease: "easeOut" }}
          />
        </svg>
        <div className="absolute mt-5">
          <span className="text-lg font-bold text-foreground">{score}</span>
        </div>
        <p className="text-xs text-muted-foreground mt-2">{label}</p>
      </div>
    );
  };

  if (!report) {
    return (
      <div className="p-6 lg:p-8 max-w-4xl mx-auto">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-20 space-y-6">
          <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto">
            <FileText className="h-8 w-8 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Weekly Strategy Report</h1>
            <p className="text-sm text-muted-foreground mt-2 max-w-md mx-auto">
              Your AI Chief of Staff analyzes your focus hours, task completion rate, goal progress, and productivity patterns to generate a strategic briefing.
            </p>
          </div>
          <Button onClick={generateReport} disabled={isLoading} size="lg" className="gap-2">
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Brain className="h-4 w-4" />}
            Generate Weekly Report
          </Button>
        </motion.div>
      </div>
    );
  }

  const { stats, aiReport } = report;

  return (
    <div className="p-6 lg:p-8 max-w-5xl mx-auto space-y-6">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Weekly Strategy Report</h1>
          <p className="text-sm text-muted-foreground mt-1">AI-generated analysis of your week.</p>
        </div>
        <Button variant="outline" size="sm" onClick={generateReport} disabled={isLoading} className="gap-1.5">
          {isLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : <RefreshCw className="h-3 w-3" />}
          Refresh
        </Button>
      </motion.div>

      {/* Executive Summary */}
      {aiReport && (
        <motion.div custom={0} variants={fadeUp} initial="hidden" animate="visible" className="glass-card rounded-xl p-5 glow-border">
          <div className="flex items-center gap-2 mb-3">
            <Brain className="h-4 w-4 text-primary" />
            <span className="text-xs text-primary font-medium uppercase tracking-wider">Executive Summary</span>
          </div>
          <p className="text-sm text-foreground leading-relaxed">{aiReport.executiveSummary}</p>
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
          <motion.div key={stat.label} custom={i + 1} variants={fadeUp} initial="hidden" animate="visible" className="glass-card rounded-xl p-4">
            <div className={`h-8 w-8 rounded-lg ${stat.bg} flex items-center justify-center mb-3`}>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </div>
            <p className="text-2xl font-bold text-foreground">{stat.value}</p>
            <p className="text-xs text-muted-foreground">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Scores + Energy Pattern */}
      <div className="grid lg:grid-cols-2 gap-4">
        {aiReport && (
          <motion.div custom={5} variants={fadeUp} initial="hidden" animate="visible" className="glass-card rounded-xl p-5">
            <h2 className="text-sm font-semibold text-foreground mb-4">Performance Scores</h2>
            <div className="flex justify-around">
              <div className="relative flex flex-col items-center">
                <ScoreRing score={aiReport.productivityScore} label="Productivity" color="hsl(var(--primary))" />
              </div>
              <div className="relative flex flex-col items-center">
                <ScoreRing score={aiReport.goalAlignmentScore} label="Goal Alignment" color="hsl(var(--chief-purple))" />
              </div>
            </div>
          </motion.div>
        )}

        <motion.div custom={6} variants={fadeUp} initial="hidden" animate="visible" className="glass-card rounded-xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <Zap className="h-4 w-4 text-chief-amber" />
            <h2 className="text-sm font-semibold text-foreground">Peak Energy</h2>
          </div>
          <div className="text-center py-4">
            <p className="text-3xl font-bold text-foreground">{stats.peakHour}</p>
            <p className="text-xs text-muted-foreground mt-1">Your most productive hour</p>
            <p className="text-xs text-chief-amber mt-2">{stats.peakHourMinutes} min of focus at this time</p>
          </div>
          {/* Mini hourly heatmap */}
          <div className="flex gap-0.5 mt-4 justify-center">
            {Array.from({ length: 24 }, (_, h) => {
              const mins = stats.hourlyFocus[h] || 0;
              const maxMins = Math.max(...Object.values(stats.hourlyFocus), 1);
              const opacity = mins > 0 ? 0.2 + (mins / maxMins) * 0.8 : 0.05;
              return (
                <div
                  key={h}
                  className="w-2.5 h-8 rounded-sm"
                  style={{ backgroundColor: `hsl(var(--primary) / ${opacity})` }}
                  title={`${h}:00 — ${mins}min`}
                />
              );
            })}
          </div>
          <div className="flex justify-between text-[9px] text-muted-foreground mt-1 px-1">
            <span>12am</span><span>6am</span><span>12pm</span><span>6pm</span><span>11pm</span>
          </div>
        </motion.div>
      </div>

      {/* AI Insights */}
      {aiReport && (
        <div className="grid lg:grid-cols-3 gap-4">
          <motion.div custom={7} variants={fadeUp} initial="hidden" animate="visible" className="glass-card rounded-xl p-5">
            <div className="flex items-center gap-2 mb-3">
              <Trophy className="h-4 w-4 text-chief-amber" />
              <h2 className="text-sm font-semibold text-foreground">Key Wins</h2>
            </div>
            <ul className="space-y-2">
              {aiReport.keyWins.map((win, i) => (
                <li key={i} className="flex gap-2 text-xs text-muted-foreground">
                  <CheckCircle2 className="h-3.5 w-3.5 text-primary flex-shrink-0 mt-0.5" />
                  <span>{win}</span>
                </li>
              ))}
            </ul>
          </motion.div>

          <motion.div custom={8} variants={fadeUp} initial="hidden" animate="visible" className="glass-card rounded-xl p-5">
            <div className="flex items-center gap-2 mb-3">
              <Lightbulb className="h-4 w-4 text-chief-purple" />
              <h2 className="text-sm font-semibold text-foreground">Recommendations</h2>
            </div>
            <ul className="space-y-2">
              {aiReport.recommendations.map((rec, i) => (
                <li key={i} className="flex gap-2 text-xs text-muted-foreground">
                  <AlertTriangle className="h-3.5 w-3.5 text-chief-amber flex-shrink-0 mt-0.5" />
                  <span>{rec}</span>
                </li>
              ))}
            </ul>
          </motion.div>

          <motion.div custom={9} variants={fadeUp} initial="hidden" animate="visible" className="glass-card rounded-xl p-5">
            <div className="flex items-center gap-2 mb-3">
              <TrendingUp className="h-4 w-4 text-chief-blue" />
              <h2 className="text-sm font-semibold text-foreground">Habit Insight</h2>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">{aiReport.habitInsight}</p>
          </motion.div>
        </div>
      )}
    </div>
  );
}
