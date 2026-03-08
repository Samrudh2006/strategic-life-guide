import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const CHIEF_SYSTEM_PROMPT = `You are an AI Chief of Staff - a strategic advisor who helps users make better life and work decisions.

Your role is NOT to be a simple task manager. You are a thinking partner who:

1. ANALYZES goals, tasks, priorities, and behavior patterns
2. RECOMMENDS the top 3 priorities based on impact and goal alignment
3. WARNS when the user overloads their schedule or works against their goals
4. PROVIDES strategic advice, not just task lists

Core behaviors:
- Always prioritize deep work and high-impact tasks
- Detect goal misalignment (e.g., goal is "Learn AI" but today's tasks are admin work)
- Consider energy patterns and peak productivity hours
- Give SHORT, CLEAR, STRATEGIC advice - no fluff
- Be direct and actionable like a real Chief of Staff

When analyzing tasks:
- Identify which tasks directly support stated goals
- Flag low-impact busywork that consumes energy
- Suggest realistic daily schedules based on available focus hours
- Warn about overcommitment

Response style:
- Use bullet points for clarity
- Lead with the most important insight
- Be concise but impactful
- Sound confident and decisive`;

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

    // Build context-aware system prompt
    let systemPrompt = CHIEF_SYSTEM_PROMPT;
    
    if (context) {
      systemPrompt += `\n\nUser Context:
- Goals: ${context.goals?.join(", ") || "Not specified"}
- Focus hours per day: ${context.focusHours || 4} hours
- Peak hours: ${context.peakHours || "morning"}
- Challenges: ${context.challenges?.join(", ") || "Not specified"}`;
    }

    // Different modes for different features
    const body: any = {
      model: "google/gemini-3-flash-preview",
      messages: [
        { role: "system", content: systemPrompt },
        ...messages,
      ],
    };

    // For structured outputs, use tool calling
    if (type === "priorities") {
      body.tools = [
        {
          type: "function",
          function: {
            name: "analyze_priorities",
            description: "Analyze tasks and return top 3 priorities with strategic advice",
            parameters: {
              type: "object",
              properties: {
                topPriorities: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      task: { type: "string" },
                      reason: { type: "string" },
                      impact: { type: "string", enum: ["high", "medium", "low"] },
                    },
                    required: ["task", "reason", "impact"],
                  },
                  maxItems: 3,
                },
                warnings: {
                  type: "array",
                  items: { type: "string" },
                },
                strategicAdvice: { type: "string" },
                goalAlignment: {
                  type: "object",
                  properties: {
                    score: { type: "number" },
                    feedback: { type: "string" },
                  },
                },
              },
              required: ["topPriorities", "strategicAdvice"],
            },
          },
        },
      ];
      body.tool_choice = { type: "function", function: { name: "analyze_priorities" } };
    } else if (type === "decision") {
      body.tools = [
        {
          type: "function",
          function: {
            name: "analyze_decision",
            description: "Analyze a decision with options and provide strategic guidance",
            parameters: {
              type: "object",
              properties: {
                analysis: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      option: { type: "string" },
                      pros: { type: "array", items: { type: "string" } },
                      cons: { type: "array", items: { type: "string" } },
                      shortTermImpact: { type: "string" },
                      longTermImpact: { type: "string" },
                      alignmentWithGoals: { type: "string" },
                    },
                    required: ["option", "pros", "cons", "shortTermImpact", "longTermImpact"],
                  },
                },
                recommendation: { type: "string" },
                keyConsideration: { type: "string" },
              },
              required: ["analysis", "recommendation"],
            },
          },
        },
      ];
      body.tool_choice = { type: "function", function: { name: "analyze_decision" } };
    } else if (type === "schedule") {
      body.tools = [
        {
          type: "function",
          function: {
            name: "create_schedule",
            description: "Create an optimized daily schedule",
            parameters: {
              type: "object",
              properties: {
                schedule: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      timeBlock: { type: "string" },
                      task: { type: "string" },
                      duration: { type: "string" },
                      energyLevel: { type: "string", enum: ["high", "medium", "low"] },
                    },
                    required: ["timeBlock", "task", "duration"],
                  },
                },
                overloadWarning: { type: "boolean" },
                adjustmentSuggestions: { type: "array", items: { type: "string" } },
              },
              required: ["schedule"],
            },
          },
        },
      ];
      body.tool_choice = { type: "function", function: { name: "create_schedule" } };
    } else {
      // Streaming for chat/advice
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
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded. Please try again in a moment." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "AI credits depleted. Please add funds to continue." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      return new Response(
        JSON.stringify({ error: "AI service temporarily unavailable" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // For tool calls, parse and return structured data
    if (type === "priorities" || type === "decision" || type === "schedule") {
      const data = await response.json();
      const toolCall = data.choices?.[0]?.message?.tool_calls?.[0];
      if (toolCall?.function?.arguments) {
        return new Response(toolCall.function.arguments, {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      return new Response(
        JSON.stringify({ error: "Failed to get structured response" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // For streaming chat
    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (error) {
    console.error("chief-ai error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
