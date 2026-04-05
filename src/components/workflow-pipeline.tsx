"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle2,
  Circle,
  Loader2,
  AlertTriangle,
  ExternalLink,
  ChevronDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { WorkflowStage, WorkflowStatus, SubStep } from "@/lib/workflow";

interface WorkflowPipelineProps {
  stages: WorkflowStage[];
  compact?: boolean;
}

export function WorkflowPipeline({ stages, compact = false }: WorkflowPipelineProps) {
  const [expandedStage, setExpandedStage] = useState<string | null>(null);

  const currentIdx = stages.findIndex((s) => s.status === "active" || s.status === "blocked");

  return (
    <div className="space-y-3">
      {/* Pipeline visualization */}
      <div className="relative flex items-center justify-between gap-0">
        {/* Connecting line */}
        <div className="absolute top-5 left-5 right-5 h-0.5 bg-border" />
        {/* Progress fill */}
        {currentIdx >= 0 && (
          <motion.div
            className="absolute top-5 left-5 h-0.5 bg-primary"
            initial={{ width: 0 }}
            animate={{
              width: `${(currentIdx / (stages.length - 1)) * (100 - 10)}%`,
            }}
            transition={{ duration: 0.5 }}
          />
        )}

        {stages.map((stage, idx) => (
          <div key={stage.id} className="relative z-10 flex flex-col items-center">
            <button
              type="button"
              onClick={() =>
                stage.substeps
                  ? setExpandedStage(expandedStage === stage.id ? null : stage.id)
                  : undefined
              }
              className="group flex flex-col items-center"
            >
              <motion.div
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                transition={{ delay: idx * 0.05 }}
                className={`size-10 rounded-full border-4 border-background flex items-center justify-center shadow-sm transition-colors ${statusColor(stage.status)}`}
              >
                <StatusIcon status={stage.status} />
              </motion.div>
              <span
                className={`mt-1.5 text-[11px] font-semibold leading-tight ${
                  stage.status === "active" || stage.status === "blocked"
                    ? "text-foreground"
                    : stage.status === "done"
                      ? "text-muted-foreground"
                      : "text-muted-foreground/50"
                }`}
              >
                {stage.label}
              </span>
              {stage.substeps && (
                <ChevronDown
                  className={`size-3 text-muted-foreground/50 transition-transform ${
                    expandedStage === stage.id ? "rotate-180" : ""
                  }`}
                />
              )}
            </button>
          </div>
        ))}
      </div>

      {/* Current stage detail + CTA */}
      {!compact && (
        <CurrentStageDetail stages={stages} currentIdx={currentIdx >= 0 ? currentIdx : 0} />
      )}

      {/* Expanded substeps */}
      <AnimatePresence>
        {expandedStage && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <SubStepList substeps={stages.find((s) => s.id === expandedStage)?.substeps ?? []} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Current stage detail card
// ---------------------------------------------------------------------------

function CurrentStageDetail({
  stages,
  currentIdx,
}: {
  stages: WorkflowStage[];
  currentIdx: number;
}) {
  const current = stages[currentIdx];
  if (!current) return null;

  const hasBlockers = current.blockers && current.blockers.length > 0;

  return (
    <div
      className={`rounded-lg border px-4 py-3 ${
        current.status === "blocked"
          ? "border-destructive/30 bg-destructive/5"
          : current.status === "active"
            ? "border-primary/30 bg-primary/5"
            : "border-border bg-muted/20"
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium">
            {current.status === "blocked" && (
              <AlertTriangle className="mr-1.5 inline size-4 text-destructive" />
            )}
            {current.detail || `${current.label} stage`}
          </p>
          {hasBlockers && (
            <ul className="mt-1 space-y-0.5">
              {current.blockers!.map((b) => (
                <li key={b} className="text-xs text-destructive">
                  {b}
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {current.cta && (
            <Button
              size="sm"
              variant={current.status === "blocked" ? "destructive" : "default"}
              onClick={() => current.ctaUrl && window.open(current.ctaUrl, "_blank")}
              className="text-xs"
            >
              {current.cta}
              {current.ctaUrl && <ExternalLink className="ml-1.5 size-3" />}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Substep drill-down (11-stage markers)
// ---------------------------------------------------------------------------

function SubStepList({ substeps }: { substeps: SubStep[] }) {
  if (substeps.length === 0) return null;

  return (
    <div className="rounded-lg border bg-muted/10 p-3">
      <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-2">
        Detail Steps
      </p>
      <div className="space-y-1.5">
        {substeps.map((step) => (
          <div key={step.id} className="flex items-center gap-2 text-xs">
            <div
              className={`size-2 rounded-full ${
                step.status === "passed"
                  ? "bg-emerald-500"
                  : step.status === "active"
                    ? "bg-blue-500 animate-pulse"
                    : step.status === "expired" || step.status === "failed"
                      ? "bg-red-500"
                      : "bg-muted-foreground/30"
              }`}
            />
            <span
              className={step.status === "idle" ? "text-muted-foreground/50" : "text-foreground"}
            >
              {step.label}
            </span>
            {step.detail && (
              <span className="text-muted-foreground text-[10px] ml-auto font-mono">
                {step.detail}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function statusColor(status: WorkflowStatus): string {
  switch (status) {
    case "done":
      return "bg-emerald-500 text-white";
    case "active":
      return "bg-blue-500 text-white animate-pulse";
    case "blocked":
      return "bg-red-500 text-white";
    case "idle":
    default:
      return "bg-muted text-muted-foreground";
  }
}

function StatusIcon({ status }: { status: WorkflowStatus }) {
  switch (status) {
    case "done":
      return <CheckCircle2 className="size-5" />;
    case "active":
      return <Loader2 className="size-5 animate-spin" />;
    case "blocked":
      return <AlertTriangle className="size-5" />;
    case "idle":
    default:
      return <Circle className="size-4" />;
  }
}
