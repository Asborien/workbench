import { execSync } from "child_process";

export interface GitState {
  branch: string;
  issueNumber: number | null;
  dirtyFiles: string[];
  dirtyCount: number;
  commitsAhead: number;
  commitsBehind: number;
  recentCommits: Array<{ hash: string; message: string; time: string }>;
}

export function collectGitState(projectRoot: string): GitState {
  const exec = (cmd: string) =>
    execSync(cmd, { cwd: projectRoot, encoding: "utf-8", timeout: 5000 }).trim();

  const branch = tryExec(() => exec("git branch --show-current")) || "detached";
  const issueMatch = branch.match(/^(\d+)/);
  const issueNumber = issueMatch ? parseInt(issueMatch[1], 10) : null;

  const porcelain = tryExec(() => exec("git status --porcelain")) || "";
  const dirtyFiles = porcelain
    .split("\n")
    .filter(Boolean)
    .map((l) => l.trim());

  const commitsAhead = parseInt(
    tryExec(() => exec("git rev-list --count @{upstream}..HEAD")) || "0",
    10
  );
  const commitsBehind = parseInt(
    tryExec(() => exec("git rev-list --count HEAD..@{upstream}")) || "0",
    10
  );

  const logRaw =
    tryExec(() =>
      exec('git log --oneline --format="%h|%s|%cr" -10')
    ) || "";
  const recentCommits = logRaw
    .split("\n")
    .filter(Boolean)
    .map((line) => {
      const [hash = "", message = "", time = ""] = line.split("|");
      return { hash, message, time };
    });

  return {
    branch,
    issueNumber,
    dirtyFiles,
    dirtyCount: dirtyFiles.length,
    commitsAhead,
    commitsBehind,
    recentCommits,
  };
}

function tryExec<T>(fn: () => T): T | null {
  try {
    return fn();
  } catch {
    return null;
  }
}
