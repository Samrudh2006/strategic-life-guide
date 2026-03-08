import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

async function hashKey(key: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(key);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hashBuffer)).map(b => b.toString(16).padStart(2, "0")).join("");
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, serviceRoleKey);

    // Auth via API key
    const authHeader = req.headers.get("Authorization") || "";
    const apiKey = authHeader.replace("Bearer ", "").trim();
    
    if (!apiKey || !apiKey.startsWith("chief_")) {
      return new Response(JSON.stringify({ error: "Invalid API key. Keys start with 'chief_'" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const keyHash = await hashKey(apiKey);

    // Find key in database
    const { data: keyRecord, error: keyError } = await supabase
      .from("api_keys")
      .select("*")
      .eq("key_hash", keyHash)
      .eq("revoked", false)
      .single();

    if (keyError || !keyRecord) {
      return new Response(JSON.stringify({ error: "Invalid or revoked API key" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Update last used
    await supabase.from("api_keys").update({ last_used_at: new Date().toISOString() }).eq("id", keyRecord.id);

    const userId = keyRecord.user_id;
    const url = new URL(req.url);
    const path = url.pathname.split("/").pop() || "";

    let responseData: any = null;

    switch (path) {
      case "tasks": {
        const { data } = await supabase.from("tasks").select("id, title, status, priority, scheduled_date, scheduled_time, estimated_minutes, completed_at").eq("user_id", userId).order("created_at", { ascending: false }).limit(100);
        responseData = { tasks: data || [] };
        break;
      }
      case "goals": {
        const { data } = await supabase.from("goals").select("id, title, category, priority, progress, target_date, description").eq("user_id", userId).order("created_at", { ascending: false });
        responseData = { goals: data || [] };
        break;
      }
      case "habits": {
        const { data } = await supabase.from("habits").select("id, title, frequency, target_per_week, color").eq("user_id", userId);
        responseData = { habits: data || [] };
        break;
      }
      case "focus-sessions": {
        const { data } = await supabase.from("focus_sessions").select("id, duration_minutes, started_at, ended_at, task_id").eq("user_id", userId).order("started_at", { ascending: false }).limit(50);
        responseData = { sessions: data || [] };
        break;
      }
      case "profile": {
        const { data } = await supabase.from("profiles").select("display_name, email, focus_hours_per_day").eq("id", userId).single();
        responseData = { profile: data };
        break;
      }
      default:
        responseData = {
          endpoints: ["/tasks", "/goals", "/habits", "/focus-sessions", "/profile"],
          docs: "Use Authorization: Bearer chief_YOUR_KEY header",
        };
    }

    return new Response(JSON.stringify(responseData), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Public API error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Internal error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
