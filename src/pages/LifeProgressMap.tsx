import { motion } from "framer-motion";
import { Map, Target, Star, ChevronRight, Loader2, Sparkles, Brain, Trophy, Zap } from "lucide-react";
import { useGoals } from "@/hooks/useGoals";
import { useTasks } from "@/hooks/useTasks";
import { useFocusSessions } from "@/hooks/useFocusSessions";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useChiefAI } from "@/hooks/useChiefAI";

const levelConfig = [
  { name: "Beginner", min: 0, max: 20, color: "text-muted-foreground", bg: "bg-secondary/50", ring: "border-secondary", glow: "" },
  { name: "Novice", min: 21, max: 40, color: "text-chief-blue", bg: "bg-chief-blue/10", ring: "border-chief-blue/30", glow: "shadow-[0_0_10px_-5px_hsl(var(--chief-blue)/0.2)]" },
  { name: "Intermediate", min: 41, max: 60, color: "text-chief-amber", bg: "bg-chief-amber/10", ring: "border-chief-amber/30", glow: "shadow-[0_0_10px_-5px_hsl(var(--chief-amber)/0.2)]" },
  { name: "Advanced", min: 61, max: 80, color: "text-chief-purple", bg: "bg-chief-purple/10", ring: "border-chief-purple/30", glow: "shadow-[0_0_10px_-5px_hsl(var(--chief-purple)/0.2)]" },
  { name: "Expert", min: 81, max: 100, color: "text-primary", bg: "bg-primary/10", ring: "border-primary/30", glow: "shadow-[0_0_15px_-5px_hsl(var(--primary)/0.3)]" },
];

function getLevel(progress: number) {
  return levelConfig.find((l) => progress >= l.min && progress <= l.max) || levelConfig[0];
}

function getLevelIndex(progress: number) {
  return levelConfig.findIndex((l) => progress >= l.min && progress <= l.max);
}

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.08, duration: 0.5, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

