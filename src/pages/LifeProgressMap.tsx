import { motion } from "framer-motion";
import { Map, Target, Star, ChevronRight, Loader2, Sparkles, Brain } from "lucide-react";
import { useGoals } from "@/hooks/useGoals";
import { useTasks } from "@/hooks/useTasks";
import { useFocusSessions } from "@/hooks/useFocusSessions";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useChiefAI } from "@/hooks/useChiefAI";

const levelConfig = [
  { name: "Beginner", min: 0, max: 20, color: "text-muted-foreground", bg: "bg-secondary/50", ring: "border-secondary" },
  { name: "Novice", min: 21, max: 40, color: "text-chief-blue", bg: "bg-chief-blue/10", ring: "border-chief-blue/30" },
  { name: "Intermediate", min: 41, max: 60, color: "text-chief-amber", bg: "bg-chief-amber/10", ring: "border-chief-amber/30" },
  { name: "Advanced", min: 61, max: 80, color: "text-chief-purple", bg: "bg-chief-purple/10", ring: "border-chief-purple/30" },
  { name: "Expert", min: 81, max: 100, color: "text-primary", bg: "bg-primary/10", ring: "border-primary/30" },
];

function getLevel(progress: number) {
  return levelConfig.find((l) => progress >= l.min && progress <= l.max) || levelConfig[0];
}

function getLevelIndex(progress: number) {
  return levelConfig.findIndex((l) => progress >= l.min && progress <= l.max);
}

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.08, duration: 0.4 },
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
        <h1 className="text-2xl font-bold text-foreground">Life Progress Map</h1>
        <p className="text-sm text-muted-foreground mt-1">Visual roadmap of your skill and goal progression.</p>
      </motion.div>

      {/* Overall Level */}
      <motion.div custom={0} variants={fadeUp} initial="hidden" animate="visible" className="glass-card rounded-xl p-6 glow-border">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1">Overall Level</p>
            <h2 className={`text-3xl font-bold ${overallLevel.color}`}>{overallLevel.name}</h2>
            <p className="text-sm text-muted-foreground mt-1">{overallProgress}% life progress across {goals?.length || 0} goals</p>
          </div>
          <div className="relative h-20 w-20">
            <svg viewBox="0 0 88 88" className="-rotate-90 w-full h-full">
              <circle cx="44" cy="44" r="36" fill="none" stroke="hsl(var(--secondary))" strokeWidth="6" />
              <motion.circle
                cx="44" cy="44" r="36" fill="none" stroke="hsl(var(--primary))" strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={2 * Math.PI * 36}
                initial={{ strokeDashoffset: 2 * Math.PI * 36 }}
                animate={{ strokeDashoffset: 2 * Math.PI * 36 * (1 - overallProgress / 100) }}
                transition={{ duration: 1.5, ease: "easeOut" }}
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <Star className={`h-6 w-6 ${overallLevel.color}`} />
            </div>
          </div>
        </div>

        {/* Level Progress Bar */}
        <div className="mt-6">
          <div className="flex justify-between mb-2">
            {levelConfig.map((l, i) => (
              <div key={l.name} className="flex flex-col items-center">
                <div className={`h-3 w-3 rounded-full border-2 ${
                  getLevelIndex(overallProgress) >= i ? "bg-primary border-primary" : `border-secondary bg-transparent`
                }`} />
                <span className={`text-[9px] mt-1 ${getLevelIndex(overallProgress) >= i ? "text-foreground" : "text-muted-foreground"}`}>
                  {l.name}
                </span>
              </div>
            ))}
          </div>
          <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${overallProgress}%` }}
              transition={{ duration: 1.2, ease: "easeOut" }}
              className="h-full rounded-full"
              style={{ background: "var(--gradient-primary)" }}
            />
          </div>
        </div>
      </motion.div>

      {/* Goal Roadmaps */}
      <div className="space-y-3">
        {goalStats.length === 0 ? (
          <div className="glass-card rounded-xl p-8 text-center">
            <Map className="h-8 w-8 text-muted-foreground mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">Add goals to see your Life Progress Map.</p>
          </div>
        ) : (
          goalStats.map((goal, i) => (
            <motion.div
              key={goal.id}
              custom={i + 1}
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              className={`glass-card rounded-xl p-5 border-l-2 ${goal.level.ring}`}
            >
              <div className="flex items-start gap-4">
                <div className={`h-10 w-10 rounded-lg ${goal.level.bg} flex items-center justify-center flex-shrink-0`}>
                  <Target className={`h-5 w-5 ${goal.level.color}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="text-sm font-semibold text-foreground">{goal.title}</h3>
                    <span className={`text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full ${goal.level.bg} ${goal.level.color} font-medium`}>
                      {goal.level.name}
                    </span>
                  </div>

                  {/* Mini Roadmap */}
                  <div className="flex items-center gap-1 my-3">
                    {levelConfig.map((l, li) => (
                      <div key={l.name} className="flex items-center">
                        <div className={`h-2 w-2 rounded-full ${goal.levelIndex >= li ? "bg-primary" : "bg-secondary"}`} />
                        {li < levelConfig.length - 1 && (
                          <div className={`h-0.5 w-6 ${goal.levelIndex > li ? "bg-primary" : "bg-secondary"}`} />
                        )}
                      </div>
                    ))}
                    <span className="text-xs text-muted-foreground ml-2">{goal.progress}%</span>
                  </div>

                  {/* Stats row */}
                  <div className="flex gap-4 text-[11px] text-muted-foreground">
                    <span>{goal.completedTasksCount}/{goal.relatedTasksCount} tasks</span>
                    <span>{goal.focusHours}h focused</span>
                    <span className="capitalize">{goal.category}</span>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-3" />
              </div>
            </motion.div>
          ))
        )}
      </div>

      {/* AI Roadmap Advice */}
      <motion.div custom={goalStats.length + 2} variants={fadeUp} initial="hidden" animate="visible" className="glass-card rounded-xl p-5">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Brain className="h-4 w-4 text-chief-amber" />
            <h2 className="text-sm font-semibold text-foreground">AI Strategic Roadmap</h2>
          </div>
          <Button variant="ghost" size="sm" onClick={fetchRoadmapAdvice} disabled={aiLoading} className="gap-1.5 text-xs">
            {aiLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Sparkles className="h-3 w-3" />}
            Analyze
          </Button>
        </div>
        {roadmapAdvice ? (
          <p className="text-xs text-muted-foreground leading-relaxed whitespace-pre-wrap">{roadmapAdvice}</p>
        ) : (
          <p className="text-xs text-muted-foreground">Click "Analyze" to get AI-powered progression advice.</p>
        )}
      </motion.div>
    </div>
  );
}
