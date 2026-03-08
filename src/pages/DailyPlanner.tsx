import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus, Brain, CheckCircle2, Circle, Clock, AlertTriangle,
  Trash2, Sparkles, Loader2, Calendar, Zap, Wand2, Sun, Moon, Coffee, Sunset,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useTasks, useCreateTask, useCompleteTask, useDeleteTask } from "@/hooks/useTasks";
import { useChiefAI } from "@/hooks/useChiefAI";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import ReactMarkdown from "react-markdown";

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.06, duration: 0.5, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

const TIME_BLOCKS = [
  { label: "Morning", icon: Coffee, time: "6:00 – 9:00", energy: "high" },
  { label: "Late Morning", icon: Sun, time: "9:00 – 12:00", energy: "peak" },
  { label: "Afternoon", icon: Sunset, time: "12:00 – 17:00", energy: "medium" },
  { label: "Evening", icon: Moon, time: "17:00 – 21:00", energy: "low" },
] as const;

export default function DailyPlanner() {
  const today = new Date().toISOString().split("T")[0];
  const { user } = useAuth();
  const { data: tasks, isLoading: tasksLoading } = useTasks();
  const createTask = useCreateTask();
  const completeTask = useCompleteTask();
  const deleteTask = useDeleteTask();
  const { isLoading: aiLoading, getStrategicAdvice } = useChiefAI();

  const [newTask, setNewTask] = useState("");
  const [aiPlan, setAiPlan] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [peakHours, setPeakHours] = useState("morning");

  // Load user peak hours preference
  useEffect(() => {
    if (!user) return;
    const loadPrefs = async () => {
      const { data } = await supabase
        .from("user_preferences")
        .select("peak_hours")
        .eq("user_id", user.id)
        .single();
      if (data?.peak_hours) setPeakHours(data.peak_hours);
    };
    loadPrefs();
  }, [user]);

  const incompleteTasks = tasks?.filter((t) => t.status !== "completed") || [];
  const completedTasks = tasks?.filter((t) => t.status === "completed") || [];
  const isOverloaded = incompleteTasks.length > 5;

  const addTask = () => {
    if (!newTask.trim()) return;
    createTask.mutate({ title: newTask, priority: "medium", status: "pending", scheduled_date: today });
    setNewTask("");
  };

  const generateAIPlan = useCallback(async () => {
    if (incompleteTasks.length === 0) return;
    setIsGenerating(true);
    setAiPlan("");

    const taskList = incompleteTasks.map(t =>
      `- ${t.title} (priority: ${t.priority || "medium"}${t.estimated_minutes ? `, ~${t.estimated_minutes}min` : ""})`
    ).join("\n");

    const hour = new Date().getHours();
    const currentBlock = hour < 9 ? "Morning" : hour < 12 ? "Late Morning" : hour < 17 ? "Afternoon" : "Evening";

    await getStrategicAdvice(
      `As my AI Chief of Staff, create an optimized daily plan for today.

Current time block: ${currentBlock}
My peak energy: ${peakHours}
My pending tasks:
${taskList}

Create a structured schedule using these time blocks:
🌅 Morning (6-9am) - ${peakHours === "morning" ? "PEAK ENERGY" : "Moderate"}
☀️ Late Morning (9am-12pm) - ${peakHours === "morning" ? "High" : peakHours === "afternoon" ? "Building" : "Moderate"}
🌤️ Afternoon (12-5pm) - ${peakHours === "afternoon" ? "PEAK ENERGY" : "Moderate"}
🌙 Evening (5-9pm) - ${peakHours === "evening" ? "PEAK ENERGY" : "Wind down"}

Rules:
1. Put highest-priority/hardest tasks in peak energy blocks
2. Group similar tasks together
3. Include short breaks
4. Add specific time estimates
5. Mark completed blocks with ✅ if past current time
6. Use markdown formatting with bold task names

Keep it concise and actionable.`,
      (chunk) => setAiPlan((prev) => prev + chunk)
    );
    setIsGenerating(false);
  }, [incompleteTasks, peakHours, getStrategicAdvice]);

  if (tasksLoading) {
    return (
      <div className="p-6 lg:p-8 flex items-center justify-center min-h-[50vh]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
          <p className="text-xs text-muted-foreground">Loading your tasks...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/15">
              <Zap className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold font-display text-foreground">AI Daily Planner</h1>
              <p className="text-xs text-muted-foreground mt-0.5">
                {completedTasks.length}/{tasks?.length || 0} tasks completed today
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-secondary/30 border border-border/30">
              <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
              <span className="text-xs text-muted-foreground font-medium">
                {new Date().toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}
              </span>
            </div>
            <Button
              onClick={generateAIPlan}
              disabled={isGenerating || aiLoading || incompleteTasks.length === 0}
              className="gap-2 shadow-[0_0_15px_-5px_hsl(var(--primary)/0.3)]"
            >
              {isGenerating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />}
              <span className="hidden sm:inline">Generate AI Plan</span>
              <span className="sm:hidden">AI Plan</span>
            </Button>
          </div>
        </div>
      </motion.div>

      {/* Time Blocks Overview */}
      <motion.div custom={0} variants={fadeUp} initial="hidden" animate="visible" className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {TIME_BLOCKS.map((block, i) => {
          const hour = new Date().getHours();
          const isCurrentBlock =
            (block.label === "Morning" && hour >= 6 && hour < 9) ||
            (block.label === "Late Morning" && hour >= 9 && hour < 12) ||
            (block.label === "Afternoon" && hour >= 12 && hour < 17) ||
            (block.label === "Evening" && hour >= 17 && hour < 21);
          const isPeak = peakHours === block.label.toLowerCase().replace("late ", "");

          return (
            <motion.div
              key={block.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.05 }}
              className={`rounded-xl p-3.5 border transition-all duration-300 ${
                isCurrentBlock
                  ? "border-primary/30 bg-primary/5 shadow-[0_0_15px_-5px_hsl(var(--primary)/0.2)]"
                  : "border-border/20 bg-secondary/20"
              }`}
            >
              <div className="flex items-center gap-2 mb-1.5">
                <block.icon className={`h-3.5 w-3.5 ${isCurrentBlock ? "text-primary" : "text-muted-foreground"}`} />
                <span className={`text-[11px] font-medium ${isCurrentBlock ? "text-primary" : "text-foreground"}`}>{block.label}</span>
                {isPeak && (
                  <span className="text-[8px] uppercase tracking-wider bg-chief-amber/10 text-chief-amber px-1.5 py-0.5 rounded-full font-bold">Peak</span>
                )}
              </div>
              <p className="text-[10px] text-muted-foreground font-mono">{block.time}</p>
              {isCurrentBlock && <span className="text-[9px] text-primary font-medium mt-1 block">← Now</span>}
            </motion.div>
          );
        })}
      </motion.div>

      {/* Overload Warning */}
      <AnimatePresence>
        {isOverloaded && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, height: 0 }}
            animate={{ opacity: 1, scale: 1, height: "auto" }}
            exit={{ opacity: 0, scale: 0.95, height: 0 }}
            className="flex items-center gap-3 p-3.5 rounded-xl bg-chief-amber/5 border border-chief-amber/20"
          >
            <AlertTriangle className="h-4 w-4 text-chief-amber flex-shrink-0" />
            <p className="text-xs text-chief-amber">
              <span className="font-medium">Overload detected</span> — {incompleteTasks.length} tasks. Let AI help you prioritize.
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add Task */}
      <motion.div custom={1} variants={fadeUp} initial="hidden" animate="visible" className="flex gap-2">
        <Input
          placeholder="What needs to get done today?"
          value={newTask}
          onChange={(e) => setNewTask(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addTask()}
          className="bg-secondary/30 border-border/40 h-11 pl-4 focus:border-primary/40 focus:shadow-[0_0_15px_-5px_hsl(var(--primary)/0.2)] transition-all duration-300"
        />
        <motion.div whileTap={{ scale: 0.95 }}>
          <Button onClick={addTask} size="icon" className="h-11 w-11 shadow-[0_0_12px_-3px_hsl(var(--primary)/0.3)]" disabled={createTask.isPending}>
            {createTask.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
          </Button>
        </motion.div>
      </motion.div>

      <div className="grid lg:grid-cols-5 gap-6">
        {/* Task List */}
        <div className="lg:col-span-3 space-y-2">
          <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-[0.15em] mb-3 flex items-center gap-2">
            <Circle className="h-2.5 w-2.5 text-primary" />
            Active Tasks ({incompleteTasks.length})
          </h2>

          {tasks?.length === 0 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card rounded-xl p-10 text-center">
              <div className="h-14 w-14 rounded-2xl bg-secondary/50 flex items-center justify-center mx-auto mb-4">
                <Clock className="h-7 w-7 text-muted-foreground" />
              </div>
              <p className="text-sm text-muted-foreground">No tasks yet. Add your first task above!</p>
            </motion.div>
          )}

          <AnimatePresence>
            {incompleteTasks.map((task, i) => (
              <motion.div
                key={task.id}
                layout
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 12, scale: 0.95 }}
                transition={{ duration: 0.3, delay: i * 0.02 }}
                className="flex items-center gap-3 p-3.5 rounded-xl glass-card group hover:border-border/40 transition-all duration-300"
              >
                <motion.button whileHover={{ scale: 1.2 }} whileTap={{ scale: 0.9 }} onClick={() => completeTask.mutate({ id: task.id, completed: true })}>
                  <Circle className="h-4.5 w-4.5 text-muted-foreground hover:text-primary transition-colors" />
                </motion.button>
                <span className="flex-1 text-sm text-foreground font-medium">{task.title}</span>
                <span className={`text-[10px] uppercase tracking-wider font-medium px-2.5 py-1 rounded-full ${
                  task.priority === "high" ? "bg-chief-rose/10 text-chief-rose"
                  : task.priority === "medium" ? "bg-chief-amber/10 text-chief-amber"
                  : "bg-muted text-muted-foreground"
                }`}>
                  {task.priority}
                </span>
                {task.estimated_minutes && (
                  <span className="text-[10px] text-muted-foreground flex items-center gap-1 font-mono">
                    <Clock className="h-2.5 w-2.5" />{task.estimated_minutes}m
                  </span>
                )}
                <button onClick={() => deleteTask.mutate(task.id)} className="opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                  <Trash2 className="h-3.5 w-3.5 text-muted-foreground hover:text-destructive transition-colors" />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Completed */}
          {completedTasks.length > 0 && (
            <div className="mt-6">
              <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-[0.15em] mb-3 flex items-center gap-2">
                <CheckCircle2 className="h-2.5 w-2.5 text-primary" />
                Completed ({completedTasks.length})
              </h2>
              {completedTasks.map((task) => (
                <motion.div key={task.id} layout className="flex items-center gap-3 p-3 rounded-xl bg-secondary/15 group mb-2 border border-border/10">
                  <motion.button whileHover={{ scale: 1.2 }} onClick={() => completeTask.mutate({ id: task.id, completed: false })}>
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                  </motion.button>
                  <span className="flex-1 text-sm text-muted-foreground line-through">{task.title}</span>
                  <button onClick={() => deleteTask.mutate(task.id)} className="opacity-0 group-hover:opacity-100 transition-opacity">
                    <Trash2 className="h-3.5 w-3.5 text-muted-foreground hover:text-destructive" />
                  </button>
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* AI Generated Plan */}
        <div className="lg:col-span-2 space-y-4">
          <motion.div custom={2} variants={fadeUp} initial="hidden" animate="visible" className="glass-card rounded-xl p-5 glow-border">
            <div className="flex items-center gap-2 mb-4">
              <div className="h-7 w-7 rounded-lg bg-chief-amber/10 flex items-center justify-center">
                <Brain className="h-3.5 w-3.5 text-chief-amber" />
              </div>
              <h3 className="text-sm font-semibold font-display">AI Daily Plan</h3>
              {isGenerating && <Loader2 className="h-3 w-3 animate-spin text-primary ml-auto" />}
            </div>

            {aiPlan ? (
              <div className="prose prose-sm prose-invert max-w-none [&_p]:text-xs [&_p]:leading-relaxed [&_li]:text-xs [&_strong]:text-foreground [&_ul]:my-1 [&_p]:my-1 [&_h3]:text-xs [&_h3]:font-semibold [&_h3]:text-foreground [&_h3]:mt-3 [&_h3]:mb-1">
                <ReactMarkdown>{aiPlan}</ReactMarkdown>
              </div>
            ) : (
              <div className="text-center py-8">
                <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-3">
                  <Wand2 className="h-5 w-5 text-primary" />
                </div>
                <h4 className="text-sm font-semibold font-display mb-1">AI Planner Ready</h4>
                <p className="text-[11px] text-muted-foreground leading-relaxed mb-4">
                  Add tasks then click "Generate AI Plan" for an optimized schedule based on your energy patterns.
                </p>
                <Button
                  onClick={generateAIPlan}
                  disabled={isGenerating || incompleteTasks.length === 0}
                  size="sm"
                  className="gap-2"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Generate Plan
                </Button>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
