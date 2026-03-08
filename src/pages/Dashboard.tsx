import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  Zap,
  Target,
  Clock,
  TrendingUp,
  Sparkles,
  Brain,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useChiefAI } from "@/hooks/useChiefAI";
import { supabase } from "@/integrations/supabase/client";

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, duration: 0.4, ease: "easeOut" as const },
  }),
};

export default function Dashboard() {
  const [userName, setUserName] = useState("there");
  const [aiAdvice, setAiAdvice] = useState<string>("");
  const [isLoadingAdvice, setIsLoadingAdvice] = useState(false);
  const { getStrategicAdvice } = useChiefAI();

  // Sample data - in production this would come from the database
  const focusTasks = [
    { title: "Finish Python project", priority: "high", time: "2h" },
    { title: "Watch ML lecture", priority: "medium", time: "1h" },
    { title: "Workout session", priority: "low", time: "45m" },
  ];

  const staticAdvice = [
    { text: "You scheduled too many tasks today. Focus on deep work first.", icon: AlertTriangle, color: "text-chief-amber" },
    { text: "Your main goal is AI learning but today's tasks don't fully support it.", icon: Target, color: "text-chief-purple" },
    { text: "Your peak focus time is 9am – 12pm. Schedule deep work then.", icon: Clock, color: "text-chief-blue" },
  ];

  useEffect(() => {
    const fetchUserProfile = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("display_name")
          .eq("id", user.id)
          .single();
        
        if (profile?.display_name) {
          setUserName(profile.display_name);
        }
      }
    };
    fetchUserProfile();
  }, []);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 17) return "Good Afternoon";
    return "Good Evening";
  };

  const fetchDailyAdvice = async () => {
    setIsLoadingAdvice(true);
    setAiAdvice("");
    
    await getStrategicAdvice(
      `Give me a brief daily strategic briefing. Consider it's ${getGreeting().toLowerCase()} and I have these tasks today: ${focusTasks.map(t => t.title).join(", ")}. 
      
      Give me 2-3 short, actionable insights about:
      1. What I should prioritize
      2. Any concerns about my schedule
      3. One strategic tip for the day
      
      Keep it very concise - max 3-4 sentences total.`,
      (chunk) => setAiAdvice((prev) => prev + chunk)
    );
    
    setIsLoadingAdvice(false);
  };

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* Greeting */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="text-2xl lg:text-3xl font-bold text-foreground">
          {getGreeting()}, <span className="gradient-text">{userName}</span>
        </h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Your AI Chief of Staff is ready. Here's your strategic briefing.
        </p>
      </motion.div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Focus Hours", value: "3.5h", icon: Clock, color: "text-chief-blue", bg: "bg-chief-blue/10" },
          { label: "Tasks Done", value: "7/12", icon: CheckCircle2, color: "text-primary", bg: "bg-primary/10" },
          { label: "Productivity", value: "78%", icon: TrendingUp, color: "text-chief-amber", bg: "bg-chief-amber/10" },
          { label: "Goal Alignment", value: "62%", icon: Target, color: "text-chief-purple", bg: "bg-chief-purple/10" },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            custom={i}
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            className="glass-card rounded-xl p-4"
          >
            <div className="flex items-center justify-between mb-3">
              <div className={`h-8 w-8 rounded-lg ${stat.bg} flex items-center justify-center`}>
                <stat.icon className={`h-4 w-4 ${stat.color}`} />
              </div>
            </div>
            <p className="text-2xl font-bold text-foreground">{stat.value}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        {/* Today's Focus */}
        <motion.div
          custom={4}
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          className="glass-card rounded-xl p-5 lg:col-span-2"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Zap className="h-4 w-4 text-primary" />
              <h2 className="text-sm font-semibold text-foreground">Today's Focus</h2>
            </div>
            <Link to="/app/planner">
              <Button variant="ghost" size="sm" className="text-xs gap-1">
                View all <ArrowRight className="h-3 w-3" />
              </Button>
            </Link>
          </div>
          <div className="space-y-3">
            {focusTasks.map((task, i) => (
              <div
                key={task.title}
                className="flex items-center gap-3 p-3 rounded-lg bg-secondary/40 hover:bg-secondary/60 transition-colors group"
              >
                <span className="text-xs font-mono text-muted-foreground w-5">
                  {i + 1}.
                </span>
                <span className="flex-1 text-sm text-foreground">{task.title}</span>
                <span className={`text-[10px] uppercase tracking-wider font-medium px-2 py-0.5 rounded-full ${
                  task.priority === "high"
                    ? "bg-chief-rose/10 text-chief-rose"
                    : task.priority === "medium"
                    ? "bg-chief-amber/10 text-chief-amber"
                    : "bg-muted text-muted-foreground"
                }`}>
                  {task.priority}
                </span>
                <span className="text-xs text-muted-foreground">{task.time}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* AI Strategic Advice */}
        <motion.div
          custom={5}
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          className="glass-card rounded-xl p-5"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Brain className="h-4 w-4 text-chief-amber" />
              <h2 className="text-sm font-semibold text-foreground">Chief Advice</h2>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={fetchDailyAdvice}
              disabled={isLoadingAdvice}
              className="h-7 w-7 p-0"
            >
              {isLoadingAdvice ? (
                <Loader2 className="h-3 w-3 animate-spin" />
              ) : (
                <RefreshCw className="h-3 w-3" />
              )}
            </Button>
          </div>
          
          {aiAdvice ? (
            <div className="p-3 rounded-lg bg-primary/5 border border-primary/10">
              <p className="text-xs text-muted-foreground leading-relaxed whitespace-pre-wrap">
                {aiAdvice}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {staticAdvice.map((advice, i) => (
                <div key={i} className="flex gap-3 p-3 rounded-lg bg-secondary/30">
                  <advice.icon className={`h-4 w-4 mt-0.5 flex-shrink-0 ${advice.color}`} />
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {advice.text}
                  </p>
                </div>
              ))}
              <Button
                variant="outline"
                size="sm"
                onClick={fetchDailyAdvice}
                disabled={isLoadingAdvice}
                className="w-full mt-2 gap-2"
              >
                {isLoadingAdvice ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : (
                  <Sparkles className="h-3 w-3" />
                )}
                Get AI Advice
              </Button>
            </div>
          )}
        </motion.div>
      </div>

      {/* Weekly Strategy */}
      <motion.div
        custom={6}
        variants={fadeUp}
        initial="hidden"
        animate="visible"
        className="glass-card rounded-xl p-5"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-chief-purple" />
            <h2 className="text-sm font-semibold text-foreground">Weekly Chief Report</h2>
          </div>
          <Link to="/app/analytics">
            <Button variant="ghost" size="sm" className="text-xs gap-1">
              View full report <ArrowRight className="h-3 w-3" />
            </Button>
          </Link>
        </div>
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center p-3 rounded-lg bg-secondary/30">
            <p className="text-xl font-bold text-foreground">21h</p>
            <p className="text-[11px] text-muted-foreground mt-1">Focus Hours</p>
          </div>
          <div className="text-center p-3 rounded-lg bg-secondary/30">
            <p className="text-xl font-bold text-foreground">14</p>
            <p className="text-[11px] text-muted-foreground mt-1">Tasks Completed</p>
          </div>
          <div className="text-center p-3 rounded-lg bg-secondary/30">
            <p className="text-xl font-bold text-foreground">62%</p>
            <p className="text-[11px] text-muted-foreground mt-1">Goal Progress</p>
          </div>
        </div>
        <div className="mt-4 p-3 rounded-lg bg-primary/5 border border-primary/10">
          <p className="text-xs text-muted-foreground">
            <span className="text-primary font-medium">AI Insight:</span> Spend more time on skill building this week. Your learning goal is only at 45% completion.
          </p>
        </div>
      </motion.div>

      {/* Quick Actions */}
      <motion.div
        custom={7}
        variants={fadeUp}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-2 md:grid-cols-4 gap-3"
      >
        <Link to="/app/decisions">
          <div className="glass-card rounded-xl p-4 hover:border-primary/30 transition-colors cursor-pointer">
            <Brain className="h-5 w-5 text-chief-purple mb-2" />
            <p className="text-sm font-medium">Decision Simulator</p>
            <p className="text-xs text-muted-foreground">Analyze choices</p>
          </div>
        </Link>
        <Link to="/app/focus">
          <div className="glass-card rounded-xl p-4 hover:border-primary/30 transition-colors cursor-pointer">
            <Zap className="h-5 w-5 text-primary mb-2" />
            <p className="text-sm font-medium">Focus Mode</p>
            <p className="text-xs text-muted-foreground">Start deep work</p>
          </div>
        </Link>
        <Link to="/app/goals">
          <div className="glass-card rounded-xl p-4 hover:border-primary/30 transition-colors cursor-pointer">
            <Target className="h-5 w-5 text-chief-rose mb-2" />
            <p className="text-sm font-medium">Goals</p>
            <p className="text-xs text-muted-foreground">Track progress</p>
          </div>
        </Link>
        <Link to="/app/analytics">
          <div className="glass-card rounded-xl p-4 hover:border-primary/30 transition-colors cursor-pointer">
            <TrendingUp className="h-5 w-5 text-chief-amber mb-2" />
            <p className="text-sm font-medium">Analytics</p>
            <p className="text-xs text-muted-foreground">View insights</p>
          </div>
        </Link>
      </motion.div>
    </div>
  );
}
