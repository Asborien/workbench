import { NextRequest, NextResponse } from "next/server";
import { loadSettings, saveSettings, settingsSchema } from "@/lib/settings";

export const dynamic = "force-dynamic";

export async function GET() {
  const settings = await loadSettings();
  return NextResponse.json(settings);
}

export async function PUT(request: NextRequest) {
  const body = await request.json();
  const result = settingsSchema.safeParse(body);

  if (!result.success) {
    return NextResponse.json(
      { error: "Invalid settings", issues: result.error.issues },
      { status: 400 }
    );
  }

  await saveSettings(result.data);
  return NextResponse.json({ ok: true });
}
