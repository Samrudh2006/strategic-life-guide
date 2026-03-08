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
import { useChiefAI } from "@/hooks/useChiefAI";

interface Task {
  id: string;
  title: string;
  done: boolean;
  priority: "high" | "medium" | "low";
  time?: string;
  estimatedMinutes?: number;
}

const initialTasks: Task[] = [
  { id: "1", title: "Finish Python project", done: false, priority: "high", time: "9:00 AM", estimatedMinutes: 120 },
  { id: "2", title: "Call mentor", done: false, priority: "medium", time: "11:00 AM", estimatedMinutes: 30 },
  { id: "3", title: "Watch AI lecture", done: true, priority: "high", time: "2:00 PM", estimatedMinutes: 60 },
  { id: "4", title: "Exercise", done: false, priority: "low", time: "5:00 PM", estimatedMinutes: 45 },
  { id: "5", title: "Review code PR", done: false, priority: "medium", time: "3:30 PM", estimatedMinutes: 30 },
];

export default function DailyPlanner() {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [newTask, setNewTask] = useState("");
  const [aiAnalysis, setAiAnalysis] = useState<any | null>(null);
  const [schedule, setSchedule] = useState<any | null>(null);
  const { isLoading, analyzePriorities, createSchedule } = useChiefAI();

  const toggleTask = (id: string) =>
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));

  const removeTask = (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
    setAiAnalysis(null);
    setSchedule(null);
  };

  const addTask = () => {
    if (!newTask.trim()) return;
    setTasks((prev) => [
      ...prev,
      { id: Date.now().toString(), title: newTask, done: false, priority: "medium" },
    ]);
    setNewTask("");
    setAiAnalysis(null);
    setSchedule(null);
  };

  const handleAnalyze = async () => {
    const incompleteTasks = tasks.filter((t) => !t.done).map((t) => t.title);
    if (incompleteTasks.length === 0) return;

    const result = await analyzePriorities(incompleteTasks);
    if (result) {
      setAiAnalysis(result);
    }
  };

  const handleCreateSchedule = async () => {
    const incompleteTasks = tasks.filter((t) => !t.done);
    if (incompleteTasks.length === 0) return;

    const result = await createSchedule(
      incompleteTasks.map((t) => ({ title: t.title, estimatedMinutes: t.estimatedMinutes }))
    );
    if (result) {
      setSchedule(result);
    }
  };

  const completedCount = tasks.filter((t) => t.done).length;
  const isOverloaded = tasks.filter((t) => !t.done).length > 5;

  return (
    <div className="p-6 lg:p-8 max-w-6xl mx-auto space-y-6">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Daily Planner</h1>
            <p className="text-sm text-muted-foreground mt-1">
              {completedCount}/{tasks.length} tasks completed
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
        <Button onClick={addTask} size="icon" className="flex-shrink-0">
          <Plus className="h-4 w-4" />
        </Button>
      </div>

      {/* AI Actions */}
      <div className="flex gap-2">
        <Button
          onClick={handleAnalyze}
          disabled={isLoading || tasks.filter((t) => !t.done).length === 0}
          className="gap-2 bg-primary hover:bg-primary/90"
        >
          {isLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Brain className="h-4 w-4" />
          )}
          Analyze Priorities
        </Button>
        <Button
          onClick={handleCreateSchedule}
          disabled={isLoading || tasks.filter((t) => !t.done).length === 0}
          variant="outline"
          className="gap-2"
        >
          {isLoading ? (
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
          <AnimatePresence>
            {tasks.map((task) => (
              <motion.div
                key={task.id}
                layout
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                className={`flex items-center gap-3 p-3 rounded-lg transition-all group ${
                  task.done ? "bg-secondary/20" : "glass-card"
                }`}
              >
                <button onClick={() => toggleTask(task.id)}>
                  {task.done ? (
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                  ) : (
                    <Circle className="h-4 w-4 text-muted-foreground" />
                  )}
                </button>
                <span className={`flex-1 text-sm ${task.done ? "line-through text-muted-foreground" : "text-foreground"}`}>
                  {task.title}
                </span>
                <span className={`text-[10px] uppercase tracking-wider font-medium px-2 py-0.5 rounded-full ${
                  task.priority === "high"
                    ? "bg-chief-rose/10 text-chief-rose"
                    : task.priority === "medium"
                    ? "bg-chief-amber/10 text-chief-amber"
                    : "bg-muted text-muted-foreground"
                }`}>
                  {task.priority}
                </span>
                {task.time && (
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {task.time}
                  </span>
                )}
                <button
                  onClick={() => removeTask(task.id)}
                  className="opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Trash2 className="h-3.5 w-3.5 text-muted-foreground hover:text-destructive" />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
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
                      <span className="text-xs font-mono text-muted-foreground">
                        #{i + 1}
                      </span>
                      <span
                        className={`text-[10px] uppercase tracking-wider font-medium px-2 py-0.5 rounded-full ${
                          p.impact === "high"
                            ? "bg-chief-rose/10 text-chief-rose"
                            : p.impact === "medium"
                            ? "bg-chief-amber/10 text-chief-amber"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {p.impact} impact
                      </span>
                    </div>
                    <p className="text-sm font-medium">{p.task}</p>
                    <p className="text-xs text-muted-foreground mt-1">{p.reason}</p>
                  </div>
                ))}
              </div>

              {/* Warnings */}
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

              {/* Strategic Advice */}
              <div className="p-3 rounded-lg bg-primary/5 border border-primary/10">
                <p className="text-xs text-muted-foreground">
                  <span className="text-primary font-medium">Chief Advice:</span>{" "}
                  {aiAnalysis.strategicAdvice}
                </p>
              </div>

              {/* Goal Alignment */}
              {aiAnalysis.goalAlignment && (
                <div className="p-3 rounded-lg bg-secondary/30">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium">Goal Alignment</span>
                    <span className="text-sm font-bold text-primary">
                      {aiAnalysis.goalAlignment.score}%
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {aiAnalysis.goalAlignment.feedback}
                  </p>
                </div>
              )}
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
                    <span className="text-[10px] text-muted-foreground">
                      {item.duration}
                    </span>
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

          {/* Default state */}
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
