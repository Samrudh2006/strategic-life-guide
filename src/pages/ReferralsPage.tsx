import { useState } from "react";
import { motion } from "framer-motion";
import { Gift, Copy, Users, Share2, Loader2, CheckCircle2, ArrowRight, Star, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

function generateReferralCode(userId: string): string {
  return "CHIEF" + userId.slice(0, 6).toUpperCase() + Math.random().toString(36).slice(2, 5).toUpperCase();
}

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.06, duration: 0.5, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

const tiers = [
  { count: 1, reward: "Extended AI chat history", icon: Star },
  { count: 3, reward: "Priority AI processing", icon: Trophy },
  { count: 5, reward: "Pro features unlocked free", icon: Gift },
  { count: 10, reward: "Lifetime Pro access", icon: CheckCircle2 },
];

export default function ReferralsPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Get or create referral code
  const { data: referralCode, isLoading: codeLoading } = useQuery({
    queryKey: ["referral-code", user?.id],
    queryFn: async () => {
      if (!user) return null;
      // Try to get existing
      const { data } = await supabase
        .from("referral_codes")
        .select("*")
        .eq("user_id", user.id)
        .single();
      if (data) return data;

      // Create new
      const code = generateReferralCode(user.id);
      const { data: newCode, error } = await supabase
        .from("referral_codes")
        .insert({ user_id: user.id, code })
        .select()
        .single();
      if (error) throw error;
      return newCode;
    },
    enabled: !!user,
  });

  // Get referrals
  const { data: referrals } = useQuery({
    queryKey: ["referrals", user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from("referrals")
        .select("*")
        .eq("referrer_id", user.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  const referralCount = referrals?.filter((r) => r.status === "completed").length || 0;
  const referralLink = referralCode
    ? `${window.location.origin}/auth?ref=${referralCode.code}`
    : "";

  const copyLink = () => {
    navigator.clipboard.writeText(referralLink);
    toast.success("Referral link copied!");
  };

  const shareLink = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: "Join ChiefAI — Your AI Chief of Staff",
          text: "I've been using ChiefAI to manage my goals, habits, and strategic decisions. Try it free!",
          url: referralLink,
        });
      } catch {}
    } else {
      copyLink();
    }
  };

  const currentTierIndex = tiers.findIndex((t) => referralCount < t.count);
  const nextTier = tiers[currentTierIndex === -1 ? tiers.length - 1 : currentTierIndex];
  const progress = nextTier ? Math.min((referralCount / nextTier.count) * 100, 100) : 100;

  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 rounded-xl bg-chief-amber/10 flex items-center justify-center border border-chief-amber/15">
            <Gift className="h-5 w-5 text-chief-amber" />
          </div>
          <div>
            <h1 className="text-2xl font-bold font-display text-foreground">Refer & Earn</h1>
            <p className="text-sm text-muted-foreground">Invite friends to ChiefAI and unlock Pro features</p>
          </div>
        </div>
      </motion.div>

      {/* Referral Stats Hero */}
      <motion.div custom={0} variants={fadeUp} initial="hidden" animate="visible" className="glass-card rounded-xl p-6 glow-border relative overflow-hidden">
        <div className="absolute top-0 right-0 w-40 h-40 bg-chief-amber/5 rounded-full blur-[80px] pointer-events-none" />
        <div className="relative z-10 text-center space-y-4">
          <div className="text-5xl font-bold font-display gradient-text">{referralCount}</div>
          <p className="text-sm text-muted-foreground">Successful Referrals</p>

          {nextTier && referralCount < nextTier.count && (
            <div className="max-w-xs mx-auto space-y-2">
              <div className="flex justify-between text-[10px] text-muted-foreground">
                <span>{referralCount} referrals</span>
                <span>{nextTier.count} needed</span>
              </div>
              <div className="h-2 rounded-full bg-secondary">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-primary to-chief-amber"
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 1, ease: "easeOut" }}
                />
              </div>
              <p className="text-xs text-chief-amber font-medium">Next reward: {nextTier.reward}</p>
            </div>
          )}
        </div>
      </motion.div>

      {/* Share Link */}
      <motion.div custom={1} variants={fadeUp} initial="hidden" animate="visible" className="glass-card rounded-xl p-5 space-y-3">
        <h2 className="text-sm font-semibold font-display text-foreground">Your Referral Link</h2>
        {codeLoading ? (
          <div className="flex justify-center py-4"><Loader2 className="h-4 w-4 animate-spin text-primary" /></div>
        ) : (
          <>
            <div className="flex gap-2">
              <div className="flex-1 bg-secondary/30 rounded-xl px-4 py-2.5 border border-border/30">
                <code className="text-xs font-mono text-foreground break-all">{referralLink}</code>
              </div>
              <Button variant="outline" onClick={copyLink} className="shrink-0 gap-1.5">
                <Copy className="h-3.5 w-3.5" /> Copy
              </Button>
            </div>
            <Button onClick={shareLink} className="w-full gap-2">
              <Share2 className="h-4 w-4" /> Share with Friends
            </Button>
          </>
        )}
      </motion.div>

      {/* Reward Tiers */}
      <motion.div custom={2} variants={fadeUp} initial="hidden" animate="visible" className="space-y-2">
        <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-[0.15em]">Reward Tiers</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {tiers.map((tier, i) => {
            const unlocked = referralCount >= tier.count;
            const Icon = tier.icon;
            return (
              <motion.div
                key={tier.count}
                custom={i + 3}
                variants={fadeUp}
                initial="hidden"
                animate="visible"
                className={`glass-card rounded-xl p-4 text-center space-y-2 ${unlocked ? "border-primary/30" : ""}`}
              >
                <div className={`h-10 w-10 rounded-xl mx-auto flex items-center justify-center ${unlocked ? "bg-primary/10" : "bg-secondary/30"}`}>
                  <Icon className={`h-5 w-5 ${unlocked ? "text-primary" : "text-muted-foreground"}`} />
                </div>
                <p className="text-xl font-bold font-display text-foreground">{tier.count}</p>
                <p className="text-[10px] text-muted-foreground">{tier.reward}</p>
                {unlocked && <span className="text-[10px] text-primary font-medium">✓ Unlocked</span>}
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      {/* Recent Referrals */}
      {referrals && referrals.length > 0 && (
        <motion.div custom={7} variants={fadeUp} initial="hidden" animate="visible" className="space-y-2">
          <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-[0.15em] flex items-center gap-2">
            <Users className="h-3 w-3" /> Recent Referrals
          </h2>
          {referrals.slice(0, 10).map((ref: any, i: number) => (
            <div key={ref.id} className="glass-card rounded-xl p-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className={`h-2 w-2 rounded-full ${ref.status === "completed" ? "bg-primary" : "bg-chief-amber"}`} />
                <span className="text-xs text-muted-foreground">
                  {new Date(ref.created_at).toLocaleDateString()}
                </span>
              </div>
              <span className={`text-[10px] px-2 py-0.5 rounded-full ${ref.status === "completed" ? "bg-primary/10 text-primary" : "bg-chief-amber/10 text-chief-amber"}`}>
                {ref.status}
              </span>
            </div>
          ))}
        </motion.div>
      )}
    </div>
  );
}
