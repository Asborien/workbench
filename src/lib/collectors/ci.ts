import { execSync } from "child_process";

export interface CiRun {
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

export interface CiJob {
  name: string;
  status: string;
  conclusion: string | null;
  startedAt: string;
  completedAt: string;
  url: string;
  steps: CiStep[];
}

export interface CiStep {
  name: string;
  status: string;
  conclusion: string | null;
  number: number;
}

export function collectCiRuns(
  projectRoot: string,
  limit = 5
): CiRun[] {
  try {
    const raw = execSync(
      `gh run list --limit ${limit} --json databaseId,displayTitle,status,conclusion,event,headBranch,createdAt,updatedAt,workflowName`,
      { cwd: projectRoot, encoding: "utf-8", timeout: 15000 }
    );
    const runs = JSON.parse(raw) as Array<{
      databaseId: number;
      displayTitle: string;
      status: string;
      conclusion: string;
      event: string;
      headBranch: string;
      createdAt: string;
      updatedAt: string;
      workflowName: string;
    }>;

    return runs.map((r) => ({
      id: r.databaseId,
      title: r.displayTitle,
      status: r.status,
      conclusion: r.conclusion || null,
      workflow: r.workflowName,
      branch: r.headBranch,
      event: r.event,
      createdAt: r.createdAt,
      updatedAt: r.updatedAt,
      jobs: [],
    }));
  } catch {
    return [];
  }
}

export function collectCiRunJobs(
  projectRoot: string,
  runId: number
): CiJob[] {
  try {
    const raw = execSync(
      `gh run view ${runId} --json jobs`,
      { cwd: projectRoot, encoding: "utf-8", timeout: 15000 }
    );
    const parsed = JSON.parse(raw) as {
      jobs: Array<{
        name: string;
        status: string;
        conclusion: string;
        startedAt: string;
        completedAt: string;
        url: string;
        steps: Array<{
          name: string;
          status: string;
          conclusion: string;
          number: number;
        }>;
      }>;
    };

    return parsed.jobs.map((j) => ({
      name: j.name,
      status: j.status,
      conclusion: j.conclusion || null,
      startedAt: j.startedAt,
      completedAt: j.completedAt,
      url: j.url,
      steps: j.steps.map((s) => ({
        name: s.name,
        status: s.status,
        conclusion: s.conclusion || null,
        number: s.number,
      })),
    }));
  } catch {
    return [];
  }
}
