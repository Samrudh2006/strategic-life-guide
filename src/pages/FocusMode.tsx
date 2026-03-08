import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Pause, RotateCcw, Brain, Volume2, CheckCircle2, Sparkles, Loader2, Zap, Timer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTasks } from "@/hooks/useTasks";
import { useCreateFocusSession } from "@/hooks/useFocusSessions";
import { useChiefAI } from "@/hooks/useChiefAI";
import { toast } from "sonner";

const staticTips = [
  "Remove phone distractions. Place it in another room.",
  "Use the Pomodoro technique: 25 min work, 5 min break.",
  "Close unnecessary browser tabs before starting.",
  "Drink water before your session begins.",
  "Set a clear intention for what you'll accomplish.",
  "Take a deep breath and commit to focused work.",
  "Avoid multitasking — focus on one thing at a time.",
  "If distracted, gently redirect your attention back.",
];

const presetDurations = [
  { label: "25m", minutes: 25, desc: "Pomodoro" },
  { label: "45m", minutes: 45, desc: "Deep work" },
  { label: "60m", minutes: 60, desc: "Flow state" },
  { label: "90m", minutes: 90, desc: "Ultra focus" },
];

export default function FocusMode() {
  const [duration, setDuration] = useState(45);
  const [minutes, setMinutes] = useState(45);
  const [seconds, setSeconds] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [tipIndex, setTipIndex] = useState(0);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [sessionStartTime, setSessionStartTime] = useState<Date | null>(null);
  const [aiCoachTip, setAiCoachTip] = useState("");
  const [isLoadingTip, setIsLoadingTip] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const aiCoachRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const { data: tasks } = useTasks();
  const createFocusSession = useCreateFocusSession();
  const { getStrategicAdvice } = useChiefAI();

  const incompleteTasks = tasks?.filter((t) => t.status !== "completed") || [];
  const selectedTask = tasks?.find((t) => t.id === selectedTaskId);

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setSeconds((prev) => {
          if (prev === 0) {
            setMinutes((m) => {
              if (m === 0) {
                setIsRunning(false);
                handleSessionComplete();
                return 0;
              }
              return m - 1;
            });
            return 59;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [isRunning]);

  useEffect(() => {
    const tipTimer = setInterval(() => setTipIndex((prev) => (prev + 1) % staticTips.length), 8000);
    return () => clearInterval(tipTimer);
  }, []);

  useEffect(() => {
    if (isRunning && selectedTask) {
      fetchAiCoachTip();
      aiCoachRef.current = setInterval(fetchAiCoachTip, 10 * 60 * 1000);
    } else {
      if (aiCoachRef.current) clearInterval(aiCoachRef.current);
    }
    return () => { if (aiCoachRef.current) clearInterval(aiCoachRef.current); };
  }, [isRunning, selectedTask?.id]);

  const fetchAiCoachTip = async () => {
    if (isLoadingTip) return;
    setIsLoadingTip(true);
    setAiCoachTip("");
    const taskName = selectedTask?.title || "current task";
    const elapsed = sessionStartTime ? Math.round((Date.now() - sessionStartTime.getTime()) / 60000) : 0;
    await getStrategicAdvice(
      `I'm in a deep focus session working on "${taskName}". I've been focused for ${elapsed} minutes. Give me ONE very short motivational or strategic focus tip (1 sentence max). Be a supportive coach.`,
      (chunk) => setAiCoachTip((prev) => prev + chunk)
    );
    setIsLoadingTip(false);
  };

  const handleStart = () => {
    if (!isRunning) setSessionStartTime(new Date());
    setIsRunning(true);
  };

  const handlePause = () => setIsRunning(false);

  const handleSessionComplete = () => {
    if (sessionStartTime) {
      const durationMinutes = Math.round((new Date().getTime() - sessionStartTime.getTime()) / 60000);
      if (durationMinutes > 0) {
        createFocusSession.mutate({ task_id: selectedTaskId || undefined, duration_minutes: durationMinutes });
        toast.success(`Focus session completed! ${durationMinutes} minutes logged.`);
      }
    }
    setSessionStartTime(null);
    setAiCoachTip("");
  };

  const reset = () => {
    if (isRunning && sessionStartTime) handleSessionComplete();
    setIsRunning(false);
    setMinutes(duration);
    setSeconds(0);
    setSessionStartTime(null);
    setAiCoachTip("");
  };

  const selectDuration = (mins: number) => {
    if (!isRunning) {
      setDuration(mins);
      setMinutes(mins);
      setSeconds(0);
    }
  };

  const totalSeconds = minutes * 60 + seconds;
  const progress = 1 - totalSeconds / (duration * 60);
  const circumference = 2 * Math.PI * 120;

  return (
    <div className="min-h-[calc(100vh-3rem)] flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Ambient background */}
      <div className={`absolute inset-0 transition-all duration-[3000ms] ${
        isRunning ? "bg-gradient-to-b from-primary/3 via-background to-background" : "chief-grid"
      }`} />
      {isRunning && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full bg-primary/3 blur-[200px] pointer-events-none"
        />
      )}

      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="text-center space-y-8 max-w-md w-full relative z-10"
      >
        {/* Task Selection */}
        <div>
          <p className="text-xs text-muted-foreground uppercase tracking-[0.2em] mb-3">Current Task</p>
          {selectedTask ? (
            <motion.div
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center justify-center gap-2"
            >
              <h1 className="text-xl lg:text-2xl font-bold font-display text-foreground">{selectedTask.title}</h1>
              <button onClick={() => setSelectedTaskId(null)} className="text-muted-foreground hover:text-foreground transition-colors ml-1">×</button>
            </motion.div>
          ) : (
            <div className="space-y-3">
              <h1 className="text-xl lg:text-2xl font-bold font-display text-foreground">Select a Task</h1>
              <div className="flex flex-wrap justify-center gap-2 mt-4">
                {incompleteTasks.slice(0, 4).map((task, i) => (
                  <motion.button
                    key={task.id}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    onClick={() => setSelectedTaskId(task.id)}
                    className="px-3.5 py-2 rounded-xl bg-secondary/40 text-sm hover:bg-secondary/60 transition-all duration-300 border border-border/30 hover:border-primary/20"
                  >
                    {task.title}
                  </motion.button>
                ))}
                {incompleteTasks.length === 0 && (
                  <p className="text-sm text-muted-foreground">No tasks available.</p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Duration Presets */}
        {!isRunning && !sessionStartTime && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex justify-center gap-2"
          >
            {presetDurations.map((preset) => (
              <button
                key={preset.minutes}
                onClick={() => selectDuration(preset.minutes)}
                className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-all duration-300 ${
                  duration === preset.minutes
                    ? "bg-primary/10 text-primary border border-primary/20"
                    : "bg-secondary/30 text-muted-foreground hover:bg-secondary/50 border border-transparent"
                }`}
              >
                <span className="font-bold">{preset.label}</span>
                <span className="text-[9px] block text-muted-foreground">{preset.desc}</span>
              </button>
            ))}
          </motion.div>
        )}

        {/* Timer Circle */}
        <div className="relative mx-auto w-64 h-64">
          {/* Outer glow ring during focus */}
          {isRunning && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: [0.3, 0.6, 0.3] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              className="absolute inset-[-8px] rounded-full border-2 border-primary/20"
            />
          )}
          <svg className="w-full h-full -rotate-90" viewBox="0 0 260 260">
            <circle cx="130" cy="130" r="120" fill="none" stroke="hsl(var(--secondary))" strokeWidth="3" />
            <motion.circle
              cx="130" cy="130" r="120" fill="none" stroke="hsl(var(--primary))" strokeWidth="4"
              strokeLinecap="round" strokeDasharray={circumference}
              strokeDashoffset={circumference * (1 - progress)}
              className="transition-all duration-1000"
              style={{ filter: isRunning ? "drop-shadow(0 0 8px hsl(var(--primary) / 0.4))" : "none" }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-5xl font-mono font-bold text-foreground tabular-nums tracking-tight">
              {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
            </span>
            <span className={`text-xs mt-2 uppercase tracking-wider font-medium ${
              isRunning ? "text-primary" : "text-muted-foreground"
            }`}>
              {isRunning ? "Focusing..." : sessionStartTime ? "Paused" : "Ready"}
            </span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-4">
          <Button
            variant="outline"
            size="icon"
            onClick={reset}
            className="h-12 w-12 rounded-full border-border/50 hover:border-primary/30 transition-all duration-300"
          >
            <RotateCcw className="h-4 w-4" />
          </Button>
          <motion.div whileTap={{ scale: 0.95 }}>
            <Button
              onClick={isRunning ? handlePause : handleStart}
              className={`h-16 w-16 rounded-full transition-all duration-500 ${
                isRunning
                  ? "bg-primary/90 hover:bg-primary shadow-[0_0_30px_-5px_hsl(var(--primary)/0.5)]"
                  : "bg-primary hover:bg-primary/90 shadow-[0_0_20px_-5px_hsl(var(--primary)/0.4)]"
              }`}
              disabled={!selectedTaskId && incompleteTasks.length > 0}
            >
              {isRunning ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 ml-0.5" />}
            </Button>
          </motion.div>
          <Button
            variant="outline"
            size="icon"
            className="h-12 w-12 rounded-full border-border/50 hover:border-primary/30 transition-all duration-300"
          >
            <Volume2 className="h-4 w-4" />
          </Button>
        </div>

        {/* Session Indicator */}
        {sessionStartTime && (
          <motion.div
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-center gap-2 text-xs text-primary"
          >
            <div className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
            Session in progress — will be saved when completed
          </motion.div>
        )}

        {/* AI Coach Tip */}
        <AnimatePresence mode="wait">
          {aiCoachTip && isRunning ? (
            <motion.div
              key="ai-coach"
              initial={{ opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.98 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="glass-card rounded-xl p-4 mx-auto glow-border max-w-sm"
            >
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="h-3.5 w-3.5 text-chief-amber" />
                <span className="text-[10px] text-chief-amber font-medium uppercase tracking-wider">AI Coach</span>
              </div>
              <p className="text-sm text-foreground leading-relaxed">{aiCoachTip}</p>
            </motion.div>
          ) : (
            <motion.div
              key={`tip-${tipIndex}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.3 }}
              className="glass-card rounded-xl p-4 mx-auto max-w-sm"
            >
              <div className="flex items-center gap-2 mb-2">
                <Brain className="h-3.5 w-3.5 text-primary" />
                <span className="text-[10px] text-primary font-medium uppercase tracking-wider">
                  {isLoadingTip ? "AI Coach thinking..." : "Focus Tip"}
                </span>
                {isLoadingTip && <Loader2 className="h-3 w-3 animate-spin text-primary" />}
              </div>
              <p className="text-sm text-muted-foreground">{staticTips[tipIndex]}</p>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
