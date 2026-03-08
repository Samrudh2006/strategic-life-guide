import { useState } from "react";
import { motion } from "framer-motion";
import { Users, Plus, Copy, Loader2, Crown, UserPlus, LogOut, Target, BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.06, duration: 0.5, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

export default function TeamsPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [teamName, setTeamName] = useState("");
  const [teamDesc, setTeamDesc] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [view, setView] = useState<"my-teams" | "create" | "join">("my-teams");

  // Fetch teams user is part of
  const { data: memberships, isLoading } = useQuery({
    queryKey: ["team-memberships", user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from("team_members")
        .select("*, teams(*)")
        .eq("user_id", user.id);
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  // Fetch team members for each team
  const { data: teamMembers } = useQuery({
    queryKey: ["team-members-all", memberships?.map(m => (m as any).team_id)],
    queryFn: async () => {
      if (!memberships || memberships.length === 0) return {};
      const result: Record<string, any[]> = {};
      for (const m of memberships) {
        const teamId = (m as any).team_id;
        const { data } = await supabase
          .from("team_members")
          .select("*, profiles!team_members_user_id_fkey(display_name, email)")
          .eq("team_id", teamId);
        result[teamId] = data || [];
      }
      return result;
    },
    enabled: !!memberships && memberships.length > 0,
  });

  // Fetch shared goals (goals with team_id)
  const { data: sharedGoals } = useQuery({
    queryKey: ["shared-goals", user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from("goals")
        .select("*")
        .not("team_id", "is", null);
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  const createTeam = useMutation({
    mutationFn: async () => {
      if (!user || !teamName.trim()) throw new Error("Team name required");
      // Create team
      const { data: team, error: teamError } = await supabase
        .from("teams")
        .insert({ name: teamName, description: teamDesc || null, owner_id: user.id })
        .select()
        .single();
      if (teamError) throw teamError;

      // Add self as admin member
      const { error: memberError } = await supabase
        .from("team_members")
        .insert({ team_id: team.id, user_id: user.id, role: "admin" });
      if (memberError) throw memberError;

      return team;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["team-memberships"] });
      setTeamName("");
      setTeamDesc("");
      setView("my-teams");
      toast.success("Team created!");
    },
    onError: (e: any) => toast.error(e.message),
  });

  const joinTeam = useMutation({
    mutationFn: async () => {
      if (!user || !joinCode.trim()) throw new Error("Invite code required");
      // Find team by invite code
      const { data: team, error: findError } = await supabase
        .from("teams")
        .select("id")
        .eq("invite_code", joinCode.trim())
        .single();
      if (findError || !team) throw new Error("Invalid invite code");

      const { error } = await supabase
        .from("team_members")
        .insert({ team_id: team.id, user_id: user.id, role: "member" });
      if (error) {
        if (error.code === "23505") throw new Error("Already a member");
        throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["team-memberships"] });
      setJoinCode("");
      setView("my-teams");
      toast.success("Joined team!");
    },
    onError: (e: any) => toast.error(e.message),
  });

  const leaveTeam = useMutation({
    mutationFn: async (teamId: string) => {
      if (!user) throw new Error("Not authenticated");
      const { error } = await supabase
        .from("team_members")
        .delete()
        .eq("team_id", teamId)
        .eq("user_id", user.id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["team-memberships"] });
      toast.success("Left team");
    },
  });

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    toast.success("Invite code copied!");
  };

  return (
    <div className="p-6 lg:p-8 max-w-5xl mx-auto space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-xl bg-chief-blue/10 flex items-center justify-center border border-chief-blue/15">
              <Users className="h-5 w-5 text-chief-blue" />
            </div>
            <div>
              <h1 className="text-2xl font-bold font-display text-foreground">Teams</h1>
              <p className="text-sm text-muted-foreground">Collaborate on shared goals with your team</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setView("join")} className="gap-1.5 text-xs">
              <UserPlus className="h-3.5 w-3.5" /> Join
            </Button>
            <Button size="sm" onClick={() => setView("create")} className="gap-1.5 text-xs">
              <Plus className="h-3.5 w-3.5" /> Create Team
            </Button>
          </div>
        </div>
      </motion.div>

      {view === "create" && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card rounded-xl p-5 space-y-4 glow-border">
          <h2 className="text-sm font-semibold font-display text-foreground">Create a New Team</h2>
          <Input placeholder="Team name" value={teamName} onChange={(e) => setTeamName(e.target.value)} className="bg-secondary/20" />
          <Input placeholder="Description (optional)" value={teamDesc} onChange={(e) => setTeamDesc(e.target.value)} className="bg-secondary/20" />
          <div className="flex gap-2">
            <Button onClick={() => createTeam.mutate()} disabled={createTeam.isPending || !teamName.trim()} className="gap-1.5">
              {createTeam.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
              Create
            </Button>
            <Button variant="ghost" onClick={() => setView("my-teams")}>Cancel</Button>
          </div>
        </motion.div>
      )}

      {view === "join" && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card rounded-xl p-5 space-y-4 glow-border">
          <h2 className="text-sm font-semibold font-display text-foreground">Join a Team</h2>
          <Input placeholder="Enter invite code" value={joinCode} onChange={(e) => setJoinCode(e.target.value)} className="bg-secondary/20" />
          <div className="flex gap-2">
            <Button onClick={() => joinTeam.mutate()} disabled={joinTeam.isPending || !joinCode.trim()} className="gap-1.5">
              {joinTeam.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <UserPlus className="h-3.5 w-3.5" />}
              Join
            </Button>
            <Button variant="ghost" onClick={() => setView("my-teams")}>Cancel</Button>
          </div>
        </motion.div>
      )}

      {/* Teams List */}
      {isLoading ? (
        <div className="flex justify-center py-12"><Loader2 className="h-5 w-5 animate-spin text-primary" /></div>
      ) : !memberships || memberships.length === 0 ? (
        <motion.div custom={0} variants={fadeUp} initial="hidden" animate="visible" className="glass-card rounded-xl p-10 text-center">
          <Users className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
          <p className="text-sm text-muted-foreground">You're not part of any teams yet.</p>
          <p className="text-xs text-muted-foreground mt-1">Create a team or join one with an invite code.</p>
        </motion.div>
      ) : (
        memberships.map((membership: any, i: number) => {
          const team = membership.teams;
          const isOwner = team.owner_id === user?.id;
          const members = teamMembers?.[membership.team_id] || [];
          const teamGoals = sharedGoals?.filter((g: any) => g.team_id === membership.team_id) || [];

          return (
            <motion.div key={team.id} custom={i} variants={fadeUp} initial="hidden" animate="visible" className="glass-card rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-chief-blue/10 flex items-center justify-center">
                    <Users className="h-5 w-5 text-chief-blue" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-semibold font-display text-foreground">{team.name}</h3>
                      {isOwner && <Crown className="h-3 w-3 text-chief-amber" />}
                    </div>
                    {team.description && <p className="text-[10px] text-muted-foreground">{team.description}</p>}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => copyCode(team.invite_code)} className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-secondary/30 hover:bg-secondary/50 transition-colors" title="Copy invite code">
                    <Copy className="h-3 w-3 text-muted-foreground" />
                    <code className="text-[10px] font-mono text-muted-foreground">{team.invite_code}</code>
                  </button>
                  {!isOwner && (
                    <Button variant="ghost" size="sm" onClick={() => leaveTeam.mutate(team.id)} className="text-muted-foreground hover:text-destructive h-7 text-xs">
                      <LogOut className="h-3 w-3" />
                    </Button>
                  )}
                </div>
              </div>

              {/* Members */}
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Members:</span>
                {members.map((m: any) => (
                  <span key={m.id} className="text-[10px] px-2.5 py-1 rounded-full bg-secondary/40 text-foreground flex items-center gap-1">
                    {m.profiles?.display_name || m.profiles?.email || "User"}
                    {m.role === "admin" && <Crown className="h-2.5 w-2.5 text-chief-amber" />}
                  </span>
                ))}
              </div>

              {/* Shared Goals */}
              {teamGoals.length > 0 && (
                <div>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-1">
                    <Target className="h-2.5 w-2.5" /> Shared Goals
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {teamGoals.map((goal: any) => (
                      <div key={goal.id} className="p-3 rounded-lg bg-secondary/20 border border-border/20">
                        <p className="text-xs font-medium text-foreground">{goal.title}</p>
                        <div className="flex items-center gap-2 mt-1.5">
                          <div className="flex-1 h-1 rounded-full bg-secondary">
                            <div className="h-full rounded-full bg-primary" style={{ width: `${goal.progress}%` }} />
                          </div>
                          <span className="text-[10px] text-muted-foreground">{goal.progress}%</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          );
        })
      )}
    </div>
  );
}
