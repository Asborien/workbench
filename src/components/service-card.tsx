"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import AnsiToHtml from "ansi-to-html";
import DOMPurify from "dompurify";
import { Play, Square, RotateCw, ChevronDown, ExternalLink, Clock, Circle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useSSE } from "@/hooks/use-sse";

const ansiConverter = new AnsiToHtml({
  fg: "#c9d1d9",
  bg: "transparent",
});

interface ServiceCardProps {
  name: string;
  url: string;
  healthy: boolean;
  responseMs: number | null;
  managed: boolean;
  startCommand?: string;
}

interface ServiceStatus {
  status: "running" | "stopped" | "error" | "unmanaged";
  pid: number | null;
  uptime: number | null;
}

function formatUptime(ms: number | null): string {
  if (!ms) return "";
  const seconds = Math.floor(ms / 1000);
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  return `${hours}h ${minutes % 60}m`;
}

export function ServiceCard({
  name,
  url,
  healthy,
  responseMs,
  managed,
  startCommand,
}: ServiceCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);
  const [serviceStatus, setServiceStatus] = useState<ServiceStatus>({
    status: managed ? "stopped" : "unmanaged",
    pid: null,
    uptime: null,
  });
  const [actionLoading, setActionLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Fetch service status on mount
  useEffect(() => {
    if (!managed) return;
    fetch(`/api/services/${encodeURIComponent(name)}`)
      .then((r) => r.json())
      .then((data) => {
        setServiceStatus({
          status: data.status ?? "stopped",
          pid: data.pid ?? null,
          uptime: data.uptime ?? null,
        });
        if (data.recentLogs) setLogs(data.recentLogs);
      })
      .catch(() => {});
  }, [name, managed]);

  // Stream logs when expanded and service is managed
  const handleLogMessage = useCallback((msg: { event: string; data: string }) => {
    if (msg.event === "output") {
      setLogs((prev) => {
        const next = [...prev, msg.data];
        return next.length > 500 ? next.slice(-500) : next;
      });
    }
  }, []);

  useSSE({
    url: `/api/sse/services/${encodeURIComponent(name)}`,
    enabled: expanded && managed,
    onMessage: handleLogMessage,
  });

  // Auto-scroll logs
  useEffect(() => {
    if (expanded && bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [logs, expanded]);

  const sendAction = useCallback(
    async (action: string) => {
      setActionLoading(true);
      try {
        const res = await fetch(`/api/services/${encodeURIComponent(name)}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action }),
        });
        const data = await res.json();
        setServiceStatus({
          status: data.status ?? "stopped",
          pid: data.pid ?? null,
          uptime: data.uptime ?? null,
        });
      } catch {
        // ignore
      } finally {
        setActionLoading(false);
      }
    },
    [name],
  );

  const statusColor = healthy
    ? "bg-emerald-500"
    : serviceStatus.status === "error"
      ? "bg-red-500"
      : "bg-muted-foreground/30";

  const statusLabel = healthy
    ? "Healthy"
    : serviceStatus.status === "running"
      ? "Unhealthy"
      : serviceStatus.status === "error"
        ? "Error"
        : "Stopped";

  return (
    <div className="rounded-lg border bg-card overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-3 min-w-0">
          <Circle className={`size-3 ${statusColor} rounded-full fill-current`} />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold">{name}</span>
              <Badge
                variant="outline"
                className={`text-[10px] px-1.5 py-0 ${
                  healthy
                    ? "text-emerald-400 border-emerald-500/30"
                    : "text-muted-foreground border-border"
                }`}
              >
                {statusLabel}
              </Badge>
              {serviceStatus.uptime && (
                <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                  <Clock className="size-2.5" />
                  {formatUptime(serviceStatus.uptime)}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono hover:text-foreground transition-colors"
              >
                {url}
                <ExternalLink className="inline ml-1 size-2.5" />
              </a>
              {responseMs !== null && <span className="font-mono">{responseMs}ms</span>}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {managed && startCommand && (
            <>
              {serviceStatus.status !== "running" ? (
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-7 px-2 text-xs"
                  onClick={() => sendAction("start")}
                  disabled={actionLoading}
                >
                  <Play className="size-3 mr-1" />
                  Start
                </Button>
              ) : (
                <>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-7 px-2 text-xs"
                    onClick={() => sendAction("restart")}
                    disabled={actionLoading}
                  >
                    <RotateCw className="size-3 mr-1" />
                    Restart
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-7 px-2 text-xs text-destructive"
                    onClick={() => sendAction("stop")}
                    disabled={actionLoading}
                  >
                    <Square className="size-3 mr-1" />
                    Stop
                  </Button>
                </>
              )}
            </>
          )}
          {managed && (
            <Button
              size="sm"
              variant="ghost"
              className="h-7 w-7 p-0"
              onClick={() => setExpanded((prev) => !prev)}
            >
              <ChevronDown
                className={`size-4 transition-transform ${expanded ? "rotate-180" : ""}`}
              />
            </Button>
          )}
        </div>
      </div>

      {/* Expanded: Log viewer */}
      {expanded && (
        <div className="border-t">
          <div className="h-48 overflow-y-auto bg-[#0d1117] p-3 font-mono text-[11px] leading-4 text-[#c9d1d9]">
            {logs.length === 0 ? (
              <p className="text-[#484f58]">No logs available. Start the service to see output.</p>
            ) : (
              logs.map((line, i) => (
                <div
                  key={i}
                  className="whitespace-pre-wrap break-all"
                  dangerouslySetInnerHTML={{
                    __html: DOMPurify.sanitize(ansiConverter.toHtml(line)),
                  }}
                />
              ))
            )}
            <div ref={bottomRef} />
          </div>
          <div className="px-3 py-1.5 border-t bg-muted/10 text-[10px] text-muted-foreground flex justify-between">
            <span>{logs.length} lines</span>
            {serviceStatus.pid && <span>PID {serviceStatus.pid}</span>}
          </div>
        </div>
      )}
    </div>
  );
}
