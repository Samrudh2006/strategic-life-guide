import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Flame, Plus, Trash2, Loader2, CheckCircle2, Circle, Zap,
  TrendingUp, Calendar, Trophy, X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  useHabits, useHabitCompletions, useCreateHabit,
  useDeleteHabit, useToggleHabitCompletion, calculateStreak,
} from "@/hooks/useHabits";

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.06, duration: 0.5, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

const COLORS = [
  { name: "primary", class: "bg-primary", text: "text-primary", light: "bg-primary/10" },
  { name: "amber", class: "bg-chief-amber", text: "text-chief-amber", light: "bg-chief-amber/10" },
  { name: "purple", class: "bg-chief-purple", text: "text-chief-purple", light: "bg-chief-purple/10" },
  { name: "rose", class: "bg-chief-rose", text: "text-chief-rose", light: "bg-chief-rose/10" },
  { name: "blue", class: "bg-chief-blue", text: "text-chief-blue", light: "bg-chief-blue/10" },
  { name: "cyan", class: "bg-chief-cyan", text: "text-chief-cyan", light: "bg-chief-cyan/10" },
];

function getColor(name: string) {
  return COLORS.find((c) => c.name === name) || COLORS[0];
}

function getLast7Days(): string[] {
  const days: string[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(d.toISOString().split("T")[0]);
  }
  return days;
}

function getDayLabel(dateStr: string): string {
  const d = new Date(dateStr + "T12:00:00");
  return d.toLocaleDateString("en", { weekday: "short" });
}

