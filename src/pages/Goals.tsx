import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Target, Plus, Brain, Sparkles, TrendingUp, BookOpen, Heart, Briefcase, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type GoalCategory = "life" | "career" | "learning" | "health";

interface Goal {
  id: string;
  title: string;
  category: GoalCategory;
  progress: number;
  aiInsight?: string;
}

const categoryConfig: Record<GoalCategory, { label: string; icon: typeof Target; color: string; bg: string }> = {
  life: { label: "Life", icon: Sparkles, color: "text-chief-amber", bg: "bg-chief-amber/10" },
  career: { label: "Career", icon: Briefcase, color: "text-chief-blue", bg: "bg-chief-blue/10" },
  learning: { label: "Learning", icon: BookOpen, color: "text-chief-purple", bg: "bg-chief-purple/10" },
  health: { label: "Health", icon: Heart, color: "text-chief-rose", bg: "bg-chief-rose/10" },
};

const initialGoals: Goal[] = [
  { id: "1", title: "Master AI & Machine Learning", category: "learning", progress: 45, aiInsight: "Dedicate 2h daily to reach intermediate level in 6 months." },
  { id: "2", title: "Get promoted to Senior Engineer", category: "career", progress: 60, aiInsight: "Focus on leadership projects to strengthen your case." },
  { id: "3", title: "Run a half marathon", category: "health", progress: 30, aiInsight: "Current pace: 40% completion. Increase training frequency." },
  { id: "4", title: "Build a side project portfolio", category: "life", progress: 25, aiInsight: "Start with one project. Ship fast, iterate later." },
];

export default function Goals() {
  const [goals, setGoals] = useState<Goal[]>(initialGoals);
  const [activeCategory, setActiveCategory] = useState<GoalCategory | "all">("all");
  const [showAdd, setShowAdd] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState<GoalCategory>("learning");

  const filtered = activeCategory === "all" ? goals : goals.filter((g) => g.category === activeCategory);

  const addGoal = () => {
    if (!newTitle.trim()) return;
    setGoals((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        title: newTitle,
        category: newCategory,
        progress: 0,
        aiInsight: "New goal added. AI will analyze and provide insights soon.",
      },
    ]);
    setNewTitle("");
    setShowAdd(false);
  };

  return (
    <div className="p-6 lg:p-8 max-w-5xl mx-auto space-y-6">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Goals</h1>
          <p className="text-sm text-muted-foreground mt-1">AI-analyzed priorities for your life strategy.</p>
        </div>
        <Button onClick={() => setShowAdd(!showAdd)} size="sm" className="gap-1.5">
          <Plus className="h-3.5 w-3.5" /> Add Goal
        </Button>
      </motion.div>

      <AnimatePresence>
        {showAdd && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="glass-card rounded-xl overflow-hidden"
          >
            <div className="p-5 space-y-3">
              <Input
                placeholder="What's your goal?"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addGoal()}
                className="bg-secondary/50 border-border/50"
              />
              <div className="flex gap-2 flex-wrap">
                {(Object.keys(categoryConfig) as GoalCategory[]).map((cat) => {
                  const cfg = categoryConfig[cat];
                  return (
                    <button
                      key={cat}
                      onClick={() => setNewCategory(cat)}
                      className={`text-xs px-3 py-1.5 rounded-full transition-all ${
                        newCategory === cat
                          ? `${cfg.bg} ${cfg.color} font-medium`
                          : "bg-secondary/40 text-muted-foreground hover:bg-secondary"
                      }`}
                    >
                      {cfg.label}
                    </button>
                  );
                })}
              </div>
              <div className="flex gap-2">
                <Button size="sm" onClick={addGoal}>Save Goal</Button>
                <Button size="sm" variant="ghost" onClick={() => setShowAdd(false)}>Cancel</Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Category Filter */}
      <div className="flex gap-2">
        <button
          onClick={() => setActiveCategory("all")}
          className={`text-xs px-3 py-1.5 rounded-full transition-all ${
            activeCategory === "all" ? "bg-primary/10 text-primary font-medium" : "bg-secondary/40 text-muted-foreground hover:bg-secondary"
          }`}
        >
          All
        </button>
        {(Object.keys(categoryConfig) as GoalCategory[]).map((cat) => {
          const cfg = categoryConfig[cat];
          return (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`text-xs px-3 py-1.5 rounded-full transition-all ${
                activeCategory === cat
                  ? `${cfg.bg} ${cfg.color} font-medium`
                  : "bg-secondary/40 text-muted-foreground hover:bg-secondary"
              }`}
            >
              {cfg.label}
            </button>
          );
        })}
      </div>

      {/* Goals List */}
      <div className="space-y-3">
        {filtered.map((goal, i) => {
          const cfg = categoryConfig[goal.category];
          return (
            <motion.div
              key={goal.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="glass-card rounded-xl p-5"
            >
              <div className="flex items-start gap-4">
                <div className={`h-9 w-9 rounded-lg ${cfg.bg} flex items-center justify-center flex-shrink-0 mt-0.5`}>
                  <cfg.icon className={`h-4 w-4 ${cfg.color}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="text-sm font-semibold text-foreground">{goal.title}</h3>
                    <span className={`text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full ${cfg.bg} ${cfg.color}`}>
                      {cfg.label}
                    </span>
                  </div>
                  {/* Progress Bar */}
                  <div className="flex items-center gap-3 mt-3">
                    <div className="flex-1 h-1.5 bg-secondary rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${goal.progress}%` }}
                        transition={{ duration: 0.8, ease: "easeOut" }}
                        className="h-full rounded-full"
                        style={{ background: "var(--gradient-primary)" }}
                      />
                    </div>
                    <span className="text-xs font-mono text-muted-foreground">{goal.progress}%</span>
                  </div>
                  {/* AI Insight */}
                  {goal.aiInsight && (
                    <div className="mt-3 p-2.5 rounded-lg bg-primary/5 border border-primary/10">
                      <div className="flex items-center gap-1.5 mb-1">
                        <Brain className="h-3 w-3 text-primary" />
                        <span className="text-[10px] text-primary font-medium uppercase tracking-wider">AI Insight</span>
                      </div>
                      <p className="text-xs text-muted-foreground">{goal.aiInsight}</p>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
