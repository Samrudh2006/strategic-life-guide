import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { User, Bell, Brain, Shield, Save, Loader2, LogOut, Sparkles, Palette, Moon, Sun, Monitor } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { useTheme } from "next-themes";

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.08, duration: 0.4, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

export default function SettingsPage() {
  const { user } = useAuth();
  const { theme, setTheme } = useTheme();
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [focusHours, setFocusHours] = useState(4);
  const [saving, setSaving] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      if (!user) return;
      const { data } = await supabase
        .from("profiles")
        .select("display_name, email, focus_hours_per_day")
        .eq("id", user.id)
        .single();
      if (data) {
        setDisplayName(data.display_name || "");
        setEmail(data.email || user.email || "");
        setFocusHours(data.focus_hours_per_day || 4);
      }
      setLoaded(true);
    };
    fetchProfile();
  }, [user]);

  const saveProfile = async () => {
    if (!user) return;
    setSaving(true);
    const { error } = await supabase
      .from("profiles")
      .update({ display_name: displayName, focus_hours_per_day: focusHours })
      .eq("id", user.id);
    if (error) toast.error("Failed to save");
    else toast.success("Profile updated!");
    setSaving(false);
  };

  return (
    <div className="p-6 lg:p-8 max-w-3xl mx-auto space-y-6">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <h1 className="text-2xl font-bold font-display text-foreground">Settings</h1>
        <p className="text-sm text-muted-foreground mt-1">Customize your ChiefAI experience.</p>
      </motion.div>

      {/* Profile Section */}
      <motion.div custom={0} variants={fadeUp} initial="hidden" animate="visible" className="glass-card rounded-xl p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/15">
            <User className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h2 className="text-sm font-semibold font-display text-foreground">Profile</h2>
            <p className="text-xs text-muted-foreground">Your personal information</p>
          </div>
        </div>
        <div className="space-y-4 ml-0">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Display Name</label>
              <Input
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="bg-secondary/30 border-border/50 h-10"
                placeholder="Your name"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Email</label>
              <Input
                value={email}
                disabled
                className="bg-secondary/20 border-border/30 h-10 text-muted-foreground"
              />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Daily Focus Target</label>
            <div className="flex items-center gap-3">
              {[2, 4, 6, 8].map((h) => (
                <button
                  key={h}
                  onClick={() => setFocusHours(h)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 ${
                    focusHours === h
                      ? "bg-primary/10 text-primary border border-primary/20 shadow-[0_0_10px_-5px_hsl(var(--primary)/0.3)]"
                      : "bg-secondary/30 text-muted-foreground hover:bg-secondary/50 border border-transparent"
                  }`}
                >
                  {h}h
                </button>
              ))}
            </div>
          </div>
          <Button
            onClick={saveProfile}
            disabled={saving}
            size="sm"
            className="gap-2 shadow-[0_0_10px_-5px_hsl(var(--primary)/0.3)]"
          >
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
            Save Changes
          </Button>
        </div>
      </motion.div>

      {/* Appearance */}
      <motion.div custom={0.5} variants={fadeUp} initial="hidden" animate="visible" className="glass-card rounded-xl p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="h-10 w-10 rounded-xl bg-chief-cyan/10 flex items-center justify-center border border-chief-cyan/15">
            <Palette className="h-5 w-5 text-chief-cyan" />
          </div>
          <div>
            <h2 className="text-sm font-semibold font-display text-foreground">Appearance</h2>
            <p className="text-xs text-muted-foreground">Customize your visual experience</p>
          </div>
        </div>
        <div className="flex gap-3">
          {[
            { value: "dark", label: "Dark", icon: Moon },
            { value: "light", label: "Light", icon: Sun },
            { value: "system", label: "System", icon: Monitor },
          ].map((opt) => (
            <button
              key={opt.value}
              onClick={() => setTheme(opt.value)}
              className={`flex-1 flex flex-col items-center gap-2 p-4 rounded-xl text-sm font-medium transition-all duration-300 ${
                theme === opt.value
                  ? "bg-primary/10 text-primary border border-primary/20 shadow-[0_0_10px_-5px_hsl(var(--primary)/0.3)]"
                  : "bg-secondary/30 text-muted-foreground hover:bg-secondary/50 border border-transparent"
              }`}
            >
              <opt.icon className="h-5 w-5" />
              {opt.label}
            </button>
          ))}
        </div>
      </motion.div>

      {/* AI Settings */}
      <motion.div custom={1} variants={fadeUp} initial="hidden" animate="visible" className="glass-card rounded-xl p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="h-10 w-10 rounded-xl bg-chief-purple/10 flex items-center justify-center border border-chief-purple/15">
            <Brain className="h-5 w-5 text-chief-purple" />
          </div>
          <div>
            <h2 className="text-sm font-semibold font-display text-foreground">AI Configuration</h2>
            <p className="text-xs text-muted-foreground">Configure your Chief of Staff</p>
          </div>
        </div>
        <div className="space-y-4">
          {[
            { label: "Daily strategic briefing", desc: "Get personalized morning advice", default: true },
            { label: "AI task prioritization", desc: "Auto-sort tasks by impact", default: true },
            { label: "Weekly strategy reports", desc: "Comprehensive weekly analysis", default: true },
            { label: "Energy pattern analysis", desc: "Detect your peak productivity hours", default: true },
            { label: "Focus mode AI coach", desc: "Real-time tips during sessions", default: false },
          ].map((toggle) => (
            <div key={toggle.label} className="flex items-center justify-between p-3 rounded-lg hover:bg-secondary/20 transition-colors duration-200">
              <div>
                <span className="text-sm text-foreground font-medium">{toggle.label}</span>
                <p className="text-[11px] text-muted-foreground">{toggle.desc}</p>
              </div>
              <Switch defaultChecked={toggle.default} />
            </div>
          ))}
        </div>
      </motion.div>

      {/* Notifications */}
      <motion.div custom={2} variants={fadeUp} initial="hidden" animate="visible" className="glass-card rounded-xl p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="h-10 w-10 rounded-xl bg-chief-amber/10 flex items-center justify-center border border-chief-amber/15">
            <Bell className="h-5 w-5 text-chief-amber" />
          </div>
          <div>
            <h2 className="text-sm font-semibold font-display text-foreground">Notifications</h2>
            <p className="text-xs text-muted-foreground">Manage alert preferences</p>
          </div>
        </div>
        <div className="space-y-4">
          {[
            { label: "Focus mode reminders", default: true },
            { label: "Goal milestone alerts", default: true },
            { label: "Overload warnings", default: true },
            { label: "Weekly digest email", default: false },
          ].map((toggle) => (
            <div key={toggle.label} className="flex items-center justify-between p-3 rounded-lg hover:bg-secondary/20 transition-colors duration-200">
              <span className="text-sm text-foreground">{toggle.label}</span>
              <Switch defaultChecked={toggle.default} />
            </div>
          ))}
        </div>
      </motion.div>

      {/* Data & Privacy */}
      <motion.div custom={3} variants={fadeUp} initial="hidden" animate="visible" className="glass-card rounded-xl p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="h-10 w-10 rounded-xl bg-chief-blue/10 flex items-center justify-center border border-chief-blue/15">
            <Shield className="h-5 w-5 text-chief-blue" />
          </div>
          <div>
            <h2 className="text-sm font-semibold font-display text-foreground">Data & Privacy</h2>
            <p className="text-xs text-muted-foreground">Your data is encrypted end-to-end</p>
          </div>
        </div>
        <div className="p-4 rounded-lg bg-primary/5 border border-primary/10">
          <div className="flex items-start gap-3">
            <Sparkles className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
            <p className="text-xs text-muted-foreground leading-relaxed">
              ChiefAI processes your data securely. Your tasks, goals, and focus sessions are private and encrypted. 
              AI analysis is performed in real-time and is never stored externally.
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
