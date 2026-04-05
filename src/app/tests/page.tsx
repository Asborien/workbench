"use client";

import { useEffect, useState, useCallback } from "react";
import {
  TestTube2,
  CheckCircle2,
  XCircle,
  SkipForward,
  CircleDot,
  Circle,
  Loader2,
  ExternalLink,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

interface CiStep {
  name: string;
  status: string;
  conclusion: string | null;
  number: number;
}

interface CiJob {
  name: string;
  status: string;
  conclusion: string | null;
  startedAt: string;
  completedAt: string;
  url: string;
  steps: CiStep[];
}

interface CiRun {
  id: number;
  title: string;
  status: string;
  conclusion: string | null;
  workflow: string;
  branch: string;
  event: string;
  createdAt: string;
  updatedAt: string;
}

type StageStatus = "passed" | "failed" | "running" | "pending" | "skipped";

const statusConfig: Record<
  StageStatus,
  { icon: typeof CheckCircle2; color: string; lineColor: string }
> = {
  passed: {
    icon: CheckCircle2,
    color: "text-emerald-600 dark:text-emerald-400",
    lineColor: "bg-foreground",
  },
  failed: {
    icon: XCircle,
    color: "text-red-600 dark:text-red-400",
    lineColor: "bg-red-500",
  },
  running: {
    icon: CircleDot,
    color: "text-blue-400",
    lineColor: "bg-blue-500",
  },
  pending: {
    icon: Circle,
    color: "text-muted-foreground/40",
    lineColor: "bg-muted-foreground/20",
  },
  skipped: {
    icon: SkipForward,
    color: "text-muted-foreground/40",
    lineColor: "bg-muted-foreground/20",
  },
};

function mapConclusion(conclusion: string | null, status: string): StageStatus {
  if (status === "in_progress") return "running";
  if (conclusion === "success") return "passed";
  if (conclusion === "failure") return "failed";
  if (conclusion === "skipped") return "skipped";
  return "pending";
}

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.round(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.round(hours / 24)}d ago`;
}

function overallStatus(conclusion: string | null, status: string): string {
  if (status === "in_progress") return "Running";
  if (conclusion === "success") return "Passed";
  if (conclusion === "failure") return "Failed";
  return conclusion ?? status;
}

function overallDotColor(conclusion: string | null, status: string): string {
  if (status === "in_progress") return "bg-blue-500 animate-pulse";
  if (conclusion === "success") return "bg-emerald-500";
  if (conclusion === "failure") return "bg-red-500";
  return "bg-muted-foreground";
}

export default function TestsPage() {
  const [runs, setRuns] = useState<CiRun[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedRun, setExpandedRun] = useState<number | null>(null);
  const [jobs, setJobs] = useState<Record<number, CiJob[]>>({});
  const [loadingJobs, setLoadingJobs] = useState<number | null>(null);

  useEffect(() => {
    fetch("/api/ci")
      .then((r) => r.json())
      .then((data) => {
        setRuns(data.runs ?? []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const toggleRun = useCallback(
    async (runId: number) => {
      if (expandedRun === runId) {
        setExpandedRun(null);
        return;
      }
      setExpandedRun(runId);

      if (!jobs[runId]) {
        setLoadingJobs(runId);
        try {
          const res = await fetch(`/api/ci?runId=${runId}`);
          const data = await res.json();
          setJobs((prev) => ({ ...prev, [runId]: data.jobs ?? [] }));
        } catch {
          setJobs((prev) => ({ ...prev, [runId]: [] }));
        }
        setLoadingJobs(null);
      }
    },
    [expandedRun, jobs]
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <TestTube2 className="h-5 w-5" />
        <h2 className="text-2xl font-semibold tracking-tight">Tests & CI</h2>
      </div>

      {/* Test watcher placeholder — Phase 3 */}
      <Card className="border-dashed">
        <CardContent className="py-8 text-center">
          <p className="text-sm text-muted-foreground">
            Live test watcher will stream here in Phase 3
          </p>
        </CardContent>
      </Card>

      {/* CI Runs — Pipeline style */}
      {loading ? (
        <div className="space-y-3">
          <Skeleton className="h-32 rounded-lg" />
          <Skeleton className="h-32 rounded-lg" />
        </div>
      ) : runs.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center">
            <p className="text-sm text-muted-foreground">No CI runs found</p>
          </CardContent>
        </Card>
      ) : (
        runs.map((run) => (
          <div key={run.id} className="overflow-hidden rounded-lg border bg-card">
            {/* Run header */}
            <button
              onClick={() => toggleRun(run.id)}
              className="flex w-full items-center gap-3 border-b px-4 py-3 text-left hover:bg-accent/30 transition-colors"
            >
              <div className="flex-1 min-w-0">
                <span className="font-medium text-sm truncate block">
                  {run.title}
                </span>
                <p className="text-muted-foreground text-xs">
                  {run.branch} · {run.workflow} · {timeAgo(run.createdAt)}
                </p>
              </div>
              <Badge variant="secondary" className="font-normal text-xs shrink-0">
                <span
                  className={`mr-1.5 size-1.5 rounded-full ${overallDotColor(run.conclusion, run.status)}`}
                />
                {overallStatus(run.conclusion, run.status)}
              </Badge>
            </button>

            {/* Expanded job pipeline */}
            {expandedRun === run.id && (
              <div className="px-4 py-5">
                {loadingJobs === run.id ? (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Loading jobs...
                  </div>
                ) : (
                  (jobs[run.id] ?? []).map((job, index) => {
                    const isLast = index === (jobs[run.id]?.length ?? 0) - 1;
                    const stage = mapConclusion(job.conclusion, job.status);
                    const config = statusConfig[stage];
                    const StatusIcon = config.icon;

                    return (
                      <div key={job.name} className="relative flex gap-4">
                        {/* Node + Line */}
                        <div className="flex flex-col items-center">
                          <div
                            className={`relative flex size-7 shrink-0 items-center justify-center ${
                              stage === "running" ? "animate-pulse" : ""
                            }`}
                          >
                            <StatusIcon className={`size-5 ${config.color}`} />
                          </div>
                          {!isLast && (
                            <div className="my-1 w-0.5 h-8">
                              <div
                                className={`h-full w-full ${
                                  stage === "pending" || stage === "skipped"
                                    ? "border-l-2 border-dashed border-muted-foreground/20"
                                    : config.lineColor
                                }`}
                              />
                            </div>
                          )}
                        </div>

                        {/* Content */}
                        <div className={`flex-1 ${isLast ? "pb-0" : "pb-3"}`}>
                          <div className="flex items-center gap-2">
                            <span
                              className={`font-medium text-sm ${
                                stage === "pending" || stage === "skipped"
                                  ? "text-muted-foreground"
                                  : "text-foreground"
                              }`}
                            >
                              {job.name}
                            </span>
                            <a
                              href={job.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-muted-foreground/40 hover:text-foreground transition-colors"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <ExternalLink className="size-3" />
                            </a>
                          </div>

                          {/* Steps for non-skipped jobs */}
                          {stage !== "skipped" &&
                            stage !== "pending" &&
                            job.steps.length > 0 && (
                              <div className="mt-2 overflow-hidden rounded-md bg-zinc-950 p-3">
                                {job.steps.map((step) => {
                                  const stepStatus = mapConclusion(
                                    step.conclusion,
                                    step.status
                                  );
                                  return (
                                    <p
                                      key={step.number}
                                      className={`font-mono text-xs leading-relaxed ${
                                        stepStatus === "failed"
                                          ? "text-red-400"
                                          : stepStatus === "passed"
                                            ? "text-zinc-400"
                                            : "text-zinc-600"
                                      }`}
                                    >
                                      <span className="mr-2 text-zinc-600 select-none">
                                        {step.number}
                                      </span>
                                      {step.name}
                                    </p>
                                  );
                                })}
                              </div>
                            )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
}
