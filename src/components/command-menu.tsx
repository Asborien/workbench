"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  GitBranch,
  TestTube2,
  MonitorDot,
  BarChart3,
  Settings,
  RefreshCw,
  ExternalLink,
  Play,
  RotateCw,
  Bell,
  PauseCircle,
  Layers,
  GitPullRequest,
} from "lucide-react";
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import { useDashboard } from "@/lib/dashboard-context";

const pages = [
  { label: "Overview", href: "/", icon: LayoutDashboard },
  { label: "Git & Changes", href: "/git", icon: GitBranch },
  { label: "Tests & CI", href: "/tests", icon: TestTube2 },
  { label: "Services", href: "/services", icon: MonitorDot },
  { label: "Metrics", href: "/metrics", icon: BarChart3 },
  { label: "Settings", href: "/settings", icon: Settings },
];

export function CommandMenu() {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const { state, refresh } = useDashboard();

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  const navigate = useCallback(
    (href: string) => {
      setOpen(false);
      router.push(href);
    },
    [router],
  );

  const openExternal = useCallback((url: string) => {
    setOpen(false);
    window.open(url, "_blank");
  }, []);

  const pr = state?.github?.pr;
  const githubRepo = state?.settings.githubRepo;

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <Command>
        <CommandInput placeholder="Search pages, actions..." />
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>

          <CommandGroup heading="Pages">
            {pages.map((page) => (
              <CommandItem key={page.href} onSelect={() => navigate(page.href)}>
                <page.icon className="mr-2 h-4 w-4" />
                {page.label}
              </CommandItem>
            ))}
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup heading="Actions">
            <CommandItem
              onSelect={() => {
                refresh();
                setOpen(false);
              }}
            >
              <RefreshCw className="mr-2 h-4 w-4" />
              Refresh data
            </CommandItem>
            <CommandItem onSelect={() => navigate("/tests")}>
              <Play className="mr-2 h-4 w-4" />
              Run tests
            </CommandItem>
            <CommandItem
              onSelect={() => {
                // Toggle pipeline mode via keyboard
                const event = new KeyboardEvent("keydown", {
                  key: "P",
                  ctrlKey: true,
                  shiftKey: true,
                });
                window.dispatchEvent(event);
                setOpen(false);
              }}
            >
              <Layers className="mr-2 h-4 w-4" />
              Toggle pipeline mode
            </CommandItem>
          </CommandGroup>

          {/* GitHub actions */}
          {githubRepo && (
            <>
              <CommandSeparator />
              <CommandGroup heading="GitHub">
                {pr && pr.url && (
                  <CommandItem onSelect={() => openExternal(pr.url)}>
                    <GitPullRequest className="mr-2 h-4 w-4" />
                    View PR #{pr.number}
                  </CommandItem>
                )}
                {githubRepo && (
                  <CommandItem
                    onSelect={() => openExternal(`https://github.com/${githubRepo}/issues`)}
                  >
                    <ExternalLink className="mr-2 h-4 w-4" />
                    Open GitHub Issues
                  </CommandItem>
                )}
                {githubRepo && (
                  <CommandItem
                    onSelect={() => openExternal(`https://github.com/${githubRepo}/actions`)}
                  >
                    <ExternalLink className="mr-2 h-4 w-4" />
                    Open GitHub Actions
                  </CommandItem>
                )}
              </CommandGroup>
            </>
          )}

          {/* Service actions */}
          {state?.services && state.services.length > 0 && (
            <>
              <CommandSeparator />
              <CommandGroup heading="Services">
                {state.services.map((svc) => (
                  <CommandItem key={svc.name} onSelect={() => navigate("/services")}>
                    <RotateCw className="mr-2 h-4 w-4" />
                    {svc.name} — {svc.healthy ? "healthy" : "unhealthy"}
                  </CommandItem>
                ))}
              </CommandGroup>
            </>
          )}

          {/* Issue actions */}
          {state?.issues && state.issues.filter((i) => i.status === "parked").length > 0 && (
            <>
              <CommandSeparator />
              <CommandGroup heading="Parked Issues">
                {state.issues
                  .filter((i) => i.status === "parked")
                  .map((issue) => (
                    <CommandItem
                      key={issue.issue}
                      onSelect={async () => {
                        await fetch("/api/issues", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({
                            action: "activate",
                            issue: issue.issue,
                            branch: issue.branch,
                          }),
                        });
                        refresh();
                        setOpen(false);
                      }}
                    >
                      <PauseCircle className="mr-2 h-4 w-4" />
                      Switch to #{issue.issue} ({issue.branch})
                    </CommandItem>
                  ))}
              </CommandGroup>
            </>
          )}

          {/* Reminders */}
          <CommandSeparator />
          <CommandGroup heading="Reminders">
            <CommandItem onSelect={() => navigate("/settings")}>
              <Bell className="mr-2 h-4 w-4" />
              Manage reminders
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>
    </CommandDialog>
  );
}
