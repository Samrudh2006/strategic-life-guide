import { useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface UserContext {
  goals?: string[];
  focusHours?: number;
  peakHours?: string;
  challenges?: string[];
}

interface PriorityAnalysis {
  topPriorities: Array<{
    task: string;
    reason: string;
    impact: "high" | "medium" | "low";
  }>;
  warnings?: string[];
  strategicAdvice: string;
  goalAlignment?: {
    score: number;
    feedback: string;
  };
}

interface DecisionAnalysis {
  analysis: Array<{
    option: string;
    pros: string[];
    cons: string[];
    shortTermImpact: string;
    longTermImpact: string;
    alignmentWithGoals?: string;
  }>;
  recommendation: string;
  keyConsideration?: string;
}

interface ScheduleAnalysis {
  schedule: Array<{
    timeBlock: string;
    task: string;
    duration: string;
    energyLevel?: "high" | "medium" | "low";
  }>;
  overloadWarning?: boolean;
  adjustmentSuggestions?: string[];
}

export function useChiefAI() {
  const [isLoading, setIsLoading] = useState(false);
  const [streamingContent, setStreamingContent] = useState("");

  const getUserContext = useCallback(async (): Promise<UserContext> => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return {};

      const { data: prefs } = await supabase
        .from("user_preferences")
        .select("*")
        .eq("user_id", user.id)
        .single();

      if (prefs) {
        return {
          goals: prefs.main_goals || [],
          focusHours: prefs.focus_hours || 4,
          peakHours: prefs.peak_hours || "morning",
          challenges: prefs.challenges || [],
        };
      }
    } catch (error) {
      console.error("Error fetching user context:", error);
    }
    return {};
  }, []);

  const analyzePriorities = useCallback(
    async (tasks: string[]): Promise<PriorityAnalysis | null> => {
      setIsLoading(true);
      try {
        const context = await getUserContext();
        const { data, error } = await supabase.functions.invoke("chief-ai", {
          body: {
            type: "priorities",
            context,
            messages: [
              {
                role: "user",
                content: `Analyze these tasks and identify the top 3 priorities:\n\n${tasks.join("\n")}`,
              },
            ],
          },
        });

        if (error) throw error;
        return data as PriorityAnalysis;
      } catch (error: any) {
        console.error("Priority analysis error:", error);
        toast.error(error.message || "Failed to analyze priorities");
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [getUserContext]
  );

  const analyzeDecision = useCallback(
    async (question: string, options: string[]): Promise<DecisionAnalysis | null> => {
      setIsLoading(true);
      try {
        const context = await getUserContext();
        const { data, error } = await supabase.functions.invoke("chief-ai", {
          body: {
            type: "decision",
            context,
            messages: [
              {
                role: "user",
                content: `Help me decide: ${question}\n\nOptions:\n${options
                  .map((o, i) => `${i + 1}. ${o}`)
                  .join("\n")}`,
              },
            ],
          },
        });

        if (error) throw error;
        return data as DecisionAnalysis;
      } catch (error: any) {
        console.error("Decision analysis error:", error);
        toast.error(error.message || "Failed to analyze decision");
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [getUserContext]
  );

  const createSchedule = useCallback(
    async (tasks: Array<{ title: string; estimatedMinutes?: number }>): Promise<ScheduleAnalysis | null> => {
      setIsLoading(true);
      try {
        const context = await getUserContext();
        const { data, error } = await supabase.functions.invoke("chief-ai", {
          body: {
            type: "schedule",
            context,
            messages: [
              {
                role: "user",
                content: `Create an optimized schedule for these tasks:\n\n${tasks
                  .map((t) => `- ${t.title}${t.estimatedMinutes ? ` (${t.estimatedMinutes} min)` : ""}`)
                  .join("\n")}`,
              },
            ],
          },
        });

        if (error) throw error;
        return data as ScheduleAnalysis;
      } catch (error: any) {
        console.error("Schedule creation error:", error);
        toast.error(error.message || "Failed to create schedule");
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [getUserContext]
  );

  const getStrategicAdvice = useCallback(
    async (prompt: string, onDelta: (text: string) => void): Promise<void> => {
      setIsLoading(true);
      setStreamingContent("");
      
      try {
        const context = await getUserContext();
        const response = await fetch(
          `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/chief-ai`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
            },
            body: JSON.stringify({
              context,
              messages: [{ role: "user", content: prompt }],
            }),
          }
        );

        if (!response.ok || !response.body) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(errorData.error || "Failed to get advice");
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          let newlineIndex: number;

          while ((newlineIndex = buffer.indexOf("\n")) !== -1) {
            let line = buffer.slice(0, newlineIndex);
            buffer = buffer.slice(newlineIndex + 1);

            if (line.endsWith("\r")) line = line.slice(0, -1);
            if (line.startsWith(":") || line.trim() === "") continue;
            if (!line.startsWith("data: ")) continue;

            const jsonStr = line.slice(6).trim();
            if (jsonStr === "[DONE]") break;

            try {
              const parsed = JSON.parse(jsonStr);
              const content = parsed.choices?.[0]?.delta?.content;
              if (content) {
                setStreamingContent((prev) => prev + content);
                onDelta(content);
              }
            } catch {
              buffer = line + "\n" + buffer;
              break;
            }
          }
        }
      } catch (error: any) {
        console.error("Strategic advice error:", error);
        toast.error(error.message || "Failed to get strategic advice");
      } finally {
        setIsLoading(false);
      }
    },
    [getUserContext]
  );

  return {
    isLoading,
    streamingContent,
    analyzePriorities,
    analyzeDecision,
    createSchedule,
    getStrategicAdvice,
  };
}
