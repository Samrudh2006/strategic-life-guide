import { motion } from "framer-motion";
import { BarChart3, TrendingUp, Target, Clock, Loader2 } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  AreaChart,
  Area,
  Tooltip,
} from "recharts";
import { useTasks } from "@/hooks/useTasks";
import { useGoals } from "@/hooks/useGoals";
import { useFocusSessions, useFocusStats } from "@/hooks/useFocusSessions";

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.1, duration: 0.4 },
  }),
};

export default function Analytics() {
  const { data: tasks, isLoading: tasksLoading } = useTasks();
  const { data: goals, isLoading: goalsLoading } = useGoals();
  const { data: focusSessions, isLoading: sessionsLoading } = useFocusSessions(7);
  const { totalHours, avgHoursPerDay, sessionsCount } = useFocusStats();

  const completedTasks = tasks?.filter((t) => t.status === "completed") || [];

  // Build focus data by day
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const focusData = days.map((day, index) => {
    const dayHours = focusSessions
      ?.filter((s) => new Date(s.started_at).getDay() === index)
      .reduce((acc, s) => acc + s.duration_minutes / 60, 0) || 0;
    return { day, hours: Math.round(dayHours * 10) / 10 };
  });

  // Calculate productivity trend (simple mock based on completed tasks)
  const productivityData = [
    { week: "W1", score: 65 },
    { week: "W2", score: 72 },
    { week: "W3", score: 68 },
    { week: "W4", score: 75 },
    { week: "This", score: completedTasks.length > 0 ? Math.min(95, 60 + completedTasks.length * 5) : 60 },
  ];

  const goalProgress = goals?.map((goal) => ({
    name: goal.title,
    progress: goal.progress,
    color: `hsl(var(--primary))`,
  })) || [];

  const isLoading = tasksLoading || goalsLoading || sessionsLoading;

  if (isLoading) {
    return (
      <div className="p-6 lg:p-8 flex items-center justify-center min-h-[50vh]">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <h1 className="text-2xl font-bold text-foreground">Progress Analytics</h1>
        <p className="text-sm text-muted-foreground mt-1">Track your productivity patterns and growth.</p>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Focus This Week", value: `${totalHours}h`, icon: Clock, color: "text-chief-blue", bg: "bg-chief-blue/10" },
          { label: "Focus Sessions", value: sessionsCount.toString(), icon: BarChart3, color: "text-primary", bg: "bg-primary/10" },
          { label: "Avg Focus/Day", value: `${avgHoursPerDay}h`, icon: TrendingUp, color: "text-chief-amber", bg: "bg-chief-amber/10" },
          { label: "Goals Tracked", value: `${goals?.length || 0}`, icon: Target, color: "text-chief-purple", bg: "bg-chief-purple/10" },
        ].map((stat, i) => (
          <motion.div key={stat.label} custom={i} variants={fadeUp} initial="hidden" animate="visible" className="glass-card rounded-xl p-4">
            <div className={`h-8 w-8 rounded-lg ${stat.bg} flex items-center justify-center mb-3`}>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </div>
            <p className="text-2xl font-bold text-foreground">{stat.value}</p>
            <p className="text-xs text-muted-foreground">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        {/* Focus Hours Chart */}
        <motion.div custom={4} variants={fadeUp} initial="hidden" animate="visible" className="glass-card rounded-xl p-5">
          <h2 className="text-sm font-semibold text-foreground mb-4">Focus Hours This Week</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={focusData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="day" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }}
                labelStyle={{ color: "hsl(var(--foreground))" }}
              />
              <Bar dataKey="hours" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Productivity Trend */}
        <motion.div custom={5} variants={fadeUp} initial="hidden" animate="visible" className="glass-card rounded-xl p-5">
          <h2 className="text-sm font-semibold text-foreground mb-4">Productivity Trend</h2>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={productivityData}>
              <defs>
                <linearGradient id="prodGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(var(--chief-purple))" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="hsl(var(--chief-purple))" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="week" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} />
              <Area type="monotone" dataKey="score" stroke="hsl(var(--chief-purple))" fill="url(#prodGrad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Task Stats */}
        <motion.div custom={6} variants={fadeUp} initial="hidden" animate="visible" className="glass-card rounded-xl p-5">
          <h2 className="text-sm font-semibold text-foreground mb-4">Task Completion</h2>
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center p-4 rounded-lg bg-secondary/30">
              <p className="text-2xl font-bold text-foreground">{tasks?.length || 0}</p>
              <p className="text-xs text-muted-foreground mt-1">Total Tasks</p>
            </div>
            <div className="text-center p-4 rounded-lg bg-secondary/30">
              <p className="text-2xl font-bold text-primary">{completedTasks.length}</p>
              <p className="text-xs text-muted-foreground mt-1">Completed</p>
            </div>
            <div className="text-center p-4 rounded-lg bg-secondary/30">
              <p className="text-2xl font-bold text-chief-amber">
                {tasks?.length ? Math.round((completedTasks.length / tasks.length) * 100) : 0}%
              </p>
              <p className="text-xs text-muted-foreground mt-1">Rate</p>
            </div>
          </div>
        </motion.div>

        {/* Goal Progress */}
        <motion.div custom={7} variants={fadeUp} initial="hidden" animate="visible" className="glass-card rounded-xl p-5">
          <h2 className="text-sm font-semibold text-foreground mb-4">Goal Progress</h2>
          {goalProgress.length === 0 ? (
            <div className="text-center py-8">
              <Target className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">No goals to track yet.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {goalProgress.slice(0, 4).map((goal) => (
                <div key={goal.name}>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs text-foreground truncate max-w-[70%]">{goal.name}</span>
                    <span className="text-xs font-mono text-muted-foreground">{goal.progress}%</span>
                  </div>
                  <div className="h-2 bg-secondary rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${goal.progress}%` }}
                      transition={{ duration: 1, ease: "easeOut" }}
                      className="h-full rounded-full"
                      style={{ background: "var(--gradient-primary)" }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
