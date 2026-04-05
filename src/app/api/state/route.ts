import { NextResponse } from "next/server";
import { loadSettings } from "@/lib/settings";
import { collectGitState } from "@/lib/collectors/git";
import { collectMarkers } from "@/lib/collectors/markers";
import { collectServices } from "@/lib/collectors/services";
import { collectGitHub } from "@/lib/collectors/github";
import { loadIssues, activateIssue, updateIssueGates, type IssueContext } from "@/lib/issues";

export const dynamic = "force-dynamic";

export async function GET() {
  const settings = await loadSettings();

  if (!settings.project.root) {
    return NextResponse.json(
      { error: "No project configured. Open Settings to get started." },
      { status: 400 },
    );
  }

  const [git, markers, services] = await Promise.all([
    safeCollect(() => collectGitState(settings.project.root)),
    safeCollect(() =>
      collectMarkers(
        settings.project.root,
        settings.markers.markerDir,
        settings.markers.definitions,
      ),
    ),
    safeCollect(() => collectServices(settings.services)),
  ]);

  // GitHub collector runs after git (needs branch + issue number)
  const github = await safeCollect(() =>
    collectGitHub(
      settings.project.root,
      settings.project.githubRepo,
      git?.branch ?? "",
      git?.issueNumber ?? null,
    ),
  );

  // Auto-sync issue context from branch
  let issues: IssueContext[] = await loadIssues();
  if (git?.issueNumber) {
    const active = issues.find((i) => i.status === "active");
    if (!active || active.issue !== git.issueNumber) {
      issues = await activateIssue(
        git.issueNumber,
        git.branch,
        active ? `switched to #${git.issueNumber}` : undefined,
      );
    }

    // Snapshot gate state onto the active issue
    const markerMap = new Map((markers ?? []).map((m) => [m.name.toLowerCase(), m]));
    await updateIssueGates(
      git.issueNumber,
      {
        context: markerMap.has("context")
          ? { exists: markerMap.get("context")!.exists, expired: markerMap.get("context")!.expired }
          : undefined,
        standards: markerMap.has("standards")
          ? {
              exists: markerMap.get("standards")!.exists,
              expired: markerMap.get("standards")!.expired,
            }
          : undefined,
        security: markerMap.has("security")
          ? {
              exists: markerMap.get("security")!.exists,
              expired: markerMap.get("security")!.expired,
            }
          : undefined,
      },
      git.dirtyCount,
      git.commitsAhead,
    );
    issues = await loadIssues();
  }

  return NextResponse.json({
    ts: new Date().toISOString(),
    settings: {
      name: settings.name,
      githubRepo: settings.project.githubRepo,
      milestone: settings.project.milestone,
    },
    git: git
      ? {
          branch: git.branch,
          issueNumber: git.issueNumber,
          dirtyFiles: git.dirtyFiles,
          dirtyCount: git.dirtyCount,
          commitsAhead: git.commitsAhead,
          commitsBehind: git.commitsBehind,
          recentCommits: git.recentCommits,
        }
      : null,
    markers,
    services,
    issues,
    github,
  });
}

async function safeCollect<T>(fn: () => T | Promise<T>): Promise<T | null> {
  try {
    return await fn();
  } catch {
    return null;
  }
}
