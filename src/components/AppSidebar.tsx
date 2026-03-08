import { useState, useEffect } from "react";
import {
  LayoutDashboard, Target, CalendarDays, Focus, BarChart3, Settings,
  Brain, Sparkles, LogOut, FileText, Map, ChevronRight, Flame, Star, Mic,
  BookTemplate, Code2, Users, Gift, Plug,
} from "lucide-react";
import { NavLink } from "@/components/NavLink";
import { useLocation, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";

import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem,
  SidebarHeader, SidebarFooter, useSidebar,
} from "@/components/ui/sidebar";

const navItems = [
  { title: "Dashboard", url: "/app", icon: LayoutDashboard },
  { title: "Goals", url: "/app/goals", icon: Target },
  { title: "AI Planner", url: "/app/planner", icon: CalendarDays },
  { title: "Focus Mode", url: "/app/focus", icon: Focus },
  { title: "Decisions", url: "/app/decisions", icon: Brain },
  { title: "Analytics", url: "/app/analytics", icon: BarChart3 },
  { title: "Weekly Report", url: "/app/report", icon: FileText },
  { title: "Habits", url: "/app/habits", icon: Flame },
  { title: "Life Score™", url: "/app/life-score", icon: Star },
  { title: "Voice Notes", url: "/app/voice-notes", icon: Mic },
  { title: "Templates", url: "/app/templates", icon: BookTemplate },
  { title: "Teams", url: "/app/teams", icon: Users },
  { title: "Integrations", url: "/app/integrations", icon: Plug },
  { title: "Developer API", url: "/app/developer", icon: Code2 },
  { title: "Referrals", url: "/app/referrals", icon: Gift },
  { title: "Life Map", url: "/app/life-map", icon: Map },
  { title: "Settings", url: "/app/settings", icon: Settings },
];

const tips = [
  "Focus on deep work in the morning for maximum impact.",
  "Review your goals weekly to stay aligned.",
  "Break big goals into daily actionable tasks.",
  "Use the Decision Simulator for tough choices.",
  "Track energy patterns to optimize your schedule.",
];

export function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const location = useLocation();
  const navigate = useNavigate();
  const [tipIndex, setTipIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setTipIndex((prev) => (prev + 1) % tips.length), 12000);
    return () => clearInterval(timer);
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/");
  };

  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border/50">
      <SidebarHeader className="p-4 pb-6">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0 border border-primary/20 shadow-[0_0_15px_-5px_hsl(var(--primary)/0.3)]">
            <Brain className="h-5 w-5 text-primary" />
          </div>
          {!collapsed && (
            <div>
              <h1 className="text-base font-bold font-display tracking-tight text-sidebar-accent-foreground">
                Chief<span className="text-primary">AI</span>
              </h1>
              <p className="text-[9px] text-sidebar-foreground tracking-[0.15em] uppercase">
                AI Chief of Staff
              </p>
            </div>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent className="px-3">
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu className="space-y-0.5">
              {navItems.map((item) => {
                const isActive = location.pathname === item.url;
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild>
                      <NavLink
                        to={item.url}
                        end
                        className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-all duration-300 ${
                          isActive
                            ? "bg-primary/10 text-primary font-medium border border-primary/15 shadow-[0_0_10px_-3px_hsl(var(--primary)/0.2)]"
                            : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground border border-transparent"
                        }`}
                        activeClassName=""
                      >
                        <item.icon className={`h-4 w-4 flex-shrink-0 transition-transform duration-300 ${isActive ? "scale-110" : ""}`} />
                        {!collapsed && <span>{item.title}</span>}
                        {!collapsed && isActive && (
                          <motion.div
                            layoutId="nav-indicator"
                            className="ml-auto h-1.5 w-1.5 rounded-full bg-primary"
                            transition={{ type: "spring", stiffness: 500, damping: 30 }}
                          />
                        )}
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4 space-y-3">
        {!collapsed && (
          <AnimatePresence mode="wait">
            <motion.div
              key={tipIndex}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={{ duration: 0.3 }}
              className="glass-card rounded-xl p-3.5 glow-border"
            >
              <div className="flex items-center gap-2 mb-1.5">
                <Sparkles className="h-3.5 w-3.5 text-chief-amber" />
                <span className="text-[10px] font-medium text-foreground uppercase tracking-wider">Chief Tip</span>
              </div>
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                {tips[tipIndex]}
              </p>
            </motion.div>
          </AnimatePresence>
        )}
        <Button
          variant="ghost"
          size="sm"
          onClick={handleLogout}
          className="w-full justify-start gap-2 text-muted-foreground hover:text-destructive transition-colors duration-300"
        >
          <LogOut className="h-4 w-4" />
          {!collapsed && <span>Sign Out</span>}
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}
