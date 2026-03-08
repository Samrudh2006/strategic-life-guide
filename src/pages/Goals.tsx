import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Target, Plus, Brain, Sparkles, TrendingUp, BookOpen, Heart, Briefcase, Rocket, DollarSign, Trash2, Loader2, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useGoals, useCreateGoal, useUpdateGoal, useDeleteGoal } from "@/hooks/useGoals";
import { useChiefAI } from "@/hooks/useChiefAI";

type GoalCategory = "life" | "career" | "learning" | "health" | "finance" | "startup";

const categoryConfig: Record<GoalCategory, { label: string; icon: typeof Target; color: string; bg: string; gradient: string }> = {
  life: { label: "Life", icon: Sparkles, color: "text-chief-amber", bg: "bg-chief-amber/10", gradient: "from-chief-amber/10" },
  career: { label: "Career", icon: Briefcase, color: "text-chief-blue", bg: "bg-chief-blue/10", gradient: "from-chief-blue/10" },
  learning: { label: "Learning", icon: BookOpen, color: "text-chief-purple", bg: "bg-chief-purple/10", gradient: "from-chief-purple/10" },
  health: { label: "Health", icon: Heart, color: "text-chief-rose", bg: "bg-chief-rose/10", gradient: "from-chief-rose/10" },
  finance: { label: "Finance", icon: DollarSign, color: "text-primary", bg: "bg-primary/10", gradient: "from-primary/10" },
  startup: { label: "Startup", icon: Rocket, color: "text-chief-cyan", bg: "bg-chief-cyan/10", gradient: "from-chief-cyan/10" },
};

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.06, duration: 0.5, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

