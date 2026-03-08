import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Brain, Target, Briefcase, GraduationCap, Heart, Rocket, DollarSign,
  Clock, Zap, Moon, Sun, ArrowRight, ArrowLeft, Loader2, CheckCircle2, Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const goalCategories = [
  { id: "career", label: "Career Growth", icon: Briefcase, color: "text-chief-blue", bg: "bg-chief-blue/10", gradient: "from-chief-blue/20 to-chief-blue/5" },
  { id: "learning", label: "Learning & Skills", icon: GraduationCap, color: "text-chief-purple", bg: "bg-chief-purple/10", gradient: "from-chief-purple/20 to-chief-purple/5" },
  { id: "health", label: "Health & Fitness", icon: Heart, color: "text-chief-rose", bg: "bg-chief-rose/10", gradient: "from-chief-rose/20 to-chief-rose/5" },
  { id: "startup", label: "Build a Startup", icon: Rocket, color: "text-primary", bg: "bg-primary/10", gradient: "from-primary/20 to-primary/5" },
  { id: "finance", label: "Financial Goals", icon: DollarSign, color: "text-chief-amber", bg: "bg-chief-amber/10", gradient: "from-chief-amber/20 to-chief-amber/5" },
  { id: "life", label: "Life Balance", icon: Target, color: "text-chief-cyan", bg: "bg-chief-cyan/10", gradient: "from-chief-cyan/20 to-chief-cyan/5" },
];

const focusHoursOptions = [
  { value: 2, label: "2h", desc: "Light focus — great for beginners", emoji: "🌱", ring: "border-chief-cyan/30" },
  { value: 4, label: "4h", desc: "Balanced deep work sessions", emoji: "⚡", ring: "border-chief-blue/30" },
  { value: 6, label: "6h", desc: "Serious productivity mode", emoji: "🔥", ring: "border-chief-amber/30" },
  { value: 8, label: "8h+", desc: "Maximum intensity", emoji: "🚀", ring: "border-chief-rose/30" },
];

const peakHoursOptions = [
  { value: "morning", label: "Morning Person", desc: "6am – 12pm", subtext: "Early bird gets the worm", icon: Sun, color: "text-chief-amber", bg: "bg-chief-amber/10", gradient: "from-chief-amber/15 to-transparent" },
  { value: "afternoon", label: "Afternoon Power", desc: "12pm – 6pm", subtext: "Post-lunch productivity surge", icon: Zap, color: "text-primary", bg: "bg-primary/10", gradient: "from-primary/15 to-transparent" },
  { value: "evening", label: "Night Owl", desc: "6pm – 12am", subtext: "Creative energy after dark", icon: Moon, color: "text-chief-purple", bg: "bg-chief-purple/10", gradient: "from-chief-purple/15 to-transparent" },
];

const challengeOptions = [
  { text: "Procrastination", emoji: "😴", desc: "Putting things off constantly" },
  { text: "Too many distractions", emoji: "📱", desc: "Can't focus for long" },
  { text: "Lack of clear priorities", emoji: "🧭", desc: "Don't know what matters most" },
  { text: "Poor time estimation", emoji: "⏰", desc: "Always underestimating tasks" },
  { text: "Burnout & overwork", emoji: "😮‍💨", desc: "Working too hard, too long" },
  { text: "Staying consistent", emoji: "📉", desc: "Can't maintain habits" },
];

const steps = [
  { id: 1, title: "Your Goals", subtitle: "What areas of life do you want to level up?" },
  { id: 2, title: "Focus Capacity", subtitle: "How many deep work hours can you commit daily?" },
  { id: 3, title: "Peak Energy", subtitle: "When does your brain perform at its best?" },
  { id: 4, title: "Challenges", subtitle: "What obstacles should your AI Chief know about?" },
];

const slideVariants = {
  enter: (direction: number) => ({ x: direction > 0 ? 60 : -60, opacity: 0, scale: 0.98 }),
  center: { x: 0, opacity: 1, scale: 1 },
  exit: (direction: number) => ({ x: direction > 0 ? -60 : 60, opacity: 0, scale: 0.98 }),
};

