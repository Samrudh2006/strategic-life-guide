import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

export interface Habit {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  frequency: string;
  color: string;
  icon: string;
  target_per_week: number;
  created_at: string;
  updated_at: string;
}

export interface HabitCompletion {
  id: string;
  habit_id: string;
  user_id: string;
  completed_date: string;
  created_at: string;
}

export function useHabits() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["habits", user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from("habits")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: true });
      if (error) throw error;
      return data as Habit[];
    },
    enabled: !!user,
  });
}

export function useHabitCompletions(days = 30) {
  const { user } = useAuth();
  const since = new Date();
  since.setDate(since.getDate() - days);

  return useQuery({
    queryKey: ["habit_completions", user?.id, days],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from("habit_completions")
        .select("*")
        .eq("user_id", user.id)
        .gte("completed_date", since.toISOString().split("T")[0])
        .order("completed_date", { ascending: false });
      if (error) throw error;
      return data as HabitCompletion[];
    },
    enabled: !!user,
  });
}

export function useCreateHabit() {
  const { user } = useAuth();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (habit: { title: string; description?: string; frequency?: string; color?: string; target_per_week?: number }) => {
      if (!user) throw new Error("Not authenticated");
      const { data, error } = await supabase
        .from("habits")
        .insert({ ...habit, user_id: user.id })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["habits"] });
      toast.success("Habit created");
    },
    onError: (e: any) => toast.error(e.message),
  });
}

export function useDeleteHabit() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("habits").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["habits"] });
      toast.success("Habit deleted");
    },
    onError: (e: any) => toast.error(e.message),
  });
}

export function useToggleHabitCompletion() {
  const { user } = useAuth();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ habitId, date }: { habitId: string; date: string }) => {
      if (!user) throw new Error("Not authenticated");
      // Check if already completed
      const { data: existing } = await supabase
        .from("habit_completions")
        .select("id")
        .eq("habit_id", habitId)
        .eq("completed_date", date)
        .single();

      if (existing) {
        const { error } = await supabase.from("habit_completions").delete().eq("id", existing.id);
        if (error) throw error;
        return { action: "removed" };
      } else {
        const { error } = await supabase
          .from("habit_completions")
          .insert({ habit_id: habitId, user_id: user.id, completed_date: date });
        if (error) throw error;
        return { action: "completed" };
      }
    },
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ["habit_completions"] });
      if (data.action === "completed") toast.success("Habit completed! 🎉");
    },
    onError: (e: any) => toast.error(e.message),
  });
}

// Streak calculator
export function calculateStreak(completions: HabitCompletion[], habitId: string): number {
  const dates = completions
    .filter((c) => c.habit_id === habitId)
    .map((c) => c.completed_date)
    .sort()
    .reverse();
  if (dates.length === 0) return 0;

  let streak = 0;
  const today = new Date().toISOString().split("T")[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];

  // Start counting if today or yesterday is completed
  if (dates[0] !== today && dates[0] !== yesterday) return 0;

  let expected = dates[0];
  for (const date of dates) {
    if (date === expected) {
      streak++;
      const d = new Date(expected);
      d.setDate(d.getDate() - 1);
      expected = d.toISOString().split("T")[0];
    } else if (date < expected) {
      break;
    }
  }
  return streak;
}