export default function LifeProgressMap() {
  const { data: goals, isLoading } = useGoals();
  const { data: tasks } = useTasks();
  const { data: sessions } = useFocusSessions(30);
  const { getStrategicAdvice, isLoading: aiLoading } = useChiefAI();
  const [roadmapAdvice, setRoadmapAdvice] = useState("");

  const goalStats = goals?.map((goal) => {
    const relatedTasks = tasks?.filter((t) => t.goal_id === goal.id) || [];
    const completedTasks = relatedTasks.filter((t) => t.status === "completed");
    const focusMinutes = sessions?.filter((s) => relatedTasks.some((t) => t.id === s.task_id))
      .reduce((a, s) => a + s.duration_minutes, 0) || 0;
    return {
      ...goal,
      level: getLevel(goal.progress || 0),
      levelIndex: getLevelIndex(goal.progress || 0),
      relatedTasksCount: relatedTasks.length,
      completedTasksCount: completedTasks.length,
      focusHours: (focusMinutes / 60).toFixed(1),
    };
  }) || [];

  const overallProgress = goals?.length
    ? Math.round(goals.reduce((a, g) => a + (g.progress || 0), 0) / goals.length)
    : 0;
  const overallLevel = getLevel(overallProgress);

  const fetchRoadmapAdvice = async () => {
    setRoadmapAdvice("");
    const goalsText = goalStats.map((g) => `${g.title} (${g.progress}%, ${g.level.name})`).join(", ");
    await getStrategicAdvice(
      `Based on my life goals and progress: ${goalsText || "No goals yet"}. Overall level: ${overallLevel.name} (${overallProgress}%). Give me a 3-4 sentence strategic roadmap for leveling up. Focus on what to prioritize next.`,
      (chunk) => setRoadmapAdvice((prev) => prev + chunk)
    );
  };

  if (isLoading) {
    return (
      <div className="p-6 lg:p-8 flex items-center justify-center min-h-[50vh]">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 max-w-5xl mx-auto space-y-6">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <h1 className="text-2xl font-bold font-display text-foreground">Life Progress Map</h1>
        <p className="text-sm text-muted-foreground mt-1">Visual roadmap of your skill and goal progression.</p>
      </motion.div>

      {/* Overall Level Hero */}
      <motion.div custom={0} variants={fadeUp} initial="hidden" animate="visible" className="glass-card rounded-xl p-7 glow-border relative overflow-hidden">
        <div className="absolute top-0 right-0 w-48 h-48 bg-primary/5 rounded-full blur-[80px] pointer-events-none" />
        <div className="flex items-center justify-between relative z-10">
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-[0.2em] mb-2">Overall Level</p>
            <h2 className={`text-4xl font-bold font-display ${overallLevel.color}`}>{overallLevel.name}</h2>
            <p className="text-sm text-muted-foreground mt-2">{overallProgress}% life progress across {goals?.length || 0} goals</p>
          </div>
          <div className="relative h-24 w-24">
            <svg viewBox="0 0 100 100" className="-rotate-90 w-full h-full">
              <circle cx="50" cy="50" r="42" fill="none" stroke="hsl(var(--secondary))" strokeWidth="6" />
              <motion.circle
                cx="50" cy="50" r="42" fill="none" stroke="hsl(var(--primary))" strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={2 * Math.PI * 42}
                initial={{ strokeDashoffset: 2 * Math.PI * 42 }}
                animate={{ strokeDashoffset: 2 * Math.PI * 42 * (1 - overallProgress / 100) }}
                transition={{ duration: 1.5, ease: "easeOut" }}
                style={{ filter: "drop-shadow(0 0 8px hsl(var(--primary) / 0.3))" }}
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <Trophy className={`h-7 w-7 ${overallLevel.color}`} />
            </div>
          </div>
        </div>

        {/* Level Progress Steps */}
        <div className="mt-8 relative z-10">
          <div className="flex justify-between mb-3">
            {levelConfig.map((l, i) => (
              <motion.div
                key={l.name}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.3 + i * 0.1 }}
                className="flex flex-col items-center"
              >
                <div className={`h-4 w-4 rounded-full border-2 transition-all duration-500 ${
                  getLevelIndex(overallProgress) >= i
                    ? "bg-primary border-primary shadow-[0_0_8px_-2px_hsl(var(--primary)/0.4)]"
                    : "border-secondary bg-transparent"
                }`} />
                <span className={`text-[9px] mt-1.5 font-medium ${
                  getLevelIndex(overallProgress) >= i ? "text-foreground" : "text-muted-foreground/50"
                }`}>
                  {l.name}
                </span>
              </motion.div>
            ))}
          </div>
          <div className="h-2 bg-secondary rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${overallProgress}%` }}
              transition={{ duration: 1.5, ease: "easeOut" }}
              className="h-full rounded-full"
              style={{ background: "var(--gradient-primary)" }}
            />
          </div>
        </div>
      </motion.div>

      {/* Goal Roadmaps */}
      <div className="space-y-3">
        {goalStats.length === 0 ? (
          <motion.div custom={1} variants={fadeUp} initial="hidden" animate="visible" className="glass-card rounded-xl p-10 text-center">
            <Map className="h-10 w-10 text-muted-foreground mx-auto mb-4" />
            <p className="text-sm text-muted-foreground">Add goals to see your Life Progress Map.</p>
          </motion.div>
        ) : (
          goalStats.map((goal, i) => (
            <motion.div
              key={goal.id}
              custom={i + 1}
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              className={`glass-card rounded-xl p-5 border-l-3 ${goal.level.ring} ${goal.level.glow} hover:border-l-primary/40 transition-all duration-500 group`}
            >
              <div className="flex items-start gap-4">
                <div className={`h-11 w-11 rounded-xl ${goal.level.bg} flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform duration-300`}>
                  <Target className={`h-5 w-5 ${goal.level.color}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="text-sm font-semibold font-display text-foreground">{goal.title}</h3>
                    <span className={`text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded-full ${goal.level.bg} ${goal.level.color} font-medium`}>
                      {goal.level.name}
                    </span>
                  </div>

                  {/* Mini Roadmap */}
                  <div className="flex items-center gap-1 my-3">
                    {levelConfig.map((l, li) => (
                      <div key={l.name} className="flex items-center">
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ delay: 0.3 + li * 0.06 }}
                          className={`h-2.5 w-2.5 rounded-full transition-all ${
                            goal.levelIndex >= li ? "bg-primary shadow-[0_0_5px_hsl(var(--primary)/0.3)]" : "bg-secondary"
                          }`}
                        />
                        {li < levelConfig.length - 1 && (
                          <div className={`h-0.5 w-7 ${goal.levelIndex > li ? "bg-primary" : "bg-secondary"}`} />
                        )}
                      </div>
                    ))}
                    <span className="text-xs text-muted-foreground ml-2 font-mono">{goal.progress}%</span>
                  </div>

                  {/* Stats */}
                  <div className="flex gap-4 text-[11px] text-muted-foreground">
                    <span className="flex items-center gap-1"><Zap className="h-3 w-3" />{goal.completedTasksCount}/{goal.relatedTasksCount} tasks</span>
                    <span>{goal.focusHours}h focused</span>
                    <span className="capitalize">{goal.category}</span>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-3 group-hover:text-primary group-hover:translate-x-1 transition-all duration-300" />
              </div>
            </motion.div>
          ))
        )}
      </div>

      {/* AI Roadmap Advice */}
      <motion.div custom={goalStats.length + 2} variants={fadeUp} initial="hidden" animate="visible" className="glass-card rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Brain className="h-4 w-4 text-chief-amber" />
            <h2 className="text-sm font-semibold font-display text-foreground">AI Strategic Roadmap</h2>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={fetchRoadmapAdvice}
            disabled={aiLoading}
            className="gap-1.5 text-xs hover:bg-chief-amber/10 hover:text-chief-amber"
          >
            {aiLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Sparkles className="h-3 w-3" />}
            Analyze
          </Button>
        </div>
        {roadmapAdvice ? (
          <div className="p-4 rounded-lg bg-chief-amber/5 border border-chief-amber/10">
            <p className="text-xs text-muted-foreground leading-relaxed whitespace-pre-wrap">{roadmapAdvice}</p>
          </div>
        ) : (
          <p className="text-xs text-muted-foreground">Click "Analyze" to get AI-powered progression advice based on your goal data.</p>
        )}
      </motion.div>
    </div>
  );
}
