"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import AnsiToHtml from "ansi-to-html";
import DOMPurify from "dompurify";
import { Play, Square, Trash2, Lock, Unlock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useSSE, type SSEMessage } from "@/hooks/use-sse";

const ansiConverter = new AnsiToHtml({
  fg: "#c9d1d9",
  bg: "transparent",
  colors: {
    0: "#8b949e",
    1: "#ff7b72",
    2: "#7ee787",
    3: "#d29922",
    4: "#79c0ff",
    5: "#d2a8ff",
    6: "#a5d6ff",
    7: "#c9d1d9",
  },
});

interface TestTerminalProps {
  maxLines?: number;
}

type TestStatus = "idle" | "starting" | "running" | "passed" | "failed";

export function TestTerminal({ maxLines = 500 }: TestTerminalProps) {
  const [lines, setLines] = useState<string[]>([]);
  const [status, setStatus] = useState<TestStatus>("idle");
  const [running, setRunning] = useState(false);
  const [scrollLock, setScrollLock] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMessage = useCallback(
    (msg: SSEMessage) => {
      switch (msg.event) {
        case "output":
          setLines((prev) => {
            const next = [...prev, msg.data];
            return next.length > maxLines ? next.slice(-maxLines) : next;
          });
          if (status === "starting") setStatus("running");
          break;
        case "status":
          if (msg.data === "starting") setStatus("starting");
          else if (msg.data === "passed") setStatus("passed");
          else if (msg.data === "failed") setStatus("failed");
          break;
        case "exit":
          setRunning(false);
          break;
        case "error":
          setLines((prev) => [...prev, `[error] ${msg.data}`]);
          setRunning(false);
          setStatus("failed");
          break;
      }
    },
    [maxLines, status],
  );

  const { connected } = useSSE({
    url: "/api/sse/tests?mode=watch",
    enabled: running,
    onMessage: handleMessage,
  });

  // Auto-scroll to bottom unless scroll-locked
  useEffect(() => {
    if (!scrollLock && bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [lines, scrollLock]);

  const handleStart = useCallback(() => {
    setLines([]);
    setStatus("starting");
    setRunning(true);
  }, []);

  const handleStop = useCallback(async () => {
    await fetch("/api/sse/tests?action=stop");
    setRunning(false);
    setStatus("idle");
  }, []);

  const handleClear = useCallback(() => {
    setLines([]);
  }, []);

  const statusBadge: Record<TestStatus, { label: string; className: string }> = {
    idle: { label: "Idle", className: "bg-muted text-muted-foreground" },
    starting: { label: "Starting...", className: "bg-blue-500/10 text-blue-400" },
    running: { label: "Running", className: "bg-blue-500/10 text-blue-400" },
    passed: { label: "Passed", className: "bg-green-500/10 text-green-400" },
    failed: { label: "Failed", className: "bg-red-500/10 text-red-400" },
  };

  const current = statusBadge[status];

  return (
    <div className="flex flex-col rounded-lg border bg-card overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between border-b px-3 py-2 bg-muted/20">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold">Test Watcher</span>
          <Badge variant="secondary" className={`text-[10px] px-1.5 py-0 ${current.className}`}>
            {connected && running && (
              <span className="mr-1 inline-block size-1.5 rounded-full bg-current animate-pulse" />
            )}
            {current.label}
          </Badge>
        </div>
        <div className="flex items-center gap-1">
          <Button
            size="sm"
            variant="ghost"
            className="h-7 w-7 p-0"
            onClick={() => setScrollLock((prev) => !prev)}
            title={scrollLock ? "Auto-scroll off" : "Auto-scroll on"}
          >
            {scrollLock ? <Lock className="size-3.5" /> : <Unlock className="size-3.5" />}
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="h-7 w-7 p-0"
            onClick={handleClear}
            title="Clear output"
          >
            <Trash2 className="size-3.5" />
          </Button>
          {running ? (
            <Button
              size="sm"
              variant="destructive"
              className="h-7 px-2 text-xs"
              onClick={handleStop}
            >
              <Square className="size-3 mr-1" />
              Stop
            </Button>
          ) : (
            <Button size="sm" className="h-7 px-2 text-xs" onClick={handleStart}>
              <Play className="size-3 mr-1" />
              Run
            </Button>
          )}
        </div>
      </div>

      {/* Terminal output */}
      <div
        ref={containerRef}
        className="h-80 overflow-y-auto bg-[#0d1117] p-3 font-mono text-[12px] leading-5 text-[#c9d1d9]"
      >
        {lines.length === 0 && !running ? (
          <p className="text-[#484f58]">
            Press Run to start the test watcher. Output will stream here.
          </p>
        ) : (
          lines.map((line, i) => (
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

      {/* Footer */}
      <div className="flex items-center justify-between border-t px-3 py-1.5 bg-muted/10 text-[10px] text-muted-foreground">
        <span>{lines.length} lines</span>
        <span>{scrollLock ? "Scroll locked" : "Auto-scrolling"}</span>
      </div>
    </div>
  );
}
