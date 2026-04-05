"use client";

import { CheckIcon, ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

interface Step {
  label: string;
  description: string;
  tasks: { name: string; status: "done" | "active" | "pending" }[];
}

const steps: Step[] = [
  {
    label: "Scan",
    description: "Discover and inventory all assets in the target environment",
    tasks: [
      { name: "Network discovery", status: "done" },
      { name: "Port scanning", status: "done" },
      { name: "Service detection", status: "done" },
    ],
  },
  {
    label: "Analyze",
    description: "Evaluate vulnerabilities and assess risk levels",
    tasks: [
      { name: "CVE matching", status: "done" },
      { name: "Risk scoring", status: "active" },
      { name: "Dependency audit", status: "pending" },
    ],
  },
  {
    label: "Optimize",
    description: "Apply patches and harden configurations",
    tasks: [
      { name: "Patch prioritization", status: "pending" },
      { name: "Config hardening", status: "pending" },
      { name: "Firewall rules", status: "pending" },
    ],
  },
  {
    label: "Deploy",
    description: "Roll out changes to staging and production",
    tasks: [
      { name: "Staging deployment", status: "pending" },
      { name: "Smoke tests", status: "pending" },
      { name: "Production rollout", status: "pending" },
    ],
  },
  {
    label: "Monitor",
    description: "Continuous observation and alerting post-deployment",
    tasks: [
      { name: "Health checks", status: "pending" },
      { name: "Alert rules", status: "pending" },
      { name: "Incident runbook", status: "pending" },
    ],
  },
];

const taskStatusDot: Record<string, string> = {
  done: "bg-emerald-500",
  active: "bg-blue-500",
  pending: "bg-muted-foreground/30",
};

const taskStatusLabel: Record<string, string> = {
  done: "Done",
  active: "In progress",
  pending: "Pending",
};

export default function StepperSegmentedProgress() {
  const [activeStep, setActiveStep] = useState(1);

  const handleNext = () => {
    if (activeStep < steps.length - 1) {
      setActiveStep(activeStep + 1);
    }
  };

  const handleBack = () => {
    if (activeStep > 0) {
      setActiveStep(activeStep - 1);
    }
  };

  return (
    <section className="mx-auto w-full max-w-2xl p-4">
      <div className="overflow-hidden rounded-lg border bg-card">
        {/* Header */}
        <div className="flex items-center justify-between border-b px-4 py-3">
          <span className="font-medium text-sm">Security Pipeline</span>
          <span className="font-medium text-muted-foreground text-xs tabular-nums">
            {activeStep + 1} / {steps.length}
          </span>
        </div>

        {/* Segmented progress bar */}
        <div className="border-b px-4 pb-6 pt-5">
          {/* Segments */}
          <div className="flex gap-1.5">
            {steps.map((step, index) => {
              const isCompleted = index < activeStep;
              const isActive = index === activeStep;

              return (
                <button
                  key={step.label}
                  type="button"
                  onClick={() => {
                    if (index <= activeStep) setActiveStep(index);
                  }}
                  disabled={index > activeStep}
                  className={`relative h-2 flex-1 rounded-full transition-all duration-400 ${
                    isCompleted
                      ? "bg-emerald-500 dark:bg-emerald-600 cursor-pointer"
                      : isActive
                        ? "bg-blue-500 dark:bg-blue-600 cursor-pointer"
                        : "bg-muted-foreground/15 cursor-default"
                  }`}
                />
              );
            })}
          </div>

          {/* Labels below segments */}
          <div className="mt-3 flex gap-1.5">
            {steps.map((step, index) => {
              const isCompleted = index < activeStep;
              const isActive = index === activeStep;

              return (
                <div key={step.label} className="flex flex-1 items-center justify-center gap-1.5">
                  {isCompleted && (
                    <CheckIcon className="size-3 shrink-0 text-emerald-500 dark:text-emerald-400" />
                  )}
                  <span
                    className={`text-center text-xs ${
                      isActive
                        ? "font-medium text-foreground"
                        : isCompleted
                          ? "font-medium text-emerald-600 dark:text-emerald-400"
                          : "text-muted-foreground"
                    }`}
                  >
                    {step.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Step content */}
        <div className="border-b px-4 py-4">
          <div className="mb-3">
            <span className="font-medium text-sm">{steps[activeStep].label}</span>
            <p className="mt-0.5 text-muted-foreground text-xs">{steps[activeStep].description}</p>
          </div>

          {/* Task list */}
          <div className="space-y-0">
            {steps[activeStep].tasks.map((task, index) => (
              <div
                key={task.name}
                className={`flex items-center justify-between py-2.5 ${
                  index < steps[activeStep].tasks.length - 1 ? "border-b border-dashed" : ""
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className={`size-1.5 shrink-0 rounded-full ${taskStatusDot[task.status]}`}
                  />
                  <span className="text-sm">{task.name}</span>
                </div>
                <span className="text-muted-foreground text-xs">
                  {taskStatusLabel[task.status]}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Navigation */}
        <div className="flex items-center justify-between px-4 py-3">
          <Button
            variant="ghost"
            size="sm"
            className="h-8 gap-1.5 text-xs"
            onClick={handleBack}
            disabled={activeStep === 0}
          >
            <ChevronLeftIcon className="size-3.5" />
            Back
          </Button>
          <Button
            size="sm"
            className="h-8 gap-1.5 text-xs"
            onClick={handleNext}
            disabled={activeStep === steps.length - 1}
          >
            {activeStep === steps.length - 1 ? "Finish" : "Continue"}
            {activeStep < steps.length - 1 && <ChevronRightIcon className="size-3.5" />}
          </Button>
        </div>
      </div>
    </section>
  );
}
