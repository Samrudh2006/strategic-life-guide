import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import AppLayout from "@/components/AppLayout";
import LandingPage from "./pages/LandingPage";
import AuthPage from "./pages/AuthPage";
import OnboardingPage from "./pages/OnboardingPage";
import Dashboard from "./pages/Dashboard";
import Goals from "./pages/Goals";
import DailyPlanner from "./pages/DailyPlanner";
import FocusMode from "./pages/FocusMode";
import Analytics from "./pages/Analytics";
import DecisionSimulator from "./pages/DecisionSimulator";
import SettingsPage from "./pages/SettingsPage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/onboarding" element={<OnboardingPage />} />
          
          {/* App routes with sidebar */}
          <Route path="/app" element={<AppLayout><Dashboard /></AppLayout>} />
          <Route path="/app/goals" element={<AppLayout><Goals /></AppLayout>} />
          <Route path="/app/planner" element={<AppLayout><DailyPlanner /></AppLayout>} />
          <Route path="/app/focus" element={<AppLayout><FocusMode /></AppLayout>} />
          <Route path="/app/analytics" element={<AppLayout><Analytics /></AppLayout>} />
          <Route path="/app/decisions" element={<AppLayout><DecisionSimulator /></AppLayout>} />
          <Route path="/app/settings" element={<AppLayout><SettingsPage /></AppLayout>} />
          
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
