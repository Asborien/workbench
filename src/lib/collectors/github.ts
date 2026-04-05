import { execSync } from "child_process";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface GitHubPR {
  number: number;
  title: string;
  state: "OPEN" | "CLOSED" | "MERGED";
  url: string;
  draft: boolean;
  mergeable: "MERGEABLE" | "CONFLICTING" | "UNKNOWN";
  reviewDecision: "APPROVED" | "CHANGES_REQUESTED" | "REVIEW_REQUIRED" | null;
  checksStatus: "PENDING" | "PASSING" | "FAILING" | null;
  reviews: GitHubReview[];
  additions: number;
  deletions: number;
}

export interface GitHubReview {
  author: string;
  state: "APPROVED" | "CHANGES_REQUESTED" | "COMMENTED" | "PENDING" | "DISMISSED";
}

export interface GitHubIssue {
  number: number;
  title: string;
  state: string;
  labels: string[];
  milestone: string | null;
  body: string;
}

export interface GitHubMilestone {
  title: string;
  state: string;
  openIssues: number;
  closedIssues: number;
  totalIssues: number;
  progressPercent: number;
}

export interface GitHubState {
  pr: GitHubPR | null;
  issue: GitHubIssue | null;
  milestone: GitHubMilestone | null;
}

// ---------------------------------------------------------------------------
// Collector
// ---------------------------------------------------------------------------

const GH_TIMEOUT = 10000;

function gh(args: string, cwd: string): string {
  return execSync(`gh ${args}`, { cwd, encoding: "utf-8", timeout: GH_TIMEOUT }).trim();
}

export function collectGitHub(
  projectRoot: string,
  githubRepo: string,
  branch: string,
  issueNumber: number | null,
): GitHubState {
  if (!githubRepo) return { pr: null, issue: null, milestone: null };

  const pr = collectPR(projectRoot, githubRepo, branch);
  const issue = issueNumber ? collectIssue(projectRoot, githubRepo, issueNumber) : null;
  const milestone = issue?.milestone
    ? collectMilestone(projectRoot, githubRepo, issue.milestone)
    : null;

  return { pr, issue, milestone };
}

// ---------------------------------------------------------------------------
// PR
// ---------------------------------------------------------------------------

function collectPR(projectRoot: string, repo: string, branch: string): GitHubPR | null {
  try {
    const raw = gh(
      `pr view --repo ${repo} --head ${branch} --json number,title,state,url,isDraft,mergeable,reviewDecision,reviews,additions,deletions`,
      projectRoot,
    );
    const data = JSON.parse(raw) as {
      number: number;
      title: string;
      state: string;
      url: string;
      isDraft: boolean;
      mergeable: string;
      reviewDecision: string;
      reviews: Array<{ author: { login: string }; state: string }>;
      additions: number;
      deletions: number;
    };

    // Get checks status separately
    let checksStatus: GitHubPR["checksStatus"] = null;
    try {
      const checksRaw = gh(`pr checks --repo ${repo} --head ${branch} --json bucket`, projectRoot);
      const checks = JSON.parse(checksRaw) as Array<{ bucket: string }>;
      if (checks.length === 0) {
        checksStatus = null;
      } else if (checks.every((c) => c.bucket === "pass")) {
        checksStatus = "PASSING";
      } else if (checks.some((c) => c.bucket === "fail")) {
        checksStatus = "FAILING";
      } else {
        checksStatus = "PENDING";
      }
    } catch {
      // No checks or command failed
    }

    return {
      number: data.number,
      title: data.title,
      state: data.state as GitHubPR["state"],
      url: data.url,
      draft: data.isDraft,
      mergeable: (data.mergeable || "UNKNOWN") as GitHubPR["mergeable"],
      reviewDecision: (data.reviewDecision || null) as GitHubPR["reviewDecision"],
      checksStatus,
      reviews: (data.reviews || []).map((r) => ({
        author: r.author.login,
        state: r.state as GitHubReview["state"],
      })),
      additions: data.additions,
      deletions: data.deletions,
    };
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// Issue
// ---------------------------------------------------------------------------

function collectIssue(projectRoot: string, repo: string, issueNumber: number): GitHubIssue | null {
  try {
    const raw = gh(
      `issue view ${issueNumber} --repo ${repo} --json number,title,state,labels,milestone,body`,
      projectRoot,
    );
    const data = JSON.parse(raw) as {
      number: number;
      title: string;
      state: string;
      labels: Array<{ name: string }>;
      milestone: { title: string } | null;
      body: string;
    };

    return {
      number: data.number,
      title: data.title,
      state: data.state,
      labels: data.labels.map((l) => l.name),
      milestone: data.milestone?.title ?? null,
      body: data.body || "",
    };
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// Milestone
// ---------------------------------------------------------------------------

function collectMilestone(
  projectRoot: string,
  repo: string,
  milestoneTitle: string,
): GitHubMilestone | null {
  try {
    const raw = gh(
      `api repos/${repo}/milestones --jq '.[] | select(.title == "${milestoneTitle}") | {title, state, open_issues, closed_issues}'`,
      projectRoot,
    );
    if (!raw) return null;

    const data = JSON.parse(raw) as {
      title: string;
      state: string;
      open_issues: number;
      closed_issues: number;
    };

    const total = data.open_issues + data.closed_issues;
    return {
      title: data.title,
      state: data.state,
      openIssues: data.open_issues,
      closedIssues: data.closed_issues,
      totalIssues: total,
      progressPercent: total > 0 ? Math.round((data.closed_issues / total) * 100) : 0,
    };
  } catch {
    return null;
  }
}
