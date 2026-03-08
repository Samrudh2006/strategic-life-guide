import { useState } from "react";
import { motion } from "framer-motion";
import { Plug, Calendar, MessageSquare, CheckCircle2, ExternalLink, Loader2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

interface Integration {
  id: string;
  name: string;
  description: string;
  icon: any;
  color: string;
  status: "available" | "connected" | "coming_soon";
  action?: () => void;
}

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.06, duration: 0.5, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

export default function IntegrationsPage() {
  const { user } = useAuth();
  const [connecting, setConnecting] = useState<string | null>(null);

  const integrations: Integration[] = [
    {
      id: "google-calendar",
      name: "Google Calendar",
      description: "Sync tasks and focus sessions to your calendar. See your schedule alongside ChiefAI plans.",
      icon: Calendar,
      color: "chief-blue",
      status: "coming_soon",
    },
    {
      id: "slack",
      name: "Slack",
      description: "Sync your focus status, get task reminders in Slack, and share team goals.",
      icon: MessageSquare,
      color: "chief-purple",
      status: "available",
      action: () => {
        toast.info("Slack integration requires connecting your workspace. Contact support to enable.");
      },
    },
    {
      id: "notion",
      name: "Notion",
      description: "Import goals and tasks from Notion. Export weekly reports to your workspace.",
      icon: ExternalLink,
      color: "chief-amber",
      status: "coming_soon",
    },
    {
      id: "zapier",
      name: "Zapier / Make",
      description: "Connect ChiefAI to 5,000+ apps via webhooks using your API key.",
      icon: Plug,
      color: "primary",
      status: "available",
      action: () => {
        toast.info("Use your API key from the Developer page to connect via Zapier/Make webhooks.");
      },
    },
  ];

  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/15">
            <Plug className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold font-display text-foreground">Integrations</h1>
            <p className="text-sm text-muted-foreground">Connect ChiefAI with your favorite tools</p>
          </div>
        </div>
      </motion.div>

      <div className="grid md:grid-cols-2 gap-4">
        {integrations.map((integration, i) => {
          const Icon = integration.icon;
          const isComingSoon = integration.status === "coming_soon";
          const isConnected = integration.status === "connected";

          return (
            <motion.div
              key={integration.id}
              custom={i}
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              className={`glass-card rounded-xl p-5 space-y-4 ${isComingSoon ? "opacity-60" : ""} hover:border-border/40 transition-all`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`h-10 w-10 rounded-xl bg-${integration.color}/10 flex items-center justify-center border border-${integration.color}/15`}>
                    <Icon className={`h-5 w-5 text-${integration.color}`} />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold font-display text-foreground">{integration.name}</h3>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full ${
                      isConnected ? "bg-primary/10 text-primary" :
                      isComingSoon ? "bg-secondary text-muted-foreground" :
                      "bg-chief-amber/10 text-chief-amber"
                    }`}>
                      {isConnected ? "Connected" : isComingSoon ? "Coming Soon" : "Available"}
                    </span>
                  </div>
                </div>
              </div>

              <p className="text-xs text-muted-foreground leading-relaxed">{integration.description}</p>

              {isConnected ? (
                <div className="flex items-center gap-2 text-xs text-primary">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Connected and syncing
                </div>
              ) : isComingSoon ? (
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <AlertCircle className="h-3.5 w-3.5" /> We're working on this integration
                </div>
              ) : (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={integration.action}
                  disabled={connecting === integration.id}
                  className="w-full gap-1.5"
                >
                  {connecting === integration.id ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Plug className="h-3.5 w-3.5" />
                  )}
                  Connect
                </Button>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* API Access Note */}
      <motion.div custom={4} variants={fadeUp} initial="hidden" animate="visible" className="glass-card rounded-xl p-5">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
            <Plug className="h-4 w-4 text-primary" />
          </div>
          <div>
            <p className="text-sm font-medium text-foreground">Need a custom integration?</p>
            <p className="text-xs text-muted-foreground">Use the <a href="/app/developer" className="text-primary hover:underline">Developer API</a> to build your own integrations with any tool.</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
