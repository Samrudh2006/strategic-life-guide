import { lazy, Suspense } from "react";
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
import NotFound from "./pages/NotFound";

// Lazy load heavy pages
const Goals = lazy(() => import("./pages/Goals"));
const DailyPlanner = lazy(() => import("./pages/DailyPlanner"));
const FocusMode = lazy(() => import("./pages/FocusMode"));
const Analytics = lazy(() => import("./pages/Analytics"));
const DecisionSimulator = lazy(() => import("./pages/DecisionSimulator"));
const WeeklyReport = lazy(() => import("./pages/WeeklyReport"));
const LifeProgressMap = lazy(() => import("./pages/LifeProgressMap"));
const LifeScorePage = lazy(() => import("./pages/LifeScorePage"));
const SettingsPage = lazy(() => import("./pages/SettingsPage"));
const HabitsPage = lazy(() => import("./pages/HabitsPage"));
const VoiceNotesPage = lazy(() => import("./pages/VoiceNotesPage"));
const TemplateLibrary = lazy(() => import("./pages/TemplateLibrary"));
const DeveloperPage = lazy(() => import("./pages/DeveloperPage"));
const TeamsPage = lazy(() => import("./pages/TeamsPage"));
const ReferralsPage = lazy(() => import("./pages/ReferralsPage"));
const IntegrationsPage = lazy(() => import("./pages/IntegrationsPage"));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 2, // 2 min - reduce refetches
      refetchOnWindowFocus: false,
    },
  },
});

function PageLoader() {
  return (
    <div className="flex items-center justify-center min-h-[40vh]">
      <div className="h-5 w-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
  );
}

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard>
      <AppLayout>
        <Suspense fallback={<PageLoader />}>{children}</Suspense>
      </AppLayout>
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
