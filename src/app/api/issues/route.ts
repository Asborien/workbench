import { NextRequest, NextResponse } from "next/server";
import { loadIssues, activateIssue, parkIssue, removeIssue } from "@/lib/issues";
import { requireAuth } from "@/lib/api-auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const issues = await loadIssues();
  return NextResponse.json({ issues });
}

export async function POST(request: NextRequest) {
  const unauthorized = await requireAuth();
  if (unauthorized) return unauthorized;

  const body = await request.json();
  const { action } = body;

  switch (action) {
    case "activate": {
      const { issue, branch, reason } = body;
      if (!issue || !branch) {
        return NextResponse.json({ error: "issue and branch required" }, { status: 400 });
      }
      const issues = await activateIssue(issue, branch, reason);
      return NextResponse.json({ issues });
    }
    case "park": {
      const { issue, reason } = body;
      if (!issue) {
        return NextResponse.json({ error: "issue required" }, { status: 400 });
      }
      const issues = await parkIssue(issue, reason);
      return NextResponse.json({ issues });
    }
    case "remove": {
      const { issue } = body;
      if (!issue) {
        return NextResponse.json({ error: "issue required" }, { status: 400 });
      }
      const issues = await removeIssue(issue);
      return NextResponse.json({ issues });
    }
    default:
      return NextResponse.json({ error: `Unknown action: ${action}` }, { status: 400 });
  }
}
