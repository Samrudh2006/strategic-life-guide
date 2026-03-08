import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Heart, Briefcase, Users, DollarSign, Sparkles, Brain,
  TrendingUp, Loader2, RefreshCw, ChevronUp, ChevronDown, Minus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { useAuth } from "@/hooks/useAuth";
import { useGoals } from "@/hooks/useGoals";
import { useTasks } from "@/hooks/useTasks";
import { useHabits } from "@/hooks/useHabits";
import { useFocusStats } from "@/hooks/useFocusSessions";
import { useChiefAI } from "@/hooks/useChiefAI";
import { supabase } from "@/integrations/supabase/client";

const DIMENSIONS = [
  { key: "health", label: "Health", icon: Heart, color: "hsl(var(--primary))", accent: "text-primary", bg: "bg-primary/10" },
  { key: "career", label: "Career", icon: Briefcase, color: "hsl(var(--chief-blue))", accent: "text-chief-blue", bg: "bg-chief-blue/10" },
  { key: "relationships", label: "Relationships", icon: Users, color: "hsl(var(--chief-purple))", accent: "text-chief-purple", bg: "bg-chief-purple/10" },
  { key: "finance", label: "Finance", icon: DollarSign, color: "hsl(var(--chief-amber))", accent: "text-chief-amber", bg: "bg-chief-amber/10" },
  { key: "growth", label: "Growth", icon: TrendingUp, color: "hsl(var(--chief-rose))", accent: "text-chief-rose", bg: "bg-chief-rose/10" },
] as const;

type DimKey = typeof DIMENSIONS[number]["key"];
type Scores = Record<DimKey, number>;

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.08, duration: 0.5, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

function RadialChart({ scores, size = 280 }: { scores: Scores; size?: number }) {
  const cx = size / 2;
  const cy = size / 2;
  const maxR = size / 2 - 30;
  const levels = [20, 40, 60, 80, 100];
  const dims = DIMENSIONS;
  const angleStep = (2 * Math.PI) / dims.length;

  const getPoint = (idx: number, value: number) => {
    const angle = -Math.PI / 2 + idx * angleStep;
    const r = (value / 100) * maxR;
    return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) };
  };

  const polygon = dims.map((_, i) => {
    const p = getPoint(i, scores[dims[i].key]);
    return `${p.x},${p.y}`;
  }).join(" ");

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="mx-auto">
      {/* Grid circles */}
      {levels.map((l) => (
        <circle key={l} cx={cx} cy={cy} r={(l / 100) * maxR} fill="none" stroke="hsl(var(--border))" strokeWidth="0.5" strokeDasharray="3 3" opacity={0.5} />
      ))}
      {/* Axis lines */}
      {dims.map((_, i) => {
        const end = getPoint(i, 100);
        return <line key={i} x1={cx} y1={cy} x2={end.x} y2={end.y} stroke="hsl(var(--border))" strokeWidth="0.5" opacity={0.4} />;
      })}
      {/* Filled polygon */}
      <motion.polygon
        points={polygon}
        fill="hsl(var(--primary) / 0.12)"
        stroke="hsl(var(--primary))"
        strokeWidth="2"
        strokeLinejoin="round"
        initial={{ opacity: 0, scale: 0.5 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1, ease: "easeOut" }}
        style={{ transformOrigin: `${cx}px ${cy}px`, filter: "drop-shadow(0 0 12px hsl(var(--primary) / 0.3))" }}
      />
      {/* Data points */}
      {dims.map((dim, i) => {
        const p = getPoint(i, scores[dim.key]);
        return (
          <motion.circle
            key={dim.key}
            cx={p.x} cy={p.y} r={4}
            fill={dim.color} stroke="hsl(var(--background))" strokeWidth="2"
            initial={{ scale: 0 }} animate={{ scale: 1 }}
            transition={{ delay: 0.5 + i * 0.1 }}
            style={{ filter: `drop-shadow(0 0 6px ${dim.color})` }}
          />
        );
      })}
      {/* Labels */}
      {dims.map((dim, i) => {
        const labelR = maxR + 20;
        const angle = -Math.PI / 2 + i * angleStep;
        const lx = cx + labelR * Math.cos(angle);
        const ly = cy + labelR * Math.sin(angle);
        return (
          <text key={`label-${dim.key}`} x={lx} y={ly} textAnchor="middle" dominantBaseline="central"
            fill={dim.color} fontSize="10" fontWeight="600" fontFamily="'Space Grotesk', sans-serif">
            {scores[dim.key]}
          </text>
        );
      })}
    </svg>
  );
}

