import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Play, Pause, RotateCcw, Brain, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";

const focusTips = [
  "Remove phone distractions. Place it in another room.",
  "Use the Pomodoro technique: 25 min work, 5 min break.",
  "Close unnecessary browser tabs before starting.",
  "Drink water before your session begins.",
  "Set a clear intention for what you'll accomplish.",
];

export default function FocusMode() {
  const [minutes, setMinutes] = useState(45);
  const [seconds, setSeconds] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [tipIndex, setTipIndex] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setSeconds((prev) => {
          if (prev === 0) {
            setMinutes((m) => {
              if (m === 0) {
                setIsRunning(false);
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
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning]);

  useEffect(() => {
    const tipTimer = setInterval(() => {
      setTipIndex((prev) => (prev + 1) % focusTips.length);
    }, 8000);
    return () => clearInterval(tipTimer);
  }, []);

  const reset = () => {
    setIsRunning(false);
    setMinutes(45);
    setSeconds(0);
  };

  const totalSeconds = minutes * 60 + seconds;
  const progress = 1 - totalSeconds / (45 * 60);
  const circumference = 2 * Math.PI * 120;

  return (
    <div className="min-h-[calc(100vh-3rem)] flex flex-col items-center justify-center p-6 chief-grid">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6 }}
        className="text-center space-y-8 max-w-md w-full"
      >
        {/* Current Task */}
        <div>
          <p className="text-xs text-muted-foreground uppercase tracking-widest mb-2">Current Task</p>
          <h1 className="text-xl lg:text-2xl font-bold text-foreground">Finish Python Project</h1>
        </div>

        {/* Timer Circle */}
        <div className="relative mx-auto w-64 h-64">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 260 260">
            <circle
              cx="130"
              cy="130"
              r="120"
              fill="none"
              stroke="hsl(var(--secondary))"
              strokeWidth="4"
            />
            <circle
              cx="130"
              cy="130"
              r="120"
              fill="none"
              stroke="hsl(var(--primary))"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={circumference * (1 - progress)}
              className="transition-all duration-1000"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-5xl font-mono font-bold text-foreground tabular-nums">
              {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
            </span>
            <span className="text-xs text-muted-foreground mt-2">
              {isRunning ? "Focusing..." : "Ready"}
            </span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-3">
          <Button
            variant="outline"
            size="icon"
            onClick={reset}
            className="h-12 w-12 rounded-full border-border/50"
          >
            <RotateCcw className="h-4 w-4" />
          </Button>
          <Button
            onClick={() => setIsRunning(!isRunning)}
            className="h-14 w-14 rounded-full"
          >
            {isRunning ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 ml-0.5" />}
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="h-12 w-12 rounded-full border-border/50"
          >
            <Volume2 className="h-4 w-4" />
          </Button>
        </div>

        {/* AI Tip */}
        <motion.div
          key={tipIndex}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          className="glass-card rounded-xl p-4 mx-auto"
        >
          <div className="flex items-center gap-2 mb-2">
            <Brain className="h-3.5 w-3.5 text-primary" />
            <span className="text-[10px] text-primary font-medium uppercase tracking-wider">AI Focus Tip</span>
          </div>
          <p className="text-sm text-muted-foreground">{focusTips[tipIndex]}</p>
        </motion.div>
      </motion.div>
    </div>
  );
}
