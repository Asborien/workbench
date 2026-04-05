import type { DashboardState, GitHubPRState, MarkerState } from "@/lib/dashboard-context";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type WorkflowStageId = "code" | "test" | "push" | "pr" | "review" | "merge";
export type WorkflowStatus = "idle" | "active" | "done" | "blocked";

export interface WorkflowStage {
  id: WorkflowStageId;
  label: string;
  status: WorkflowStatus;
  detail?: string;
  cta?: string;
  ctaUrl?: string;
  blockers?: string[];
  /** The 11-stage marker substeps that map to this workflow stage */
  substeps?: SubStep[];
}

export interface SubStep {
  id: string;
  label: string;
  status: "idle" | "active" | "passed" | "failed" | "expired";
  detail?: string;
}

// ---------------------------------------------------------------------------
// Derive 6-stage workflow from dashboard state
// ---------------------------------------------------------------------------

export function deriveWorkflowStages(state: DashboardState): WorkflowStage[] {
  const { git, markers, github } = state;
  const markerMap = new Map((markers ?? []).map((m) => [m.name.toLowerCase(), m]));
  const pr = github?.pr;

  const hasChanges = git && git.dirtyCount > 0;
  const hasCommitsAhead = git && git.commitsAhead > 0;
  const hasBranch = !!(git && git.branch && git.branch !== "main" && git.branch !== "master");

  const context = markerMap.get("context");
  const standards = markerMap.get("standards");
  const security = markerMap.get("security");

  const allGatesPass =
    context?.exists &&
    !context.expired &&
    standards?.exists &&
    !standards.expired &&
    security?.exists &&
    !security.expired;

  // ── Code ──────────────────────────────────────────────
  const codeStage = deriveCodeStage(hasBranch, !!hasChanges, !!hasCommitsAhead, git);

  // ── Test ──────────────────────────────────────────────
  const testStage = deriveTestStage(context, standards, security, !!allGatesPass, codeStage.status);

  // ── Push ──────────────────────────────────────────────
  const pushStage = derivePushStage(git, pr);

  // ── PR ────────────────────────────────────────────────
  const prStage = derivePRStage(pr, git, state.settings.githubRepo);

  // ── Review ────────────────────────────────────────────
  const reviewStage = deriveReviewStage(pr);

  // ── Merge ─────────────────────────────────────────────
  const mergeStage = deriveMergeStage(pr);

  return [codeStage, testStage, pushStage, prStage, reviewStage, mergeStage];
}

// ---------------------------------------------------------------------------
// Individual stage derivation
// ---------------------------------------------------------------------------

function deriveCodeStage(
  hasBranch: boolean,
  hasChanges: boolean,
  hasCommitsAhead: boolean,
  git: DashboardState["git"],
): WorkflowStage {
  const substeps: SubStep[] = [
    {
      id: "task",
      label: "Task",
      status: git?.issueNumber ? "passed" : "idle",
      detail: git?.issueNumber ? `#${git.issueNumber}` : undefined,
    },
    {
      id: "plan",
      label: "Plan",
      status: git?.issueNumber ? "passed" : "idle",
    },
    {
      id: "implement",
      label: "Implement",
      status: hasChanges || hasCommitsAhead ? "active" : git?.issueNumber ? "idle" : "idle",
      detail: hasChanges
        ? `${git!.dirtyCount} files changed`
        : hasCommitsAhead
          ? `${git!.commitsAhead} commits`
          : undefined,
    },
  ];

  if (!hasBranch) {
    return {
      id: "code",
      label: "Code",
      status: "idle",
      cta: "Check out an issue branch",
      substeps,
    };
  }

  if (hasChanges || hasCommitsAhead) {
    return {
      id: "code",
      label: "Code",
      status: "done",
      detail: `${git!.dirtyCount} changed, ${git!.commitsAhead} ahead`,
      substeps,
    };
  }

  return {
    id: "code",
    label: "Code",
    status: "active",
    detail: "Branch ready — start coding",
    cta: "Start implementing",
    substeps,
  };
}

function deriveTestStage(
  context: MarkerState | undefined,
  standards: MarkerState | undefined,
  security: MarkerState | undefined,
  allGatesPass: boolean,
  codeStatus: WorkflowStatus,
): WorkflowStage {
  const substeps: SubStep[] = [
    markerToSubstep("prepare", "Prepare", context),
    markerToSubstep("standards", "Standards", standards),
    { id: "simplify", label: "Simplify", status: standards?.exists ? "passed" : "idle" },
    markerToSubstep("security", "Security", security),
    { id: "ci-sim", label: "CI Sim", status: "idle" },
  ];

  const blockers: string[] = [];
  if (context?.exists && context.expired) blockers.push("Context expired");
  if (standards?.exists && standards.expired) blockers.push("Standards expired");
  if (security?.exists && security.expired) blockers.push("Security expired");

  if (allGatesPass) {
    return {
      id: "test",
      label: "Test",
      status: "done",
      detail: "All gates passing",
      substeps,
    };
  }

  if (blockers.length > 0) {
    return {
      id: "test",
      label: "Test",
      status: "blocked",
      detail: `${blockers.length} gate${blockers.length > 1 ? "s" : ""} failing`,
      blockers,
      cta: blockers[0].includes("Context") ? "Re-prepare context" : "Re-run checks",
      substeps,
    };
  }

  // Some gates running but not all complete
  const someRunning =
    (context?.exists && !context.expired) ||
    (standards?.exists && !standards.expired) ||
    (security?.exists && !security.expired);

  if (someRunning) {
    const nextGate = !context?.exists
      ? "Prepare context"
      : !standards?.exists
        ? "Run standards"
        : "Run security";
    return {
      id: "test",
      label: "Test",
      status: "active",
      detail: nextGate,
      cta: nextGate,
      substeps,
    };
  }

  return {
    id: "test",
    label: "Test",
    status: codeStatus === "done" ? "idle" : "idle",
    cta: "Prepare context",
    substeps,
  };
}

