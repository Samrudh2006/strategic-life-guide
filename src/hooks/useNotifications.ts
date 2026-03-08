import { useEffect, useCallback } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useTasks } from "@/hooks/useTasks";
import { useHabits, useHabitCompletions, calculateStreak } from "@/hooks/useHabits";
import { toast } from "sonner";

export function useNotifications() {
  const { user } = useAuth();
  const { data: tasks } = useTasks();
  const { data: habits } = useHabits();
  const { data: completions } = useHabitCompletions();

  const requestPermission = useCallback(async () => {
    if (!("Notification" in window)) return false;
    if (Notification.permission === "granted") return true;
    if (Notification.permission === "denied") return false;
    const result = await Notification.requestPermission();
    return result === "granted";
  }, []);

  const sendNotification = useCallback((title: string, body: string) => {
    if (Notification.permission !== "granted") return;
    new Notification(title, {
      body,
      icon: "/pwa-192x192.png",
      badge: "/pwa-192x192.png",
    });
  }, []);

  // Check for upcoming deadlines every minute
  useEffect(() => {
    if (!user || !tasks || Notification.permission !== "granted") return;

    const checkDeadlines = () => {
      const now = new Date();
      const pendingTasks = tasks.filter(t => t.status !== "completed" && t.scheduled_date);

      pendingTasks.forEach(task => {
        const taskDate = new Date(task.scheduled_date!);
        // If task has a scheduled_time, combine date + time
        if (task.scheduled_time) {
          const [hours, minutes] = task.scheduled_time.split(":").map(Number);
          taskDate.setHours(hours, minutes, 0, 0);
        } else {
          taskDate.setHours(23, 59, 0, 0); // Default to end of day
        }
        
        const diffMs = taskDate.getTime() - now.getTime();
        const diffHours = diffMs / (1000 * 60 * 60);

        // Notify if task is due within 2 hours
        if (diffHours > 0 && diffHours <= 2) {
          const notifiedKey = `notified-${task.id}-${task.scheduled_date}`;
          if (!sessionStorage.getItem(notifiedKey)) {
            const timeStr = diffHours >= 1
              ? `${Math.round(diffHours)} hour${Math.round(diffHours) > 1 ? "s" : ""}`
              : `${Math.round(diffHours * 60)} minutes`;
            sendNotification(
              "⏰ Task Due Soon",
              `"${task.title}" is due in ${timeStr}`
            );
            sessionStorage.setItem(notifiedKey, "1");
          }
        }

        // Overdue notification
        if (diffHours < 0 && diffHours > -1) {
          const overdueKey = `overdue-${task.id}-${task.scheduled_date}`;
          if (!sessionStorage.getItem(overdueKey)) {
            sendNotification(
              "🚨 Task Overdue",
              `"${task.title}" was due ${Math.abs(Math.round(diffHours * 60))} minutes ago`
            );
            sessionStorage.setItem(overdueKey, "1");
          }
        }
      });
    };

    checkDeadlines();
    const interval = setInterval(checkDeadlines, 60000);
    return () => clearInterval(interval);
  }, [user, tasks, sendNotification]);

  // Streak milestone notifications
  useEffect(() => {
    if (!user || !habits || !completions || Notification.permission !== "granted") return;

    habits.forEach(habit => {
      const streak = calculateStreak(completions, habit.id);
      const milestones = [7, 14, 21, 30, 50, 100];
      const milestone = milestones.find(m => streak === m);
      if (milestone) {
        const key = `streak-${habit.id}-${milestone}`;
        if (!sessionStorage.getItem(key)) {
          sendNotification(
            "🔥 Streak Milestone!",
            `"${habit.title}" — ${milestone} day streak! Keep going!`
          );
          sessionStorage.setItem(key, "1");
        }
      }
    });
  }, [user, habits, completions, sendNotification]);

  return { requestPermission, sendNotification };
}
