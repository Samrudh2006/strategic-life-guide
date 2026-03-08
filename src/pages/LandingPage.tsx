import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  Brain,
  Target,
  Zap,
  BarChart3,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Clock,
  TrendingUp,
  Shield,
  Star,
  Globe,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.6, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

const staggerContainer = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};

const scaleIn = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
};

const features = [
  {
    icon: Brain,
    title: "AI Strategic Advisor",
    description: "Get personalized strategic advice based on your goals, habits, and productivity patterns.",
    color: "text-chief-purple",
    bg: "bg-chief-purple/10",
    border: "hover:border-chief-purple/30",
  },
  {
    icon: Target,
    title: "Goal Alignment",
    description: "AI detects when your daily tasks don't match your life goals and suggests corrections.",
    color: "text-primary",
    bg: "bg-primary/10",
    border: "hover:border-primary/30",
  },
  {
    icon: Zap,
    title: "Smart Prioritization",
    description: "AI analyzes your tasks and suggests the top 3 priorities for maximum impact.",
    color: "text-chief-amber",
    bg: "bg-chief-amber/10",
    border: "hover:border-chief-amber/30",
  },
  {
    icon: Clock,
    title: "Focus Time Optimization",
    description: "Learn your peak productivity hours and schedule deep work accordingly.",
    color: "text-chief-blue",
    bg: "bg-chief-blue/10",
    border: "hover:border-chief-blue/30",
  },
  {
    icon: TrendingUp,
    title: "Decision Simulator",
    description: "Analyze life decisions with AI-powered outcome predictions and impact analysis.",
    color: "text-chief-rose",
    bg: "bg-chief-rose/10",
    border: "hover:border-chief-rose/30",
  },
  {
    icon: BarChart3,
    title: "Progress Analytics",
    description: "Track your productivity trends, focus hours, and goal progress over time.",
    color: "text-chief-cyan",
    bg: "bg-chief-cyan/10",
    border: "hover:border-chief-cyan/30",
  },
];

const benefits = [
  "AI-powered daily priorities",
  "Weekly strategy reports",
  "Focus mode with AI coach",
  "Life progress roadmap",
  "Decision guidance",
  "Energy pattern detection",
];

