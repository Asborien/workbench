import { type NextRequest } from "next/server";
import { spawn, type ChildProcess } from "child_process";
import { loadSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

// Track the running test process so we can stop it
let testProcess: ChildProcess | null = null;

/**
 * GET /api/sse/tests — Stream test output as Server-Sent Events.
 *
 * Query params:
 *   mode=watch  — run tests in watch mode (default)
 *   mode=run    — run tests once
 *   action=stop — stop the running test process and close the stream
 */
export async function GET(request: NextRequest) {
  const mode = request.nextUrl.searchParams.get("mode") ?? "watch";
  const action = request.nextUrl.searchParams.get("action");

  // Handle stop action
  if (action === "stop") {
    if (testProcess) {
      testProcess.kill("SIGTERM");
      testProcess = null;
    }
    return new Response(JSON.stringify({ ok: true, stopped: true }), {
      headers: { "Content-Type": "application/json" },
    });
  }

  const settings = await loadSettings();
  if (!settings.project.root) {
    return new Response("No project configured", { status: 400 });
  }

  const command =
    (mode === "watch" ? settings.testing?.watchCommand : settings.testing?.runCommand) ||
    (mode === "watch" ? "pnpm test:watch" : "pnpm test");
  const [cmd, ...args] = command.split(" ");

  // Kill any existing test process
  if (testProcess) {
    testProcess.kill("SIGTERM");
    testProcess = null;
  }

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    start(controller) {
      let closed = false;

      function send(event: string, data: string) {
        if (closed) return;
        try {
          controller.enqueue(encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`));
        } catch {
          closed = true;
        }
      }

      function close() {
        if (closed) return;
        closed = true;
        try {
          controller.close();
        } catch {
          // Already closed
        }
      }

      send("status", "starting");

      const proc = spawn(cmd, args, {
        cwd: settings.project.root,
        shell: true,
        env: { ...process.env, FORCE_COLOR: "1", CI: "" },
      });
      testProcess = proc;

      proc.stdout?.on("data", (chunk: Buffer) => {
        const lines = chunk.toString().split("\n");
        for (const line of lines) {
          if (line) send("output", line);
        }
      });

      proc.stderr?.on("data", (chunk: Buffer) => {
        const lines = chunk.toString().split("\n");
        for (const line of lines) {
          if (line) send("output", line);
        }
      });

      proc.on("close", (code) => {
        send("status", code === 0 ? "passed" : "failed");
        send("exit", String(code ?? 1));
        testProcess = null;
        close();
      });

      proc.on("error", (err) => {
        send("error", err.message);
        testProcess = null;
        close();
      });

      // Clean up if client disconnects
      request.signal.addEventListener("abort", () => {
        if (proc.pid && !proc.killed) {
          proc.kill("SIGTERM");
        }
        testProcess = null;
        closed = true;
      });
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
