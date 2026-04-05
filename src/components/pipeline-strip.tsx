"use client";

import { useState, useEffect } from "react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useDashboard } from "@/lib/dashboard-context";
import { Layers } from "lucide-react";
import type { WorkflowStage, WorkflowStatus } from "@/lib/workflow";

// ---------------------------------------------------------------------------
// Legacy types (kept for backward compatibility)
// ---------------------------------------------------------------------------

export interface PipelineStage {
  id: string;
  label: string;
  status: "idle" | "active" | "passed" | "failed" | "expired";
  detail?: string;
}

// ---------------------------------------------------------------------------
// Status styling
// ---------------------------------------------------------------------------

const legacyStatusColors: Record<PipelineStage["status"], string> = {
  idle: "bg-muted text-muted-foreground",
  active: "bg-blue-500/20 text-blue-400 border-blue-500/50",
  passed: "bg-green-500/20 text-green-400 border-green-500/50",
  failed: "bg-red-500/20 text-red-400 border-red-500/50",
  expired: "bg-yellow-500/20 text-yellow-400 border-yellow-500/50",
};

const legacyStatusDots: Record<PipelineStage["status"], string> = {
  idle: "bg-muted-foreground/30",
  active: "bg-blue-400 animate-pulse",
  passed: "bg-green-400",
  failed: "bg-red-400",
  expired: "bg-yellow-400",
};

const workflowStatusColors: Record<WorkflowStatus, string> = {
  idle: "bg-muted text-muted-foreground",
  active: "bg-blue-500/20 text-blue-400 border-blue-500/50",
  done: "bg-green-500/20 text-green-400 border-green-500/50",
  blocked: "bg-red-500/20 text-red-400 border-red-500/50",
};

const workflowStatusDots: Record<WorkflowStatus, string> = {
  idle: "bg-muted-foreground/30",
  active: "bg-blue-400 animate-pulse",
  done: "bg-green-400",
  blocked: "bg-red-400 animate-pulse",
};

// ---------------------------------------------------------------------------
// Live component (used in app shell header)
// ---------------------------------------------------------------------------

export function LivePipelineStrip() {
  const { stages, workflowStages } = useDashboard();
  const [advanced, setAdvanced] = useState(false);

  // Keyboard shortcut: Ctrl+Shift+P to toggle
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.ctrlKey && e.shiftKey && e.key === "P") {
        e.preventDefault();
        setAdvanced((prev) => !prev);
      }
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  return (
    <div className="flex items-center gap-2">
      {advanced ? (
        <AdvancedPipelineStrip stages={stages} />
      ) : (
        <WorkflowPipelineStrip stages={workflowStages} />
      )}
      <Tooltip>
        <TooltipTrigger
          render={
            <button
              type="button"
              onClick={() => setAdvanced((prev) => !prev)}
              className={`shrink-0 rounded-md p-1 transition-colors ${
                advanced
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground/50 hover:text-muted-foreground"
              }`}
              aria-label="Toggle advanced pipeline view"
            />
          }
        >
          <Layers className="size-3.5" />
        </TooltipTrigger>
        <TooltipContent>
          <p className="text-xs">
            {advanced ? "Switch to simple view" : "Switch to advanced view (Ctrl+Shift+P)"}
          </p>
        </TooltipContent>
      </Tooltip>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 6-stage workflow strip (default)
// ---------------------------------------------------------------------------

function WorkflowPipelineStrip({ stages }: { stages: WorkflowStage[] }) {
  if (stages.length === 0) {
    return <span className="text-xs text-muted-foreground">No workflow data</span>;
  }

  return (
    <div className="flex items-center gap-1 overflow-x-auto">
      {stages.map((stage, i) => (
        <div key={stage.id} className="flex items-center gap-1">
          <Tooltip>
            <TooltipTrigger
              className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs cursor-default whitespace-nowrap ${workflowStatusColors[stage.status]}`}
            >
              <span
                className={`inline-block w-1.5 h-1.5 rounded-full mr-1.5 ${workflowStatusDots[stage.status]}`}
              />
              {stage.label}
            </TooltipTrigger>
            <TooltipContent>
              <div className="text-xs space-y-0.5">
                <p className="font-medium">
                  {stage.label}: {stage.status}
                </p>
                {stage.detail && <p className="text-muted-foreground">{stage.detail}</p>}
                {stage.cta && <p className="text-primary">→ {stage.cta}</p>}
                {stage.blockers && stage.blockers.length > 0 && (
                  <div className="text-destructive">
                    {stage.blockers.map((b) => (
                      <p key={b}>{b}</p>
                    ))}
                  </div>
                )}
              </div>
            </TooltipContent>
          </Tooltip>
          {i < stages.length - 1 && <span className="text-muted-foreground/30 text-xs">›</span>}
        </div>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// 11-stage advanced strip (legacy marker pipeline)
// ---------------------------------------------------------------------------

function AdvancedPipelineStrip({ stages }: { stages: PipelineStage[] }) {
  const displayStages =
    stages.length > 0
      ? stages
      : [
          { id: "task", label: "Task", status: "idle" as const },
          { id: "plan", label: "Plan", status: "idle" as const },
          { id: "prepare", label: "Prepare", status: "idle" as const },
          { id: "implement", label: "Implement", status: "idle" as const },
          { id: "standards", label: "Standards", status: "idle" as const },
          { id: "simplify", label: "Simplify", status: "idle" as const },
          { id: "security", label: "Security", status: "idle" as const },
          { id: "ci-sim", label: "CI Sim", status: "idle" as const },
          { id: "pr", label: "PR", status: "idle" as const },
          { id: "ci", label: "CI", status: "idle" as const },
          { id: "merge", label: "Merge", status: "idle" as const },
        ];

  return (
    <div className="flex items-center gap-1 overflow-x-auto">
      {displayStages.map((stage, i) => (
        <div key={stage.id} className="flex items-center gap-1">
          <Tooltip>
            <TooltipTrigger
              className={`inline-flex items-center rounded-md border px-1.5 py-0.5 text-[10px] cursor-default whitespace-nowrap ${legacyStatusColors[stage.status]}`}
            >
              <span
                className={`inline-block w-1 h-1 rounded-full mr-1 ${legacyStatusDots[stage.status]}`}
              />
              {stage.label}
            </TooltipTrigger>
            <TooltipContent>
              <p className="text-xs">
                {stage.label}: {stage.status}
                {stage.detail && ` — ${stage.detail}`}
              </p>
            </TooltipContent>
          </Tooltip>
          {i < displayStages.length - 1 && (
            <span className="text-muted-foreground/30 text-[10px]">›</span>
          )}
        </div>
      ))}
    </div>
  );
}
