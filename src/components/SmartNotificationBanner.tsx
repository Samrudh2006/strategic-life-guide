import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bell, BellRing, Zap, X, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTasks } from "@/hooks/useTasks";
import { useEnergyPatterns } from "@/hooks/useEnergyPatterns";

interface SmartAlert {
  id: string;
  icon: typeof Bell;
  title: string;
  message: string;
  color: string;
  bg: string;
}

export default function SmartNotificationBanner() {
  const { data: tasks } = useTasks();
  const energy = useEnergyPatterns();
  const [alerts, setAlerts] = useState<SmartAlert[]>([]);
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());

  useEffect(() => {
    const newAlerts: SmartAlert[] = [];
    const now = new Date();
    const hour = now.getHours();

    // Peak hour alert
    if (energy.peakHours.length > 0) {
      const isPeakNow = energy.hourlyPatterns.find(
        h => h.hour === hour && h.totalMinutes > 0
      );
      if (isPeakNow && isPeakNow.avgMinutes > 20) {
        newAlerts.push({
          id: "peak-hour",
          icon: Zap,
          title: "Peak Focus Hour",
          message: "You're in your most productive time. Start a deep work session!",
          color: "text-primary",
          bg: "bg-primary/5 border-primary/15",
        });
      }
    }

    // Overdue tasks
    const overdue = tasks?.filter(t => {
      if (t.status === "completed" || !t.scheduled_date) return false;
      const taskDate = new Date(t.scheduled_date);
      taskDate.setHours(23, 59, 59);
      return taskDate < now;
    }) || [];

    if (overdue.length > 0) {
      newAlerts.push({
        id: "overdue",
        icon: AlertTriangle,
        title: `${overdue.length} Overdue Task${overdue.length > 1 ? "s" : ""}`,
        message: overdue.length === 1 
          ? `"${overdue[0].title}" needs attention`
          : `Including "${overdue[0].title}" and ${overdue.length - 1} more`,
        color: "text-chief-rose",
        bg: "bg-chief-rose/5 border-chief-rose/15",
      });
    }

    // Task overload (>8 tasks today)
    const today = now.toISOString().split("T")[0];
    const todayTasks = tasks?.filter(t => t.scheduled_date === today && t.status !== "completed") || [];
    if (todayTasks.length > 8) {
      newAlerts.push({
        id: "overload",
        icon: BellRing,
        title: "Task Overload Warning",
        message: `${todayTasks.length} tasks today. Consider deferring low-priority items.`,
        color: "text-chief-amber",
        bg: "bg-chief-amber/5 border-chief-amber/15",
      });
    }

    setAlerts(newAlerts);
  }, [tasks, energy]);

  const visibleAlerts = alerts.filter(a => !dismissed.has(a.id));
  if (visibleAlerts.length === 0) return null;

  return (
    <div className="space-y-2">
      <AnimatePresence>
        {visibleAlerts.map((alert) => (
          <motion.div
            key={alert.id}
            initial={{ opacity: 0, height: 0, y: -10 }}
            animate={{ opacity: 1, height: "auto", y: 0 }}
            exit={{ opacity: 0, height: 0, y: -10 }}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl border ${alert.bg}`}
          >
            <alert.icon className={`h-4 w-4 flex-shrink-0 ${alert.color}`} />
            <div className="flex-1 min-w-0">
              <span className={`text-xs font-semibold ${alert.color}`}>{alert.title}</span>
              <p className="text-[11px] text-muted-foreground truncate">{alert.message}</p>
            </div>
            <button
              onClick={() => setDismissed(prev => new Set(prev).add(alert.id))}
              className="text-muted-foreground hover:text-foreground flex-shrink-0"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
