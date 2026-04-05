"use client";

import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Settings, GitBranch, Shield, CheckCircle2, AlertCircle } from "lucide-react";
import Link from "next/link";

interface DashboardState {
  ts: string;
  settings: { name: string; githubRepo: string; milestone: string };
  git: {
    branch: string;
    issueNumber: number | null;
    dirtyCount: number;
    commitsAhead: number;
  } | null;
  markers: Array<{
    name: string;
    exists: boolean;
    remainingMinutes: number | null;
    expired: boolean;
  }> | null;
  services: Array<{
    name: string;
    healthy: boolean;
    responseMs: number | null;
  }> | null;
  error?: string;
}

export default function OverviewPage() {
  const [state, setState] = useState<DashboardState | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchState() {
      try {
        const res = await fetch("/api/state");
        if (!res.ok) {
          const body = await res.json();
          setError(body.error || "Failed to load state");
          return;
        }
        setState(await res.json());
        setError(null);
      } catch {
        setError("Cannot reach workbench API");
      }
    }

    fetchState();
    const interval = setInterval(fetchState, 5000);
    return () => clearInterval(interval);
  }, []);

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

  if (!state) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-muted-foreground">Loading...</p>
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
              <div className="space-y-1">
                <p className="font-mono text-sm">{state.git.branch}</p>
                <div className="flex gap-3 text-xs text-muted-foreground">
                  {state.git.issueNumber && (
                    <span>Issue #{state.git.issueNumber}</span>
                  )}
                  {state.git.dirtyCount > 0 && (
                    <span className="text-yellow-400">
                      {state.git.dirtyCount} changed
                    </span>
                  )}
                  {state.git.commitsAhead > 0 && (
                    <span className="text-blue-400">
                      {state.git.commitsAhead} unpushed
                    </span>
                  )}
                </div>
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">No git data</p>
            )}
          </CardContent>
        </Card>

        {/* Services */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Services</CardTitle>
          </CardHeader>
          <CardContent>
            {state.services && state.services.length > 0 ? (
              <div className="space-y-1">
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
              <div className="space-y-1">
                {state.markers.map((m) => (
                  <div
                    key={m.name}
                    className="flex items-center justify-between text-sm"
                  >
                    <span className="flex items-center gap-2">
                      {m.exists && !m.expired ? (
                        <CheckCircle2 className="h-3 w-3 text-green-400" />
                      ) : (
                        <AlertCircle className="h-3 w-3 text-muted-foreground" />
                      )}
                      {m.name}
                    </span>
                    {m.remainingMinutes !== null && (
                      <Badge
                        variant="outline"
                        className={`text-xs ${
                          m.expired
                            ? "text-red-400 border-red-500/50"
                            : "text-green-400 border-green-500/50"
                        }`}
                      >
                        {m.expired ? "expired" : `${m.remainingMinutes}m`}
                      </Badge>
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
    </div>
  );
}
