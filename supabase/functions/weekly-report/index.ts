import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("Missing authorization");

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey, {
      global: { headers: { Authorization: authHeader } },
    });

    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) throw new Error("Unauthorized");

    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    const weekAgoISO = weekAgo.toISOString();
    const weekAgoDate = weekAgo.toISOString().split("T")[0];

    const [sessionsRes, tasksRes, goalsRes, habitsRes, completionsRes] = await Promise.all([
      supabase.from("focus_sessions").select("*").eq("user_id", user.id).gte("started_at", weekAgoISO),
      supabase.from("tasks").select("*").eq("user_id", user.id),
      supabase.from("goals").select("*").eq("user_id", user.id),
      supabase.from("habits").select("*").eq("user_id", user.id),
      supabase.from("habit_completions").select("*").eq("user_id", user.id).gte("completed_date", weekAgoDate),
    ]);

    const sessions = sessionsRes.data || [];
    const tasks = tasksRes.data || [];
    const goals = goalsRes.data || [];
    const habits = habitsRes.data || [];
    const completions = completionsRes.data || [];

    const totalFocusMinutes = sessions.reduce((a, s) => a + (s.duration_minutes || 0), 0);
    const completedTasks = tasks.filter((t) => t.status === "completed");
    const completedThisWeek = completedTasks.filter((t) => t.completed_at && new Date(t.completed_at) >= weekAgo);
    const pendingTasks = tasks.filter((t) => t.status !== "completed");
    const avgGoalProgress = goals.length ? Math.round(goals.reduce((a, g) => a + (g.progress || 0), 0) / goals.length) : 0;

    // Habit stats
    const habitStats = habits.map((h) => {
      const hCompletions = completions.filter((c) => c.habit_id === h.id);
      return {
        title: h.title,
        completionsThisWeek: hCompletions.length,
        target: h.target_per_week || 7,
        rate: h.target_per_week ? Math.round((hCompletions.length / h.target_per_week) * 100) : 0,
      };
    });
    const avgHabitRate = habitStats.length
      ? Math.round(habitStats.reduce((a, h) => a + h.rate, 0) / habitStats.length)
      : 0;

    // Energy pattern
    const hourlyFocus: Record<number, number> = {};
    sessions.forEach((s) => {
      const hour = new Date(s.started_at).getHours();
      hourlyFocus[hour] = (hourlyFocus[hour] || 0) + s.duration_minutes;
    });
    const peakHour = Object.entries(hourlyFocus).sort((a, b) => b[1] - a[1])[0];

    const stats = {
      totalFocusHours: (totalFocusMinutes / 60).toFixed(1),
      sessionsCount: sessions.length,
      tasksCompleted: completedThisWeek.length,
      totalTasks: tasks.length,
      pendingTasks: pendingTasks.length,
      completionRate: tasks.length ? Math.round((completedTasks.length / tasks.length) * 100) : 0,
      avgGoalProgress,
      goalsCount: goals.length,
      peakHour: peakHour ? `${peakHour[0]}:00` : "N/A",
      peakHourMinutes: peakHour ? peakHour[1] : 0,
      hourlyFocus,
      habitsCount: habits.length,
      avgHabitRate,
      habitStats,
    };

    // Generate AI analysis
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

    const goalsList = goals.map((g) => `${g.title} (${g.progress}% done, ${g.category})`).join(", ");
    const pendingList = pendingTasks.slice(0, 5).map((t) => t.title).join(", ");
    const habitsList = habitStats.map((h) => `${h.title}: ${h.completionsThisWeek}/${h.target} (${h.rate}%)`).join(", ");

    const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          {
            role: "system",
            content: "You are an AI Chief of Staff generating a weekly strategy report. Be concise, strategic, and actionable.",
          },
          {
            role: "user",
            content: `Generate a weekly strategy report based on this data:

Focus: ${stats.totalFocusHours}h across ${stats.sessionsCount} sessions
Tasks: ${stats.tasksCompleted} completed this week, ${stats.pendingTasks} pending
Completion rate: ${stats.completionRate}%
Goals: ${goalsList || "None set"}
Pending tasks: ${pendingList || "None"}
Peak productivity hour: ${stats.peakHour}
Average goal progress: ${stats.avgGoalProgress}%
Habits (${habits.length}): ${habitsList || "None tracked"}
Average habit completion rate: ${avgHabitRate}%

Provide:
1. A 1-sentence executive summary
2. 3 key wins or observations (include habit insights)
3. 2-3 strategic recommendations for next week
4. One habit or pattern insight based on completion rates

Keep it brief and strategic.`,
          },
        ],
        tools: [
          {
            type: "function",
            function: {
              name: "generate_report",
              description: "Generate a structured weekly strategy report",
              parameters: {
                type: "object",
                properties: {
                  executiveSummary: { type: "string" },
                  keyWins: { type: "array", items: { type: "string" }, maxItems: 3 },
                  recommendations: { type: "array", items: { type: "string" }, maxItems: 3 },
                  habitInsight: { type: "string" },
                  productivityScore: { type: "number", description: "Score from 1-100" },
                  goalAlignmentScore: { type: "number", description: "Score from 1-100" },
                },
                required: ["executiveSummary", "keyWins", "recommendations", "habitInsight", "productivityScore", "goalAlignmentScore"],
              },
            },
          },
        ],
        tool_choice: { type: "function", function: { name: "generate_report" } },
      }),
    });

    if (!aiResponse.ok) {
      console.error("AI error:", aiResponse.status);
      return new Response(JSON.stringify({ stats, aiReport: null }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const aiData = await aiResponse.json();
    const toolCall = aiData.choices?.[0]?.message?.tool_calls?.[0];
    let aiReport = null;
    if (toolCall?.function?.arguments) {
      aiReport = JSON.parse(toolCall.function.arguments);
    }

    return new Response(JSON.stringify({ stats, aiReport }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("weekly-report error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
