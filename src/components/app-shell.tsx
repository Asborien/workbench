"use client";

import type { ReactNode } from "react";
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { AppSidebar } from "@/components/app-sidebar";
import { LivePipelineStrip } from "@/components/pipeline-strip";
import { LiveStatusBar } from "@/components/status-bar";
import { CommandMenu } from "@/components/command-menu";
import { DashboardProvider } from "@/lib/dashboard-context";

export function AppShell({ children }: { children: ReactNode }) {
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
