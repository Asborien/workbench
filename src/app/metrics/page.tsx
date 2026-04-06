"use client";

import { useEffect, useState } from "react";
import { BarChart3, Clock, GitMerge, GitCommitHorizontal, Timer } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Cell,
} from "recharts";
import type { MetricsSummary } from "@/lib/metrics";

export default function MetricsPage() {
  const [metrics, setMetrics] = useState<MetricsSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/metrics")
      .then((r) => r.json())
      .then((data: MetricsSummary) => {
        setMetrics(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-5">
        <Skeleton className="h-8 w-48" />
        <div className="grid gap-4 md:grid-cols-4">
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  const hasData = metrics && (metrics.totalCommits > 0 || metrics.totalMerges > 0);

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2">
        <BarChart3 className="h-5 w-5" />
        <h2 className="text-2xl font-semibold tracking-tight">Metrics</h2>
      </div>

      {!hasData ? (
        <Card className="border-dashed">
          <CardContent className="py-12 text-center">
            <BarChart3 className="mx-auto mb-3 h-8 w-8 text-muted-foreground/50" />
            <p className="text-sm text-muted-foreground">
              No event data yet. Metrics populate as you work — commits, PRs, and merges are tracked
              automatically via hooks.
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* KPI Cards */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <KPICard
              icon={<Clock className="size-4" />}
              label="Avg Cycle Time"
              value={
                metrics.averageCycleTimeHours !== null
                  ? formatHours(metrics.averageCycleTimeHours)
                  : "—"
              }
              detail="branch create → merge"
            />
            <KPICard
              icon={<GitMerge className="size-4" />}
              label="Total Merges"
              value={String(metrics.totalMerges)}
              detail="issues completed"
            />
            <KPICard
              icon={<GitCommitHorizontal className="size-4" />}
              label="Total Commits"
              value={String(metrics.totalCommits)}
              detail="across all issues"
            />
            <KPICard
              icon={<Timer className="size-4" />}
              label="Current Issue Age"
              value={metrics.activeIssueAge ? formatHours(metrics.activeIssueAge.ageHours) : "—"}
              detail={
                metrics.activeIssueAge ? `#${metrics.activeIssueAge.issue}` : "no active issue"
              }
            />
          </div>

          {/* Cycle Time Chart */}
          {metrics.cycleTime.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Cycle Time by Issue</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart
                    data={metrics.cycleTime
                      .filter((c) => c.cycleTimeHours !== null)
                      .slice(0, 20)
                      .reverse()}
                    margin={{ top: 5, right: 10, left: 10, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis
                      dataKey="issue"
                      tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
                      tickFormatter={(v: number) => `#${v}`}
                    />
                    <YAxis
                      tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
                      tickFormatter={(v: number) => `${v}h`}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: 8,
                        fontSize: 12,
                      }}
                      formatter={(value) => [`${value}h`, "Cycle Time"]}
                      labelFormatter={(label) => `Issue #${label}`}
                    />
                    <Bar dataKey="cycleTimeHours" radius={[4, 4, 0, 0]}>
                      {metrics.cycleTime
                        .filter((c) => c.cycleTimeHours !== null)
                        .slice(0, 20)
                        .reverse()
                        .map((entry, idx) => (
                          <Cell
                            key={idx}
                            fill={
                              (entry.cycleTimeHours ?? 0) > 24
                                ? "hsl(var(--destructive))"
                                : (entry.cycleTimeHours ?? 0) > 8
                                  ? "hsl(var(--chart-4))"
                                  : "hsl(var(--chart-2))"
                            }
                          />
                        ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          )}

          {/* Weekly Velocity Chart */}
          {metrics.weeklyVelocity.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Weekly Velocity</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart
                    data={metrics.weeklyVelocity}
                    margin={{ top: 5, right: 10, left: 10, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis
                      dataKey="week"
                      tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
                      tickFormatter={(v: string) => v.slice(5)}
                    />
                    <YAxis tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: 8,
                        fontSize: 12,
                      }}
                    />
                    <Bar
                      dataKey="commits"
                      fill="hsl(var(--chart-1))"
                      radius={[2, 2, 0, 0]}
                      name="Commits"
                    />
                    <Bar
                      dataKey="merged"
                      fill="hsl(var(--chart-2))"
                      radius={[2, 2, 0, 0]}
                      name="Merged"
                    />
                    <Bar
                      dataKey="prsCreated"
                      fill="hsl(var(--chart-3))"
                      radius={[2, 2, 0, 0]}
                      name="PRs Created"
                    />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          )}

          {/* Stage Breakdown */}
          {metrics.cycleTime.some((c) => c.stages.length > 0) && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">
                  Stage Breakdown (Recent Issues)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {metrics.cycleTime
                    .filter((c) => c.stages.length > 0)
                    .slice(0, 5)
                    .map((entry) => (
                      <div key={entry.issue}>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-medium">
                            #{entry.issue}{" "}
                            <span className="text-muted-foreground font-normal">
                              {entry.cycleTimeHours !== null
                                ? `${formatHours(entry.cycleTimeHours)} total`
                                : "in progress"}
                            </span>
                          </span>
                          {entry.mergedAt && (
                            <Badge
                              variant="outline"
                              className="text-[10px] text-emerald-400 border-emerald-500/30"
                            >
                              merged
                            </Badge>
                          )}
                        </div>
                        <div className="flex gap-0.5 h-3 rounded-full overflow-hidden bg-muted">
                          {entry.stages.map((stage, i) => {
                            const totalMinutes = entry.stages.reduce(
                              (sum, s) => sum + (s.durationMinutes ?? 0),
                              0,
                            );
                            const pct =
                              totalMinutes > 0
                                ? ((stage.durationMinutes ?? 0) / totalMinutes) * 100
                                : 0;
                            return (
                              <div
                                key={i}
                                className={`h-full ${stageColor(stage.stage)}`}
                                style={{ width: `${Math.max(pct, 2)}%` }}
                                title={`${stageName(stage.stage)}: ${stage.durationMinutes ?? "?"}m`}
                              />
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  <div className="flex flex-wrap gap-3 pt-2 text-[10px]">
                    {[
                      "context_prepared",
                      "first_edit",
                      "commit",
                      "standards_pass",
                      "push",
                      "pr_create",
                      "merge",
                    ].map((stage) => (
                      <span key={stage} className="flex items-center gap-1">
                        <span className={`inline-block size-2 rounded-sm ${stageColor(stage)}`} />
                        {stageName(stage)}
                      </span>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Components
// ---------------------------------------------------------------------------

function KPICard({
  icon,
  label,
  value,
  detail,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <Card>
      <CardContent className="pt-4">
        <div className="flex items-center gap-2 text-muted-foreground mb-1">
          {icon}
          <span className="text-xs font-medium">{label}</span>
        </div>
        <p className="text-2xl font-bold tabular-nums">{value}</p>
        <p className="text-[11px] text-muted-foreground">{detail}</p>
      </CardContent>
    </Card>
  );
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function formatHours(h: number): string {
  if (h < 1) return `${Math.round(h * 60)}m`;
  if (h < 24) return `${h}h`;
  const days = Math.floor(h / 24);
  const rem = Math.round(h % 24);
  return rem > 0 ? `${days}d ${rem}h` : `${days}d`;
}

function stageColor(stage: string): string {
  const colors: Record<string, string> = {
    session_start: "bg-slate-500",
    plan_enter: "bg-violet-500",
    context_prepared: "bg-blue-500",
    first_edit: "bg-cyan-500",
    commit: "bg-emerald-500",
    standards_pass: "bg-lime-500",
    security_pass: "bg-amber-500",
    push: "bg-orange-500",
    pr_create: "bg-pink-500",
    ci_pass: "bg-indigo-500",
    merge: "bg-green-500",
  };
  return colors[stage] ?? "bg-muted-foreground";
}

function stageName(stage: string): string {
  const names: Record<string, string> = {
    context_prepared: "Context",
    first_edit: "First Edit",
    commit: "Commit",
    standards_pass: "Standards",
    push: "Push",
    pr_create: "PR",
    merge: "Merge",
  };
  return names[stage] ?? stage;
}
