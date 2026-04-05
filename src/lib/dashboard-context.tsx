"use client";

import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from "react";
import type { PipelineStage } from "@/components/pipeline-strip";
import { deriveWorkflowStages, type WorkflowStage } from "@/lib/workflow";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface GitState {
  branch: string;
  issueNumber: number | null;
  dirtyFiles: string[];
  dirtyCount: number;
  commitsAhead: number;
  commitsBehind: number;
  recentCommits: Array<{ hash: string; message: string; time: string }>;
}

export interface MarkerState {
  name: string;
  file: string;
  exists: boolean;
  ageMinutes: number | null;
  ttlMinutes: number;
  remainingMinutes: number | null;
  expired: boolean;
}

export interface ServiceState {
  name: string;
  url: string;
  healthy: boolean;
  responseMs: number | null;
}

export interface IssueContextState {
  issue: number;
  branch: string;
  status: "active" | "parked";
  reason?: string;
  parkedAt?: string;
  activatedAt: string;
  gates: {
    context?: { exists: boolean; expired: boolean };
    standards?: { exists: boolean; expired: boolean };
    security?: { exists: boolean; expired: boolean };
  };
  dirtyCount?: number;
  commitsAhead?: number;
}

export interface GitHubPRState {
  number: number;
  title: string;
  state: "OPEN" | "CLOSED" | "MERGED";
  url: string;
  draft: boolean;
  mergeable: "MERGEABLE" | "CONFLICTING" | "UNKNOWN";
  reviewDecision: "APPROVED" | "CHANGES_REQUESTED" | "REVIEW_REQUIRED" | null;
  checksStatus: "PENDING" | "PASSING" | "FAILING" | null;
  reviews: Array<{ author: string; state: string }>;
  additions: number;
  deletions: number;
}

export interface GitHubIssueState {
  number: number;
  title: string;
  state: string;
  labels: string[];
  milestone: string | null;
  body: string;
}

export interface GitHubMilestoneState {
  title: string;
  state: string;
  openIssues: number;
  closedIssues: number;
  totalIssues: number;
  progressPercent: number;
}

export interface GitHubState {
  pr: GitHubPRState | null;
  issue: GitHubIssueState | null;
  milestone: GitHubMilestoneState | null;
}

export interface DashboardState {
  ts: string;
  settings: { name: string; githubRepo: string; milestone: string };
  git: GitState | null;
  markers: MarkerState[] | null;
  services: ServiceState[] | null;
  issues: IssueContextState[];
  github: GitHubState | null;
}

export interface DashboardContextValue {
  state: DashboardState | null;
  error: string | null;
  loading: boolean;
  /** Legacy 11-stage marker pipeline (advanced mode) */
  stages: PipelineStage[];
  /** 6-stage workflow pipeline (default navigator mode) */
  workflowStages: WorkflowStage[];
  nextAction: NextAction | null;
  refresh: () => void;
}

export interface NextAction {
  label: string;
  detail: string;
  urgency: "info" | "warn" | "action";
}

// ---------------------------------------------------------------------------
// Derive pipeline stages from live state
// ---------------------------------------------------------------------------