export default function Goals() {
  const { data: goals, isLoading } = useGoals();
  const createGoal = useCreateGoal();
  const updateGoal = useUpdateGoal();
  const deleteGoal = useDeleteGoal();
  const { isLoading: aiLoading, getStrategicAdvice } = useChiefAI();

  const [activeCategory, setActiveCategory] = useState<GoalCategory | "all">("all");
  const [showAdd, setShowAdd] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState<GoalCategory>("learning");
  const [aiInsights, setAiInsights] = useState<Record<string, string>>({});

  const filtered = activeCategory === "all" ? goals : goals?.filter((g) => g.category === activeCategory);

  const addGoal = () => {
    if (!newTitle.trim()) return;
    createGoal.mutate({ title: newTitle, category: newCategory, progress: 0, priority: "medium" });
    setNewTitle("");
    setShowAdd(false);
  };

  const getAIInsight = async (goalId: string, goalTitle: string) => {
    setAiInsights((prev) => ({ ...prev, [goalId]: "Analyzing..." }));
    await getStrategicAdvice(
      `Give me a very brief strategic insight (1-2 sentences) for achieving this goal: "${goalTitle}". Focus on actionable advice.`,
      (chunk) => setAiInsights((prev) => ({ ...prev, [goalId]: (prev[goalId] === "Analyzing..." ? "" : prev[goalId]) + chunk }))
    );
  };

  if (isLoading) {
    return (
      <div className="p-6 lg:p-8 flex items-center justify-center min-h-[50vh]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
          <p className="text-xs text-muted-foreground">Loading goals...</p>
        </div>
      </div>
    );
  }

  const avgProgress = goals?.length ? Math.round(goals.reduce((a, g) => a + (g.progress || 0), 0) / goals.length) : 0;

  return (
    <div className="p-6 lg:p-8 max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-chief-purple/10 flex items-center justify-center border border-chief-purple/15">
            <Target className="h-5 w-5 text-chief-purple" />
          </div>
          <div>
            <h1 className="text-2xl font-bold font-display text-foreground">Life Goals</h1>
            <p className="text-xs text-muted-foreground mt-0.5">
              {goals?.length || 0} goals • {avgProgress}% average progress
            </p>
          </div>
        </div>
        <motion.div whileTap={{ scale: 0.95 }}>
          <Button onClick={() => setShowAdd(!showAdd)} size="sm" className="gap-1.5 shadow-[0_0_12px_-3px_hsl(var(--primary)/0.3)]">
            <Plus className="h-3.5 w-3.5" /> Add Goal
          </Button>
        </motion.div>
      </motion.div>

      {/* Add Goal Panel */}
      <AnimatePresence>
        {showAdd && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="glass-card rounded-xl overflow-hidden glow-border"
          >
            <div className="p-5 space-y-4">
              <Input
                placeholder="What's your goal? Be specific..."
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addGoal()}
                className="bg-secondary/20 border-border/40 h-11 focus:border-primary/40 transition-all"
                autoFocus
              />
              <div className="flex gap-2 flex-wrap">
                {(Object.keys(categoryConfig) as GoalCategory[]).map((cat) => {
                  const cfg = categoryConfig[cat];
                  return (
                    <motion.button
                      key={cat}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setNewCategory(cat)}
                      className={`text-xs px-3.5 py-2 rounded-lg flex items-center gap-1.5 transition-all duration-200 ${
                        newCategory === cat
                          ? `${cfg.bg} ${cfg.color} font-medium border border-current/20`
                          : "bg-secondary/30 text-muted-foreground hover:bg-secondary/50 border border-transparent"
                      }`}
                    >
                      <cfg.icon className="h-3 w-3" />
                      {cfg.label}
                    </motion.button>
                  );
                })}
              </div>
              <div className="flex gap-2">
                <Button size="sm" onClick={addGoal} disabled={createGoal.isPending || !newTitle.trim()} className="gap-1.5">
                  {createGoal.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <CheckCircle2 className="h-3.5 w-3.5" />}
                  Save Goal
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setShowAdd(false)}>Cancel</Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Category Filter */}
      <div className="flex gap-2 flex-wrap">
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={() => setActiveCategory("all")}
          className={`text-xs px-3.5 py-2 rounded-lg transition-all duration-200 ${
            activeCategory === "all" ? "bg-primary/10 text-primary font-medium border border-primary/20" : "bg-secondary/30 text-muted-foreground hover:bg-secondary/50 border border-transparent"
          }`}
        >
          All ({goals?.length || 0})
        </motion.button>
        {(Object.keys(categoryConfig) as GoalCategory[]).map((cat) => {
          const cfg = categoryConfig[cat];
          const count = goals?.filter((g) => g.category === cat).length || 0;
          if (count === 0) return null;
          return (
            <motion.button
              key={cat}
              whileTap={{ scale: 0.95 }}
              onClick={() => setActiveCategory(cat)}
              className={`text-xs px-3.5 py-2 rounded-lg transition-all duration-200 ${
                activeCategory === cat
                  ? `${cfg.bg} ${cfg.color} font-medium border border-current/20`
                  : "bg-secondary/30 text-muted-foreground hover:bg-secondary/50 border border-transparent"
              }`}
            >
              {cfg.label} ({count})
            </motion.button>
          );
        })}
      </div>

      {/* Goals List */}
      <div className="space-y-3">
        {filtered?.length === 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card rounded-xl p-10 text-center">
            <div className="h-14 w-14 rounded-2xl bg-secondary/50 flex items-center justify-center mx-auto mb-4">
              <Target className="h-7 w-7 text-muted-foreground" />
            </div>
            <p className="text-sm text-muted-foreground">No goals yet. Add your first goal to get started!</p>
          </motion.div>
        )}
        {filtered?.map((goal, i) => {
          const cfg = categoryConfig[goal.category as GoalCategory] || categoryConfig.life;
          return (
            <motion.div
              key={goal.id}
              custom={i}
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              className={`glass-card rounded-xl p-5 group hover:border-border/40 transition-all duration-300 relative overflow-hidden`}
            >
              {/* Subtle gradient accent */}
              <div className={`absolute inset-0 bg-gradient-to-r ${cfg.gradient} to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
              
              <div className="flex items-start gap-4 relative z-10">
                <div className={`h-10 w-10 rounded-xl ${cfg.bg} flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform duration-300`}>
                  <cfg.icon className={`h-5 w-5 ${cfg.color}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <div className="flex items-center gap-2 min-w-0">
                      <h3 className="text-sm font-semibold font-display text-foreground truncate">{goal.title}</h3>
                      <span className={`text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full ${cfg.bg} ${cfg.color} flex-shrink-0`}>
                        {cfg.label}
                      </span>
                    </div>
                    <button
                      onClick={() => deleteGoal.mutate(goal.id)}
                      className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-all flex-shrink-0"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Progress Bar */}
                  <div className="flex items-center gap-3 mt-3">
                    <div className="flex-1 h-2 bg-secondary rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${goal.progress}%` }}
                        transition={{ duration: 1, ease: "easeOut" }}
                        className="h-full rounded-full relative"
                        style={{ background: "var(--gradient-primary)" }}
                      >
                        {(goal.progress || 0) > 10 && (
                          <div className="absolute right-0 top-0 bottom-0 w-4 bg-gradient-to-r from-transparent to-white/20 rounded-r-full" />
                        )}
                      </motion.div>
                    </div>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={goal.progress}
                      onChange={(e) => updateGoal.mutate({ id: goal.id, progress: Math.min(100, Math.max(0, parseInt(e.target.value) || 0)) })}
                      className="w-12 text-xs font-mono text-muted-foreground bg-transparent text-right focus:text-foreground transition-colors"
                    />
                    <span className="text-xs text-muted-foreground">%</span>
                  </div>

                  {/* AI Insight */}
                  {aiInsights[goal.id] ? (
                    <motion.div
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-3 p-3 rounded-lg bg-primary/5 border border-primary/10"
                    >
                      <div className="flex items-center gap-1.5 mb-1">
                        <Brain className="h-3 w-3 text-primary" />
                        <span className="text-[10px] text-primary font-medium uppercase tracking-wider">AI Insight</span>
                      </div>
                      <p className="text-[11px] text-muted-foreground leading-relaxed">{aiInsights[goal.id]}</p>
                    </motion.div>
                  ) : (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => getAIInsight(goal.id, goal.title)}
                      disabled={aiLoading}
                      className="mt-2 gap-1.5 text-xs text-muted-foreground hover:text-primary"
                    >
                      <Sparkles className="h-3 w-3" />
                      Get AI Insight
                    </Button>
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
