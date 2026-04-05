import { NextRequest, NextResponse } from "next/server";
import { appendEvent, isValidEvent } from "@/lib/events";
import { requireAuth } from "@/lib/api-auth";

export const dynamic = "force-dynamic";

/**
 * POST /api/events — ingest a lifecycle event from a hook.
 *
 * Body: { event: string, issue?: number, branch?: string, session?: string, meta?: object }
 */
export async function POST(request: NextRequest) {
  const unauthorized = await requireAuth();
  if (unauthorized) return unauthorized;

  const body = await request.json();

  if (!body.event || !isValidEvent(body.event)) {
    return NextResponse.json({ error: `Invalid event type: ${body.event}` }, { status: 400 });
  }

  await appendEvent({
    ts: new Date().toISOString(),
    event: body.event,
    issue: body.issue,
    branch: body.branch,
    session: body.session,
    meta: body.meta,
  });

  return NextResponse.json({ ok: true });
}