function deriveStages(state: DashboardState): PipelineStage[] {
  const { git, markers } = state;
  const hasChanges = git && git.dirtyCount > 0;
  const hasCommits = git && git.commitsAhead > 0;

  const markerMap = new Map((markers ?? []).map((m) => [m.name.toLowerCase(), m]));

  const context = markerMap.get("context");
  const standards = markerMap.get("standards");
  const security = markerMap.get("security");

  function markerStatus(m: MarkerState | undefined): PipelineStage["status"] {
    if (!m || !m.exists) return "idle";
    if (m.expired) return "expired";
    return "passed";
  }

  function markerDetail(m: MarkerState | undefined): string | undefined {
    if (!m || !m.exists) return undefined;
    if (m.expired) return "expired";
    if (m.remainingMinutes !== null) return `${m.remainingMinutes}m left`;
    return undefined;
  }

  // Determine high-water mark — if a later stage was reached, earlier ones
  // must have been completed even if their markers expired.
  const hasIssue = git && git.issueNumber !== null;
  const contextEverRun = context?.exists;
  const standardsEverRun = standards?.exists;
  const securityEverRun = security?.exists;
  const hasWork = hasChanges || hasCommits;

  // Highest stage reached (used to backfill earlier stages as "passed")
  const reachedSecurity = securityEverRun;
  const reachedStandards = standardsEverRun || reachedSecurity;
  const reachedImplement = hasWork || reachedStandards;
  const reachedPrepare = contextEverRun || reachedImplement;

  const stages: PipelineStage[] = [
    {
      id: "task",
      label: "Task",
      status: hasIssue ? "passed" : "idle",
      detail: hasIssue ? `#${git!.issueNumber}` : undefined,
    },
    {
      id: "plan",
      label: "Plan",
      status: hasIssue ? "passed" : "idle",
    },
    {
      id: "prepare",
      label: "Prepare",
      status: reachedPrepare
        ? markerStatus(context) === "idle"
          ? "passed" // was done but marker removed
          : markerStatus(context)
        : "idle",
      detail: markerDetail(context),
    },
    {
      id: "implement",
      label: "Implement",
      status: reachedStandards
        ? "passed"
        : reachedImplement
          ? "active"
          : reachedPrepare
            ? "idle"
            : "idle",
      detail: hasChanges
        ? `${git!.dirtyCount} files`
        : hasCommits
          ? `${git!.commitsAhead} commits`
          : undefined,
    },
    {
      id: "standards",
      label: "Standards",
      status: reachedStandards ? markerStatus(standards) : "idle",
      detail: markerDetail(standards),
    },
    {
      id: "simplify",
      label: "Simplify",
      status: reachedStandards ? "passed" : "idle",
    },
    {
      id: "security",
      label: "Security",
      status: reachedSecurity ? markerStatus(security) : "idle",
      detail: markerDetail(security),
    },
    {
      id: "ci-sim",
      label: "CI Sim",
      status: "idle",
    },
    {
      id: "pr",
      label: "PR",
      status: "idle",
    },
    {
      id: "ci",
      label: "CI",
      status: "idle",
    },
    {
      id: "merge",
      label: "Merge",
      status: "idle",
    },
  ];

  return stages;
}

// ---------------------------------------------------------------------------
// Derive next action
// ---------------------------------------------------------------------------

