import { NextRequest, NextResponse } from "next/server";
import { execSync } from "child_process";
import { loadSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const settings = await loadSettings();
  if (!settings.project.root) {
    return NextResponse.json({ error: "No project configured" }, { status: 400 });
  }

  const file = request.nextUrl.searchParams.get("file");
  const staged = request.nextUrl.searchParams.get("staged") === "1";

  const cmd = staged
    ? file
      ? `git diff --cached -- ${JSON.stringify(file)}`
      : "git diff --cached"
    : file
      ? `git diff -- ${JSON.stringify(file)}`
      : "git diff";

  try {
    const diff = execSync(cmd, {
      cwd: settings.project.root,
      encoding: "utf-8",
      timeout: 10000,
      maxBuffer: 5 * 1024 * 1024,
    });

    return new NextResponse(diff, {
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  } catch {
    return new NextResponse("", {
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }
}
