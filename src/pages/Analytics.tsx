import { motion } from "framer-motion";
import { BarChart3, TrendingUp, Target, Clock } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  LineChart,
  Line,
  AreaChart,
  Area,
  Tooltip,
} from "recharts";

const focusData = [
  { day: "Mon", hours: 3 },
  { day: "Tue", hours: 4 },
  { day: "Wed", hours: 2 },
  { day: "Thu", hours: 5 },
  { day: "Fri", hours: 3.5 },
  { day: "Sat", hours: 1.5 },
  { day: "Sun", hours: 2 },
];

const productivityData = [
  { week: "W1", score: 65 },
  { week: "W2", score: 72 },
  { week: "W3", score: 68 },
  { week: "W4", score: 78 },
  { week: "W5", score: 82 },
  { week: "W6", score: 75 },
];

const tasksData = [
  { day: "Mon", completed: 5, total: 7 },
  { day: "Tue", completed: 6, total: 8 },
  { day: "Wed", completed: 3, total: 6 },
  { day: "Thu", completed: 7, total: 8 },
  { day: "Fri", completed: 4, total: 5 },
  { day: "Sat", completed: 2, total: 3 },
  { day: "Sun", completed: 1, total: 2 },
];

const goalProgress = [
  { name: "AI Learning", progress: 45, color: "hsl(var(--chief-purple))" },
  { name: "Career", progress: 60, color: "hsl(var(--chief-blue))" },
  { name: "Health", progress: 30, color: "hsl(var(--chief-rose))" },
  { name: "Side Project", progress: 25, color: "hsl(var(--chief-amber))" },
];

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.1, duration: 0.4 },
  }),
};

export default function Analytics() {
  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <h1 className="text-2xl font-bold text-foreground">Progress Analytics</h1>
        <p className="text-sm text-muted-foreground mt-1">Track your productivity patterns and growth.</p>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Avg Focus/Day", value: "3.0h", icon: Clock, color: "text-chief-blue", bg: "bg-chief-blue/10" },
          { label: "Tasks This Week", value: "28", icon: BarChart3, color: "text-primary", bg: "bg-primary/10" },
          { label: "Productivity", value: "78%", icon: TrendingUp, color: "text-chief-amber", bg: "bg-chief-amber/10" },
          { label: "Goals on Track", value: "2/4", icon: Target, color: "text-chief-purple", bg: "bg-chief-purple/10" },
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

        {/* Task Completion */}
        <motion.div custom={6} variants={fadeUp} initial="hidden" animate="visible" className="glass-card rounded-xl p-5">
          <h2 className="text-sm font-semibold text-foreground mb-4">Task Completion</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={tasksData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="day" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} />
              <Bar dataKey="total" fill="hsl(var(--secondary))" radius={[4, 4, 0, 0]} />
              <Bar dataKey="completed" fill="hsl(var(--chief-blue))" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Goal Progress */}
        <motion.div custom={7} variants={fadeUp} initial="hidden" animate="visible" className="glass-card rounded-xl p-5">
          <h2 className="text-sm font-semibold text-foreground mb-4">Goal Progress</h2>
          <div className="space-y-4">
            {goalProgress.map((goal) => (
              <div key={goal.name}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs text-foreground">{goal.name}</span>
                  <span className="text-xs font-mono text-muted-foreground">{goal.progress}%</span>
                </div>
                <div className="h-2 bg-secondary rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${goal.progress}%` }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className="h-full rounded-full"
                    style={{ backgroundColor: goal.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
