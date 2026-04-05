import { NextResponse } from "next/server";
import { auth, authEnabled } from "@/lib/auth";

/**
 * Returns a 401 response if auth is enabled and the user is not authenticated.
 * Returns null if the request is authorized (or auth is disabled).
 */
export async function requireAuth(): Promise<NextResponse | null> {
  if (!authEnabled) return null;

  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return null;
}
