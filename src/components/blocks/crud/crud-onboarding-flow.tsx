"use client";

import { MoreHorizontalIcon, PlayIcon, PlusIcon, SearchIcon, TrashIcon } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";

interface OnboardingFlow {
  id: number;
  name: string;
  description: string;
  trigger: string;
  status: "active" | "draft" | "paused" | "archived";
  steps: number;
  completionRate: number;
  totalUsers: number;
  avgTime: string;
  lastModified: string;
}

const INITIAL: OnboardingFlow[] = [
  {
    id: 1,
    name: "New User Welcome",
    description:
      "Welcome flow for new signups with profile setup, team invite, and first project creation",
    trigger: "On signup",
    status: "active",
    steps: 5,
    completionRate: 72,
    totalUsers: 8450,
    avgTime: "4 min 30s",
    lastModified: "Mar 22, 2026",
  },
  {
    id: 2,
    name: "Enterprise Onboarding",
    description: "Guided setup for enterprise customers including SSO, team setup, and data import",
    trigger: "On enterprise plan activation",
    status: "active",
    steps: 8,
    completionRate: 85,
    totalUsers: 320,
    avgTime: "12 min",
    lastModified: "Mar 20, 2026",
  },
  {
    id: 3,
    name: "Feature Discovery - Analytics",
    description: "Introduce analytics dashboard features after first week of usage",
    trigger: "7 days after signup",
    status: "active",
    steps: 3,
    completionRate: 45,
    totalUsers: 5200,
    avgTime: "2 min 15s",
    lastModified: "Mar 18, 2026",
  },
  {
    id: 4,
    name: "API Integration Guide",
    description: "Step-by-step walkthrough for setting up API keys and making first API call",
    trigger: "On API page visit",
    status: "draft",
    steps: 6,
    completionRate: 0,
    totalUsers: 0,
    avgTime: "—",
    lastModified: "Mar 24, 2026",
  },
  {
    id: 5,
    name: "Team Collaboration Setup",
    description: "Guide for team admins to configure permissions, channels, and workflows",
    trigger: "On team creation",
    status: "paused",
    steps: 4,
    completionRate: 62,
    totalUsers: 1890,
    avgTime: "5 min",
    lastModified: "Mar 10, 2026",
  },
  {
    id: 6,
    name: "Mobile App Intro (v1)",
    description: "First-launch tour for the mobile app covering navigation and key features",
    trigger: "On app install",
    status: "archived",
    steps: 4,
    completionRate: 58,
    totalUsers: 12300,
    avgTime: "1 min 45s",
    lastModified: "Feb 15, 2026",
  },
];

const statusConfig: Record<string, { color: string }> = {
  active: { color: "bg-emerald-500" },
  draft: { color: "bg-amber-500" },
  paused: { color: "bg-blue-500" },
  archived: { color: "bg-muted-foreground/40" },
};

export default function CrudOnboardingFlow() {
  const [flows, setFlows] = useState(INITIAL);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<string>("all");

  const filtered = flows
    .filter((f) => filter === "all" || f.status === filter)
    .filter(
      (f) =>
        f.name.toLowerCase().includes(search.toLowerCase()) ||
        f.trigger.toLowerCase().includes(search.toLowerCase()),
    );

  const handleDelete = (id: number) => setFlows(flows.filter((f) => f.id !== id));

  const handleToggle = (id: number) => {
    setFlows(
      flows.map((f) =>
        f.id === id
          ? { ...f, status: f.status === "active" ? ("paused" as const) : ("active" as const) }
          : f,
      ),
    );
  };

  return (
    <section className="mx-auto w-full max-w-4xl p-4">
      <div className="overflow-hidden rounded-lg border bg-card">
        <div className="border-b px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <PlayIcon className="size-4 text-muted-foreground" />
              <div>
                <h2 className="text-sm font-medium">Onboarding Flows</h2>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {flows.length} flows · {flows.filter((f) => f.status === "active").length} active
                </p>
              </div>
            </div>
            <Button size="sm" variant="outline" className="h-7 gap-1 px-2 text-xs">
              <PlusIcon className="size-3.5" />
              New Flow
            </Button>
          </div>
        </div>

        <div className="flex items-center gap-2 border-b px-4 py-2">
          <div className="relative flex-1">
            <SearchIcon className="absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="h-8 border-0 bg-transparent pl-8 text-xs shadow-none focus-visible:ring-0"
              placeholder="Search flows..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="flex gap-1">
            {["all", "active", "draft", "paused", "archived"].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setFilter(s)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${filter === s ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"}`}
              >
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div>
          {filtered.map((flow) => (
            <div
              key={flow.id}
              className="border-b px-4 py-3 transition-colors last:border-b-0 hover:bg-muted/50"
            >
              <div className="flex items-start gap-3">
                <span
                  className={`mt-1.5 size-1.5 shrink-0 rounded-full ${statusConfig[flow.status].color}`}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">{flow.name}</span>
                    <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                      {flow.steps} steps
                    </Badge>
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground line-clamp-1">
                    {flow.description}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <span>Trigger: {flow.trigger}</span>
                    <span>·</span>
                    <span className="tabular-nums">{flow.totalUsers.toLocaleString()} users</span>
                    {flow.completionRate > 0 && (
                      <>
                        <span>·</span>
                        <span className="tabular-nums">{flow.completionRate}% completion</span>
                        <span>·</span>
                        <span>Avg: {flow.avgTime}</span>
                      </>
                    )}
                  </div>
                  {flow.completionRate > 0 && (
                    <div className="mt-2 flex items-center gap-2">
                      <div className="h-1 flex-1 overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-foreground/20"
                          style={{ width: `${flow.completionRate}%` }}
                        />
                      </div>
                      <span className="text-xs font-medium tabular-nums">
                        {flow.completionRate}%
                      </span>
                    </div>
                  )}
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger
                    render={<Button size="icon" variant="ghost" className="size-7 shrink-0" />}
                  >
                    <MoreHorizontalIcon className="size-4" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem>Edit Flow</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleToggle(flow.id)}>
                      {flow.status === "active" ? "Pause" : "Activate"}
                    </DropdownMenuItem>
                    <DropdownMenuItem>Duplicate</DropdownMenuItem>
                    <DropdownMenuItem>View Analytics</DropdownMenuItem>
                    <DropdownMenuItem
                      className="text-destructive"
                      onClick={() => handleDelete(flow.id)}
                    >
                      <TrashIcon className="mr-2 size-4" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          ))}
          {filtered.length === 0 && (
            <div className="px-4 py-8 text-center text-xs text-muted-foreground">
              No flows found
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
