import { type NextRequest } from "next/server";
import { getServiceLogs } from "@/lib/service-manager";

export const dynamic = "force-dynamic";

/**
 * GET /api/sse/services/[name] — Stream service logs as Server-Sent Events.
 * Polls the in-memory log buffer and sends new lines as they appear.
 */
export async function GET(request: NextRequest, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const encoder = new TextEncoder();
  let lastSent = 0;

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

      // Poll for new log lines every 200ms
      const interval = setInterval(() => {
        if (closed) {
          clearInterval(interval);
          return;
        }

        const logs = getServiceLogs(name, 2000);
        if (logs.length > lastSent) {
          const newLines = logs.slice(lastSent);
          for (const line of newLines) {
            send("output", line);
          }
          lastSent = logs.length;
        }
      }, 200);

      request.signal.addEventListener("abort", () => {
        closed = true;
        clearInterval(interval);
        try {
          controller.close();
        } catch {
          // Already closed
        }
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
