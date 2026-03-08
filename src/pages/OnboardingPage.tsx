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
  { id: "career", label: "Career Growth", icon: Briefcase, color: "text-chief-blue", bg: "bg-chief-blue/10", border: "border-chief-blue/20" },
  { id: "learning", label: "Learning & Skills", icon: GraduationCap, color: "text-chief-purple", bg: "bg-chief-purple/10", border: "border-chief-purple/20" },
  { id: "health", label: "Health & Fitness", icon: Heart, color: "text-chief-rose", bg: "bg-chief-rose/10", border: "border-chief-rose/20" },
  { id: "startup", label: "Build a Startup", icon: Rocket, color: "text-primary", bg: "bg-primary/10", border: "border-primary/20" },
  { id: "finance", label: "Financial Goals", icon: DollarSign, color: "text-chief-amber", bg: "bg-chief-amber/10", border: "border-chief-amber/20" },
  { id: "life", label: "Life Balance", icon: Target, color: "text-chief-cyan", bg: "bg-chief-cyan/10", border: "border-chief-cyan/20" },
];

const focusHoursOptions = [
  { value: 2, label: "2h", desc: "Light focus", emoji: "🌱" },
  { value: 4, label: "4h", desc: "Balanced", emoji: "⚡" },
  { value: 6, label: "6h", desc: "Deep work", emoji: "🔥" },
  { value: 8, label: "8h+", desc: "Intensive", emoji: "🚀" },
];

const peakHoursOptions = [
  { value: "morning", label: "Morning", desc: "6am – 12pm", icon: Sun, color: "text-chief-amber", bg: "bg-chief-amber/10" },
  { value: "afternoon", label: "Afternoon", desc: "12pm – 6pm", icon: Zap, color: "text-primary", bg: "bg-primary/10" },
  { value: "evening", label: "Evening", desc: "6pm – 12am", icon: Moon, color: "text-chief-purple", bg: "bg-chief-purple/10" },
];

const challengeOptions = [
  { text: "Procrastination", emoji: "😴" },
  { text: "Too many distractions", emoji: "📱" },
  { text: "Lack of clear priorities", emoji: "🧭" },
  { text: "Poor time estimation", emoji: "⏰" },
  { text: "Burnout & overwork", emoji: "😮‍💨" },
  { text: "Staying consistent", emoji: "📉" },
];

const steps = [
  { id: 1, title: "Your Goals", subtitle: "Select the areas you want to level up" },
  { id: 2, title: "Focus Capacity", subtitle: "How many deep work hours per day?" },
  { id: 3, title: "Peak Energy", subtitle: "When does your brain perform best?" },
  { id: 4, title: "Challenges", subtitle: "What obstacles should your AI Chief know about?" },
];