function deriveNextAction(state: DashboardState): NextAction | null {
  const { git, markers, github } = state;
  const markerMap = new Map((markers ?? []).map((m) => [m.name.toLowerCase(), m]));

  const context = markerMap.get("context");
  const standards = markerMap.get("standards");
  const security = markerMap.get("security");
  const pr = github?.pr;

  // No issue branch
  if (!git || !git.issueNumber) {
    return {
      label: "Pick an issue",
      detail: "Check out a branch named with the issue number (e.g. 42-feature)",
      urgency: "info",
    };
  }

  // PR merged — done!
  if (pr?.state === "MERGED") {
    return {
      label: "Issue complete",
      detail: `PR #${pr.number} merged — switch to a new branch`,
      urgency: "info",
    };
  }

  // PR has merge conflicts
  if (pr && pr.mergeable === "CONFLICTING") {
    return {
      label: "Resolve merge conflicts",
      detail: `PR #${pr.number} has conflicts — rebase or merge main`,
      urgency: "warn",
    };
  }

  // PR approved + checks passing → merge
  if (pr && pr.reviewDecision === "APPROVED" && pr.checksStatus === "PASSING") {
    return {
      label: "Merge PR",
      detail: `PR #${pr.number} approved with passing checks`,
      urgency: "action",
    };
  }

  // PR has changes requested
  if (pr && pr.reviewDecision === "CHANGES_REQUESTED") {
    return {
      label: "Address review feedback",
      detail: `PR #${pr.number} has changes requested`,
      urgency: "action",
    };
  }

  // PR open, CI failing
  if (pr && pr.checksStatus === "FAILING") {
    return {
      label: "Fix CI failures",
      detail: `PR #${pr.number} checks are failing`,
      urgency: "warn",
    };
  }

  // PR open, awaiting review
  if (pr && pr.state === "OPEN" && !pr.draft && pr.reviewDecision === "REVIEW_REQUIRED") {
    return {
      label: "Awaiting review",
      detail: `PR #${pr.number} is open — waiting for reviewer`,
      urgency: "info",
    };
  }

  // PR is draft
  if (pr && pr.draft) {
    return {
      label: "Mark PR ready for review",
      detail: `PR #${pr.number} is still a draft`,
      urgency: "action",
    };
  }

  // Context not prepared or expired
  if (!context?.exists || context.expired) {
    return {
      label: "Prepare context",
      detail: "Run context preparation to set up the working environment",
      urgency: "action",
    };
  }

  // Context expiring soon (< 15 min)
  if (context.remainingMinutes !== null && context.remainingMinutes < 15) {
    return {
      label: "Context expiring soon",
      detail: `Context expires in ${context.remainingMinutes}m — re-prepare if needed`,
      urgency: "warn",
    };
  }

  // Has changes but no standards check
  if (git.dirtyCount > 0 || git.commitsAhead > 0) {
    if (!standards?.exists || standards.expired) {
      return {
        label: "Run standards check",
        detail: `${git.dirtyCount} changed files �� run /standards-check before PR`,
        urgency: "action",
      };
    }

    if (standards.remainingMinutes !== null && standards.remainingMinutes < 10) {
      return {
        label: "Standards expiring",
        detail: `Standards check expires in ${standards.remainingMinutes}m �� re-run if more changes`,
        urgency: "warn",
      };
    }

    if (!security?.exists || security.expired) {
      return {
        label: "Run security review",
        detail: "Standards passed — run security review next",
        urgency: "action",
      };
    }

    // All gates passed, unpushed commits, no PR yet
    if (git.commitsAhead > 0 && !pr) {
      return {
        label: "Push and create PR",
        detail: `${git.commitsAhead} unpushed commits — all gates passed`,
        urgency: "action",
      };
    }

    // All gates passed, unpushed commits, PR exists
    if (git.commitsAhead > 0 && pr) {
      return {
        label: "Push latest changes",
        detail: `${git.commitsAhead} unpushed commits — PR #${pr.number} will update`,
        urgency: "action",
      };
    }
  }

  // No changes yet
  if (git.dirtyCount === 0 && git.commitsAhead === 0 && !pr) {
    return {
      label: "Start implementing",
      detail: "Context ready — begin making changes",
      urgency: "info",
    };
  }

  return null;
}

// ---------------------------------------------------------------------------
// Context
// ---------------------------------------------------------------------------

const DashboardContext = createContext<DashboardContextValue>({
  state: null,
  error: null,
  loading: true,
  stages: [],
  workflowStages: [],
  nextAction: null,
  refresh: () => {},
});

export function useDashboard() {
  return useContext(DashboardContext);
}

// ---------------------------------------------------------------------------
// Provider
// ---------------------------------------------------------------------------

const POLL_INTERVAL = 5000;

export function DashboardProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DashboardState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchState = useCallback(async () => {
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
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchState();
    const interval = setInterval(fetchState, POLL_INTERVAL);
    return () => clearInterval(interval);
  }, [fetchState]);

  const stages = state ? deriveStages(state) : [];
  const workflowStages = state ? deriveWorkflowStages(state) : [];
  const nextAction = state ? deriveNextAction(state) : null;

  return (
    <DashboardContext.Provider
      value={{ state, error, loading, stages, workflowStages, nextAction, refresh: fetchState }}
    >
      {children}
    </DashboardContext.Provider>
  );
}
