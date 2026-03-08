import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import AuthGuard from "@/components/AuthGuard";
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
import WeeklyReport from "./pages/WeeklyReport";
import LifeProgressMap from "./pages/LifeProgressMap";
import LifeScorePage from "./pages/LifeScorePage";
import SettingsPage from "./pages/SettingsPage";
import HabitsPage from "./pages/HabitsPage";
import VoiceNotesPage from "./pages/VoiceNotesPage";
import TemplateLibrary from "./pages/TemplateLibrary";
import DeveloperPage from "./pages/DeveloperPage";
import TeamsPage from "./pages/TeamsPage";
import ReferralsPage from "./pages/ReferralsPage";
import IntegrationsPage from "./pages/IntegrationsPage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard>
      <AppLayout>{children}</AppLayout>
    </AuthGuard>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            {/* Public routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/auth" element={<AuthPage />} />
            <Route path="/onboarding" element={<OnboardingPage />} />

            {/* Protected app routes */}
            <Route path="/app" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/app/goals" element={<ProtectedRoute><Goals /></ProtectedRoute>} />
            <Route path="/app/planner" element={<ProtectedRoute><DailyPlanner /></ProtectedRoute>} />
            <Route path="/app/focus" element={<ProtectedRoute><FocusMode /></ProtectedRoute>} />
            <Route path="/app/analytics" element={<ProtectedRoute><Analytics /></ProtectedRoute>} />
            <Route path="/app/decisions" element={<ProtectedRoute><DecisionSimulator /></ProtectedRoute>} />
            <Route path="/app/report" element={<ProtectedRoute><WeeklyReport /></ProtectedRoute>} />
            <Route path="/app/life-map" element={<ProtectedRoute><LifeProgressMap /></ProtectedRoute>} />
            <Route path="/app/life-score" element={<ProtectedRoute><LifeScorePage /></ProtectedRoute>} />
            <Route path="/app/habits" element={<ProtectedRoute><HabitsPage /></ProtectedRoute>} />
            <Route path="/app/voice-notes" element={<ProtectedRoute><VoiceNotesPage /></ProtectedRoute>} />
            <Route path="/app/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
            <Route path="/app/templates" element={<ProtectedRoute><TemplateLibrary /></ProtectedRoute>} />
            <Route path="/app/developer" element={<ProtectedRoute><DeveloperPage /></ProtectedRoute>} />
            <Route path="/app/teams" element={<ProtectedRoute><TeamsPage /></ProtectedRoute>} />
            <Route path="/app/referrals" element={<ProtectedRoute><ReferralsPage /></ProtectedRoute>} />
            <Route path="/app/integrations" element={<ProtectedRoute><IntegrationsPage /></ProtectedRoute>} />

            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
