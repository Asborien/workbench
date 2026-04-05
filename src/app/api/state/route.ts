import { NextResponse } from "next/server";
import { loadSettings } from "@/lib/settings";
import { collectGitState } from "@/lib/collectors/git";
import { collectMarkers } from "@/lib/collectors/markers";
import { collectServices } from "@/lib/collectors/services";

export const dynamic = "force-dynamic";

export async function GET() {
  const settings = await loadSettings();

  if (!settings.project.root) {
    return NextResponse.json(
      { error: "No project configured. Open Settings to get started." },
      { status: 400 }
    );
  }

  const [git, markers, services] = await Promise.all([
    safeCollect(() => collectGitState(settings.project.root)),
    safeCollect(() =>
      collectMarkers(
        settings.project.root,
        settings.markers.markerDir,
        settings.markers.definitions
      )
    ),
    safeCollect(() => collectServices(settings.services)),
  ]);

  return NextResponse.json({
    ts: new Date().toISOString(),
    settings: {
      name: settings.name,
      githubRepo: settings.project.githubRepo,
      milestone: settings.project.milestone,
    },
    git,
    markers,
    services,
  });
}

async function safeCollect<T>(fn: () => T | Promise<T>): Promise<T | null> {
  try {
    return await fn();
  } catch {
    return null;
  }
}
