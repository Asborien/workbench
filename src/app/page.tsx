"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Settings,
  GitBranch,
  Shield,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Activity,
  Clock,
  PauseCircle,
  XCircle,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";
import { useCallback } from "react";
import { useDashboard } from "@/lib/dashboard-context";
import type { NextAction } from "@/lib/dashboard-context";

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.round(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.round(hours / 24)}d ago`;
}

const urgencyStyles: Record<NextAction["urgency"], string> = {
  info: "border-blue-500/30 bg-blue-500/5",
  warn: "border-yellow-500/30 bg-yellow-500/5",
  action: "border-green-500/30 bg-green-500/5",
};

const urgencyIcon: Record<NextAction["urgency"], string> = {
  info: "text-blue-400",
  warn: "text-yellow-400",
  action: "text-green-400",
};

export default function OverviewPage() {
  const { state, error, loading, nextAction, refresh } = useDashboard();

  const removeParkedIssue = useCallback(
    async (issue: number) => {
      await fetch("/api/issues", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "remove", issue }),
      });
      refresh();
    },
    [refresh]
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
        <div>
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-32 mt-2" />
        </div>
        <Skeleton className="h-16 w-full rounded-lg" />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <Skeleton className="h-36 rounded-lg" />
          <Skeleton className="h-36 rounded-lg" />
          <Skeleton className="h-36 rounded-lg" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">
          {state.settings.name}
        </h2>
        {state.settings.milestone && (
          <p className="text-muted-foreground">{state.settings.milestone}</p>
        )}
      </div>

      {/* Next Action — prominent card */}
      {nextAction && (
        <Card className={urgencyStyles[nextAction.urgency]}>
          <CardContent className="flex items-center gap-4 py-4">
            <ArrowRight className={`h-5 w-5 shrink-0 ${urgencyIcon[nextAction.urgency]}`} />
            <div className="min-w-0">
              <p className="font-medium text-sm">{nextAction.label}</p>
              <p className="text-xs text-muted-foreground truncate">
                {nextAction.detail}
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {/* Git State */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <GitBranch className="h-4 w-4" />
              Git
            </CardTitle>
          </CardHeader>
          <CardContent>
            {state.git ? (
              <div className="space-y-2">
                <p className="font-mono text-sm">{state.git.branch}</p>
                <div className="flex flex-wrap gap-2 text-xs">
                  {state.git.issueNumber && (
                    <Badge variant="outline" className="text-blue-400 border-blue-500/50">
                      #{state.git.issueNumber}
                    </Badge>
                  )}
                  {state.git.dirtyCount > 0 && (
                    <Badge variant="outline" className="text-yellow-400 border-yellow-500/50">
                      {state.git.dirtyCount} changed
                    </Badge>
                  )}
                  {state.git.commitsAhead > 0 && (
                    <Badge variant="outline" className="text-blue-400 border-blue-500/50">
                      {state.git.commitsAhead} unpushed
                    </Badge>
                  )}
                  {state.git.commitsBehind > 0 && (
                    <Badge variant="outline" className="text-orange-400 border-orange-500/50">
                      {state.git.commitsBehind} behind
                    </Badge>
                  )}
                </div>
                {state.git.recentCommits && state.git.recentCommits.length > 0 && (
                  <div className="pt-2 border-t border-border/50 space-y-1">
                    <p className="text-xs text-muted-foreground font-medium">Recent commits</p>
                    {state.git.recentCommits.slice(0, 3).map((c) => (
                      <div key={c.hash} className="flex items-baseline gap-2 text-xs">
                        <span className="font-mono text-muted-foreground shrink-0">
                          {c.hash.slice(0, 7)}
                        </span>
                        <span className="truncate">{c.message}</span>
                        <span className="text-muted-foreground/60 shrink-0 ml-auto">
                          {c.time}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">No git data</p>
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
                  <div
                    key={svc.name}
                    className="flex items-center justify-between text-sm"
                  >
                    <span className="flex items-center gap-2">
                      <span
                        className={`w-2 h-2 rounded-full ${
                          svc.healthy ? "bg-green-400" : "bg-red-400"
                        }`}
                      />
                      {svc.name}
                    </span>
                    {svc.responseMs !== null && (
                      <span className="text-xs text-muted-foreground">
                        {svc.responseMs}ms
                      </span>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">
                No services configured
              </p>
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
            <CardDescription className="text-xs">
              Marker file status
            </CardDescription>
          </CardHeader>
          <CardContent>
            {state.markers && state.markers.length > 0 ? (
              <div className="space-y-2">
                {state.markers.map((m) => (
                  <div
                    key={m.name}
                    className="flex items-center justify-between text-sm"
                  >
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
                          {m.expired
                            ? "expired"
                            : `${m.remainingMinutes}m left`}
                        </Badge>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">
                No markers configured
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Parked Issues */}
      {state.issues && state.issues.filter((i) => i.status === "parked").length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <PauseCircle className="h-4 w-4" />
              Parked Issues
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {state.issues
                .filter((i) => i.status === "parked")
                .map((issue) => (
                  <div
                    key={issue.issue}
                    className="flex items-center justify-between text-sm"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Badge variant="outline" className="shrink-0">
                        #{issue.issue}
                      </Badge>
                      <span className="font-mono text-xs text-muted-foreground truncate">
                        {issue.branch}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {issue.reason && (
                        <span className="text-xs text-muted-foreground">
                          {issue.reason}
                        </span>
                      )}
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
