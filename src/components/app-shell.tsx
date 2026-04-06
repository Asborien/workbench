"use client";

import { type ReactNode, useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter, usePathname } from "next/navigation";
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { AppSidebar } from "@/components/app-sidebar";
import { LivePipelineStrip } from "@/components/pipeline-strip";
import { LiveStatusBar } from "@/components/status-bar";
import { CommandMenu } from "@/components/command-menu";
import { DashboardProvider } from "@/lib/dashboard-context";
import { Skeleton } from "@/components/ui/skeleton";
import { OnboardingWizard } from "@/components/onboarding-wizard";
import { useUserPreferences } from "@/hooks/use-user-preferences";

function useAuthEnabled() {
  const [enabled, setEnabled] = useState<boolean | null>(null);
  useEffect(() => {
    fetch("/api/auth/status")
      .then((r) => r.json())
      .then((d: { authEnabled: boolean }) => setEnabled(d.authEnabled))
      .catch(() => setEnabled(false));
  }, []);
  return enabled;
}

const LoadingSkeleton = () => (
  <div className="flex h-full items-center justify-center">
    <div className="flex flex-col items-center gap-4">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-4 w-32" />
    </div>
  </div>
);

export function AppShell({ children }: { children: ReactNode }) {
  const authEnabled = useAuthEnabled();
  const { status } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const isAuthPage = pathname.startsWith("/auth");
  const { prefs, loading: prefsLoading, update: updatePrefs } = useUserPreferences();
  const [onboardingDismissed, setOnboardingDismissed] = useState(false);

  // Redirect unauthenticated users when auth is enabled (skip auth pages)
  useEffect(() => {
    if (authEnabled && status === "unauthenticated" && !isAuthPage) {
      router.replace("/auth/signin");
    }
  }, [authEnabled, status, router, isAuthPage]);

  // Auth pages render directly — no shell, no gate
  if (isAuthPage) {
    return <>{children}</>;
  }

  // Still checking if auth is configured, or session is loading
  if (authEnabled === null || (authEnabled && status === "loading")) {
    return <LoadingSkeleton />;
  }

  // Waiting for redirect
  if (authEnabled && status === "unauthenticated") {
    return <LoadingSkeleton />;
  }

  // Onboarding gate — show wizard for new users
  if (!prefsLoading && prefs && !prefs.onboarding.completed && !onboardingDismissed) {
    return (
      <OnboardingWizard
        onComplete={() => {
          setOnboardingDismissed(true);
          updatePrefs({ onboarding: { completed: true, completedAt: new Date().toISOString() } });
        }}
      />
    );
  }

  return (
    <DashboardProvider>
      <SidebarProvider>
        {/* Skip link for a11y */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:px-4 focus:py-2 focus:bg-primary focus:text-primary-foreground"
        >
          Skip to main content
        </a>

        {/* Sidebar */}
        <AppSidebar />

        {/* Main content area */}
        <SidebarInset>
          {/* Header: trigger + pipeline strip */}
          <header className="flex h-12 shrink-0 items-center gap-2 border-b px-4">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mr-2 h-4" />
            <div className="flex-1 overflow-x-auto">
              <LivePipelineStrip />
            </div>
          </header>

          {/* Page content */}
          <main id="main-content" className="flex flex-1 flex-col gap-4 p-4 md:p-6 overflow-y-auto">
            {children}
          </main>

          {/* Status bar */}
          <LiveStatusBar />
        </SidebarInset>

        {/* Command palette */}
        <CommandMenu />
      </SidebarProvider>
    </DashboardProvider>
  );
}
