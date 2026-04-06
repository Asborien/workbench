import { type NextRequest, NextResponse } from "next/server";
import { loadSettings } from "@/lib/settings";
import { requireAuth } from "@/lib/api-auth";
import {
  startService,
  stopService,
  restartService,
  getServiceInfo,
  getServiceLogs,
  getAllServiceInfo,
} from "@/lib/service-manager";

export const dynamic = "force-dynamic";

/**
 * GET /api/services/[name] — Get service status and recent logs.
 * GET /api/services/all — Get all services status.
 */
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ name: string }> },
) {
  const { name } = await params;
  const settings = await loadSettings();

  if (name === "all") {
    return NextResponse.json({ services: getAllServiceInfo(settings.services) });
  }

  const config = settings.services.find((s) => s.name === name);
  if (!config) {
    return NextResponse.json({ error: `Service "${name}" not found` }, { status: 404 });
  }

  const info = getServiceInfo(name, config);
  const logs = getServiceLogs(name, 50);

  return NextResponse.json({ ...info, recentLogs: logs });
}

/**
 * POST /api/services/[name] — Control a service.
 * Body: { action: "start" | "stop" | "restart" }
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ name: string }> },
) {
  const unauthorized = await requireAuth();
  if (unauthorized) return unauthorized;

  const { name } = await params;
  const settings = await loadSettings();
  const config = settings.services.find((s) => s.name === name);

  if (!config) {
    return NextResponse.json({ error: `Service "${name}" not found` }, { status: 404 });
  }

  if (!config.startCommand) {
    return NextResponse.json(
      { error: `Service "${name}" has no startCommand — configure in Settings > Services` },
      { status: 400 },
    );
  }

  const body = await request.json();
  const action = body.action as string;

  switch (action) {
    case "start": {
      const info = startService(config, settings.project.root);
      return NextResponse.json(info);
    }
    case "stop": {
      const info = stopService(name);
      return NextResponse.json(info ?? { name, status: "stopped" });
    }
    case "restart": {
      const info = restartService(config, settings.project.root);
      return NextResponse.json(info);
    }
    default:
      return NextResponse.json({ error: `Unknown action: ${action}` }, { status: 400 });
  }
}
