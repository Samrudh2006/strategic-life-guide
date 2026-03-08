import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

export interface FocusSession {
  id: string;
  user_id: string;
  task_id?: string | null;
  duration_minutes: number;
  started_at: string;
  ended_at?: string | null;
  created_at: string;
}

export function useFocusSessions(days = 7) {
  const { user } = useAuth();
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  return useQuery({
    queryKey: ["focus_sessions", user?.id, days],
    queryFn: async () => {
      if (!user) return [];

      const { data, error } = await supabase
        .from("focus_sessions")
        .select("*")
        .eq("user_id", user.id)
        .gte("started_at", startDate.toISOString())
        .order("started_at", { ascending: false });

      if (error) throw error;
      return data as FocusSession[];
    },
    enabled: !!user,
  });
}

export function useCreateFocusSession() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (session: { task_id?: string; duration_minutes: number }) => {
      if (!user) throw new Error("Not authenticated");

      const { data, error } = await supabase
        .from("focus_sessions")
        .insert({
          user_id: user.id,
          task_id: session.task_id,
          duration_minutes: session.duration_minutes,
          started_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["focus_sessions"] });
    },
  });
}

export function useEndFocusSession() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { data, error } = await supabase
        .from("focus_sessions")
        .update({ ended_at: new Date().toISOString() })
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["focus_sessions"] });
    },
  });
}

export function useFocusStats() {
  const { data: sessions } = useFocusSessions(7);

  const totalMinutes = sessions?.reduce((acc, s) => acc + s.duration_minutes, 0) || 0;
  const totalHours = (totalMinutes / 60).toFixed(1);
  const avgMinutesPerDay = sessions?.length ? totalMinutes / 7 : 0;
  const avgHoursPerDay = (avgMinutesPerDay / 60).toFixed(1);

  // Group by day for chart data
  const dailyData = sessions?.reduce((acc, session) => {
    const day = new Date(session.started_at).toLocaleDateString("en-US", { weekday: "short" });
    acc[day] = (acc[day] || 0) + session.duration_minutes / 60;
    return acc;
  }, {} as Record<string, number>) || {};

  return {
    totalHours,
    avgHoursPerDay,
    sessionsCount: sessions?.length || 0,
    dailyData,
  };
}
