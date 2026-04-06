"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Settings,
  Shield,
  CheckCircle2,
  AlertCircle,
  Activity,
  Clock,
  PauseCircle,
  XCircle,
  GitCommitHorizontal,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";
import { useCallback } from "react";
import { useDashboard } from "@/lib/dashboard-context";
import { IssueFocus } from "@/components/issue-focus";
import { WorkflowPipeline } from "@/components/workflow-pipeline";
import { PRDetailCard } from "@/components/pr-detail-card";

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.round(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.round(hours / 24)}d ago`;
}

export default function OverviewPage() {
  const { state, error, loading, workflowStages, refresh } = useDashboard();

  const removeParkedIssue = useCallback(
    async (issue: number) => {
      await fetch("/api/issues", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "remove", issue }),
      });
      refresh();
    },
    [refresh],
  );

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4">
        <AlertCircle className="h-12 w-12 text-muted-foreground" />
        <h2 className="text-xl font-semibold">Setup Required</h2>
        <p className="text-muted-foreground text-center max-w-md">{error}</p>
        <Link
          href="/settings"
          className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground hover:bg-primary/90"
        >
          <Settings className="h-4 w-4" />
          Open Settings
        </Link>
      </div>
    );
  }

  if (loading || !state) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-24 w-full rounded-lg" />
        <Skeleton className="h-20 w-full rounded-lg" />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <Skeleton className="h-36 rounded-lg" />
          <Skeleton className="h-36 rounded-lg" />
          <Skeleton className="h-36 rounded-lg" />
        </div>
      </div>
    );
  }

  const parkedIssues = state.issues.filter((i) => i.status === "parked");

  return (
    <div className="space-y-5">
      {/* Issue Focus Hero */}
      <IssueFocus
        issueNumber={state.git?.issueNumber ?? null}
        branch={state.git?.branch ?? null}
        githubIssue={state.github?.issue ?? null}
        milestone={state.github?.milestone ?? null}
        githubRepo={state.settings.githubRepo}
        git={state.git}
      />

      {/* Workflow Pipeline — the navigator */}
      <WorkflowPipeline stages={workflowStages} />

      {/* PR Detail Card — shown when a PR is open */}
      {state.github?.pr && state.github.pr.state !== "CLOSED" && (
        <PRDetailCard pr={state.github.pr} />
      )}

      {/* Detail cards grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {/* Recent Commits */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <GitCommitHorizontal className="h-4 w-4" />
              Recent Commits
            </CardTitle>
          </CardHeader>
          <CardContent>
            {state.git?.recentCommits && state.git.recentCommits.length > 0 ? (
              <div className="space-y-1.5">
                {state.git.recentCommits.slice(0, 5).map((c) => (
                  <div key={c.hash} className="flex items-baseline gap-2 text-xs">
                    <span className="font-mono text-muted-foreground shrink-0">
                      {c.hash.slice(0, 7)}
                    </span>
                    <span className="truncate">{c.message}</span>
                    <span className="text-muted-foreground/60 shrink-0 ml-auto">{c.time}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">No commits yet</p>
            )}
          </CardContent>
        </Card>

        {/* Quality Gates */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Shield className="h-4 w-4" />
              Quality Gates
            </CardTitle>
            <CardDescription className="text-xs">Marker file status</CardDescription>
          </CardHeader>
          <CardContent>
            {state.markers && state.markers.length > 0 ? (
              <div className="space-y-2">
                {state.markers.map((m) => (
                  <div key={m.name} className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2">
                      {m.exists && !m.expired ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-green-400" />
                      ) : (
                        <AlertCircle className="h-3.5 w-3.5 text-muted-foreground" />
                      )}
                      {m.name}
                    </span>
                    {m.exists && (
                      <div className="flex items-center gap-1.5">
                        <Clock className="h-3 w-3 text-muted-foreground/60" />
                        <Badge
                          variant="outline"
                          className={`text-xs ${
                            m.expired
                              ? "text-red-400 border-red-500/50"
                              : (m.remainingMinutes ?? 0) < 10
                                ? "text-yellow-400 border-yellow-500/50"
                                : "text-green-400 border-green-500/50"
                          }`}
                        >
                          {m.expired ? "expired" : `${m.remainingMinutes}m left`}
                        </Badge>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">No markers configured</p>
            )}
          </CardContent>
        </Card>

        {/* Services */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Activity className="h-4 w-4" />
              Services
            </CardTitle>
          </CardHeader>
          <CardContent>
            {state.services && state.services.length > 0 ? (
              <div className="space-y-2">
                {state.services.map((svc) => (
                  <div key={svc.name} className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2">
                      <span
                        className={`w-2 h-2 rounded-full ${
                          svc.healthy ? "bg-green-400" : "bg-red-400"
                        }`}
                      />
                      {svc.name}
                    </span>
                    {svc.responseMs !== null && (
                      <span className="text-xs text-muted-foreground font-mono">
                        {svc.responseMs}ms
                      </span>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">No services configured</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Parked Issues */}
      {parkedIssues.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <PauseCircle className="h-4 w-4" />
              Parked Issues
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {parkedIssues.map((issue) => (
                <div key={issue.issue} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-3 min-w-0">
                    <Badge variant="outline" className="shrink-0">
                      #{issue.issue}
                    </Badge>
                    <span className="font-mono text-xs text-muted-foreground truncate">
                      {issue.branch}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <div className="flex items-center gap-1">
                      {issue.gates.context?.exists && (
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            issue.gates.context.expired ? "bg-yellow-400" : "bg-green-400"
                          }`}
                          title={`Context: ${issue.gates.context.expired ? "expired" : "valid"}`}
                        />
                      )}
                      {issue.gates.standards?.exists && (
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            issue.gates.standards.expired ? "bg-yellow-400" : "bg-green-400"
                          }`}
                          title={`Standards: ${issue.gates.standards.expired ? "expired" : "valid"}`}
                        />
                      )}
                      {issue.gates.security?.exists && (
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            issue.gates.security.expired ? "bg-yellow-400" : "bg-green-400"
                          }`}
                          title={`Security: ${issue.gates.security.expired ? "expired" : "valid"}`}
                        />
                      )}
                    </div>
                    {issue.parkedAt && (
                      <span className="text-[11px] text-muted-foreground/60">
                        {timeAgo(issue.parkedAt)}
                      </span>
                    )}
                    <button
                      onClick={() => removeParkedIssue(issue.issue)}
                      className="text-muted-foreground/40 hover:text-destructive transition-colors"
                      aria-label={`Remove parked issue #${issue.issue}`}
                    >
                      <XCircle className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
