import { readEvents, type WorkbenchEvent } from "./events";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface CycleTimeEntry {
  issue: number;
  branch: string;
  startedAt: string;
  mergedAt: string | null;
  cycleTimeHours: number | null;
  stages: StageTime[];
}

export interface StageTime {
  stage: string;
  startedAt: string;
  endedAt: string | null;
  durationMinutes: number | null;
}

export interface WeeklyVelocity {
  week: string; // ISO week start date
  merged: number;
  prsCreated: number;
  commits: number;
}

export interface SprintProgress {
  milestone: string;
  total: number;
  completed: number;
  percent: number;
}

export interface MetricsSummary {
  cycleTime: CycleTimeEntry[];
  weeklyVelocity: WeeklyVelocity[];
  averageCycleTimeHours: number | null;
  totalMerges: number;
  totalCommits: number;
  activeIssueAge: ActiveIssueAge | null;
}

export interface ActiveIssueAge {
  issue: number;
  branch: string;
  startedAt: string;
  ageHours: number;
}

// ---------------------------------------------------------------------------
// Stage ordering for breakdown
// ---------------------------------------------------------------------------

const STAGE_ORDER = [
  "session_start",
  "plan_enter",
  "context_prepared",
  "first_edit",
  "commit",
  "standards_pass",
  "security_pass",
  "push",
  "pr_create",
  "ci_pass",
  "merge",
];

// ---------------------------------------------------------------------------
// Compute
// ---------------------------------------------------------------------------

export async function computeMetrics(): Promise<MetricsSummary> {
  const events = await readEvents();

  const cycleTime = computeCycleTime(events);
  const weeklyVelocity = computeWeeklyVelocity(events);
  const totalMerges = events.filter((e) => e.event === "merge").length;
  const totalCommits = events.filter((e) => e.event === "commit").length;

  const cycleTimes = cycleTime
    .filter((c) => c.cycleTimeHours !== null)
    .map((c) => c.cycleTimeHours!);
  const averageCycleTimeHours =
    cycleTimes.length > 0
      ? Math.round((cycleTimes.reduce((a, b) => a + b, 0) / cycleTimes.length) * 10) / 10
      : null;

  const activeIssueAge = computeActiveIssueAge(events);

  return {
    cycleTime,
    weeklyVelocity,
    averageCycleTimeHours,
    totalMerges,
    totalCommits,
    activeIssueAge,
  };
}

function computeCycleTime(events: WorkbenchEvent[]): CycleTimeEntry[] {
  // Group events by issue
  const byIssue = new Map<number, WorkbenchEvent[]>();
  for (const e of events) {
    if (e.issue) {
      const list = byIssue.get(e.issue) ?? [];
      list.push(e);
      byIssue.set(e.issue, list);
    }
  }

  const entries: CycleTimeEntry[] = [];

  for (const [issue, issueEvents] of byIssue) {
    const sorted = issueEvents.sort((a, b) => new Date(a.ts).getTime() - new Date(b.ts).getTime());
    const first = sorted[0];
    const mergeEvent = sorted.find((e) => e.event === "merge");

    const startedAt = first.ts;
    const mergedAt = mergeEvent?.ts ?? null;
    const cycleTimeHours = mergedAt
      ? Math.round(
          ((new Date(mergedAt).getTime() - new Date(startedAt).getTime()) / 3600000) * 10,
        ) / 10
      : null;

    // Compute stage times
    const stages: StageTime[] = [];
    for (let i = 0; i < STAGE_ORDER.length; i++) {
      const stageEvent = sorted.find((e) => e.event === STAGE_ORDER[i]);
      if (!stageEvent) continue;

      // Find the next stage event
      let nextEvent: WorkbenchEvent | undefined;
      for (let j = i + 1; j < STAGE_ORDER.length; j++) {
        nextEvent = sorted.find((e) => e.event === STAGE_ORDER[j]);
        if (nextEvent) break;
      }

      const endedAt = nextEvent?.ts ?? null;
      const durationMinutes = endedAt
        ? Math.round((new Date(endedAt).getTime() - new Date(stageEvent.ts).getTime()) / 60000)
        : null;

      stages.push({
        stage: stageEvent.event,
        startedAt: stageEvent.ts,
        endedAt,
        durationMinutes,
      });
    }

    entries.push({
      issue,
      branch: first.branch ?? `issue-${issue}`,
      startedAt,
      mergedAt,
      cycleTimeHours,
      stages,
    });
  }

  return entries.sort((a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime());
}

function computeWeeklyVelocity(events: WorkbenchEvent[]): WeeklyVelocity[] {
  const weeks = new Map<string, { merged: number; prsCreated: number; commits: number }>();

  for (const e of events) {
    const weekStart = getWeekStart(new Date(e.ts));
    const key = weekStart.toISOString().slice(0, 10);
    const week = weeks.get(key) ?? { merged: 0, prsCreated: 0, commits: 0 };

    if (e.event === "merge") week.merged++;
    if (e.event === "pr_create") week.prsCreated++;
    if (e.event === "commit") week.commits++;

    weeks.set(key, week);
  }

  return Array.from(weeks.entries())
    .map(([week, data]) => ({ week, ...data }))
    .sort((a, b) => a.week.localeCompare(b.week))
    .slice(-12); // Last 12 weeks
}

function computeActiveIssueAge(events: WorkbenchEvent[]): ActiveIssueAge | null {
  // Find the most recent session_start or first_edit that hasn't been merged
  const byIssue = new Map<number, WorkbenchEvent[]>();
  for (const e of events) {
    if (e.issue) {
      const list = byIssue.get(e.issue) ?? [];
      list.push(e);
      byIssue.set(e.issue, list);
    }
  }

  // Find unmerged issues, pick the most recently active one
  let latest: ActiveIssueAge | null = null;

  for (const [issue, issueEvents] of byIssue) {
    const hasMerge = issueEvents.some((e) => e.event === "merge");
    if (hasMerge) continue;

    const sorted = issueEvents.sort((a, b) => new Date(b.ts).getTime() - new Date(a.ts).getTime());
    const first = issueEvents.sort(
      (a, b) => new Date(a.ts).getTime() - new Date(b.ts).getTime(),
    )[0];
    const ageHours = Math.round(((Date.now() - new Date(first.ts).getTime()) / 3600000) * 10) / 10;

    if (!latest || new Date(sorted[0].ts) > new Date(latest.startedAt)) {
      latest = {
        issue,
        branch: first.branch ?? `issue-${issue}`,
        startedAt: first.ts,
        ageHours,
      };
    }
  }

  return latest;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function getWeekStart(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1); // Monday start
  d.setDate(diff);
  d.setHours(0, 0, 0, 0);
  return d;
}
