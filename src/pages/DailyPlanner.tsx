import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Brain,
  CheckCircle2,
  Circle,
  Clock,
  AlertTriangle,
  Trash2,
  Sparkles,
  Loader2,
  Calendar,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useTasks, useCreateTask, useCompleteTask, useDeleteTask } from "@/hooks/useTasks";
import { useChiefAI } from "@/hooks/useChiefAI";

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
    createTask.mutate({
      title: newTask,
      priority: "medium",
      status: "pending",
      scheduled_date: today,
    });
    setNewTask("");
    setAiAnalysis(null);
    setSchedule(null);
  };

  const handleAnalyze = async () => {
    const incompleteTasks = tasks?.filter((t) => t.status !== "completed").map((t) => t.title) || [];
    if (incompleteTasks.length === 0) return;

    const result = await analyzePriorities(incompleteTasks);
    if (result) {
      setAiAnalysis(result);
    }
  };

  const handleCreateSchedule = async () => {
    const incompleteTasks = tasks?.filter((t) => t.status !== "completed") || [];
    if (incompleteTasks.length === 0) return;

    const result = await createSchedule(
      incompleteTasks.map((t) => ({ title: t.title, estimatedMinutes: t.estimated_minutes || undefined }))
    );
    if (result) {
      setSchedule(result);
    }
  };

  const incompleteTasks = tasks?.filter((t) => t.status !== "completed") || [];
  const completedTasks = tasks?.filter((t) => t.status === "completed") || [];
  const isOverloaded = incompleteTasks.length > 5;

  if (tasksLoading) {
    return (
      <div className="p-6 lg:p-8 flex items-center justify-center min-h-[50vh]">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 max-w-6xl mx-auto space-y-6">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Daily Planner</h1>
            <p className="text-sm text-muted-foreground mt-1">
              {completedTasks.length}/{tasks?.length || 0} tasks completed
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">
              {new Date().toLocaleDateString("en-US", {
                weekday: "long",
                month: "short",
                day: "numeric",
              })}
            </span>
          </div>
        </div>
      </motion.div>

      {/* Overload Warning */}
      {isOverloaded && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex items-center gap-3 p-3 rounded-xl bg-chief-amber/5 border border-chief-amber/20"
        >
          <AlertTriangle className="h-4 w-4 text-chief-amber flex-shrink-0" />
          <p className="text-xs text-chief-amber">
            Overload detected — you have too many pending tasks. Consider deferring low-priority items.
          </p>
        </motion.div>
      )}

      {/* Add Task */}
      <div className="flex gap-2">
        <Input
          placeholder="Add a task..."
          value={newTask}
          onChange={(e) => setNewTask(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addTask()}
          className="bg-secondary/50 border-border/50"
        />
        <Button onClick={addTask} size="icon" className="flex-shrink-0" disabled={createTask.isPending}>
          {createTask.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
        </Button>
      </div>

      {/* AI Actions */}
      <div className="flex gap-2">
        <Button
          onClick={handleAnalyze}
          disabled={aiLoading || incompleteTasks.length === 0}
          className="gap-2 bg-primary hover:bg-primary/90"
        >
          {aiLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Brain className="h-4 w-4" />
          )}
          Analyze Priorities
        </Button>
        <Button
          onClick={handleCreateSchedule}
          disabled={aiLoading || incompleteTasks.length === 0}
          variant="outline"
          className="gap-2"
        >
          {aiLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Sparkles className="h-4 w-4" />
          )}
          Create Schedule
        </Button>
      </div>

      <div className="grid lg:grid-cols-5 gap-6">
        {/* Task List */}
        <div className="lg:col-span-3 space-y-2">
          <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Tasks</h2>
          
          {tasks?.length === 0 && (
            <div className="glass-card rounded-xl p-8 text-center">
              <Clock className="h-8 w-8 text-muted-foreground mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">No tasks yet. Add your first task to get started!</p>
            </div>
          )}

          <AnimatePresence>
            {incompleteTasks.map((task) => (
              <motion.div
                key={task.id}
                layout
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                className="flex items-center gap-3 p-3 rounded-lg glass-card group"
              >
                <button onClick={() => completeTask.mutate({ id: task.id, completed: true })}>
                  <Circle className="h-4 w-4 text-muted-foreground hover:text-primary transition-colors" />
                </button>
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
                {task.estimated_minutes && (
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {task.estimated_minutes}m
                  </span>
                )}
                <button
                  onClick={() => deleteTask.mutate(task.id)}
                  className="opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Trash2 className="h-3.5 w-3.5 text-muted-foreground hover:text-destructive" />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Completed Tasks */}
          {completedTasks.length > 0 && (
            <div className="mt-4">
              <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                Completed ({completedTasks.length})
              </h2>
              {completedTasks.map((task) => (
                <motion.div
                  key={task.id}
                  className="flex items-center gap-3 p-3 rounded-lg bg-secondary/20 group mb-2"
                >
                  <button onClick={() => completeTask.mutate({ id: task.id, completed: false })}>
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                  </button>
                  <span className="flex-1 text-sm text-muted-foreground line-through">{task.title}</span>
                  <button
                    onClick={() => deleteTask.mutate(task.id)}
                    className="opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Trash2 className="h-3.5 w-3.5 text-muted-foreground hover:text-destructive" />
                  </button>
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* AI Analysis Panel */}
        <div className="lg:col-span-2 space-y-4">
          {/* AI Priorities */}
          {aiAnalysis && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-card rounded-xl p-5 space-y-4"
            >
              <div className="flex items-center gap-2">
                <Brain className="h-4 w-4 text-chief-amber" />
                <h3 className="text-sm font-semibold">Top Priorities</h3>
              </div>
              <div className="space-y-3">
                {aiAnalysis.topPriorities?.map((p: any, i: number) => (
                  <div key={i} className="p-3 rounded-lg bg-secondary/40">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-mono text-muted-foreground">#{i + 1}</span>
                      <span className={`text-[10px] uppercase tracking-wider font-medium px-2 py-0.5 rounded-full ${
                        p.impact === "high"
                          ? "bg-chief-rose/10 text-chief-rose"
                          : p.impact === "medium"
                          ? "bg-chief-amber/10 text-chief-amber"
                          : "bg-muted text-muted-foreground"
                      }`}>
                        {p.impact} impact
                      </span>
                    </div>
                    <p className="text-sm font-medium">{p.task}</p>
                    <p className="text-xs text-muted-foreground mt-1">{p.reason}</p>
                  </div>
                ))}
              </div>

              {aiAnalysis.warnings?.length > 0 && (
                <div className="p-3 rounded-lg bg-chief-amber/10 border border-chief-amber/20">
                  <div className="flex items-center gap-2 mb-2">
                    <AlertTriangle className="h-4 w-4 text-chief-amber" />
                    <span className="text-xs font-medium text-chief-amber">Warnings</span>
                  </div>
                  <ul className="space-y-1">
                    {aiAnalysis.warnings.map((w: string, i: number) => (
                      <li key={i} className="text-xs text-muted-foreground">• {w}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="p-3 rounded-lg bg-primary/5 border border-primary/10">
                <p className="text-xs text-muted-foreground">
                  <span className="text-primary font-medium">Chief Advice:</span>{" "}
                  {aiAnalysis.strategicAdvice}
                </p>
              </div>
            </motion.div>
          )}

          {/* AI Schedule */}
          {schedule && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-card rounded-xl p-5 space-y-4"
            >
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-chief-purple" />
                <h3 className="text-sm font-semibold">Optimized Schedule</h3>
              </div>

              {schedule.overloadWarning && (
                <div className="p-2 rounded-lg bg-chief-rose/10 border border-chief-rose/20">
                  <p className="text-xs text-chief-rose flex items-center gap-2">
                    <AlertTriangle className="h-3 w-3" />
                    Schedule overload detected
                  </p>
                </div>
              )}

              <div className="space-y-2">
                {schedule.schedule?.map((item: any, i: number) => (
                  <div key={i} className="flex items-center gap-3 p-2 rounded-lg bg-secondary/30">
                    <span className="text-xs font-mono text-primary w-20 flex-shrink-0">
                      {item.timeBlock}
                    </span>
                    <span className="text-xs flex-1">{item.task}</span>
                    <span className="text-[10px] text-muted-foreground">{item.duration}</span>
                  </div>
                ))}
              </div>

              {schedule.adjustmentSuggestions?.length > 0 && (
                <div className="p-3 rounded-lg bg-secondary/30">
                  <p className="text-xs font-medium mb-2">Suggestions:</p>
                  <ul className="space-y-1">
                    {schedule.adjustmentSuggestions.map((s: string, i: number) => (
                      <li key={i} className="text-xs text-muted-foreground">• {s}</li>
                    ))}
                  </ul>
                </div>
              )}
            </motion.div>
          )}

          {!aiAnalysis && !schedule && (
            <div className="glass-card rounded-xl p-5">
              <div className="flex items-center gap-2 mb-3">
                <Brain className="h-4 w-4 text-primary" />
                <h2 className="text-sm font-semibold">AI Assistant</h2>
              </div>
              <p className="text-xs text-muted-foreground">
                Click "Analyze Priorities" to get AI-powered task prioritization, 
                or "Create Schedule" for an optimized daily plan.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
