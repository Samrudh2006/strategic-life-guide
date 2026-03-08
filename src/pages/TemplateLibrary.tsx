import { useState } from "react";
import { motion } from "framer-motion";
import { BookTemplate, Target, Flame, Brain, Briefcase, Code, GraduationCap, Heart, Rocket, CheckCircle2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

interface Template {
  id: string;
  role: string;
  roleIcon: any;
  roleColor: string;
  goals: Array<{ title: string; category: string; description: string }>;
  habits: Array<{ title: string; frequency: string; target_per_week: number; color: string }>;
}

const templates: Template[] = [
  {
    id: "ceo",
    role: "CEO / Founder",
    roleIcon: Briefcase,
    roleColor: "chief-purple",
    goals: [
      { title: "Scale revenue to $1M ARR", category: "career", description: "Focus on growth metrics and sales pipeline" },
      { title: "Build leadership team", category: "career", description: "Hire 3 key leadership positions" },
      { title: "Maintain work-life balance", category: "health", description: "Protect personal time despite company demands" },
      { title: "Network with 50 industry leaders", category: "relationships", description: "Expand strategic connections" },
    ],
    habits: [
      { title: "Morning strategy review", frequency: "daily", target_per_week: 5, color: "primary" },
      { title: "Exercise 30 min", frequency: "daily", target_per_week: 5, color: "chief-blue" },
      { title: "Read industry news", frequency: "daily", target_per_week: 7, color: "chief-amber" },
      { title: "1:1 with direct report", frequency: "daily", target_per_week: 5, color: "chief-purple" },
      { title: "Reflect & journal", frequency: "daily", target_per_week: 5, color: "chief-rose" },
    ],
  },
  {
    id: "developer",
    role: "Software Developer",
    roleIcon: Code,
    roleColor: "primary",
    goals: [
      { title: "Master a new framework", category: "career", description: "Deep dive into a trending technology" },
      { title: "Ship 2 side projects", category: "career", description: "Build and launch personal projects" },
      { title: "Contribute to open source", category: "personal_growth", description: "Make meaningful OSS contributions" },
      { title: "Improve system design skills", category: "career", description: "Study distributed systems" },
    ],
    habits: [
      { title: "Code for 2 hours (deep work)", frequency: "daily", target_per_week: 6, color: "primary" },
      { title: "Read technical articles", frequency: "daily", target_per_week: 5, color: "chief-blue" },
      { title: "Solve 1 algorithm problem", frequency: "daily", target_per_week: 5, color: "chief-amber" },
      { title: "Walk 30 min (screen break)", frequency: "daily", target_per_week: 7, color: "chief-rose" },
      { title: "Write TIL note", frequency: "daily", target_per_week: 5, color: "chief-purple" },
    ],
  },
  {
    id: "student",
    role: "University Student",
    roleIcon: GraduationCap,
    roleColor: "chief-blue",
    goals: [
      { title: "Achieve 3.8+ GPA this semester", category: "career", description: "Focus on academic excellence" },
      { title: "Land summer internship", category: "career", description: "Apply to 20+ companies" },
      { title: "Build a strong network", category: "relationships", description: "Connect with professors and peers" },
      { title: "Develop a daily study routine", category: "personal_growth", description: "Consistent deep study sessions" },
    ],
    habits: [
      { title: "Study 3 hours focused", frequency: "daily", target_per_week: 6, color: "chief-blue" },
      { title: "Review lecture notes", frequency: "daily", target_per_week: 5, color: "primary" },
      { title: "Exercise or sport", frequency: "daily", target_per_week: 4, color: "chief-rose" },
      { title: "Read 20 pages", frequency: "daily", target_per_week: 7, color: "chief-amber" },
      { title: "Network / reach out to 1 person", frequency: "daily", target_per_week: 3, color: "chief-purple" },
    ],
  },
  {
    id: "creative",
    role: "Creative Professional",
    roleIcon: Heart,
    roleColor: "chief-rose",
    goals: [
      { title: "Complete portfolio redesign", category: "career", description: "Showcase best work with modern design" },
      { title: "Grow audience to 10K", category: "career", description: "Build social media presence" },
      { title: "Learn a new creative tool", category: "personal_growth", description: "Expand skillset" },
      { title: "Launch a passion project", category: "personal_growth", description: "Create something meaningful" },
    ],
    habits: [
      { title: "Creative work (2 hours)", frequency: "daily", target_per_week: 6, color: "chief-rose" },
      { title: "Share work online", frequency: "daily", target_per_week: 5, color: "primary" },
      { title: "Study inspiration/references", frequency: "daily", target_per_week: 5, color: "chief-amber" },
      { title: "Meditate 10 min", frequency: "daily", target_per_week: 7, color: "chief-blue" },
      { title: "Sketch/brainstorm ideas", frequency: "daily", target_per_week: 5, color: "chief-purple" },
    ],
  },
  {
    id: "entrepreneur",
    role: "Solopreneur",
    roleIcon: Rocket,
    roleColor: "chief-amber",
    goals: [
      { title: "Reach $5K MRR", category: "finance", description: "Build sustainable revenue" },
      { title: "Automate 80% of operations", category: "career", description: "Systems over hustle" },
      { title: "Build email list to 5K", category: "career", description: "Own your audience" },
      { title: "Maintain health despite hustle", category: "health", description: "Sustainable energy management" },
    ],
    habits: [
      { title: "Deep work on product", frequency: "daily", target_per_week: 6, color: "chief-amber" },
      { title: "Content creation", frequency: "daily", target_per_week: 5, color: "primary" },
      { title: "Customer outreach", frequency: "daily", target_per_week: 5, color: "chief-purple" },
      { title: "Exercise 30 min", frequency: "daily", target_per_week: 5, color: "chief-rose" },
      { title: "Review metrics", frequency: "daily", target_per_week: 5, color: "chief-blue" },
    ],
  },
];

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.06, duration: 0.5, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

export default function TemplateLibrary() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [applying, setApplying] = useState<string | null>(null);
  const [applied, setApplied] = useState<Set<string>>(new Set());

  const applyTemplate = async (template: Template) => {
    if (!user) return;
    setApplying(template.id);

    try {
      // Insert goals
      const goalInserts = template.goals.map((g) => ({
        user_id: user.id,
        title: g.title,
        category: g.category,
        description: g.description,
        priority: "high",
        progress: 0,
      }));
      const { error: goalsError } = await supabase.from("goals").insert(goalInserts);
      if (goalsError) throw goalsError;

      // Insert habits
      const habitInserts = template.habits.map((h) => ({
        user_id: user.id,
        title: h.title,
        frequency: h.frequency,
        target_per_week: h.target_per_week,
        color: h.color,
      }));
      const { error: habitsError } = await supabase.from("habits").insert(habitInserts);
      if (habitsError) throw habitsError;

      queryClient.invalidateQueries({ queryKey: ["goals"] });
      queryClient.invalidateQueries({ queryKey: ["habits"] });
      setApplied((prev) => new Set(prev).add(template.id));
      toast.success(`${template.role} template applied! ${template.goals.length} goals + ${template.habits.length} habits added.`);
    } catch (error: any) {
      toast.error(error.message || "Failed to apply template");
    } finally {
      setApplying(null);
    }
  };

  return (
    <div className="p-6 lg:p-8 max-w-5xl mx-auto space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 rounded-xl bg-chief-amber/10 flex items-center justify-center border border-chief-amber/15">
            <BookTemplate className="h-5 w-5 text-chief-amber" />
          </div>
          <div>
            <h1 className="text-2xl font-bold font-display text-foreground">Template Library</h1>
            <p className="text-sm text-muted-foreground">Pre-built goal & habit systems by role. One-click setup.</p>
          </div>
        </div>
      </motion.div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {templates.map((template, i) => {
          const Icon = template.roleIcon;
          const isApplied = applied.has(template.id);
          const isApplying = applying === template.id;

          return (
            <motion.div
              key={template.id}
              custom={i}
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              className={`glass-card rounded-xl p-5 space-y-4 hover:border-border/40 transition-all ${isApplied ? "border-primary/30" : ""}`}
            >
              <div className="flex items-center gap-3">
                <div className={`h-10 w-10 rounded-xl bg-${template.roleColor}/10 flex items-center justify-center border border-${template.roleColor}/15`}>
                  <Icon className={`h-5 w-5 text-${template.roleColor}`} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold font-display text-foreground">{template.role}</h3>
                  <p className="text-[10px] text-muted-foreground">{template.goals.length} goals • {template.habits.length} habits</p>
                </div>
              </div>

              <div className="space-y-2">
                <div>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1.5 flex items-center gap-1">
                    <Target className="h-2.5 w-2.5" /> Goals
                  </p>
                  <div className="space-y-1">
                    {template.goals.map((g) => (
                      <p key={g.title} className="text-xs text-foreground/80 flex items-start gap-1.5">
                        <span className="text-primary mt-0.5">•</span>
                        <span className="line-clamp-1">{g.title}</span>
                      </p>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1.5 flex items-center gap-1">
                    <Flame className="h-2.5 w-2.5" /> Habits
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {template.habits.map((h) => (
                      <span key={h.title} className="text-[10px] px-2 py-0.5 rounded-full bg-secondary/50 text-muted-foreground">
                        {h.title}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <Button
                onClick={() => applyTemplate(template)}
                disabled={isApplying || isApplied}
                variant={isApplied ? "outline" : "default"}
                size="sm"
                className={`w-full gap-1.5 ${isApplied ? "border-primary/30 text-primary" : ""}`}
              >
                {isApplied ? (
                  <><CheckCircle2 className="h-3.5 w-3.5" /> Applied</>
                ) : isApplying ? (
                  "Applying..."
                ) : (
                  <><Plus className="h-3.5 w-3.5" /> Use Template</>
                )}
              </Button>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