function derivePushStage(
  git: DashboardState["git"],
  pr: GitHubPRState | null | undefined,
): WorkflowStage {
  if (!git) return { id: "push", label: "Push", status: "idle" };

  if (git.commitsAhead === 0 && (git.dirtyCount === 0 || pr)) {
    return {
      id: "push",
      label: "Push",
      status: "done",
      detail: "All changes pushed",
    };
  }

  if (git.commitsAhead > 0) {
    return {
      id: "push",
      label: "Push",
      status: "active",
      detail: `${git.commitsAhead} unpushed commit${git.commitsAhead > 1 ? "s" : ""}`,
      cta: `Push ${git.commitsAhead} commit${git.commitsAhead > 1 ? "s" : ""}`,
    };
  }

  return { id: "push", label: "Push", status: "idle" };
}

function derivePRStage(
  pr: GitHubPRState | null | undefined,
  git: DashboardState["git"],
  githubRepo: string,
): WorkflowStage {
  if (pr?.state === "MERGED") {
    return {
      id: "pr",
      label: "PR",
      status: "done",
      detail: `#${pr.number} merged`,
      ctaUrl: pr.url,
    };
  }

  if (pr && pr.state === "OPEN") {
    return {
      id: "pr",
      label: "PR",
      status: "done",
      detail: pr.draft ? `#${pr.number} (draft)` : `#${pr.number} open`,
      cta: pr.draft ? "Mark ready for review" : undefined,
      ctaUrl: pr.url,
    };
  }

  // No PR yet
  if (git && git.commitsAhead === 0 && git.issueNumber) {
    return {
      id: "pr",
      label: "PR",
      status: "active",
      detail: "Ready to create PR",
      cta: "Create PR",
      ctaUrl: githubRepo
        ? `https://github.com/${githubRepo}/compare/${git.branch}?expand=1`
        : undefined,
    };
  }

  return { id: "pr", label: "PR", status: "idle" };
}

function deriveReviewStage(pr: GitHubPRState | null | undefined): WorkflowStage {
  if (!pr || pr.state !== "OPEN") {
    return { id: "review", label: "Review", status: "idle" };
  }

  const blockers: string[] = [];
  if (pr.checksStatus === "FAILING") blockers.push("CI checks failing");
  if (pr.reviewDecision === "CHANGES_REQUESTED") blockers.push("Changes requested");
  if (pr.mergeable === "CONFLICTING") blockers.push("Merge conflicts");

  if (pr.reviewDecision === "APPROVED" && pr.checksStatus === "PASSING") {
    return {
      id: "review",
      label: "Review",
      status: "done",
      detail: "Approved, checks passing",
      ctaUrl: pr.url,
    };
  }

  if (blockers.length > 0) {
    return {
      id: "review",
      label: "Review",
      status: "blocked",
      detail: blockers.join(", "),
      blockers,
      ctaUrl: pr.url,
    };
  }

  if (pr.checksStatus === "PENDING") {
    return {
      id: "review",
      label: "Review",
      status: "active",
      detail: "CI running",
      ctaUrl: pr.url,
    };
  }

  return {
    id: "review",
    label: "Review",
    status: "active",
    detail: "Awaiting review",
    cta: "Request review",
    ctaUrl: pr.url,
  };
}

function deriveMergeStage(pr: GitHubPRState | null | undefined): WorkflowStage {
  if (pr?.state === "MERGED") {
    return {
      id: "merge",
      label: "Merge",
      status: "done",
      detail: "Merged",
    };
  }

  if (
    pr &&
    pr.state === "OPEN" &&
    pr.reviewDecision === "APPROVED" &&
    pr.checksStatus === "PASSING" &&
    pr.mergeable === "MERGEABLE"
  ) {
    return {
      id: "merge",
      label: "Merge",
      status: "active",
      detail: "Ready to merge",
      cta: "Merge PR",
      ctaUrl: pr.url,
    };
  }

  return { id: "merge", label: "Merge", status: "idle" };
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function markerToSubstep(id: string, label: string, marker: MarkerState | undefined): SubStep {
  if (!marker || !marker.exists) return { id, label, status: "idle" };
  if (marker.expired) return { id, label, status: "expired", detail: "expired" };
  return {
    id,
    label,
    status: "passed",
    detail: marker.remainingMinutes !== null ? `${marker.remainingMinutes}m left` : undefined,
  };
}