const slideVariants = {
  enter: (direction: number) => ({ x: direction > 0 ? 80 : -80, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (direction: number) => ({ x: direction > 0 ? -80 : 80, opacity: 0 }),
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

  const toggleGoal = (id: string) => {
    setSelectedGoals((prev) => prev.includes(id) ? prev.filter((g) => g !== id) : [...prev, id]);
  };

  const toggleChallenge = (challenge: string) => {
    setChallenges((prev) => prev.includes(challenge) ? prev.filter((c) => c !== challenge) : [...prev, challenge]);
  };

  const handleNext = () => {
    if (currentStep < 4) {
      setDirection(1);
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setDirection(-1);
      setCurrentStep((prev) => prev - 1);
    }
  };

  const handleComplete = async () => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      const { error: prefError } = await supabase.from("user_preferences").upsert({
        user_id: user.id,
        main_goals: selectedGoals,
        focus_hours: focusHours,
        peak_hours: peakHours,
        challenges: challenges,
      });
      if (prefError) throw prefError;

      const { error: profileError } = await supabase.from("profiles").upsert({
        id: user.id,
        display_name: user.user_metadata?.display_name || "User",
        email: user.email,
        focus_hours_per_day: focusHours,
        onboarding_completed: true,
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
    <div className="min-h-screen bg-background flex items-center justify-center px-6 py-12 relative noise-bg overflow-hidden">
      {/* Ambient background */}
      <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] rounded-full bg-primary/4 blur-[150px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-chief-purple/4 blur-[120px] pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 rounded-full bg-chief-amber/3 blur-[100px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-2xl relative z-10"
      >
        {/* Header */}
        <div className="text-center mb-10">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.1, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="inline-flex items-center gap-3 mb-6"
          >
            <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center border border-primary/20 shadow-[0_0_30px_-8px_hsl(var(--primary)/0.3)]">
              <Brain className="h-7 w-7 text-primary" />
            </div>
            <span className="text-2xl font-bold font-display tracking-tight">
              Chief<span className="text-primary">AI</span>
            </span>
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-2xl lg:text-3xl font-bold font-display"
          >
            Let's configure your <span className="gradient-text">AI Chief of Staff</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-muted-foreground mt-2 text-sm"
          >
            {steps[currentStep - 1].subtitle}
          </motion.p>
        </div>

        {/* Progress Bar */}
        <div className="flex items-center gap-3 mb-8">
          {steps.map((step, i) => (
            <div key={step.id} className="flex-1 relative">
              <motion.div
                className="h-2 rounded-full bg-secondary overflow-hidden"
              >
                <motion.div
                  initial={{ width: "0%" }}
                  animate={{ width: currentStep > step.id ? "100%" : currentStep === step.id ? "50%" : "0%" }}
                  transition={{ duration: 0.5, ease: "easeOut" }}
                  className="h-full rounded-full"
                  style={{ background: "var(--gradient-primary)" }}
                />
              </motion.div>
              <span className={`absolute -bottom-5 left-1/2 -translate-x-1/2 text-[9px] uppercase tracking-wider font-medium transition-colors duration-300 ${
                currentStep >= step.id ? "text-primary" : "text-muted-foreground/50"
              }`}>
                {step.title}
              </span>
            </div>
          ))}
        </div>

        {/* Step Content */}
        <div className="glass-card rounded-2xl p-8 glow-border mt-10 min-h-[340px]">
          <AnimatePresence mode="wait" custom={direction}>
            {currentStep === 1 && (
              <motion.div
                key="step1"
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-6"
              >
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-primary" />
                  <h2 className="text-lg font-semibold font-display">{steps[0].title}</h2>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {goalCategories.map((goal, i) => (
                    <motion.button
                      key={goal.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05 }}
                      onClick={() => toggleGoal(goal.id)}
                      className={`p-4 rounded-xl border-2 transition-all duration-300 group relative overflow-hidden ${
                        selectedGoals.includes(goal.id)
                          ? `border-primary/50 ${goal.bg} shadow-[0_0_15px_-5px_hsl(var(--primary)/0.3)]`
                          : "border-border/50 hover:border-primary/30 hover:bg-secondary/30"
                      }`}
                    >
                      {selectedGoals.includes(goal.id) && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="absolute top-2 right-2"
                        >
                          <CheckCircle2 className="h-4 w-4 text-primary" />
                        </motion.div>
                      )}
                      <goal.icon className={`h-6 w-6 mx-auto mb-2 ${goal.color} group-hover:scale-110 transition-transform duration-300`} />
                      <span className="text-sm font-medium">{goal.label}</span>
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            )}

            {currentStep === 2 && (
              <motion.div
                key="step2"
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-6"
              >
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-chief-blue" />
                  <h2 className="text-lg font-semibold font-display">{steps[1].title}</h2>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  {focusHoursOptions.map((option, i) => (
                    <motion.button
                      key={option.value}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: i * 0.06 }}
                      onClick={() => setFocusHours(option.value)}
                      className={`p-5 rounded-xl border-2 transition-all duration-300 text-center ${
                        focusHours === option.value
                          ? "border-primary/50 bg-primary/10 shadow-[0_0_15px_-5px_hsl(var(--primary)/0.3)]"
                          : "border-border/50 hover:border-primary/30 hover:bg-secondary/30"
                      }`}
                    >
                      <span className="text-2xl mb-2 block">{option.emoji}</span>
                      <span className="text-xl font-bold font-display block">{option.label}</span>
                      <p className="text-xs text-muted-foreground mt-1">{option.desc}</p>
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            )}

            {currentStep === 3 && (
              <motion.div
                key="step3"
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-6"
              >
                <div className="flex items-center gap-2">
                  <Zap className="h-4 w-4 text-chief-amber" />
                  <h2 className="text-lg font-semibold font-display">{steps[2].title}</h2>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  {peakHoursOptions.map((option, i) => (
                    <motion.button
                      key={option.value}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.08 }}
                      onClick={() => setPeakHours(option.value)}
                      className={`p-5 rounded-xl border-2 transition-all duration-300 text-center ${
                        peakHours === option.value
                          ? `border-primary/50 ${option.bg} shadow-[0_0_15px_-5px_hsl(var(--primary)/0.3)]`
                          : "border-border/50 hover:border-primary/30 hover:bg-secondary/30"
                      }`}
                    >
                      <option.icon className={`h-7 w-7 mx-auto mb-2 ${option.color}`} />
                      <span className="text-sm font-bold block">{option.label}</span>
                      <p className="text-[11px] text-muted-foreground mt-1">{option.desc}</p>
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            )}

            {currentStep === 4 && (
              <motion.div
                key="step4"
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-6"
              >
                <div className="flex items-center gap-2">
                  <Target className="h-4 w-4 text-chief-rose" />
                  <h2 className="text-lg font-semibold font-display">{steps[3].title}</h2>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {challengeOptions.map((challenge, i) => (
                    <motion.button
                      key={challenge.text}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05 }}
                      onClick={() => toggleChallenge(challenge.text)}
                      className={`p-3.5 rounded-xl border-2 transition-all duration-300 text-left ${
                        challenges.includes(challenge.text)
                          ? "border-primary/50 bg-primary/10 shadow-[0_0_10px_-5px_hsl(var(--primary)/0.3)]"
                          : "border-border/50 hover:border-primary/30 hover:bg-secondary/30"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-lg">{challenge.emoji}</span>
                        <span className="text-sm font-medium">{challenge.text}</span>
                        {challenges.includes(challenge.text) && (
                          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="ml-auto">
                            <CheckCircle2 className="h-4 w-4 text-primary" />
                          </motion.div>
                        )}
                      </div>
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Navigation */}
          <div className="flex items-center justify-between mt-8 pt-6 border-t border-border/30">
            <Button
              variant="ghost"
              onClick={handleBack}
              disabled={currentStep === 1}
              className="gap-2 text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>

            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground font-mono">{currentStep}/4</span>
            </div>

            {currentStep < 4 ? (
              <Button
                onClick={handleNext}
                disabled={!canProceed()}
                className="gap-2 bg-primary hover:bg-primary/90 shadow-[0_0_15px_-5px_hsl(var(--primary)/0.4)] hover:shadow-[0_0_25px_-5px_hsl(var(--primary)/0.5)] transition-all duration-500"
              >
                Continue
                <ArrowRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button
                onClick={handleComplete}
                disabled={loading}
                className="gap-2 bg-primary hover:bg-primary/90 shadow-[0_0_15px_-5px_hsl(var(--primary)/0.4)] hover:shadow-[0_0_25px_-5px_hsl(var(--primary)/0.5)] transition-all duration-500"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    Launch ChiefAI
                    <Sparkles className="h-4 w-4" />
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
