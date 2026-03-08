import { useLocation, useNavigate } from "react-router-dom";
import { LayoutDashboard, Target, CalendarDays, BarChart3, Flame } from "lucide-react";
import { motion } from "framer-motion";

const navItems = [
  { label: "Home", path: "/app", icon: LayoutDashboard },
  { label: "Goals", path: "/app/goals", icon: Target },
  { label: "Planner", path: "/app/planner", icon: CalendarDays },
  { label: "Habits", path: "/app/habits", icon: Flame },
  { label: "Analytics", path: "/app/analytics", icon: BarChart3 },
];

export default function MobileBottomNav() {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 md:hidden border-t border-border/30 bg-background/90 backdrop-blur-2xl safe-area-bottom">
      <div className="flex items-center justify-around h-16 px-2">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className="relative flex flex-col items-center justify-center gap-0.5 flex-1 py-2 transition-colors"
            >
              {isActive && (
                <motion.div
                  layoutId="mobile-nav-indicator"
                  className="absolute -top-0.5 w-8 h-0.5 rounded-full bg-primary"
                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                />
              )}
              <item.icon
                className={`h-5 w-5 transition-colors ${
                  isActive ? "text-primary" : "text-muted-foreground"
                }`}
              />
              <span
                className={`text-[10px] font-medium transition-colors ${
                  isActive ? "text-primary" : "text-muted-foreground"
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
