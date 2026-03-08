import { motion, useScroll, useTransform } from "framer-motion";
import { Link } from "react-router-dom";
import { useRef } from "react";
import {
  Brain, Target, Zap, BarChart3, Sparkles, ArrowRight, CheckCircle2,
  Clock, TrendingUp, Shield, Star, Users, Flame, MessageCircle,
  Globe, Award, Briefcase, Heart, GraduationCap, Rocket,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import heroBg from "@/assets/hero-bg.jpg";
import dashboardPreview from "@/assets/dashboard-preview.jpg";

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.1, duration: 0.6, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

const staggerContainer = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};

const features = [
  {
    icon: Brain, title: "AI CEO Intelligence",
    description: "Not a chatbot — a strategic mind that analyzes your entire life data to make executive-level recommendations.",
    color: "text-chief-purple", bg: "bg-chief-purple/10", border: "hover:border-chief-purple/30",
  },
  {
    icon: Target, title: "Goal-Task Alignment",
    description: "AI detects when daily actions deviate from long-term goals and course-corrects in real-time.",
    color: "text-primary", bg: "bg-primary/10", border: "hover:border-primary/30",
  },
  {
    icon: Zap, title: "Energy Pattern AI",
    description: "Learns your biological peak hours from session data and auto-schedules deep work when you're sharpest.",
    color: "text-chief-amber", bg: "bg-chief-amber/10", border: "hover:border-chief-amber/30",
  },
  {
    icon: BarChart3, title: "Weekly Strategy Reports",
    description: "AI-generated executive briefings with productivity scores, wins, and strategic recommendations.",
    color: "text-chief-blue", bg: "bg-chief-blue/10", border: "hover:border-chief-blue/30",
  },
  {
    icon: MessageCircle, title: "Always-On Chief Chat",
    description: "Floating AI advisor available on every screen — ask anything about priorities, decisions, or strategy.",
    color: "text-chief-rose", bg: "bg-chief-rose/10", border: "hover:border-chief-rose/30",
  },
  {
    icon: Flame, title: "Habit Tracking & Streaks",
    description: "Build consistency with visual streak tracking, 30-day heatmaps, and AI-powered habit insights.",
    color: "text-chief-cyan", bg: "bg-chief-cyan/10", border: "hover:border-chief-cyan/30",
  },
];

const useCases = [
  { icon: Briefcase, title: "Founders & CEOs", desc: "Replace your $200K/yr chief of staff with AI that works 24/7." },
  { icon: Rocket, title: "Startup Teams", desc: "Align team goals, track OKRs, and get strategic direction daily." },
  { icon: GraduationCap, title: "Students & Learners", desc: "Optimize study schedules and career planning with AI guidance." },
  { icon: Heart, title: "Life Optimizers", desc: "Balance health, career, relationships, and personal growth." },
];

const testimonials = [
  { name: "Sarah Chen", role: "CEO, TechFlow", text: "ChiefAI replaced my executive assistant and strategy consultant. It understands my business goals better than most humans.", avatar: "SC" },
  { name: "Marcus Rivera", role: "Founder, NexGen Labs", text: "The weekly strategy reports alone are worth 10x the price. It's like having McKinsey in my pocket.", avatar: "MR" },
  { name: "Dr. Anika Patel", role: "Neurosurgeon", text: "I manage 80-hour weeks across surgery, research, and teaching. ChiefAI optimizes every hour of my day.", avatar: "AP" },
];

const stats = [
  { value: "10K+", label: "Active Users", icon: Users },
  { value: "2M+", label: "Tasks Optimized", icon: CheckCircle2 },
  { value: "98%", label: "Satisfaction Rate", icon: Star },
  { value: "4.9★", label: "App Rating", icon: Award },
];

const logos = ["Google", "Meta", "Apple", "Tesla", "Netflix", "Spotify", "Stripe", "Figma"];

