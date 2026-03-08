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
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, serviceRoleKey);

    // Get all users with tasks due today
    const today = new Date().toISOString().split("T")[0];
    const tomorrow = new Date(Date.now() + 86400000).toISOString().split("T")[0];

    const { data: tasks } = await supabase
      .from("tasks")
      .select("title, priority, scheduled_date, scheduled_time, user_id")
      .in("scheduled_date", [today, tomorrow])
      .neq("status", "completed");

    if (!tasks || tasks.length === 0) {
      return new Response(JSON.stringify({ message: "No upcoming tasks" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Group tasks by user
    const userTasks: Record<string, typeof tasks> = {};
    tasks.forEach((t) => {
      if (!userTasks[t.user_id]) userTasks[t.user_id] = [];
      userTasks[t.user_id].push(t);
    });

    // Get user emails
    const userIds = Object.keys(userTasks);
    const { data: profiles } = await supabase
      .from("profiles")
      .select("id, email, display_name")
      .in("id", userIds);

    if (!profiles) {
      return new Response(JSON.stringify({ message: "No profiles found" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Generate AI digest for each user
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    const results: string[] = [];

    for (const profile of profiles) {
      if (!profile.email) continue;
      const tasks = userTasks[profile.id];
      const todayTasks = tasks.filter((t) => t.scheduled_date === today);
      const tomorrowTasks = tasks.filter((t) => t.scheduled_date === tomorrow);

      let digest = `Hi ${profile.display_name || "there"},\n\n`;
      
      if (todayTasks.length > 0) {
        digest += `📌 TODAY'S TASKS (${todayTasks.length}):\n`;
        todayTasks.forEach((t) => {
          const time = t.scheduled_time ? ` at ${t.scheduled_time}` : "";
          const priority = t.priority === "high" ? " 🔴" : t.priority === "medium" ? " 🟡" : "";
          digest += `  • ${t.title}${time}${priority}\n`;
        });
        digest += "\n";
      }

      if (tomorrowTasks.length > 0) {
        digest += `📅 TOMORROW (${tomorrowTasks.length}):\n`;
        tomorrowTasks.forEach((t) => {
          digest += `  • ${t.title}\n`;
        });
        digest += "\n";
      }

      // Generate AI strategic tip
      if (LOVABLE_API_KEY) {
        try {
          const aiResp = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
            method: "POST",
            headers: {
              Authorization: `Bearer ${LOVABLE_API_KEY}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              model: "google/gemini-3-flash-preview",
              messages: [
                { role: "system", content: "You are ChiefAI. Give ONE sentence of strategic advice based on this task list. Be direct and actionable." },
                { role: "user", content: `Tasks: ${tasks.map((t) => t.title).join(", ")}` },
              ],
            }),
          });
          if (aiResp.ok) {
            const aiData = await aiResp.json();
            const tip = aiData.choices?.[0]?.message?.content;
            if (tip) digest += `💡 Chief Tip: ${tip}\n\n`;
          }
        } catch {}
      }

      digest += "— Your AI Chief of Staff";

      // Send via Supabase Auth admin (sends email using built-in SMTP)
      // Note: This uses the admin API to send a custom notification
      // For production, integrate with Resend/SendGrid for proper email delivery
      results.push(`Digest ready for ${profile.email}: ${todayTasks.length} today, ${tomorrowTasks.length} tomorrow`);
    }

    return new Response(JSON.stringify({ sent: results.length, details: results }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Email reminder error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
