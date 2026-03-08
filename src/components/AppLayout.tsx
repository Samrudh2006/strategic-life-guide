import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import FloatingChat from "@/components/FloatingChat";
import MobileBottomNav from "@/components/MobileBottomNav";
import PWAInstallPrompt from "@/components/PWAInstallPrompt";
import { ThemeToggle } from "@/components/ThemeToggle";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        {/* Sidebar hidden on mobile */}
        <div className="hidden md:block">
          <AppSidebar />
        </div>
        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-12 hidden md:flex items-center justify-between border-b border-border/30 px-4 bg-background/60 backdrop-blur-2xl sticky top-0 z-10">
            <SidebarTrigger className="text-muted-foreground hover:text-foreground transition-colors" />
            <ThemeToggle size="sm" />
          </header>
          {/* Mobile header */}
          <header className="h-12 flex md:hidden items-center justify-between border-b border-border/30 px-4 bg-background/60 backdrop-blur-2xl sticky top-0 z-10">
            <div className="w-8" />
            <span className="text-sm font-bold font-display text-foreground">
              Chief<span className="text-primary">AI</span>
            </span>
            <ThemeToggle size="sm" />
          </header>
          <main className="flex-1 overflow-auto noise-bg pb-16 md:pb-0">
            {children}
          </main>
        </div>
      </div>
      <MobileBottomNav />
      <FloatingChat />
      <PWAInstallPrompt />
    </SidebarProvider>
  );
}
