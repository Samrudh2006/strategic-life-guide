import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus, Brain, CheckCircle2, Circle, Clock, AlertTriangle,
  Trash2, Sparkles, Loader2, Calendar, Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useTasks, useCreateTask, useCompleteTask, useDeleteTask } from "@/hooks/useTasks";
import { useChiefAI } from "@/hooks/useChiefAI";

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.06, duration: 0.5, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

export default function DailyPlanner() {
  const today = new Date().toISOString().split("T")[0];
  const { data: tasks, isLoading: tasksLoading } = useTasks();
  const createTask = useCreateTask();
  const completeTask = useCompleteTask();
  const deleteTask = useDeleteTask();
  const { isLoading: aiLoading, analyzePriorities, createSchedule } = useChiefAI();

  const [newTask, setNewTask] = useState("");
  const [aiAnalysis, setAiAnalysis] = useState<any | null>(null);
  const [schedule, setSchedule] = useState<any | null>(null);

  const addTask = () => {
    if (!newTask.trim()) return;
    createTask.mutate({ title: newTask, priority: "medium", status: "pending", scheduled_date: today });
    setNewTask("");
    setAiAnalysis(null);
    setSchedule(null);
  };

  const handleAnalyze = async () => {
    const incompleteTasks = tasks?.filter((t) => t.status !== "completed").map((t) => t.title) || [];
    if (incompleteTasks.length === 0) return;
    const result = await analyzePriorities(incompleteTasks);
    if (result) setAiAnalysis(result);
  };

  const handleCreateSchedule = async () => {
    const incomplete = tasks?.filter((t) => t.status !== "completed") || [];
    if (incomplete.length === 0) return;
    const result = await createSchedule(incomplete.map((t) => ({ title: t.title, estimatedMinutes: t.estimated_minutes || undefined })));
    if (result) setSchedule(result);
  };

  const incompleteTasks = tasks?.filter((t) => t.status !== "completed") || [];
  const completedTasks = tasks?.filter((t) => t.status === "completed") || [];
  const isOverloaded = incompleteTasks.length > 5;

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
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/15">
              <Zap className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold font-display text-foreground">Daily Planner</h1>
              <p className="text-xs text-muted-foreground mt-0.5">
                {completedTasks.length}/{tasks?.length || 0} tasks completed today
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-secondary/30 border border-border/30">
            <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="text-xs text-muted-foreground font-medium">
              {new Date().toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}
            </span>
          </div>
        </div>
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
              <span className="font-medium">Overload detected</span> — you have {incompleteTasks.length} pending tasks. Focus on high-impact items first.
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add Task */}
      <motion.div custom={0} variants={fadeUp} initial="hidden" animate="visible" className="flex gap-2">
        <div className="flex-1 relative">
          <Input
            placeholder="What needs to get done today?"
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addTask()}
            className="bg-secondary/30 border-border/40 h-11 pl-4 focus:border-primary/40 focus:shadow-[0_0_15px_-5px_hsl(var(--primary)/0.2)] transition-all duration-300"
          />
        </div>
        <motion.div whileTap={{ scale: 0.95 }}>
          <Button onClick={addTask} size="icon" className="h-11 w-11 shadow-[0_0_12px_-3px_hsl(var(--primary)/0.3)]" disabled={createTask.isPending}>
            {createTask.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
          </Button>
        </motion.div>
      </motion.div>

      {/* AI Actions */}
      <motion.div custom={1} variants={fadeUp} initial="hidden" animate="visible" className="flex gap-2">
        <Button onClick={handleAnalyze} disabled={aiLoading || incompleteTasks.length === 0} className="gap-2 bg-primary hover:bg-primary/90 shadow-[0_0_15px_-5px_hsl(var(--primary)/0.3)]">
          {aiLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Brain className="h-4 w-4" />}
          Analyze Priorities
        </Button>
        <Button onClick={handleCreateSchedule} disabled={aiLoading || incompleteTasks.length === 0} variant="outline" className="gap-2 border-border/50 hover:border-primary/30 hover:bg-primary/5">
          {aiLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
          Create Schedule
        </Button>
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
                <motion.button
                  whileHover={{ scale: 1.2 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => completeTask.mutate({ id: task.id, completed: true })}
                >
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
                <button
                  onClick={() => deleteTask.mutate(task.id)}
                  className="opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                >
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

        {/* AI Panels */}
        <div className="lg:col-span-2 space-y-4">
          {aiAnalysis && (
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="glass-card rounded-xl p-5 space-y-4 glow-border">
              <div className="flex items-center gap-2">
                <Brain className="h-4 w-4 text-chief-amber" />
                <h3 className="text-sm font-semibold font-display">AI Top Priorities</h3>
              </div>
              <div className="space-y-3">
                {aiAnalysis.topPriorities?.map((p: any, i: number) => (
                  <motion.div key={i} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }} className="p-3 rounded-lg bg-secondary/30 border border-border/20">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[10px] font-mono text-primary">#{i + 1}</span>
                      <span className={`text-[9px] uppercase tracking-wider font-medium px-2 py-0.5 rounded-full ${
                        p.impact === "high" ? "bg-chief-rose/10 text-chief-rose" : p.impact === "medium" ? "bg-chief-amber/10 text-chief-amber" : "bg-muted text-muted-foreground"
                      }`}>{p.impact} impact</span>
                    </div>
                    <p className="text-sm font-medium">{p.task}</p>
                    <p className="text-[11px] text-muted-foreground mt-1">{p.reason}</p>
                  </motion.div>
                ))}
              </div>
              {aiAnalysis.warnings?.length > 0 && (
                <div className="p-3 rounded-lg bg-chief-amber/5 border border-chief-amber/15">
                  <div className="flex items-center gap-2 mb-1.5">
                    <AlertTriangle className="h-3.5 w-3.5 text-chief-amber" />
                    <span className="text-[10px] font-medium text-chief-amber uppercase tracking-wider">Warnings</span>
                  </div>
                  <ul className="space-y-1">{aiAnalysis.warnings.map((w: string, i: number) => <li key={i} className="text-[11px] text-muted-foreground">• {w}</li>)}</ul>
                </div>
              )}
              <div className="p-3 rounded-lg bg-primary/5 border border-primary/10">
                <p className="text-[11px] text-muted-foreground"><span className="text-primary font-medium">Chief Advice:</span> {aiAnalysis.strategicAdvice}</p>
              </div>
            </motion.div>
          )}

          {schedule && (
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="glass-card rounded-xl p-5 space-y-4">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-chief-purple" />
                <h3 className="text-sm font-semibold font-display">Optimized Schedule</h3>
              </div>
              {schedule.overloadWarning && (
                <div className="p-2.5 rounded-lg bg-chief-rose/5 border border-chief-rose/15">
                  <p className="text-[11px] text-chief-rose flex items-center gap-2"><AlertTriangle className="h-3 w-3" />Schedule overload detected</p>
                </div>
              )}
              <div className="space-y-1.5">
                {schedule.schedule?.map((item: any, i: number) => (
                  <div key={i} className="flex items-center gap-3 p-2.5 rounded-lg bg-secondary/20 border border-border/10">
                    <span className="text-[11px] font-mono text-primary w-16 flex-shrink-0">{item.timeBlock}</span>
                    <span className="text-xs flex-1 text-foreground">{item.task}</span>
                    <span className="text-[10px] text-muted-foreground font-mono">{item.duration}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {!aiAnalysis && !schedule && (
            <motion.div custom={2} variants={fadeUp} initial="hidden" animate="visible" className="glass-card rounded-xl p-6 text-center">
              <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-3">
                <Brain className="h-5 w-5 text-primary" />
              </div>
              <h3 className="text-sm font-semibold font-display mb-1">AI Assistant Ready</h3>
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                Add tasks then click "Analyze Priorities" for AI-powered insights or "Create Schedule" for an optimized plan.
              </p>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