export default function LifeScorePage() {
  const { user } = useAuth();
  const { data: goals } = useGoals();
  const { data: tasks } = useTasks();
  const { habits, completions } = useHabits();
  const { totalHours } = useFocusStats();
  const { getStrategicAdvice, isLoading: aiLoading } = useChiefAI();

  const [scores, setScores] = useState<Scores>({ health: 50, career: 50, relationships: 50, finance: 50, growth: 50 });
  const [aiInsight, setAiInsight] = useState("");
  const [loaded, setLoaded] = useState(false);

  // Load saved scores
  useEffect(() => {
    if (!user) return;
    const stored = localStorage.getItem(`life-score-${user.id}`);
    if (stored) {
      try { setScores(JSON.parse(stored)); } catch {}
    }
    setLoaded(true);
  }, [user]);

  // Auto-save scores
  useEffect(() => {
    if (!user || !loaded) return;
    localStorage.setItem(`life-score-${user.id}`, JSON.stringify(scores));
  }, [scores, user, loaded]);

  const overallScore = Math.round(Object.values(scores).reduce((a, b) => a + b, 0) / 5);

  const getScoreLabel = (score: number) => {
    if (score >= 80) return "Thriving";
    if (score >= 60) return "Growing";
    if (score >= 40) return "Developing";
    if (score >= 20) return "Needs Focus";
    return "Critical";
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-primary";
    if (score >= 60) return "text-chief-blue";
    if (score >= 40) return "text-chief-amber";
    return "text-chief-rose";
  };

  const getTrend = (key: DimKey) => {
    // Simple heuristic based on related goals/tasks
    const relatedGoals = goals?.filter(g => g.category?.toLowerCase().includes(key)) || [];
    const avgProgress = relatedGoals.length ? relatedGoals.reduce((a, g) => a + (g.progress || 0), 0) / relatedGoals.length : 0;
    if (avgProgress > 50) return "up";
    if (avgProgress < 30 && relatedGoals.length > 0) return "down";
    return "stable";
  };

  const fetchInsight = async () => {
    setAiInsight("");
    const scoreStr = DIMENSIONS.map(d => `${d.label}: ${scores[d.key]}/100`).join(", ");
    const completedTasks = tasks?.filter(t => t.status === "completed").length || 0;
    const habitCount = habits?.length || 0;
    await getStrategicAdvice(
      `My Life Score breakdown: ${scoreStr}. Overall: ${overallScore}/100.
Stats: ${completedTasks} tasks completed, ${habitCount} habits tracked, ${totalHours}h focused.
As my AI Chief of Staff, give me exactly 3 strategic recommendations to improve my lowest scoring areas. Keep each to 1 sentence. Be specific and actionable.`,
      (chunk) => setAiInsight((prev) => prev + chunk)
    );
  };

  const updateScore = (key: DimKey, value: number[]) => {
    setScores(prev => ({ ...prev, [key]: value[0] }));
  };

  return (
    <div className="p-6 lg:p-8 max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/15">
            <Sparkles className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold font-display text-foreground">Life Score™</h1>
            <p className="text-xs text-muted-foreground mt-0.5">Rate each dimension to see your holistic life score</p>
          </div>
        </div>
      </motion.div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Radial Chart + Overall Score */}
        <motion.div custom={0} variants={fadeUp} initial="hidden" animate="visible" className="glass-card rounded-xl p-6 glow-border relative overflow-hidden">
          <div className="absolute top-0 right-0 w-40 h-40 bg-primary/5 rounded-full blur-[80px] pointer-events-none" />
          <div className="text-center mb-4 relative z-10">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.3, type: "spring", stiffness: 200 }}
            >
              <span className={`text-6xl font-bold font-display ${getScoreColor(overallScore)}`}>
                {overallScore}
              </span>
              <span className="text-lg text-muted-foreground">/100</span>
            </motion.div>
            <p className={`text-sm font-medium mt-1 ${getScoreColor(overallScore)}`}>{getScoreLabel(overallScore)}</p>
          </div>
          <RadialChart scores={scores} />
          {/* Legend */}
          <div className="flex flex-wrap justify-center gap-3 mt-4">
            {DIMENSIONS.map(d => (
              <div key={d.key} className="flex items-center gap-1.5">
                <div className="h-2 w-2 rounded-full" style={{ backgroundColor: d.color }} />
                <span className="text-[10px] text-muted-foreground">{d.label}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Dimension Sliders */}
        <div className="space-y-3">
          {DIMENSIONS.map((dim, i) => {
            const trend = getTrend(dim.key);
            return (
              <motion.div
                key={dim.key}
                custom={i + 1}
                variants={fadeUp}
                initial="hidden"
                animate="visible"
                className="glass-card rounded-xl p-4 hover:border-border/40 transition-all duration-300"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2.5">
                    <div className={`h-8 w-8 rounded-lg ${dim.bg} flex items-center justify-center`}>
                      <dim.icon className={`h-4 w-4 ${dim.accent}`} />
                    </div>
                    <div>
                      <span className="text-sm font-semibold font-display text-foreground">{dim.label}</span>
                      <div className="flex items-center gap-1 mt-0.5">
                        {trend === "up" && <ChevronUp className="h-3 w-3 text-primary" />}
                        {trend === "down" && <ChevronDown className="h-3 w-3 text-chief-rose" />}
                        {trend === "stable" && <Minus className="h-3 w-3 text-muted-foreground" />}
                        <span className="text-[10px] text-muted-foreground capitalize">{trend}</span>
                      </div>
                    </div>
                  </div>
                  <span className={`text-xl font-bold font-display ${dim.accent}`}>{scores[dim.key]}</span>
                </div>
                <Slider
                  value={[scores[dim.key]]}
                  onValueChange={(v) => updateScore(dim.key, v)}
                  max={100}
                  step={5}
                  className="w-full"
                />
                <div className="flex justify-between mt-1.5">
                  <span className="text-[9px] text-muted-foreground">Critical</span>
                  <span className="text-[9px] text-muted-foreground">Thriving</span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* AI Insights */}
      <motion.div custom={7} variants={fadeUp} initial="hidden" animate="visible" className="glass-card rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Brain className="h-4 w-4 text-chief-amber" />
            <h2 className="text-sm font-semibold font-display text-foreground">AI Life Coach</h2>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={fetchInsight}
            disabled={aiLoading}
            className="gap-1.5 text-xs hover:bg-chief-amber/10 hover:text-chief-amber"
          >
            {aiLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : <RefreshCw className="h-3 w-3" />}
            Analyze
          </Button>
        </div>
        {aiInsight ? (
          <div className="p-4 rounded-xl bg-primary/5 border border-primary/10">
            <p className="text-xs text-muted-foreground leading-relaxed whitespace-pre-wrap">{aiInsight}</p>
          </div>
        ) : (
          <div className="text-center py-6">
            <p className="text-xs text-muted-foreground">Adjust your scores above, then click "Analyze" for personalized strategic advice.</p>
          </div>
        )}
      </motion.div>
    </div>
  );
}
