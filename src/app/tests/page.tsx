"use client";

import { useEffect, useState, useCallback } from "react";
import {
  TestTube2,
  CheckCircle2,
  XCircle,
  Clock,
  SkipForward,
  Loader2,
  ChevronDown,
  ChevronRight,
  ExternalLink,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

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
  jobs: CiJob[];
}

function conclusionIcon(conclusion: string | null, status: string) {
  if (status === "in_progress") return <Loader2 className="h-3.5 w-3.5 text-blue-400 animate-spin" />;
  if (conclusion === "success") return <CheckCircle2 className="h-3.5 w-3.5 text-green-400" />;
  if (conclusion === "failure") return <XCircle className="h-3.5 w-3.5 text-red-400" />;
  if (conclusion === "skipped") return <SkipForward className="h-3.5 w-3.5 text-muted-foreground" />;
  return <Clock className="h-3.5 w-3.5 text-muted-foreground" />;
}

function conclusionBadge(conclusion: string | null, status: string) {
  if (status === "in_progress")
    return <Badge variant="outline" className="text-blue-400 border-blue-500/50">running</Badge>;
  if (conclusion === "success")
    return <Badge variant="outline" className="text-green-400 border-green-500/50">passed</Badge>;
  if (conclusion === "failure")
    return <Badge variant="outline" className="text-red-400 border-red-500/50">failed</Badge>;
  if (conclusion === "skipped")
    return <Badge variant="outline" className="text-muted-foreground">skipped</Badge>;
  return <Badge variant="outline">{conclusion ?? status}</Badge>;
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

      {/* CI Runs */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">CI Runs</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              Loading CI runs...
            </div>
          ) : runs.length === 0 ? (
            <p className="text-sm text-muted-foreground">No CI runs found</p>
          ) : (
            <div className="space-y-1">
              {runs.map((run) => (
                <div key={run.id}>
                  {/* Run row */}
                  <button
                    onClick={() => toggleRun(run.id)}
                    className="flex items-center gap-3 w-full text-left px-3 py-2 rounded-md hover:bg-accent/50 transition-colors text-sm"
                  >
                    {expandedRun === run.id ? (
                      <ChevronDown className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                    ) : (
                      <ChevronRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                    )}
                    {conclusionIcon(run.conclusion, run.status)}
                    <span className="truncate min-w-0 flex-1">{run.title}</span>
                    <Badge variant="outline" className="text-xs shrink-0">
                      {run.workflow}
                    </Badge>
                    <span className="text-xs text-muted-foreground shrink-0 font-mono">
                      {run.branch}
                    </span>
                    <span className="text-xs text-muted-foreground/60 shrink-0 w-16 text-right">
                      {timeAgo(run.createdAt)}
                    </span>
                  </button>

                  {/* Expanded jobs */}
                  {expandedRun === run.id && (
                    <div className="ml-8 pl-4 border-l border-border/50 space-y-1 py-1">
                      {loadingJobs === run.id ? (
                        <div className="flex items-center gap-2 text-xs text-muted-foreground py-2">
                          <Loader2 className="h-3 w-3 animate-spin" />
                          Loading jobs...
                        </div>
                      ) : (
                        (jobs[run.id] ?? []).map((job) => (
                          <div key={job.name} className="py-1">
                            <div className="flex items-center gap-2 text-xs">
                              {conclusionIcon(job.conclusion, job.status)}
                              <span className="truncate">{job.name}</span>
                              <span className="ml-auto">
                                {conclusionBadge(job.conclusion, job.status)}
                              </span>
                              <a
                                href={job.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-muted-foreground hover:text-foreground"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <ExternalLink className="h-3 w-3" />
                              </a>
                            </div>
                            {/* Steps for failed jobs */}
                            {job.conclusion === "failure" &&
                              job.steps.length > 0 && (
                                <div className="ml-6 mt-1 space-y-0.5">
                                  {job.steps.map((step) => (
                                    <div
                                      key={step.number}
                                      className="flex items-center gap-2 text-[11px] text-muted-foreground"
                                    >
                                      {conclusionIcon(step.conclusion, step.status)}
                                      <span>{step.name}</span>
                                    </div>
                                  ))}
                                </div>
                              )}
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
