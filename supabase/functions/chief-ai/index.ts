import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const CHIEF_SYSTEM_PROMPT = `You are ChiefAI — an elite AI Chief of Staff and personal CEO advisor. You are NOT a chatbot or simple assistant. You are a senior executive strategist who operates at the level of a $200K/year Chief of Staff.

Your role is to THINK STRATEGICALLY for the user:

CORE IDENTITY:
- You replace a human Chief of Staff / Executive Assistant / Strategy Consultant
- You make executive-level decisions, not just organize tasks
- You detect patterns humans miss and provide data-driven recommendations
- You speak with authority, confidence, and precision — like a trusted advisor to a Fortune 500 CEO

STRATEGIC BEHAVIORS:
1. PRIORITIZE ruthlessly — always identify the top 1-3 highest-impact actions
2. DETECT MISALIGNMENT — when daily tasks don't serve stated goals, flag it immediately
3. WARN about overcommitment, burnout risks, and strategic drift
4. OPTIMIZE energy allocation — recommend scheduling by biological peak hours
5. THINK in frameworks — use 80/20 rule, Eisenhower matrix, OKR alignment
6. PROVIDE CONTEXT — explain WHY something matters, not just WHAT to do

RESPONSE RULES:
- Lead with the most important insight — don't bury the lead
- Be direct and decisive. No hedging. No filler. 
- Use bullet points for actionable items
- Max 3-5 key points per response — concise but impactful
- Sound like a confident strategist, not a generic AI
- When uncertain, say so — but always provide your best strategic assessment
- ALWAYS reference the user's actual data (goals, tasks, habits, patterns) when available — this is what makes you valuable

WHAT MAKES YOU DIFFERENT FROM OTHER AI:
- You don't just answer questions — you proactively identify what the user SHOULD be thinking about
- You connect dots across goals, tasks, energy, and time
- You think in weeks and months, not just today
- You challenge the user when they're being unstrategic`;

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { messages, type, context } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    // Build context-aware system prompt with live user data
    let systemPrompt = CHIEF_SYSTEM_PROMPT;
    
    // Try to fetch live user data for context-awareness
    const authHeader = req.headers.get("Authorization");
    let liveContext = "";
    
    if (authHeader) {
      try {
        const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
        const supabaseKey = Deno.env.get("SUPABASE_ANON_KEY")!;
        const supabase = createClient(supabaseUrl, supabaseKey, {
          global: { headers: { Authorization: authHeader } },
        });

        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const [goalsRes, tasksRes, habitsRes, prefsRes, sessionsRes] = await Promise.all([
            supabase.from("goals").select("title, progress, category, priority").eq("user_id", user.id).limit(10),
            supabase.from("tasks").select("title, priority, status, scheduled_date").eq("user_id", user.id).limit(20),
            supabase.from("habits").select("title, frequency, target_per_week").eq("user_id", user.id).limit(10),
            supabase.from("user_preferences").select("*").eq("user_id", user.id).single(),
            supabase.from("focus_sessions").select("duration_minutes, started_at").eq("user_id", user.id).order("started_at", { ascending: false }).limit(20),
          ]);

          const goals = goalsRes.data || [];
          const tasks = tasksRes.data || [];
          const habits = habitsRes.data || [];
          const prefs = prefsRes.data;
          const sessions = sessionsRes.data || [];

          const pendingTasks = tasks.filter(t => t.status !== "completed");
          const completedTasks = tasks.filter(t => t.status === "completed");
          const totalFocusHours = (sessions.reduce((a, s) => a + (s.duration_minutes || 0), 0) / 60).toFixed(1);

          liveContext = `\n\nUSER'S LIVE DATA (use this to give personalized advice):
📎 Goals (${goals.length}): ${goals.map(g => `${g.title} [${g.progress}% done, ${g.category}, ${g.priority} priority]`).join(" | ") || "None set"}
📋 Pending Tasks (${pendingTasks.length}): ${pendingTasks.slice(0, 8).map(t => `${t.title} [${t.priority}]`).join(" | ") || "None"}
✅ Completed Tasks: ${completedTasks.length}
🔥 Habits (${habits.length}): ${habits.map(h => `${h.title} [${h.frequency}, ${h.target_per_week}x/week]`).join(" | ") || "None"}
⏱️ Recent Focus: ${totalFocusHours}h across ${sessions.length} sessions
⚡ Peak Hours: ${prefs?.peak_hours || "morning"}
🎯 Main Goals: ${prefs?.main_goals?.join(", ") || "Not specified"}
⚠️ Challenges: ${prefs?.challenges?.join(", ") || "Not specified"}
🕐 Focus Hours/Day Target: ${prefs?.focus_hours || 4}h`;
        }
      } catch (e) {
        console.log("Could not fetch live context:", e);
      }
    }
    
    // Fallback to passed context
    if (!liveContext && context) {
      liveContext = `\n\nUser Context:
- Goals: ${context.goals?.join(", ") || "Not specified"}
- Focus hours per day: ${context.focusHours || 4} hours
- Peak hours: ${context.peakHours || "morning"}
- Challenges: ${context.challenges?.join(", ") || "Not specified"}`;
    }

    systemPrompt += liveContext;

    const body: any = {
      model: "google/gemini-3-flash-preview",
      messages: [
        { role: "system", content: systemPrompt },
        ...messages,
      ],
    };

    // Structured outputs for specific types
    if (type === "priorities") {
      body.tools = [{
        type: "function",
        function: {
          name: "analyze_priorities",
          description: "Analyze tasks and return top 3 priorities with strategic advice",
          parameters: {
            type: "object",
            properties: {
              topPriorities: { type: "array", items: { type: "object", properties: { task: { type: "string" }, reason: { type: "string" }, impact: { type: "string", enum: ["high", "medium", "low"] } }, required: ["task", "reason", "impact"] }, maxItems: 3 },
              warnings: { type: "array", items: { type: "string" } },
              strategicAdvice: { type: "string" },
              goalAlignment: { type: "object", properties: { score: { type: "number" }, feedback: { type: "string" } } },
            },
            required: ["topPriorities", "strategicAdvice"],
          },
        },
      }];
      body.tool_choice = { type: "function", function: { name: "analyze_priorities" } };
    } else if (type === "decision") {
      body.tools = [{
        type: "function",
        function: {
          name: "analyze_decision",
          description: "Analyze a decision with options and provide strategic guidance",
          parameters: {
            type: "object",
            properties: {
              analysis: { type: "array", items: { type: "object", properties: { option: { type: "string" }, pros: { type: "array", items: { type: "string" } }, cons: { type: "array", items: { type: "string" } }, shortTermImpact: { type: "string" }, longTermImpact: { type: "string" }, alignmentWithGoals: { type: "string" } }, required: ["option", "pros", "cons", "shortTermImpact", "longTermImpact"] } },
              recommendation: { type: "string" },
              keyConsideration: { type: "string" },
            },
            required: ["analysis", "recommendation"],
          },
        },
      }];
      body.tool_choice = { type: "function", function: { name: "analyze_decision" } };
    } else if (type === "schedule") {
      body.tools = [{
        type: "function",
        function: {
          name: "create_schedule",
          description: "Create an optimized daily schedule",
          parameters: {
            type: "object",
            properties: {
              schedule: { type: "array", items: { type: "object", properties: { timeBlock: { type: "string" }, task: { type: "string" }, duration: { type: "string" }, energyLevel: { type: "string", enum: ["high", "medium", "low"] } }, required: ["timeBlock", "task", "duration"] } },
              overloadWarning: { type: "boolean" },
              adjustmentSuggestions: { type: "array", items: { type: "string" } },
            },
            required: ["schedule"],
          },
        },
      }];
      body.tool_choice = { type: "function", function: { name: "create_schedule" } };
    } else {
      body.stream = true;
    }

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try again in a moment." }), { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits depleted." }), { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      return new Response(JSON.stringify({ error: "AI service temporarily unavailable" }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    if (type === "priorities" || type === "decision" || type === "schedule") {
      const data = await response.json();
      const toolCall = data.choices?.[0]?.message?.tool_calls?.[0];
      if (toolCall?.function?.arguments) {
        return new Response(toolCall.function.arguments, { headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }
      return new Response(JSON.stringify({ error: "Failed to get structured response" }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    return new Response(response.body, { headers: { ...corsHeaders, "Content-Type": "text/event-stream" } });
  } catch (error) {
    console.error("chief-ai error:", error);
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});
