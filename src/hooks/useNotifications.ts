import { useEffect, useCallback } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useTasks } from "@/hooks/useTasks";
import { toast } from "sonner";

export function useNotifications() {
  const { user } = useAuth();
  const { data: tasks } = useTasks();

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
        const diffHours = (taskDate.getTime() - now.getTime()) / (1000 * 60 * 60);

        // Notify if task is due today and within 2 hours
        if (diffHours > 0 && diffHours <= 2) {
          const notifiedKey = `notified-${task.id}-${task.scheduled_date}`;
          if (!sessionStorage.getItem(notifiedKey)) {
            sendNotification(
              "⏰ Task Due Soon",
              `"${task.title}" is due in ${Math.round(diffHours * 60)} minutes`
            );
            sessionStorage.setItem(notifiedKey, "1");
          }
        }
      });
    };

    checkDeadlines();
    const interval = setInterval(checkDeadlines, 60000);
    return () => clearInterval(interval);
  }, [user, tasks, sendNotification]);

  return { requestPermission, sendNotification };
}
