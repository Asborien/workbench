"use client";

import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useDashboard } from "@/lib/dashboard-context";

export interface PipelineStage {
  id: string;
  label: string;
  status: "idle" | "active" | "passed" | "failed" | "expired";
  detail?: string;
}

const statusColors: Record<PipelineStage["status"], string> = {
  idle: "bg-muted text-muted-foreground",
  active: "bg-blue-500/20 text-blue-400 border-blue-500/50",
  passed: "bg-green-500/20 text-green-400 border-green-500/50",
  failed: "bg-red-500/20 text-red-400 border-red-500/50",
  expired: "bg-yellow-500/20 text-yellow-400 border-yellow-500/50",
};

const statusDots: Record<PipelineStage["status"], string> = {
  idle: "bg-muted-foreground/30",
  active: "bg-blue-400 animate-pulse",
  passed: "bg-green-400",
  failed: "bg-red-400",
  expired: "bg-yellow-400",
};

const defaultStages: PipelineStage[] = [
  { id: "task", label: "Task", status: "idle" },
  { id: "plan", label: "Plan", status: "idle" },
  { id: "prepare", label: "Prepare", status: "idle" },
  { id: "implement", label: "Implement", status: "idle" },
  { id: "standards", label: "Standards", status: "idle" },
  { id: "simplify", label: "Simplify", status: "idle" },
  { id: "security", label: "Security", status: "idle" },
  { id: "ci-sim", label: "CI Sim", status: "idle" },
  { id: "pr", label: "PR", status: "idle" },
  { id: "ci", label: "CI", status: "idle" },
  { id: "merge", label: "Merge", status: "idle" },
];

interface PipelineStripProps {
  stages?: PipelineStage[];
}

export function LivePipelineStrip() {
  const { stages } = useDashboard();
  return <PipelineStrip stages={stages.length > 0 ? stages : undefined} />;
}

export function PipelineStrip({ stages = defaultStages }: PipelineStripProps) {
  return (
    <div className="flex items-center gap-1 overflow-x-auto">
      {stages.map((stage, i) => (
        <div key={stage.id} className="flex items-center gap-1">
          <Tooltip>
            <TooltipTrigger
              className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs cursor-default whitespace-nowrap ${statusColors[stage.status]}`}
            >
              <span
                className={`inline-block w-1.5 h-1.5 rounded-full mr-1.5 ${statusDots[stage.status]}`}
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
          {i < stages.length - 1 && (
            <span className="text-muted-foreground/30 text-xs">›</span>
          )}
        </div>
      ))}
    </div>
  );
}
