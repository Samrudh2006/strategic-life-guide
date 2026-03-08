import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Brain,
  Target,
  Briefcase,
  GraduationCap,
  Heart,
  Rocket,
  DollarSign,
  Clock,
  Zap,
  Moon,
  Sun,
  ArrowRight,
  ArrowLeft,
  Loader2,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const goalCategories = [
  { id: "career", label: "Career Growth", icon: Briefcase, color: "text-chief-blue" },
  { id: "learning", label: "Learning & Skills", icon: GraduationCap, color: "text-chief-purple" },
  { id: "health", label: "Health & Fitness", icon: Heart, color: "text-chief-rose" },
  { id: "startup", label: "Build a Startup", icon: Rocket, color: "text-primary" },
  { id: "finance", label: "Financial Goals", icon: DollarSign, color: "text-chief-amber" },
  { id: "life", label: "Life Balance", icon: Target, color: "text-chief-cyan" },
];

const focusHoursOptions = [
  { value: 2, label: "2 hours", desc: "Light focus" },
  { value: 4, label: "4 hours", desc: "Balanced" },
  { value: 6, label: "6 hours", desc: "Deep work" },
  { value: 8, label: "8+ hours", desc: "Intensive" },
];

const peakHoursOptions = [
  { value: "morning", label: "Morning", desc: "6am - 12pm", icon: Sun },
  { value: "afternoon", label: "Afternoon", desc: "12pm - 6pm", icon: Zap },
  { value: "evening", label: "Evening", desc: "6pm - 12am", icon: Moon },
];

const challengeOptions = [
  "Procrastination",
  "Too many distractions",
  "Lack of clear priorities",
  "Poor time estimation",
  "Burnout & overwork",
  "Staying consistent",
];

const steps = [
  { id: 1, title: "Your Goals", subtitle: "What do you want to achieve?" },
  { id: 2, title: "Focus Time", subtitle: "How many focused hours per day?" },
  { id: 3, title: "Peak Hours", subtitle: "When are you most productive?" },
  { id: 4, title: "Challenges", subtitle: "What's holding you back?" },
];

