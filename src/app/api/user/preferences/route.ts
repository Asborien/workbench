import { NextRequest, NextResponse } from "next/server";
import { auth, authEnabled } from "@/lib/auth";
import { loadPreferences, savePreferences } from "@/lib/user-preferences";

export const dynamic = "force-dynamic";

async function getUserId(): Promise<string | null> {
  if (!authEnabled) return "local";
  const session = await auth();
  return session?.user?.id ?? null;
}

export async function GET() {
  const userId = await getUserId();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const prefs = await loadPreferences(userId);
  return NextResponse.json(prefs);
}

export async function PATCH(request: NextRequest) {
  const userId = await getUserId();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const updated = await savePreferences(userId, body);
  return NextResponse.json(updated);
}
