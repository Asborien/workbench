"use client";

import { motion } from "framer-motion";
import { CheckCircle2Icon, Loader2Icon, PlayIcon, TerminalIcon, XCircleIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const stages = [
  { id: "lint", name: "Lint & Typecheck", status: "success", duration: "12s" },
  { id: "test", name: "Unit Tests", status: "success", duration: "1m 45s" },
  { id: "build", name: "Docker Build", status: "running", duration: "2m 10s" },
  { id: "deploy", name: "Deploy to Prod", status: "pending", duration: "-" },
];

export default function MonitoringPipelineVisualizer() {
  return (
    <section className="mx-auto w-full max-w-2xl p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="overflow-hidden rounded-lg border bg-card"
      >
        <div className="border-b px-4 py-3 bg-muted/20 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex size-8 items-center justify-center rounded-md bg-muted text-foreground border shadow-sm">
              <TerminalIcon className="size-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold leading-none">CI/CD Pipeline</h3>
              <p className="mt-1 text-muted-foreground text-[10px] uppercase tracking-wider font-medium">
                Pipeline #1842 · trigger: push by @arivera
              </p>
            </div>
          </div>
          <Badge
            variant="secondary"
            className="bg-blue-500/10 text-blue-600 border-blue-500/20 px-2 py-0.5 text-[10px] font-bold"
          >
            Running
          </Badge>
        </div>

        <div className="p-8">
          <div className="relative flex flex-col md:flex-row items-center justify-between gap-8 md:gap-0">
            {/* Horizontal line for desktop */}
            <div className="absolute top-1/2 left-0 w-full h-0.5 bg-border -translate-y-1/2 hidden md:block" />

            {stages.map((stage, idx) => (
              <div key={stage.id} className="relative z-10 flex flex-col items-center group">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: idx * 0.1 }}
                  className={`size-10 rounded-full border-4 border-card flex items-center justify-center shadow-sm ${
                    stage.status === "success"
                      ? "bg-emerald-500 text-white"
                      : stage.status === "running"
                        ? "bg-blue-500 text-white animate-pulse"
                        : stage.status === "failed"
                          ? "bg-red-500 text-white"
                          : "bg-muted text-muted-foreground"
                  }`}
                >
                  {stage.status === "success" ? (
                    <CheckCircle2Icon className="size-5" />
                  ) : stage.status === "running" ? (
                    <Loader2Icon className="size-5 animate-spin" />
                  ) : stage.status === "failed" ? (
                    <XCircleIcon className="size-5" />
                  ) : (
                    <PlayIcon className="size-4 fill-current" />
                  )}
                </motion.div>

                <div className="mt-3 text-center md:absolute md:top-12 md:left-1/2 md:-translate-x-1/2 md:w-32">
                  <p className="text-xs font-bold text-foreground leading-tight group-hover:underline cursor-pointer">
                    {stage.name}
                  </p>
                  <p className="text-[10px] text-muted-foreground font-mono mt-1">
                    {stage.duration}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="px-4 py-4 bg-muted/10 border-t space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
              Active Step Output
            </p>
            <span className="text-[10px] font-mono text-muted-foreground">
              step: docker-push --tag v2.4.12
            </span>
          </div>
          <div className="bg-[#0a0a0a] rounded-md p-3 font-mono text-[11px] text-slate-300 space-y-1 border shadow-inner">
            <p>
              <span className="text-slate-500">[14:22:10]</span> Initializing build context...
            </p>
            <p>
              <span className="text-slate-500">[14:22:15]</span> Step 1/12 : FROM node:18-alpine
            </p>
            <p>
              <span className="text-slate-500">[14:22:18]</span> ---&gt; Using cache
            </p>
            <p>
              <span className="text-blue-400 font-bold">●</span> Pushing image to
              registry.hub.docker.com...
            </p>
          </div>
        </div>

        <div className="px-4 py-2.5 bg-muted/50 border-t flex items-center justify-between">
          <div className="flex items-center gap-2 text-muted-foreground">
            <CheckCircle2Icon className="size-3 text-emerald-500" />
            <span className="text-[10px] font-medium uppercase tracking-wide">
              Last Successful Run: 4h ago
            </span>
          </div>
          <button type="button" className="text-[10px] font-bold text-foreground hover:underline">
            View Stage Details →
          </button>
        </div>
      </motion.div>
    </section>
  );
}