export default function OnboardingPage() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [selectedGoals, setSelectedGoals] = useState<string[]>([]);
  const [focusHours, setFocusHours] = useState(4);
  const [peakHours, setPeakHours] = useState("morning");
  const [challenges, setChallenges] = useState<string[]>([]);

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        navigate("/auth");
      }
    };
    checkAuth();
  }, [navigate]);

  const toggleGoal = (id: string) => {
    setSelectedGoals((prev) =>
      prev.includes(id) ? prev.filter((g) => g !== id) : [...prev, id]
    );
  };

  const toggleChallenge = (challenge: string) => {
    setChallenges((prev) =>
      prev.includes(challenge)
        ? prev.filter((c) => c !== challenge)
        : [...prev, challenge]
    );
  };

  const handleNext = () => {
    if (currentStep < 4) {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const handleComplete = async () => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      // Insert user preferences
      const { error: prefError } = await supabase.from("user_preferences").upsert({
        user_id: user.id,
        main_goals: selectedGoals,
        focus_hours: focusHours,
        peak_hours: peakHours,
        challenges: challenges,
      });

      if (prefError) throw prefError;

      // Update profile as onboarding completed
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
      case 1:
        return selectedGoals.length > 0;
      case 2:
        return focusHours > 0;
      case 3:
        return peakHours !== "";
      case 4:
        return true;
      default:
        return false;
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-2xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-4">
            <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Brain className="h-6 w-6 text-primary" />
            </div>
            <span className="text-xl font-bold">
              Chief<span className="text-primary">AI</span>
            </span>
          </div>
          <h1 className="text-2xl font-bold">Let's set up your AI Chief of Staff</h1>
          <p className="text-muted-foreground mt-2">
            Answer a few questions so I can give you strategic advice
          </p>
        </div>

        {/* Progress */}
        <div className="flex items-center gap-2 mb-8">
          {steps.map((step, i) => (
            <div key={step.id} className="flex-1">
              <div
                className={`h-1.5 rounded-full transition-colors ${
                  currentStep >= step.id ? "bg-primary" : "bg-secondary"
                }`}
              />
            </div>
          ))}
        </div>

        {/* Step Content */}
        <div className="glass-card rounded-xl p-8">
          <AnimatePresence mode="wait">
            {currentStep === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div>
                  <h2 className="text-lg font-semibold">{steps[0].title}</h2>
                  <p className="text-sm text-muted-foreground">{steps[0].subtitle}</p>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {goalCategories.map((goal) => (
                    <button
                      key={goal.id}
                      onClick={() => toggleGoal(goal.id)}
                      className={`p-4 rounded-xl border-2 transition-all ${
                        selectedGoals.includes(goal.id)
                          ? "border-primary bg-primary/10"
                          : "border-border hover:border-primary/50"
                      }`}
                    >
                      <goal.icon className={`h-6 w-6 mx-auto mb-2 ${goal.color}`} />
                      <span className="text-sm font-medium">{goal.label}</span>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {currentStep === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div>
                  <h2 className="text-lg font-semibold">{steps[1].title}</h2>
                  <p className="text-sm text-muted-foreground">{steps[1].subtitle}</p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {focusHoursOptions.map((option) => (
                    <button
                      key={option.value}
                      onClick={() => setFocusHours(option.value)}
                      className={`p-4 rounded-xl border-2 transition-all ${
                        focusHours === option.value
                          ? "border-primary bg-primary/10"
                          : "border-border hover:border-primary/50"
                      }`}
                    >
                      <Clock className="h-6 w-6 mx-auto mb-2 text-chief-blue" />
                      <span className="text-lg font-bold">{option.label}</span>
                      <p className="text-xs text-muted-foreground">{option.desc}</p>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {currentStep === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div>
                  <h2 className="text-lg font-semibold">{steps[2].title}</h2>
                  <p className="text-sm text-muted-foreground">{steps[2].subtitle}</p>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  {peakHoursOptions.map((option) => (
                    <button
                      key={option.value}
                      onClick={() => setPeakHours(option.value)}
                      className={`p-4 rounded-xl border-2 transition-all ${
                        peakHours === option.value
                          ? "border-primary bg-primary/10"
                          : "border-border hover:border-primary/50"
                      }`}
                    >
                      <option.icon className="h-6 w-6 mx-auto mb-2 text-chief-amber" />
                      <span className="text-sm font-bold">{option.label}</span>
                      <p className="text-xs text-muted-foreground">{option.desc}</p>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {currentStep === 4 && (
              <motion.div
                key="step4"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div>
                  <h2 className="text-lg font-semibold">{steps[3].title}</h2>
                  <p className="text-sm text-muted-foreground">{steps[3].subtitle}</p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {challengeOptions.map((challenge) => (
                    <button
                      key={challenge}
                      onClick={() => toggleChallenge(challenge)}
                      className={`p-3 rounded-xl border-2 transition-all text-left ${
                        challenges.includes(challenge)
                          ? "border-primary bg-primary/10"
                          : "border-border hover:border-primary/50"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <CheckCircle2
                          className={`h-4 w-4 ${
                            challenges.includes(challenge)
                              ? "text-primary"
                              : "text-muted-foreground"
                          }`}
                        />
                        <span className="text-sm">{challenge}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Navigation */}
          <div className="flex items-center justify-between mt-8 pt-6 border-t border-border">
            <Button
              variant="ghost"
              onClick={handleBack}
              disabled={currentStep === 1}
              className="gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>

            {currentStep < 4 ? (
              <Button
                onClick={handleNext}
                disabled={!canProceed()}
                className="gap-2 bg-primary hover:bg-primary/90"
              >
                Continue
                <ArrowRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button
                onClick={handleComplete}
                disabled={loading}
                className="gap-2 bg-primary hover:bg-primary/90"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    Complete Setup
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
