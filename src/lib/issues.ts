import { readFile, writeFile, mkdir } from "fs/promises";
import { join, dirname } from "path";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface IssueContext {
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

// ---------------------------------------------------------------------------
// Persistence
// ---------------------------------------------------------------------------

function issuesPath(): string {
  return join(process.cwd(), "data", "issues.json");
}

export async function loadIssues(): Promise<IssueContext[]> {
  try {
    const raw = await readFile(issuesPath(), "utf-8");
    return JSON.parse(raw) as IssueContext[];
  } catch {
    return [];
  }
}

export async function saveIssues(issues: IssueContext[]): Promise<void> {
  const path = issuesPath();
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, JSON.stringify(issues, null, 2), "utf-8");
}

// ---------------------------------------------------------------------------
// Operations
// ---------------------------------------------------------------------------

export async function getActiveIssue(): Promise<IssueContext | null> {
  const issues = await loadIssues();
  return issues.find((i) => i.status === "active") ?? null;
}

export async function getParkedIssues(): Promise<IssueContext[]> {
  const issues = await loadIssues();
  return issues.filter((i) => i.status === "parked");
}

export async function activateIssue(
  issue: number,
  branch: string,
  reason?: string
): Promise<IssueContext[]> {
  const issues = await loadIssues();
  const now = new Date().toISOString();

  // Park the currently active issue
  const updated = issues.map((i) => {
    if (i.status === "active") {
      return { ...i, status: "parked" as const, parkedAt: now, reason };
    }
    return i;
  });

  // Check if this issue was previously parked
  const existing = updated.findIndex(
    (i) => i.issue === issue && i.status === "parked"
  );

  if (existing >= 0) {
    updated[existing] = {
      ...updated[existing],
      status: "active",
      branch,
      activatedAt: now,
      reason: undefined,
      parkedAt: undefined,
    };
  } else {
    updated.push({
      issue,
      branch,
      status: "active",
      activatedAt: now,
      gates: {},
    });
  }

  await saveIssues(updated);
  return updated;
}

export async function parkIssue(
  issue: number,
  reason?: string
): Promise<IssueContext[]> {
  const issues = await loadIssues();
  const now = new Date().toISOString();

  const updated = issues.map((i) => {
    if (i.issue === issue && i.status === "active") {
      return { ...i, status: "parked" as const, parkedAt: now, reason };
    }
    return i;
  });

  await saveIssues(updated);
  return updated;
}

export async function removeIssue(issue: number): Promise<IssueContext[]> {
  const issues = await loadIssues();
  const updated = issues.filter((i) => i.issue !== issue);
  await saveIssues(updated);
  return updated;
}

export async function updateIssueGates(
  issue: number,
  gates: IssueContext["gates"],
  dirtyCount?: number,
  commitsAhead?: number
): Promise<void> {
  const issues = await loadIssues();
  const updated = issues.map((i) => {
    if (i.issue === issue) {
      return { ...i, gates, dirtyCount, commitsAhead };
    }
    return i;
  });
  await saveIssues(updated);
}
