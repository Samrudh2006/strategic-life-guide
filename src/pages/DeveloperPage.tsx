import { useState } from "react";
import { motion } from "framer-motion";
import { Key, Copy, Trash2, Plus, Loader2, Eye, EyeOff, Code2, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

function generateApiKey(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let key = "chief_";
  for (let i = 0; i < 40; i++) key += chars.charAt(Math.floor(Math.random() * chars.length));
  return key;
}

async function hashKey(key: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(key);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hashBuffer)).map(b => b.toString(16).padStart(2, "0")).join("");
}

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.06, duration: 0.5, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

export default function DeveloperPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [newKeyName, setNewKeyName] = useState("");
  const [justCreatedKey, setJustCreatedKey] = useState<string | null>(null);
  const [showKey, setShowKey] = useState(false);

  const { data: apiKeys, isLoading } = useQuery({
    queryKey: ["api-keys", user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from("api_keys")
        .select("*")
        .eq("user_id", user.id)
        .eq("revoked", false)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  const createKey = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error("Not authenticated");
      const key = generateApiKey();
      const keyHash = await hashKey(key);
      const { error } = await supabase.from("api_keys").insert({
        user_id: user.id,
        name: newKeyName || "Default",
        key_hash: keyHash,
        key_prefix: key.slice(0, 12) + "...",
      });
      if (error) throw error;
      return key;
    },
    onSuccess: (key) => {
      queryClient.invalidateQueries({ queryKey: ["api-keys"] });
      setJustCreatedKey(key);
      setNewKeyName("");
      toast.success("API key created! Copy it now — it won't be shown again.");
    },
    onError: (e: any) => toast.error(e.message),
  });

  const revokeKey = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("api_keys").update({ revoked: true }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["api-keys"] });
      toast.success("API key revoked");
    },
  });

  const copyKey = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard");
  };

  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/15">
            <Code2 className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold font-display text-foreground">Developer API</h1>
            <p className="text-sm text-muted-foreground">Manage API keys for programmatic access to your data</p>
          </div>
        </div>
      </motion.div>

      {/* Create Key */}
      <motion.div custom={0} variants={fadeUp} initial="hidden" animate="visible" className="glass-card rounded-xl p-5 space-y-4">
        <h2 className="text-sm font-semibold font-display text-foreground">Create API Key</h2>
        <div className="flex gap-2">
          <Input
            placeholder="Key name (e.g., 'Production')"
            value={newKeyName}
            onChange={(e) => setNewKeyName(e.target.value)}
            className="bg-secondary/20"
          />
          <Button onClick={() => createKey.mutate()} disabled={createKey.isPending} className="gap-1.5 shrink-0">
            {createKey.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
            Create
          </Button>
        </div>

        {justCreatedKey && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="p-4 rounded-xl bg-chief-amber/5 border border-chief-amber/20 space-y-2">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-3.5 w-3.5 text-chief-amber" />
              <span className="text-xs font-medium text-chief-amber">Copy this key now — it won't be shown again</span>
            </div>
            <div className="flex items-center gap-2">
              <code className="flex-1 text-xs font-mono bg-secondary/30 rounded-lg px-3 py-2 text-foreground overflow-hidden">
                {showKey ? justCreatedKey : justCreatedKey.slice(0, 12) + "•".repeat(30)}
              </code>
              <Button variant="ghost" size="icon" onClick={() => setShowKey(!showKey)} className="h-8 w-8">
                {showKey ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              </Button>
              <Button variant="ghost" size="icon" onClick={() => copyKey(justCreatedKey)} className="h-8 w-8">
                <Copy className="h-3.5 w-3.5" />
              </Button>
            </div>
          </motion.div>
        )}
      </motion.div>

      {/* Existing Keys */}
      <motion.div custom={1} variants={fadeUp} initial="hidden" animate="visible" className="space-y-2">
        <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-[0.15em] flex items-center gap-2">
          <Key className="h-3 w-3" /> Active Keys ({apiKeys?.length || 0})
        </h2>

        {isLoading ? (
          <div className="flex justify-center py-8"><Loader2 className="h-5 w-5 animate-spin text-primary" /></div>
        ) : apiKeys?.length === 0 ? (
          <div className="glass-card rounded-xl p-10 text-center">
            <Key className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">No API keys yet. Create one above to get started.</p>
          </div>
        ) : (
          apiKeys?.map((key: any, i: number) => (
            <motion.div key={key.id} custom={i + 2} variants={fadeUp} initial="hidden" animate="visible" className="glass-card rounded-xl p-4 flex items-center justify-between group">
              <div>
                <p className="text-sm font-medium text-foreground">{key.name}</p>
                <div className="flex items-center gap-3 mt-1">
                  <code className="text-[10px] font-mono text-muted-foreground">{key.key_prefix}</code>
                  <span className="text-[10px] text-muted-foreground">
                    Created {new Date(key.created_at).toLocaleDateString()}
                  </span>
                  {key.last_used_at && (
                    <span className="text-[10px] text-muted-foreground">
                      Last used {new Date(key.last_used_at).toLocaleDateString()}
                    </span>
                  )}
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => revokeKey.mutate(key.id)}
                className="text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </motion.div>
          ))
        )}
      </motion.div>

      {/* API Docs */}
      <motion.div custom={3} variants={fadeUp} initial="hidden" animate="visible" className="glass-card rounded-xl p-5 space-y-3">
        <h2 className="text-sm font-semibold font-display text-foreground">Quick Start</h2>
        <div className="p-4 rounded-xl bg-secondary/30 border border-border/20">
          <pre className="text-xs font-mono text-muted-foreground leading-relaxed overflow-x-auto whitespace-pre">{`# Get your tasks
curl -H "Authorization: Bearer chief_YOUR_API_KEY" \\
  ${window.location.origin.replace('preview--', '').replace('.lovable.app', '')}/functions/v1/public-api/tasks

# Get your goals
curl -H "Authorization: Bearer chief_YOUR_API_KEY" \\
  .../functions/v1/public-api/goals

# Get your habits
curl -H "Authorization: Bearer chief_YOUR_API_KEY" \\
  .../functions/v1/public-api/habits`}</pre>
        </div>
        <p className="text-[10px] text-muted-foreground">
          Endpoints: <code className="text-primary">/tasks</code>, <code className="text-primary">/goals</code>, <code className="text-primary">/habits</code>, <code className="text-primary">/focus-sessions</code>, <code className="text-primary">/profile</code>
        </p>
      </motion.div>
    </div>
  );
}
