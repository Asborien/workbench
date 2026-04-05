"use client";

import { CheckCircle2Icon, CircleDotIcon, CircleIcon, ClockIcon, XCircleIcon } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";

type StageStatus = "passed" | "failed" | "running" | "pending";

interface PipelineStage {
  id: string;
  label: string;
  status: StageStatus;
  duration: string;
  logs: string[];
}

const stages: PipelineStage[] = [
  {
    id: "build",
    label: "Build",
    status: "passed",
    duration: "1m 42s",
    logs: ["Installing dependencies... done", "Compiling TypeScript... 0 errors"],
  },
  {
    id: "test",
    label: "Test",
    status: "passed",
    duration: "3m 18s",
    logs: ["Running 847 tests...", "847 passed, 0 failed, 0 skipped"],
  },
  {
    id: "stage",
    label: "Stage",
    status: "failed",
    duration: "0m 52s",
    logs: ["Deploying to staging-us-east-1...", "Error: Health check failed on /api/health"],
  },
  {
    id: "deploy",
    label: "Deploy",
    status: "pending",
    duration: "--",
    logs: ["Waiting for staging to pass..."],
  },
];

const statusConfig: Record<
  StageStatus,
  { icon: typeof CheckCircle2Icon; color: string; lineColor: string; label: string }
> = {
  passed: {
    icon: CheckCircle2Icon,
    color: "text-emerald-600 dark:text-emerald-400",
    lineColor: "bg-foreground",
    label: "Passed",
  },
  failed: {
    icon: XCircleIcon,
    color: "text-red-600 dark:text-red-400",
    lineColor: "bg-red-500",
    label: "Failed",
  },
  running: {
    icon: CircleDotIcon,
    color: "text-foreground",
    lineColor: "bg-foreground",
    label: "Running",
  },
  pending: {
    icon: CircleIcon,
    color: "text-muted-foreground/40",
    lineColor: "bg-muted-foreground/20",
    label: "Pending",
  },
};

export default function TimelineDeploymentPipeline() {
  const [expanded, setExpanded] = useState<string | null>("stage");

  return (
    <section className="mx-auto w-full max-w-2xl p-4">
      <div className="overflow-hidden rounded-lg border bg-card">
        {/* Header */}
        <div className="flex items-center gap-3 border-b px-4 py-3">
          <div className="flex-1">
            <span className="font-medium text-sm">Deploy #1847</span>
            <p className="text-muted-foreground text-xs">
              main · a3f8c2d · feat: add user dashboard
            </p>
          </div>
          <Badge variant="secondary" className="font-normal text-xs">
            <span className="mr-1.5 size-1.5 rounded-full bg-red-500" />
            Failed
          </Badge>
        </div>

        {/* Pipeline stages */}
        <div className="px-4 py-5">
          {stages.map((stage, index) => {
            const isLast = index === stages.length - 1;
            const config = statusConfig[stage.status];
            const StatusIcon = config.icon;
            const isExpanded = expanded === stage.id;

            return (
              <div key={stage.id} className="relative flex gap-4">
                {/* Node + Line */}
                <div className="flex flex-col items-center">
                  {/* Status circle */}
                  <div
                    className={`relative flex size-8 shrink-0 items-center justify-center ${
                      stage.status === "running" ? "animate-pulse" : ""
                    }`}
                  >
                    <StatusIcon className={`size-6 ${config.color}`} />
                  </div>

                  {/* Connecting line */}
                  {!isLast && (
                    <div className={`my-1 w-0.5 ${isExpanded ? "h-full" : "h-8"}`}>
                      <div
                        className={`h-full w-full ${
                          stage.status === "pending"
                            ? "border-l-2 border-dashed border-muted-foreground/20"
                            : config.lineColor
                        }`}
                      />
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className={`flex-1 ${isLast ? "pb-0" : "pb-3"}`}>
                  <button
                    type="button"
                    onClick={() => setExpanded(isExpanded ? null : stage.id)}
                    className="flex w-full items-center gap-2 text-left"
                  >
                    <span
                      className={`font-medium text-sm ${stage.status === "pending" ? "text-muted-foreground" : "text-foreground"}`}
                    >
                      {stage.label}
                    </span>
                    <div className="flex items-center gap-1 text-muted-foreground">
                      <ClockIcon className="size-3" />
                      <span className="font-mono text-xs">{stage.duration}</span>
                    </div>
                  </button>

                  {/* Log preview */}
                  {isExpanded && (
                    <div className="mt-2 overflow-hidden rounded-md bg-zinc-950 p-3">
                      {stage.logs.map((line, i) => (
                        <p
                          key={`${stage.id}-log-${i}`}
                          className={`font-mono text-xs leading-relaxed ${
                            line.toLowerCase().includes("error") ? "text-red-400" : "text-zinc-400"
                          }`}
                        >
                          <span className="mr-2 text-zinc-600 select-none">{i + 1}</span>
                          {line}
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