export default function OnboardingPage() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [direction, setDirection] = useState(1);
  const [loading, setLoading] = useState(false);
  const [selectedGoals, setSelectedGoals] = useState<string[]>([]);
  const [focusHours, setFocusHours] = useState(4);
  const [peakHours, setPeakHours] = useState("morning");
  const [challenges, setChallenges] = useState<string[]>([]);

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) navigate("/auth");
    };
    checkAuth();
  }, [navigate]);

  const toggleGoal = (id: string) =>
    setSelectedGoals((prev) => prev.includes(id) ? prev.filter((g) => g !== id) : [...prev, id]);

  const toggleChallenge = (challenge: string) =>
    setChallenges((prev) => prev.includes(challenge) ? prev.filter((c) => c !== challenge) : [...prev, challenge]);

  const handleNext = () => { if (currentStep < 4) { setDirection(1); setCurrentStep((p) => p + 1); } };
  const handleBack = () => { if (currentStep > 1) { setDirection(-1); setCurrentStep((p) => p - 1); } };

  const handleComplete = async () => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");
      const { error: prefError } = await supabase.from("user_preferences").upsert({
        user_id: user.id, main_goals: selectedGoals, focus_hours: focusHours, peak_hours: peakHours, challenges,
      }, { onConflict: "user_id" });
      if (prefError) throw prefError;
      const { error: profileError } = await supabase.from("profiles").upsert({
        id: user.id, display_name: user.user_metadata?.display_name || "User",
        email: user.email, focus_hours_per_day: focusHours, onboarding_completed: true,
      });
      if (profileError) throw profileError;
      toast.success("Welcome to ChiefAI! Your AI Chief of Staff is ready.");
      navigate("/app");
    } catch (error: any) {
      toast.error(error.message || "Failed to save preferences");
    } finally {
      setLoading(false);
    }
  };

  const canProceed = () => {
    switch (currentStep) {
      case 1: return selectedGoals.length > 0;
      case 2: return focusHours > 0;
      case 3: return peakHours !== "";
      case 4: return true;
      default: return false;
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 sm:px-6 py-8 sm:py-12 relative noise-bg overflow-hidden">
      {/* Animated ambient orbs */}
      <motion.div
        animate={{ x: [0, 30, 0], y: [0, -20, 0] }}
        transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-1/4 left-1/4 w-[400px] h-[400px] rounded-full bg-primary/5 blur-[150px] pointer-events-none"
      />
      <motion.div
        animate={{ x: [0, -20, 0], y: [0, 30, 0] }}
        transition={{ duration: 25, repeat: Infinity, ease: "easeInOut" }}
        className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full bg-chief-purple/5 blur-[120px] pointer-events-none"
      />
      <motion.div
        animate={{ scale: [1, 1.1, 1] }}
        transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-60 h-60 rounded-full bg-chief-amber/4 blur-[100px] pointer-events-none"
      />

      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] as const }}
        className="w-full max-w-2xl relative z-10"
      >
        {/* Header */}
        <div className="text-center mb-8 sm:mb-10">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.1, duration: 0.5, ease: [0.22, 1, 0.36, 1] as const }}
            className="inline-flex items-center gap-3 mb-5"
          >
            <div className="h-11 w-11 rounded-2xl bg-primary/10 flex items-center justify-center border border-primary/20 shadow-[0_0_30px_-8px_hsl(var(--primary)/0.3)] animate-glow-pulse">
              <Brain className="h-6 w-6 text-primary" />
            </div>
            <span className="text-xl font-bold font-display tracking-tight">
              Chief<span className="text-primary">AI</span>
            </span>
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-xl sm:text-2xl lg:text-3xl font-bold font-display"
          >
            Let's configure your <span className="gradient-text">AI Chief of Staff</span>
          </motion.h1>
        </div>

        {/* Progress Steps */}
        <div className="flex items-center gap-2 mb-6 px-2">
          {steps.map((step, i) => (
            <div key={step.id} className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <motion.div
                  animate={{
                    scale: currentStep === step.id ? 1.1 : 1,
                    backgroundColor: currentStep >= step.id ? "hsl(var(--primary))" : "hsl(var(--secondary))",
                  }}
                  transition={{ duration: 0.3 }}
                  className="h-7 w-7 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0"
                  style={{
                    color: currentStep >= step.id ? "hsl(var(--primary-foreground))" : "hsl(var(--muted-foreground))",
                    boxShadow: currentStep === step.id ? "0 0 15px -3px hsl(var(--primary) / 0.4)" : "none",
                  }}
                >
                  {currentStep > step.id ? <CheckCircle2 className="h-3.5 w-3.5" /> : step.id}
                </motion.div>
                {i < steps.length - 1 && (
                  <div className="flex-1 h-0.5 bg-secondary rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: "0%" }}
                      animate={{ width: currentStep > step.id ? "100%" : "0%" }}
                      transition={{ duration: 0.5, ease: "easeOut" }}
                      className="h-full rounded-full bg-primary"
                    />
                  </div>
                )}
              </div>
              <p className={`text-[9px] sm:text-[10px] font-medium transition-colors duration-300 ${
                currentStep >= step.id ? "text-foreground" : "text-muted-foreground/40"
              }`}>
                {step.title}
              </p>
            </div>
          ))}
        </div>

        {/* Step Content */}
        <div className="glass-card rounded-2xl p-5 sm:p-8 glow-border min-h-[380px] relative overflow-hidden">
          {/* Step subtitle */}
          <motion.p
            key={currentStep}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-sm text-muted-foreground mb-6 text-center"
          >
            {steps[currentStep - 1].subtitle}
          </motion.p>

          <AnimatePresence mode="wait" custom={direction}>
            {/* Step 1: Goals */}
            {currentStep === 1 && (
              <motion.div
                key="step1"
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] as const }}
              >
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {goalCategories.map((goal, i) => {
                    const selected = selectedGoals.includes(goal.id);
                    return (
                      <motion.button
                        key={goal.id}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.06 }}
                        onClick={() => toggleGoal(goal.id)}
                        className={`relative p-4 sm:p-5 rounded-xl border-2 transition-all duration-300 group text-center overflow-hidden ${
                          selected
                            ? "border-primary/40 shadow-[0_0_20px_-5px_hsl(var(--primary)/0.25)]"
                            : "border-border/40 hover:border-primary/20 hover:shadow-[0_0_15px_-8px_hsl(var(--primary)/0.15)]"
                        }`}
                      >
                        {/* Gradient background on select */}
                        <div className={`absolute inset-0 bg-gradient-to-b ${goal.gradient} transition-opacity duration-300 ${
                          selected ? "opacity-100" : "opacity-0 group-hover:opacity-50"
                        }`} />
                        {selected && (
                          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute top-2 right-2 z-10">
                            <CheckCircle2 className="h-4 w-4 text-primary" />
                          </motion.div>
                        )}
                        <div className="relative z-10">
                          <goal.icon className={`h-7 w-7 mx-auto mb-2.5 ${goal.color} group-hover:scale-110 transition-transform duration-300`} />
                          <span className="text-xs sm:text-sm font-medium block">{goal.label}</span>
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {/* Step 2: Focus Hours */}
            {currentStep === 2 && (
              <motion.div
                key="step2"
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] as const }}
              >
                <div className="grid grid-cols-2 gap-3 sm:gap-4">
                  {focusHoursOptions.map((option, i) => {
                    const selected = focusHours === option.value;
                    return (
                      <motion.button
                        key={option.value}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: i * 0.07 }}
                        onClick={() => setFocusHours(option.value)}
                        className={`p-5 sm:p-6 rounded-xl border-2 transition-all duration-300 text-center relative overflow-hidden ${
                          selected
                            ? `border-primary/40 shadow-[0_0_20px_-5px_hsl(var(--primary)/0.25)]`
                            : "border-border/40 hover:border-primary/20"
                        }`}
                      >
                        {selected && (
                          <div className="absolute inset-0 bg-gradient-to-b from-primary/10 to-transparent" />
                        )}
                        <div className="relative z-10">
                          <motion.span
                            className="text-3xl sm:text-4xl block mb-2"
                            animate={selected ? { scale: [1, 1.15, 1] } : {}}
                            transition={{ duration: 0.4 }}
                          >
                            {option.emoji}
                          </motion.span>
                          <span className="text-xl sm:text-2xl font-bold font-display block">{option.label}</span>
                          <p className="text-[11px] sm:text-xs text-muted-foreground mt-2 leading-relaxed">{option.desc}</p>
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {/* Step 3: Peak Energy */}
            {currentStep === 3 && (
              <motion.div
                key="step3"
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] as const }}
              >
                <div className="space-y-3">
                  {peakHoursOptions.map((option, i) => {
                    const selected = peakHours === option.value;
                    return (
                      <motion.button
                        key={option.value}
                        initial={{ opacity: 0, x: -15 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.1 }}
                        onClick={() => setPeakHours(option.value)}
                        className={`w-full p-5 rounded-xl border-2 transition-all duration-300 text-left flex items-center gap-4 relative overflow-hidden ${
                          selected
                            ? `border-primary/40 shadow-[0_0_20px_-5px_hsl(var(--primary)/0.25)]`
                            : "border-border/40 hover:border-primary/20"
                        }`}
                      >
                        {selected && (
                          <div className={`absolute inset-0 bg-gradient-to-r ${option.gradient}`} />
                        )}
                        <div className={`relative z-10 h-12 w-12 rounded-xl ${option.bg} flex items-center justify-center flex-shrink-0 ${
                          selected ? "scale-110" : ""
                        } transition-transform duration-300`}>
                          <option.icon className={`h-6 w-6 ${option.color}`} />
                        </div>
                        <div className="relative z-10 flex-1">
                          <span className="text-sm font-bold font-display block">{option.label}</span>
                          <span className="text-xs text-muted-foreground">{option.desc}</span>
                          <span className="text-[10px] text-muted-foreground/60 block mt-0.5">{option.subtext}</span>
                        </div>
                        {selected && (
                          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="relative z-10">
                            <CheckCircle2 className="h-5 w-5 text-primary" />
                          </motion.div>
                        )}
                      </motion.button>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {/* Step 4: Challenges */}
            {currentStep === 4 && (
              <motion.div
                key="step4"
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] as const }}
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {challengeOptions.map((challenge, i) => {
                    const selected = challenges.includes(challenge.text);
                    return (
                      <motion.button
                        key={challenge.text}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.05 }}
                        onClick={() => toggleChallenge(challenge.text)}
                        className={`p-4 rounded-xl border-2 transition-all duration-300 text-left flex items-center gap-3 ${
                          selected
                            ? "border-primary/40 bg-primary/5 shadow-[0_0_15px_-5px_hsl(var(--primary)/0.2)]"
                            : "border-border/40 hover:border-primary/20 hover:bg-secondary/20"
                        }`}
                      >
                        <span className="text-xl flex-shrink-0">{challenge.emoji}</span>
                        <div className="flex-1 min-w-0">
                          <span className="text-sm font-medium block">{challenge.text}</span>
                          <span className="text-[10px] text-muted-foreground">{challenge.desc}</span>
                        </div>
                        {selected && (
                          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}>
                            <CheckCircle2 className="h-4 w-4 text-primary flex-shrink-0" />
                          </motion.div>
                        )}
                      </motion.button>
                    );
                  })}
                </div>
                <p className="text-[10px] text-muted-foreground/60 text-center mt-4">
                  Select any that apply — this helps your AI Chief personalize advice
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Navigation */}
          <div className="flex items-center justify-between mt-8 pt-5 border-t border-border/20">
            <Button
              variant="ghost"
              onClick={handleBack}
              disabled={currentStep === 1}
              className="gap-2 text-muted-foreground hover:text-foreground disabled:opacity-30"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>

            <div className="flex items-center gap-1.5">
              {steps.map((s) => (
                <motion.div
                  key={s.id}
                  animate={{
                    width: currentStep === s.id ? 20 : 6,
                    backgroundColor: currentStep >= s.id ? "hsl(var(--primary))" : "hsl(var(--secondary))",
                  }}
                  transition={{ duration: 0.3 }}
                  className="h-1.5 rounded-full"
                />
              ))}
            </div>

            {currentStep < 4 ? (
              <Button
                onClick={handleNext}
                disabled={!canProceed()}
                className="gap-2 bg-primary hover:bg-primary/90 shadow-[0_0_15px_-5px_hsl(var(--primary)/0.4)] disabled:shadow-none transition-all duration-300"
              >
                Continue
                <ArrowRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button
                onClick={handleComplete}
                disabled={loading}
                className="gap-2 bg-primary hover:bg-primary/90 shadow-[0_0_20px_-5px_hsl(var(--primary)/0.5)] hover:shadow-[0_0_30px_-5px_hsl(var(--primary)/0.6)] transition-all duration-500"
              >
                {loading ? (
                  <><Loader2 className="h-4 w-4 animate-spin" /> Setting up...</>
                ) : (
                  <><Sparkles className="h-4 w-4" /> Launch ChiefAI</>
                )}
              </Button>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
