import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  Zap, Target, Clock, TrendingUp, Sparkles, Brain,
  AlertTriangle, CheckCircle2, ArrowRight, Loader2, RefreshCw,
  Flame, Bell, Mic,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useChiefAI } from "@/hooks/useChiefAI";
import { useAuth } from "@/hooks/useAuth";
import { useTasks } from "@/hooks/useTasks";
import { useGoals } from "@/hooks/useGoals";
import DailyBriefing from "@/components/DailyBriefing";
import SmartNotificationBanner from "@/components/SmartNotificationBanner";
import { useFocusStats } from "@/hooks/useFocusSessions";
import { useHabits, useHabitCompletions, calculateStreak } from "@/hooks/useHabits";
import { useNotifications } from "@/hooks/useNotifications";
import { supabase } from "@/integrations/supabase/client";

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.06, duration: 0.5, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

export default function Dashboard() {
  const { user } = useAuth();
  const [userName, setUserName] = useState("there");
  const [aiAdvice, setAiAdvice] = useState("");
  const [isLoadingAdvice, setIsLoadingAdvice] = useState(false);
  const { getStrategicAdvice } = useChiefAI();

  const { data: tasks, isLoading: tasksLoading } = useTasks();
  const { data: goals, isLoading: goalsLoading } = useGoals();
  const { totalHours, avgHoursPerDay } = useFocusStats();
  const { data: habits } = useHabits();
  const { data: completions } = useHabitCompletions();
  const { requestPermission } = useNotifications();
  const [notifAsked, setNotifAsked] = useState(false);

  const incompleteTasks = tasks?.filter((t) => t.status !== "completed") || [];
  const completedTasks = tasks?.filter((t) => t.status === "completed") || [];
  const topTasks = incompleteTasks.slice(0, 3);

  const avgGoalProgress = goals?.length
    ? Math.round(goals.reduce((acc, g) => acc + g.progress, 0) / goals.length)
    : 0;

  useEffect(() => {
    const fetchUserProfile = async () => {
      if (!user) return;
      const { data: profile } = await supabase
        .from("profiles")
        .select("display_name")
        .eq("id", user.id)
        .single();
      if (profile?.display_name) setUserName(profile.display_name);
    };
    fetchUserProfile();
  }, [user]);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 17) return "Good Afternoon";
    return "Good Evening";
  };

  const fetchDailyAdvice = async () => {
    setIsLoadingAdvice(true);
    setAiAdvice("");
    const taskTitles = incompleteTasks.map((t) => t.title).join(", ") || "no tasks";
    const goalTitles = goals?.map((g) => g.title).join(", ") || "no goals";
    const hour = new Date().getHours();
    const timeContext = hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening";
    await getStrategicAdvice(
      `Give me a brief daily strategic briefing as my AI Chief of Staff. It's ${timeContext}.
My pending tasks: ${taskTitles}
My goals: ${goalTitles}
Goal progress: ${avgGoalProgress}%
Focus hours logged: ${totalHours}h total, ${avgHoursPerDay}h/day avg
Tasks completed: ${completedTasks.length} of ${tasks?.length || 0}

Give me exactly 3 bullet points:
1. 🎯 Top priority to focus on right now
2. ⚡ Strategic insight based on my data
3. 💡 One actionable tip for today
Keep each bullet to 1 short sentence.`,
      (chunk) => setAiAdvice((prev) => prev + chunk)
    );
    setIsLoadingAdvice(false);
  };

  const isLoading = tasksLoading || goalsLoading;

  // Auto-fetch briefing on first load
  useEffect(() => {
    if (!isLoading && !aiAdvice && incompleteTasks.length > 0) {
      fetchDailyAdvice();
    }
  }, [isLoading]); // eslint-disable-line react-hooks/exhaustive-deps

  if (isLoading) {
    return (
      <div className="p-4 md:p-6 lg:p-8 max-w-7xl mx-auto space-y-4 md:space-y-6">
        {/* Greeting Skeleton */}
        <div className="space-y-2">
          <Skeleton className="h-8 md:h-10 w-48 md:w-64" />
          <Skeleton className="h-3 md:h-4 w-64 md:w-80" />
        </div>

        {/* Stats Row Skeleton */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 md:gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="stat-card rounded-xl !p-3 md:!p-4 space-y-3">
              <Skeleton className="h-7 w-7 md:h-9 md:w-9 rounded-lg md:rounded-xl" />
              <div className="space-y-1.5">
                <Skeleton className="h-6 md:h-8 w-16" />
                <Skeleton className="h-2.5 md:h-3 w-20" />
              </div>
            </div>
          ))}
        </div>

        {/* Main Content Skeleton */}
        <div className="grid lg:grid-cols-3 gap-3 md:gap-4">
          {/* Today's Focus Skeleton */}
          <div className="glass-card rounded-xl p-4 md:p-5 lg:col-span-2">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2.5">
                <Skeleton className="h-7 w-7 rounded-lg" />
                <Skeleton className="h-5 w-32" />
              </div>
              <Skeleton className="h-8 w-20 rounded-md" />
            </div>
            <div className="space-y-2.5">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-[52px] w-full rounded-xl" />
              ))}
            </div>
          </div>

          {/* Daily Briefing Skeleton */}
          <div className="glass-card rounded-xl p-4 md:p-5">
            <div className="flex items-center gap-2.5 mb-5">
              <Skeleton className="h-8 w-8 rounded-lg" />
              <Skeleton className="h-5 w-32" />
            </div>
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex gap-3">
                  <Skeleton className="h-5 w-5 rounded-full flex-shrink-0" />
                  <div className="space-y-2 flex-1">
                    <Skeleton className="h-3.5 w-full" />
                    <Skeleton className="h-3.5 w-4/5" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Goals Overview Skeleton */}
        <div className="glass-card rounded-xl p-4 md:p-5">
          <div className="flex items-center justify-between mb-4 md:mb-5">
            <div className="flex items-center gap-2.5">
              <Skeleton className="h-7 w-7 rounded-lg" />
              <Skeleton className="h-5 w-32" />
            </div>
            <Skeleton className="h-8 w-20 rounded-md" />
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="p-4 rounded-xl bg-secondary/30 border border-border/20 flex flex-col items-center justify-center space-y-2">
                <Skeleton className="h-8 w-16" />
                <Skeleton className="h-3 w-24" />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 lg:p-8 max-w-7xl mx-auto space-y-4 md:space-y-6">
      {/* Greeting */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      >
        <h1 className="text-xl md:text-2xl lg:text-3xl font-bold font-display text-foreground">
          {getGreeting()}, <span className="gradient-text">{userName}</span>
        </h1>
        <p className="text-muted-foreground mt-1 text-xs md:text-sm">
          Your AI Chief of Staff is ready. Here's your strategic briefing.
        </p>
      </motion.div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 md:gap-4">
        {[
          { label: "Focus Hours", value: `${totalHours}h`, icon: Clock, color: "text-chief-blue", bg: "bg-chief-blue/10" },
          { label: "Tasks Done", value: `${completedTasks.length}/${tasks?.length || 0}`, icon: CheckCircle2, color: "text-primary", bg: "bg-primary/10" },
          { label: "Avg Focus/Day", value: `${avgHoursPerDay}h`, icon: TrendingUp, color: "text-chief-amber", bg: "bg-chief-amber/10" },
          { label: "Goal Progress", value: `${avgGoalProgress}%`, icon: Target, color: "text-chief-purple", bg: "bg-chief-purple/10" },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            custom={i}
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            className="stat-card rounded-xl !p-3 md:!p-4"
          >
            <div className="flex items-center justify-between mb-2 md:mb-3">
              <div className={`h-7 w-7 md:h-9 md:w-9 rounded-lg md:rounded-xl ${stat.bg} flex items-center justify-center`}>
                <stat.icon className={`h-3.5 w-3.5 md:h-4 md:w-4 ${stat.color}`} />
              </div>
            </div>
            <p className="text-lg md:text-2xl font-bold font-display text-foreground">{stat.value}</p>
            <p className="text-[10px] md:text-[11px] text-muted-foreground mt-0.5 uppercase tracking-wider">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Smart Notifications */}
      <SmartNotificationBanner />

      {/* Streak Alerts + Notification Prompt */}
      {(() => {
        const streaks = habits?.map(h => ({
          title: h.title,
          streak: completions ? calculateStreak(completions, h.id) : 0,
          color: h.color || "primary",
        })).filter(s => s.streak > 0) || [];

        const hasActiveStreaks = streaks.length > 0;
        const showNotifPrompt = !notifAsked && "Notification" in window && Notification.permission === "default";

        if (!hasActiveStreaks && !showNotifPrompt) return null;

        return (
          <div className="flex flex-wrap gap-3">
            {streaks.map((s, i) => (
              <motion.div key={s.title} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 + i * 0.05 }}
                className="flex items-center gap-2 px-3 py-2 rounded-xl bg-chief-amber/5 border border-chief-amber/15">
                <Flame className="h-3.5 w-3.5 text-chief-amber" />
                <span className="text-xs font-medium text-foreground">{s.title}</span>
                <span className="text-xs font-bold text-chief-amber">{s.streak} day streak 🔥</span>
              </motion.div>
            ))}
            {showNotifPrompt && (
              <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3 }}
                className="flex items-center gap-2 px-3 py-2 rounded-xl bg-chief-blue/5 border border-chief-blue/15">
                <Bell className="h-3.5 w-3.5 text-chief-blue" />
                <span className="text-xs text-muted-foreground">Get deadline reminders</span>
                <Button size="sm" variant="ghost" className="h-6 text-[10px] text-chief-blue hover:bg-chief-blue/10 px-2"
                  onClick={async () => { await requestPermission(); setNotifAsked(true); }}>
                  Enable
                </Button>
              </motion.div>
            )}
          </div>
        );
      })()}

      <div className="grid lg:grid-cols-3 gap-3 md:gap-4">
        <motion.div
          custom={4}
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          className="glass-card rounded-xl p-4 md:p-5 lg:col-span-2"
        >
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2.5">
              <div className="h-7 w-7 rounded-lg bg-primary/10 flex items-center justify-center">
                <Zap className="h-3.5 w-3.5 text-primary" />
              </div>
              <h2 className="text-sm font-semibold font-display text-foreground">Today's Focus</h2>
            </div>
            <Link to="/app/planner">
              <Button variant="ghost" size="sm" className="text-xs gap-1.5 text-muted-foreground hover:text-primary">
                View all <ArrowRight className="h-3 w-3" />
              </Button>
            </Link>
          </div>
          <div className="space-y-2.5">
            {topTasks.length === 0 ? (
              <div className="text-center py-8">
                <div className="h-12 w-12 rounded-xl bg-secondary/50 flex items-center justify-center mx-auto mb-3">
                  <Clock className="h-5 w-5 text-muted-foreground" />
                </div>
                <p className="text-sm text-muted-foreground">No tasks yet.</p>
                <Link to="/app/planner">
                  <Button variant="outline" size="sm" className="mt-3">Add Tasks</Button>
                </Link>
              </div>
            ) : (
              topTasks.map((task, i) => (
                <motion.div
                  key={task.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + i * 0.05 }}
                  className="flex items-center gap-3 p-3.5 rounded-xl bg-secondary/30 hover:bg-secondary/50 transition-all duration-300 group border border-transparent hover:border-border/30"
                >
                  <span className="text-xs font-mono text-muted-foreground w-5">{i + 1}.</span>
                  <span className="flex-1 text-sm text-foreground font-medium">{task.title}</span>
                  <span className={`text-[10px] uppercase tracking-wider font-medium px-2.5 py-1 rounded-full ${
                    task.priority === "high"
                      ? "bg-chief-rose/10 text-chief-rose"
                      : task.priority === "medium"
                      ? "bg-chief-amber/10 text-chief-amber"
                      : "bg-muted text-muted-foreground"
                  }`}>
                    {task.priority}
                  </span>
                </motion.div>
              ))
            )}
          </div>
        </motion.div>

        {/* AI Daily Briefing */}
        <DailyBriefing
          incompleteTasks={incompleteTasks}
          goals={goals?.map(g => ({ title: g.title, progress: g.progress })) || []}
          completedCount={completedTasks.length}
          totalCount={tasks?.length || 0}
          totalHours={parseFloat(totalHours) || 0}
          avgHoursPerDay={parseFloat(avgHoursPerDay) || 0}
        />
      </div>

      {/* Goals Overview */}
      <motion.div
        custom={6}
        variants={fadeUp}
        initial="hidden"
        animate="visible"
        className="glass-card rounded-xl p-4 md:p-5"
      >
        <div className="flex items-center justify-between mb-3 md:mb-5">
          <div className="flex items-center gap-2.5">
            <div className="h-7 w-7 rounded-lg bg-chief-purple/10 flex items-center justify-center">
              <Target className="h-3.5 w-3.5 text-chief-purple" />
            </div>
            <h2 className="text-sm font-semibold font-display text-foreground">Goal Progress</h2>
          </div>
          <Link to="/app/goals">
            <Button variant="ghost" size="sm" className="text-xs gap-1.5 text-muted-foreground hover:text-primary">
              View all <ArrowRight className="h-3 w-3" />
            </Button>
          </Link>
        </div>
        {goals?.length === 0 ? (
          <div className="text-center py-6">
            <p className="text-sm text-muted-foreground">No goals yet.</p>
            <Link to="/app/goals">
              <Button variant="outline" size="sm" className="mt-3">Add Goals</Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {goals?.slice(0, 4).map((goal, i) => (
              <motion.div 
                key={goal.id} 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.4 + i * 0.05 }}
                className="text-center p-4 rounded-xl bg-secondary/30 border border-border/20 hover:border-primary/20 transition-all duration-300"
              >
                <p className="text-2xl font-bold font-display gradient-text">{goal.progress}%</p>
                <p className="text-[11px] text-muted-foreground mt-1.5 truncate">{goal.title}</p>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>

      {/* Quick Actions */}
      <motion.div
        custom={7}
        variants={fadeUp}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-2 md:grid-cols-4 gap-3"
      >
        {[
          { to: "/app/decisions", icon: Brain, color: "text-chief-purple", bg: "bg-chief-purple/10", title: "Decision Simulator", desc: "Analyze choices" },
          { to: "/app/focus", icon: Zap, color: "text-primary", bg: "bg-primary/10", title: "Focus Mode", desc: "Start deep work" },
          { to: "/app/goals", icon: Target, color: "text-chief-rose", bg: "bg-chief-rose/10", title: "Goals", desc: "Track progress" },
          { to: "/app/analytics", icon: TrendingUp, color: "text-chief-amber", bg: "bg-chief-amber/10", title: "Analytics", desc: "View insights" },
        ].map((item, i) => (
          <Link key={item.to} to={item.to}>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 + i * 0.05 }}
              className="glass-card-hover rounded-xl p-4 cursor-pointer group"
            >
              <div className={`h-10 w-10 rounded-xl ${item.bg} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-500`}>
                <item.icon className={`h-5 w-5 ${item.color}`} />
              </div>
              <p className="text-sm font-semibold font-display">{item.title}</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">{item.desc}</p>
            </motion.div>
          </Link>
        ))}
      </motion.div>
    </div>
  );
}