const stats = [
  { value: "10K+", label: "Active Users" },
  { value: "2M+", label: "Tasks Completed" },
  { value: "98%", label: "Satisfaction Rate" },
  { value: "4.9★", label: "App Rating" },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background noise-bg overflow-hidden">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-border/30 bg-background/70 backdrop-blur-2xl">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <motion.div 
            initial={{ opacity: 0, x: -20 }} 
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-2.5"
          >
            <div className="h-9 w-9 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20">
              <Brain className="h-5 w-5 text-primary" />
            </div>
            <span className="text-lg font-bold font-display tracking-tight">
              Chief<span className="text-primary">AI</span>
            </span>
          </motion.div>
          <motion.div 
            initial={{ opacity: 0, x: 20 }} 
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-3"
          >
            <Link to="/auth">
              <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
                Sign In
              </Button>
            </Link>
            <Link to="/auth?mode=signup">
              <Button size="sm" className="bg-primary hover:bg-primary/90 shadow-[0_0_20px_-5px_hsl(var(--primary)/0.5)]">
                Get Started Free
              </Button>
            </Link>
          </motion.div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-36 pb-24 px-6 relative">
        {/* Background orbs */}
        <div className="absolute top-20 left-1/4 w-96 h-96 rounded-full bg-primary/5 blur-[120px] pointer-events-none" />
        <div className="absolute top-40 right-1/4 w-80 h-80 rounded-full bg-chief-purple/5 blur-[100px] pointer-events-none" />
        
        <div className="max-w-5xl mx-auto text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/5 border border-primary/15 mb-8 backdrop-blur-sm">
              <div className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
              <span className="text-sm text-primary/90 font-medium">Your Personal AI Chief of Staff</span>
            </div>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="text-5xl md:text-7xl lg:text-8xl font-bold font-display tracking-tight mb-8 leading-[0.95]"
          >
            Plan Your Life
            <br />
            <span className="gradient-text">Like a CEO</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-12 leading-relaxed"
          >
            ChiefAI acts as your strategic advisor — not just a task manager. 
            Get AI-powered priorities, decision guidance, and weekly strategy reports.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-4 justify-center"
          >
            <Link to="/auth?mode=signup">
              <Button size="lg" className="bg-primary hover:bg-primary/90 text-base px-8 h-13 shadow-[0_0_30px_-5px_hsl(var(--primary)/0.5)] hover:shadow-[0_0_40px_-5px_hsl(var(--primary)/0.6)] transition-all duration-500">
                Start Free <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <Link to="/app">
              <Button size="lg" variant="outline" className="text-base px-8 h-13 border-border/50 hover:border-primary/30 hover:bg-primary/5 transition-all duration-500">
                View Demo
              </Button>
            </Link>
          </motion.div>

          {/* Social Proof Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-20 max-w-3xl mx-auto"
          >
            {stats.map((stat, i) => (
              <motion.div 
                key={stat.label} 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 + i * 0.1 }}
                className="text-center"
              >
                <p className="text-2xl md:text-3xl font-bold font-display gradient-text">{stat.value}</p>
                <p className="text-xs text-muted-foreground mt-1">{stat.label}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-24 px-6 relative">
        <div className="absolute inset-0 bg-secondary/10" />
        <div className="max-w-6xl mx-auto relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <span className="text-xs uppercase tracking-[0.2em] text-primary font-medium">Features</span>
            <h2 className="text-3xl md:text-5xl font-bold font-display mt-3 mb-5">
              More Than Just<br />Task Management
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              ChiefAI thinks for you. Get strategic insights, not just to-do lists.
            </p>
          </motion.div>

          <motion.div 
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-5"
          >
            {features.map((feature, i) => (
              <motion.div
                key={feature.title}
                custom={i}
                variants={fadeUp}
                className={`glass-card-hover rounded-xl p-6 group cursor-default ${feature.border}`}
              >
                <div className={`h-12 w-12 rounded-xl ${feature.bg} flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-500`}>
                  <feature.icon className={`h-6 w-6 ${feature.color}`} />
                </div>
                <h3 className="text-lg font-semibold font-display mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-24 px-6 relative">
        <div className="absolute top-1/2 left-0 w-72 h-72 rounded-full bg-primary/5 blur-[100px] pointer-events-none" />
        <div className="max-w-6xl mx-auto relative z-10">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            >
              <span className="text-xs uppercase tracking-[0.2em] text-chief-amber font-medium">Why ChiefAI</span>
              <h2 className="text-3xl md:text-5xl font-bold font-display mt-3 mb-6 leading-tight">
                Your AI Life<br />Operating System
              </h2>
              <p className="text-muted-foreground text-lg mb-10 leading-relaxed">
                Stop managing tasks. Start making strategic decisions. ChiefAI learns your goals, 
                analyzes your patterns, and guides you toward what matters most.
              </p>
              <div className="grid sm:grid-cols-2 gap-4">
                {benefits.map((benefit, i) => (
                  <motion.div
                    key={benefit}
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.06 }}
                    className="flex items-center gap-3 group"
                  >
                    <div className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 group-hover:bg-primary/20 transition-colors">
                      <CheckCircle2 className="h-3 w-3 text-primary" />
                    </div>
                    <span className="text-sm text-foreground/80">{benefit}</span>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="glass-card rounded-2xl p-7 glow-border relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-40 h-40 bg-primary/5 rounded-full blur-[60px] pointer-events-none" />
              <div className="flex items-center gap-2 mb-5 relative z-10">
                <Brain className="h-5 w-5 text-chief-amber" />
                <span className="text-sm font-semibold font-display">Weekly Chief Report</span>
                <span className="ml-auto text-[10px] uppercase tracking-wider text-primary bg-primary/10 px-2 py-0.5 rounded-full">Live</span>
              </div>
              <div className="grid grid-cols-3 gap-4 mb-5 relative z-10">
                <div className="text-center p-3 rounded-xl bg-secondary/40 border border-border/30">
                  <p className="text-2xl font-bold font-display text-primary">21h</p>
                  <p className="text-[10px] text-muted-foreground mt-1 uppercase tracking-wider">Focus Hours</p>
                </div>
                <div className="text-center p-3 rounded-xl bg-secondary/40 border border-border/30">
                  <p className="text-2xl font-bold font-display text-chief-amber">14</p>
                  <p className="text-[10px] text-muted-foreground mt-1 uppercase tracking-wider">Tasks Done</p>
                </div>
                <div className="text-center p-3 rounded-xl bg-secondary/40 border border-border/30">
                  <p className="text-2xl font-bold font-display text-chief-purple">78%</p>
                  <p className="text-[10px] text-muted-foreground mt-1 uppercase tracking-wider">Goal Progress</p>
                </div>
              </div>
              <div className="p-4 rounded-xl bg-primary/5 border border-primary/10 relative z-10">
                <div className="flex items-center gap-2 mb-2">
                  <Sparkles className="h-3.5 w-3.5 text-primary" />
                  <span className="text-[10px] text-primary font-medium uppercase tracking-wider">AI Insight</span>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  You're spending 60% of time on career goals. Consider balancing with health activities for sustained performance.
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-6 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/3 via-transparent to-background" />
        <div className="max-w-3xl mx-auto text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="h-16 w-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mx-auto mb-8 animate-float">
              <Brain className="h-8 w-8 text-primary" />
            </div>
            <h2 className="text-3xl md:text-5xl font-bold font-display mb-5">
              Ready to Think<br />Strategically?
            </h2>
            <p className="text-muted-foreground text-lg mb-10 max-w-lg mx-auto">
              Join thousands of high performers using ChiefAI to make better decisions and achieve their goals faster.
            </p>
            <Link to="/auth?mode=signup">
              <Button size="lg" className="bg-primary hover:bg-primary/90 text-base px-10 h-13 shadow-[0_0_30px_-5px_hsl(var(--primary)/0.5)] hover:shadow-[0_0_50px_-5px_hsl(var(--primary)/0.6)] transition-all duration-500">
                Get Started Free <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <p className="text-xs text-muted-foreground mt-5 flex items-center justify-center gap-4">
              <span className="flex items-center gap-1.5"><Shield className="h-3 w-3" /> No credit card</span>
              <span className="flex items-center gap-1.5"><Star className="h-3 w-3" /> Free forever plan</span>
            </p>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-10 px-6 border-t border-border/30">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="h-7 w-7 rounded-lg bg-primary/10 flex items-center justify-center">
              <Brain className="h-4 w-4 text-primary" />
            </div>
            <span className="font-semibold font-display">ChiefAI</span>
          </div>
          <p className="text-sm text-muted-foreground">
            © 2026 ChiefAI. Your Personal AI Chief of Staff.
          </p>
        </div>
      </footer>
    </div>
  );
}
