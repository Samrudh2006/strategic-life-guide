import { useLocation, useNavigate } from "react-router-dom";
import { LayoutDashboard, Target, CalendarDays, BarChart3, Flame, Focus, Star } from "lucide-react";
import { motion } from "framer-motion";

const navItems = [
  { label: "Home", path: "/app", icon: LayoutDashboard },
  { label: "Goals", path: "/app/goals", icon: Target },
  { label: "Focus", path: "/app/focus", icon: Focus },
  { label: "Habits", path: "/app/habits", icon: Flame },
  { label: "Score", path: "/app/life-score", icon: Star },
];

export default function MobileBottomNav() {
  const location = useLocation();
  const navigate = useNavigate();

  const handleNav = (path: string) => {
    // Haptic feedback on supported devices
    if ("vibrate" in navigator) {
      navigator.vibrate(10);
    }
    navigate(path);
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 md:hidden border-t border-border/30 bg-background/95 backdrop-blur-2xl safe-area-bottom">
      <div className="flex items-center justify-around h-14 px-1">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <button
              key={item.path}
              onClick={() => handleNav(item.path)}
              className="relative flex flex-col items-center justify-center gap-0.5 flex-1 py-2 transition-colors active:scale-95"
            >
              {isActive && (
                <motion.div
                  layoutId="mobile-nav-indicator"
                  className="absolute -top-0.5 w-8 h-0.5 rounded-full bg-primary"
                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                />
              )}
              <item.icon
                className={`h-5 w-5 transition-all duration-200 ${
                  isActive ? "text-primary scale-110" : "text-muted-foreground"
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
