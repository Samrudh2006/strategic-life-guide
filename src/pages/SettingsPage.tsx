import { motion } from "framer-motion";
import { User, Bell, Palette, Brain, Shield } from "lucide-react";
import { Switch } from "@/components/ui/switch";

export default function SettingsPage() {
  return (
    <div className="p-6 lg:p-8 max-w-3xl mx-auto space-y-6">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <h1 className="text-2xl font-bold text-foreground">Settings</h1>
        <p className="text-sm text-muted-foreground mt-1">Customize your ChiefAI experience.</p>
      </motion.div>

      <div className="space-y-4">
        {[
          {
            icon: User, label: "Profile", desc: "Update your name and preferences",
            items: [
              { label: "Display Name", value: "Sam" },
              { label: "Email", value: "sam@example.com" },
            ],
          },
          {
            icon: Brain, label: "AI Settings", desc: "Configure your Chief of Staff",
            toggles: [
              { label: "Daily briefing notifications", default: true },
              { label: "AI task prioritization", default: true },
              { label: "Weekly strategy reports", default: true },
              { label: "Energy pattern analysis", default: false },
            ],
          },
          {
            icon: Bell, label: "Notifications", desc: "Manage alert preferences",
            toggles: [
              { label: "Focus mode reminders", default: true },
              { label: "Goal milestone alerts", default: true },
              { label: "Overload warnings", default: true },
            ],
          },
        ].map((section, i) => (
          <motion.div
            key={section.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="glass-card rounded-xl p-5"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                <section.icon className="h-4 w-4 text-primary" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-foreground">{section.label}</h2>
                <p className="text-xs text-muted-foreground">{section.desc}</p>
              </div>
            </div>
            {"items" in section && section.items && (
              <div className="space-y-3 ml-11">
                {section.items.map((item) => (
                  <div key={item.label} className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">{item.label}</span>
                    <span className="text-xs text-foreground">{item.value}</span>
                  </div>
                ))}
              </div>
            )}
            {"toggles" in section && section.toggles && (
              <div className="space-y-3 ml-11">
                {section.toggles.map((toggle) => (
                  <div key={toggle.label} className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">{toggle.label}</span>
                    <Switch defaultChecked={toggle.default} />
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
}
