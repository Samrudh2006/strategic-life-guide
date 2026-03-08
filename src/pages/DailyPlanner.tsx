import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Brain, CheckCircle2, Circle, Clock, AlertTriangle, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface Task {
  id: string;
  title: string;
  done: boolean;
  priority: "high" | "medium" | "low";
  time?: string;
}

const initialTasks: Task[] = [
  { id: "1", title: "Finish Python project", done: false, priority: "high", time: "9:00 AM" },
  { id: "2", title: "Call mentor", done: false, priority: "medium", time: "11:00 AM" },
  { id: "3", title: "Watch AI lecture", done: true, priority: "high", time: "2:00 PM" },
  { id: "4", title: "Exercise", done: false, priority: "low", time: "5:00 PM" },
  { id: "5", title: "Review code PR", done: false, priority: "medium", time: "3:30 PM" },
];

const aiSchedule = [
  { period: "Morning", tasks: ["Finish Python project", "Call mentor"], note: "Deep work first" },
  { period: "Afternoon", tasks: ["Watch AI lecture", "Review code PR"], note: "Learning & review" },
  { period: "Evening", tasks: ["Exercise"], note: "Recovery & health" },
];

export default function DailyPlanner() {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [newTask, setNewTask] = useState("");

  const toggleTask = (id: string) =>
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));

  const removeTask = (id: string) =>
    setTasks((prev) => prev.filter((t) => t.id !== id));

  const addTask = () => {
    if (!newTask.trim()) return;
    setTasks((prev) => [
      ...prev,
      { id: Date.now().toString(), title: newTask, done: false, priority: "medium" },
    ]);
    setNewTask("");
  };

  const completedCount = tasks.filter((t) => t.done).length;
  const isOverloaded = tasks.filter((t) => !t.done).length > 5;

  return (
    <div className="p-6 lg:p-8 max-w-5xl mx-auto space-y-6">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <h1 className="text-2xl font-bold text-foreground">Daily Planner</h1>
        <p className="text-sm text-muted-foreground mt-1">
          {completedCount}/{tasks.length} tasks completed
        </p>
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

        {/* AI Schedule */}
        <div className="lg:col-span-2">
          <div className="glass-card rounded-xl p-5 sticky top-20">
            <div className="flex items-center gap-2 mb-4">
              <Brain className="h-4 w-4 text-primary" />
              <h2 className="text-sm font-semibold text-foreground">AI Suggested Schedule</h2>
            </div>
            <div className="space-y-4">
              {aiSchedule.map((block) => (
                <div key={block.period}>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs font-semibold text-primary">{block.period}</span>
                    <span className="text-[10px] text-muted-foreground">— {block.note}</span>
                  </div>
                  <div className="space-y-1.5 ml-3 border-l border-border/50 pl-3">
                    {block.tasks.map((t) => (
                      <p key={t} className="text-xs text-muted-foreground">{t}</p>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
