import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarNav } from "@/components/sidebar-nav";
import { PipelineStrip } from "@/components/pipeline-strip";
import { StatusBar } from "@/components/status-bar";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Workbench",
  description: "Developer workbench for Claude Code workflows",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased dark`}
    >
      <body className="h-full flex flex-col bg-background text-foreground">
        <TooltipProvider>
          {/* Pipeline strip — always visible */}
          <header className="border-b shrink-0">
            <PipelineStrip />
          </header>

          {/* Main area — sidebar + content */}
          <div className="flex flex-1 overflow-hidden">
            <SidebarNav />
            <main className="flex-1 overflow-y-auto p-6">{children}</main>
          </div>

          {/* Status bar — always visible */}
          <StatusBar />
        </TooltipProvider>
      </body>
    </html>
  );
}