export default function LandingPage() {
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroY = useTransform(scrollYProgress, [0, 1], ["0%", "30%"]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);

  return (
    <div className="min-h-screen bg-background overflow-hidden">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-border/20 bg-background/60 backdrop-blur-2xl">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20 shadow-[0_0_15px_-5px_hsl(var(--primary)/0.3)]">
              <Brain className="h-5 w-5 text-primary" />
            </div>
            <span className="text-lg font-bold font-display tracking-tight">Chief<span className="text-primary">AI</span></span>
          </motion.div>
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-3">
            <Link to="/auth">
              <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">Sign In</Button>
            </Link>
            <Link to="/auth?mode=signup">
              <Button size="sm" className="bg-primary hover:bg-primary/90 shadow-[0_0_20px_-5px_hsl(var(--primary)/0.5)] rounded-xl">
                Start Free <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </nav>

      {/* Hero Section */}
      <section ref={heroRef} className="relative pt-16 min-h-screen flex items-center">
        {/* Background Image */}
        <motion.div style={{ y: heroY }} className="absolute inset-0 z-0">
          <img src={heroBg} alt="" className="w-full h-full object-cover opacity-30" />
          <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-background/80 to-background" />
          <div className="absolute inset-0 bg-gradient-to-r from-background/60 via-transparent to-background/60" />
        </motion.div>

        {/* Animated orbs */}
        <div className="absolute top-32 left-[10%] w-72 h-72 rounded-full bg-primary/8 blur-[100px] animate-pulse pointer-events-none" />
        <div className="absolute bottom-32 right-[10%] w-64 h-64 rounded-full bg-chief-purple/8 blur-[100px] animate-pulse pointer-events-none" style={{ animationDelay: "1s" }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full bg-chief-amber/5 blur-[120px] pointer-events-none" />

        <motion.div style={{ opacity: heroOpacity }} className="max-w-6xl mx-auto px-6 text-center relative z-10 py-24">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <div className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full bg-primary/5 border border-primary/15 mb-10 backdrop-blur-sm">
              <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
              <span className="text-sm text-primary/90 font-medium tracking-wide">AI That Thinks Like a CEO</span>
              <Sparkles className="h-3.5 w-3.5 text-chief-amber" />
            </div>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="text-5xl md:text-7xl lg:text-[5.5rem] font-bold font-display tracking-tight mb-8 leading-[0.92]"
          >
            Your Personal
            <br />
            <span className="gradient-text">AI Chief of Staff</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.25 }}
            className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-12 leading-relaxed"
          >
            Stop drowning in tasks. Start thinking strategically.
            ChiefAI analyzes your goals, detects patterns, and makes{" "}
            <span className="text-foreground font-medium">executive-level decisions</span> — so you operate like a CEO, every single day.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.35 }}
            className="flex flex-col sm:flex-row gap-4 justify-center"
          >
            <Link to="/auth?mode=signup">
              <Button size="lg" className="bg-primary hover:bg-primary/90 text-base px-10 h-14 rounded-2xl shadow-[0_0_40px_-8px_hsl(var(--primary)/0.5)] hover:shadow-[0_0_60px_-8px_hsl(var(--primary)/0.6)] transition-all duration-500 font-semibold">
                Get Started Free <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link to="/app">
              <Button size="lg" variant="outline" className="text-base px-10 h-14 rounded-2xl border-border/50 hover:border-primary/30 hover:bg-primary/5 transition-all duration-500 backdrop-blur-sm">
                <Globe className="mr-2 h-4 w-4" /> Live Demo
              </Button>
            </Link>
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="text-xs text-muted-foreground mt-6 flex items-center justify-center gap-4"
          >
            <span className="flex items-center gap-1.5"><Shield className="h-3 w-3" /> No credit card</span>
            <span className="flex items-center gap-1.5"><Zap className="h-3 w-3" /> Setup in 60 seconds</span>
            <span className="flex items-center gap-1.5"><Star className="h-3 w-3" /> Free forever plan</span>
          </motion.p>
        </motion.div>
      </section>

      {/* Stats Bar */}
      <section className="py-16 px-6 border-y border-border/20 bg-card/30 backdrop-blur-sm relative">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="text-center group"
            >
              <div className="flex items-center justify-center gap-2 mb-2">
                <stat.icon className="h-4 w-4 text-primary opacity-60" />
                <p className="text-3xl md:text-4xl font-bold font-display gradient-text">{stat.value}</p>
              </div>
              <p className="text-xs text-muted-foreground uppercase tracking-[0.15em]">{stat.label}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Trusted By */}
      <section className="py-12 px-6 overflow-hidden">
        <p className="text-center text-xs text-muted-foreground uppercase tracking-[0.2em] mb-8">Trusted by teams at</p>
        <div className="flex items-center justify-center gap-10 md:gap-16 opacity-30">
          {logos.map((logo) => (
            <span key={logo} className="text-sm md:text-base font-semibold font-display text-foreground whitespace-nowrap">{logo}</span>
          ))}
        </div>
      </section>

      {/* Dashboard Preview */}
      <section className="py-20 px-6 relative">
        <div className="absolute inset-0 chief-grid opacity-30" />
        <div className="max-w-5xl mx-auto relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center mb-14"
          >
            <span className="text-xs uppercase tracking-[0.2em] text-primary font-medium">The Command Center</span>
            <h2 className="text-3xl md:text-5xl font-bold font-display mt-3">
              Everything You Need.<br /><span className="gradient-text">One Dashboard.</span>
            </h2>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.97 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="rounded-2xl overflow-hidden border border-border/30 shadow-[0_20px_80px_-20px_hsl(0_0%_0%/0.6)] relative group"
          >
            <img src={dashboardPreview} alt="ChiefAI Dashboard" className="w-full h-auto" loading="lazy" />
            <div className="absolute inset-0 bg-gradient-to-t from-background/60 via-transparent to-transparent" />
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-primary/5" />
          </motion.div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-24 px-6 relative">
        <div className="absolute inset-0 bg-secondary/5" />
        <div className="max-w-6xl mx-auto relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <span className="text-xs uppercase tracking-[0.2em] text-chief-amber font-medium">Capabilities</span>
            <h2 className="text-3xl md:text-5xl font-bold font-display mt-3 mb-5">
              Not a Task Manager.<br />A <span className="gradient-text-accent">Thinking Partner.</span>
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Every feature is designed to replace the strategic thinking a $200K/year Chief of Staff provides.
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
                <p className="text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Use Cases */}
      <section className="py-24 px-6 relative">
        <div className="absolute top-0 right-0 w-96 h-96 bg-chief-purple/5 rounded-full blur-[120px] pointer-events-none" />
        <div className="max-w-6xl mx-auto relative z-10">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-16">
            <span className="text-xs uppercase tracking-[0.2em] text-chief-purple font-medium">Who It's For</span>
            <h2 className="text-3xl md:text-5xl font-bold font-display mt-3">
              Built for <span className="gradient-text-warm">Everyone</span> Who<br />Refuses to Be Average
            </h2>
          </motion.div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {useCases.map((uc, i) => (
              <motion.div
                key={uc.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="glass-card-hover rounded-xl p-6 text-center group"
              >
                <div className="h-14 w-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-500 border border-primary/15">
                  <uc.icon className="h-7 w-7 text-primary" />
                </div>
                <h3 className="text-sm font-semibold font-display mb-2">{uc.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{uc.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 px-6 relative">
        <div className="absolute inset-0 bg-secondary/5" />
        <div className="max-w-5xl mx-auto relative z-10">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-16">
            <span className="text-xs uppercase tracking-[0.2em] text-primary font-medium">Testimonials</span>
            <h2 className="text-3xl md:text-5xl font-bold font-display mt-3">
              Loved by <span className="gradient-text">10,000+</span> Users
            </h2>
          </motion.div>
          <div className="grid md:grid-cols-3 gap-5">
            {testimonials.map((t, i) => (
              <motion.div
                key={t.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="glass-card rounded-xl p-6 relative overflow-hidden group hover:border-border/40 transition-all duration-500"
              >
                <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-full blur-[40px] pointer-events-none" />
                <div className="flex items-center gap-3 mb-4 relative z-10">
                  <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20 text-xs font-bold text-primary">
                    {t.avatar}
                  </div>
                  <div>
                    <p className="text-sm font-semibold font-display text-foreground">{t.name}</p>
                    <p className="text-[10px] text-muted-foreground">{t.role}</p>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed relative z-10">"{t.text}"</p>
                <div className="flex gap-0.5 mt-4">
                  {Array(5).fill(0).map((_, si) => (
                    <Star key={si} className="h-3 w-3 text-chief-amber fill-chief-amber" />
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Comparison Section */}
      <section className="py-24 px-6 relative">
        <div className="max-w-4xl mx-auto relative z-10">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-16">
            <span className="text-xs uppercase tracking-[0.2em] text-chief-rose font-medium">The Difference</span>
            <h2 className="text-3xl md:text-5xl font-bold font-display mt-3">
              Why ChiefAI <span className="gradient-text">Wins</span>
            </h2>
          </motion.div>
          <div className="grid md:grid-cols-2 gap-6">
            <motion.div initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="rounded-xl border border-destructive/20 bg-destructive/5 p-6">
              <p className="text-sm font-semibold text-destructive mb-4 uppercase tracking-wider">❌ Other Apps</p>
              <ul className="space-y-3">
                {["Just a to-do list with no intelligence", "No strategic thinking or prioritization", "You decide everything yourself", "No energy or pattern analysis", "Generic advice that doesn't learn"].map((item) => (
                  <li key={item} className="flex gap-2 text-sm text-muted-foreground"><span className="text-destructive">✗</span>{item}</li>
                ))}
              </ul>
            </motion.div>
            <motion.div initial={{ opacity: 0, x: 20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="rounded-xl border border-primary/20 bg-primary/5 p-6 glow-border">
              <p className="text-sm font-semibold text-primary mb-4 uppercase tracking-wider">✓ ChiefAI</p>
              <ul className="space-y-3">
                {["AI that thinks and decides for you", "Automatic priority ranking by impact", "Detects goal misalignment in real-time", "Learns your energy peaks from data", "Personalized strategy that evolves weekly"].map((item) => (
                  <li key={item} className="flex gap-2 text-sm text-foreground"><CheckCircle2 className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />{item}</li>
                ))}
              </ul>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-32 px-6 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-primary/3 to-background" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-primary/5 blur-[150px] pointer-events-none" />
        <div className="max-w-3xl mx-auto text-center relative z-10">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <motion.div
              initial={{ scale: 0.8 }}
              whileInView={{ scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1, type: "spring", stiffness: 200 }}
              className="h-20 w-20 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mx-auto mb-10 shadow-[0_0_50px_-10px_hsl(var(--primary)/0.4)]"
            >
              <Brain className="h-10 w-10 text-primary" />
            </motion.div>
            <h2 className="text-3xl md:text-5xl lg:text-6xl font-bold font-display mb-6 leading-tight">
              Stop Managing Tasks.<br />
              <span className="gradient-text">Start Leading Your Life.</span>
            </h2>
            <p className="text-muted-foreground text-lg mb-12 max-w-lg mx-auto leading-relaxed">
              Join 10,000+ high performers who replaced their inner chaos with AI-powered strategic clarity.
            </p>
            <Link to="/auth?mode=signup">
              <Button size="lg" className="bg-primary hover:bg-primary/90 text-lg px-12 h-16 rounded-2xl shadow-[0_0_50px_-8px_hsl(var(--primary)/0.5)] hover:shadow-[0_0_70px_-8px_hsl(var(--primary)/0.7)] transition-all duration-500 font-semibold">
                Get Started Free <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <p className="text-xs text-muted-foreground mt-8 flex items-center justify-center gap-5">
              <span className="flex items-center gap-1.5"><Shield className="h-3 w-3" /> No credit card</span>
              <span className="flex items-center gap-1.5"><Zap className="h-3 w-3" /> 60-second setup</span>
              <span className="flex items-center gap-1.5"><Users className="h-3 w-3" /> 10K+ users</span>
            </p>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 border-t border-border/20">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20">
              <Brain className="h-4 w-4 text-primary" />
            </div>
            <span className="font-semibold font-display">Chief<span className="text-primary">AI</span></span>
          </div>
          <div className="flex gap-8 text-xs text-muted-foreground">
            <span>Features</span>
            <span>Pricing</span>
            <span>About</span>
            <span>Privacy</span>
          </div>
          <p className="text-xs text-muted-foreground">© 2026 ChiefAI. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
