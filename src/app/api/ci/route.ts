import { NextRequest, NextResponse } from "next/server";
import { loadSettings } from "@/lib/settings";
import { collectCiRuns, collectCiRunJobs } from "@/lib/collectors/ci";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const settings = await loadSettings();
  if (!settings.project.root) {
    return NextResponse.json({ error: "No project configured" }, { status: 400 });
  }

  const runId = request.nextUrl.searchParams.get("runId");

  if (runId) {
    const jobs = collectCiRunJobs(settings.project.root, parseInt(runId, 10));
    return NextResponse.json({ jobs });
  }

  const runs = collectCiRuns(settings.project.root);
  return NextResponse.json({ runs });
}