export default function HabitsPage() {
  const { data: habits, isLoading } = useHabits();
  const { data: completions } = useHabitCompletions(30);
  const createHabit = useCreateHabit();
  const deleteHabit = useDeleteHabit();
  const toggleCompletion = useToggleHabitCompletion();

  const [showAdd, setShowAdd] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newColor, setNewColor] = useState("primary");

  const last7 = getLast7Days();
  const today = new Date().toISOString().split("T")[0];

  const handleAdd = () => {
    if (!newTitle.trim()) return;
    createHabit.mutate({ title: newTitle.trim(), color: newColor });
    setNewTitle("");
    setNewColor("primary");
    setShowAdd(false);
  };

  const isCompleted = (habitId: string, date: string) =>
    completions?.some((c) => c.habit_id === habitId && c.completed_date === date) || false;

  const todayCompleted = habits?.filter((h) => isCompleted(h.id, today)).length || 0;
  const totalHabits = habits?.length || 0;
  const longestStreak = habits?.reduce((max, h) => Math.max(max, calculateStreak(completions || [], h.id)), 0) || 0;

  // 30-day heatmap data
  const heatmapDays = Array.from({ length: 30 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (29 - i));
    const dateStr = d.toISOString().split("T")[0];
    const count = completions?.filter((c) => c.completed_date === dateStr).length || 0;
    return { date: dateStr, count };
  });
  const maxCount = Math.max(...heatmapDays.map((d) => d.count), 1);

  if (isLoading) {
    return (
      <div className="p-6 lg:p-8 flex items-center justify-center min-h-[50vh]">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold font-display text-foreground">Habit Tracker</h1>
          <p className="text-sm text-muted-foreground mt-1">Build consistency. Track streaks. Level up daily.</p>
        </div>
        <Button onClick={() => setShowAdd(true)} className="gap-2 rounded-xl shadow-[0_0_20px_-5px_hsl(var(--primary)/0.4)]">
          <Plus className="h-4 w-4" /> New Habit
        </Button>
      </motion.div>

      {/* Stats Row */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Today", value: `${todayCompleted}/${totalHabits}`, icon: CheckCircle2, color: "text-primary", bg: "bg-primary/10" },
          { label: "Longest Streak", value: `${longestStreak}d`, icon: Flame, color: "text-chief-amber", bg: "bg-chief-amber/10" },
          { label: "Total Habits", value: totalHabits.toString(), icon: TrendingUp, color: "text-chief-purple", bg: "bg-chief-purple/10" },
        ].map((stat, i) => (
          <motion.div key={stat.label} custom={i} variants={fadeUp} initial="hidden" animate="visible" className="stat-card rounded-xl group">
            <div className={`h-9 w-9 rounded-xl ${stat.bg} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-300`}>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </div>
            <p className="text-2xl font-bold font-display text-foreground">{stat.value}</p>
            <p className="text-[11px] text-muted-foreground uppercase tracking-wider">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      {/* 30-Day Heatmap */}
      <motion.div custom={3} variants={fadeUp} initial="hidden" animate="visible" className="glass-card rounded-xl p-5">
        <div className="flex items-center gap-2 mb-4">
          <Calendar className="h-4 w-4 text-primary" />
          <h2 className="text-sm font-semibold font-display text-foreground">30-Day Consistency</h2>
        </div>
        <div className="flex gap-1">
          {heatmapDays.map((d) => {
            const intensity = d.count > 0 ? 0.2 + (d.count / maxCount) * 0.8 : 0.05;
            return (
              <motion.div
                key={d.date}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.01 * heatmapDays.indexOf(d) }}
                className="flex-1 aspect-square rounded-sm"
                style={{ backgroundColor: `hsl(var(--primary) / ${intensity})` }}
                title={`${d.date}: ${d.count} habits`}
              />
            );
          })}
        </div>
        <div className="flex justify-between text-[9px] text-muted-foreground mt-1.5">
          <span>30 days ago</span><span>Today</span>
        </div>
      </motion.div>

      {/* Add Habit Modal */}
      <AnimatePresence>
        {showAdd && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="glass-card rounded-xl p-5 glow-border"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold font-display text-foreground">New Habit</h3>
              <Button variant="ghost" size="icon" onClick={() => setShowAdd(false)} className="h-7 w-7">
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="space-y-3">
              <Input
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g., Meditate 10 minutes"
                className="bg-secondary/50 border-border/30 rounded-xl"
                onKeyDown={(e) => e.key === "Enter" && handleAdd()}
              />
              <div className="flex gap-2">
                {COLORS.map((c) => (
                  <button
                    key={c.name}
                    onClick={() => setNewColor(c.name)}
                    className={`h-7 w-7 rounded-full ${c.class} transition-all ${
                      newColor === c.name ? "ring-2 ring-offset-2 ring-offset-background ring-foreground scale-110" : "opacity-60 hover:opacity-100"
                    }`}
                  />
                ))}
              </div>
              <Button onClick={handleAdd} disabled={!newTitle.trim()} className="w-full rounded-xl">
                Create Habit
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Habit Cards */}
      <div className="space-y-3">
        {habits?.length === 0 ? (
          <motion.div custom={4} variants={fadeUp} initial="hidden" animate="visible" className="glass-card rounded-xl p-10 text-center">
            <Flame className="h-10 w-10 text-muted-foreground mx-auto mb-4" />
            <p className="text-sm text-muted-foreground">No habits yet. Create one to start building consistency.</p>
          </motion.div>
        ) : (
          habits?.map((habit, i) => {
            const color = getColor(habit.color);
            const streak = calculateStreak(completions || [], habit.id);
            const weekCompletions = last7.filter((d) => isCompleted(habit.id, d)).length;

            return (
              <motion.div
                key={habit.id}
                custom={i + 4}
                variants={fadeUp}
                initial="hidden"
                animate="visible"
                className="glass-card rounded-xl p-5 group hover:border-border/40 transition-all duration-300"
              >
                <div className="flex items-start gap-4">
                  <div className={`h-11 w-11 rounded-xl ${color.light} flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform duration-300`}>
                    <Zap className={`h-5 w-5 ${color.text}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="text-sm font-semibold font-display text-foreground">{habit.title}</h3>
                      <div className="flex items-center gap-2">
                        {streak > 0 && (
                          <span className="flex items-center gap-1 text-[10px] text-chief-amber font-medium bg-chief-amber/10 px-2 py-0.5 rounded-full">
                            <Flame className="h-3 w-3" /> {streak}d streak
                          </span>
                        )}
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => deleteHabit.mutate(habit.id)}
                          className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>

                    {/* Weekly tracker */}
                    <div className="flex gap-2 mt-3">
                      {last7.map((date) => {
                        const completed = isCompleted(habit.id, date);
                        const isToday = date === today;
                        return (
                          <button
                            key={date}
                            onClick={() => toggleCompletion.mutate({ habitId: habit.id, date })}
                            className={`flex flex-col items-center gap-1 flex-1 py-2 rounded-xl transition-all duration-300 ${
                              isToday ? "bg-secondary/50 border border-border/30" : ""
                            } hover:bg-secondary/40`}
                          >
                            <span className="text-[9px] text-muted-foreground uppercase">{getDayLabel(date)}</span>
                            <motion.div whileTap={{ scale: 0.8 }}>
                              {completed ? (
                                <CheckCircle2 className={`h-5 w-5 ${color.text} drop-shadow-[0_0_4px_hsl(var(--primary)/0.3)]`} />
                              ) : (
                                <Circle className="h-5 w-5 text-muted-foreground/30" />
                              )}
                            </motion.div>
                          </button>
                        );
                      })}
                    </div>

                    {/* Progress bar */}
                    <div className="mt-3 flex items-center gap-2">
                      <div className="flex-1 h-1.5 bg-secondary rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${(weekCompletions / 7) * 100}%` }}
                          transition={{ duration: 0.8, ease: "easeOut" }}
                          className={`h-full rounded-full ${color.class}`}
                        />
                      </div>
                      <span className="text-[10px] text-muted-foreground font-mono">{weekCompletions}/7</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
}
