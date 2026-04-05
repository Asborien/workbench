"use client";

import { CheckIcon, RocketIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

type StepStatus = "completed" | "current" | "upcoming";

interface OnboardingStep {
  id: string;
  number: number;
  label: string;
  description: string;
  status: StepStatus;
}

const initialSteps: OnboardingStep[] = [
  {
    id: "account",
    number: 1,
    label: "Create Account",
    description: "Set up your email and password",
    status: "completed",
  },
  {
    id: "profile",
    number: 2,
    label: "Complete Profile",
    description: "Add your name, photo, and bio",
    status: "completed",
  },
  {
    id: "workspace",
    number: 3,
    label: "Set Up Workspace",
    description: "Name your workspace and invite teammates",
    status: "current",
  },
  {
    id: "integrations",
    number: 4,
    label: "Connect Integrations",
    description: "Link GitHub, Slack, or Jira to your workspace",
    status: "upcoming",
  },
  {
    id: "first-project",
    number: 5,
    label: "Create First Project",
    description: "Start a project to see everything in action",
    status: "upcoming",
  },
];

export default function TimelineOnboardingSteps() {
  const [steps, setSteps] = useState(initialSteps);
  const currentIndex = steps.findIndex((s) => s.status === "current");
  const completedCount = steps.filter((s) => s.status === "completed").length;
  const progress = Math.round((completedCount / steps.length) * 100);

  const handleComplete = () => {
    setSteps((prev) =>
      prev.map((step, i) => {
        if (i === currentIndex) return { ...step, status: "completed" as StepStatus };
        if (i === currentIndex + 1) return { ...step, status: "current" as StepStatus };
        return step;
      }),
    );
  };

  return (
    <section className="mx-auto w-full max-w-2xl p-4">
      <div className="overflow-hidden rounded-lg border bg-card">
        {/* Header */}
        <div className="flex items-center gap-3 border-b px-4 py-3">
          <RocketIcon className="size-4 text-muted-foreground" />
          <div className="flex-1">
            <span className="font-medium text-sm">Getting Started</span>
            <p className="text-muted-foreground text-xs">
              {completedCount} of {steps.length} steps completed
            </p>
          </div>
          <span className="font-semibold text-sm tabular-nums">{progress}%</span>
        </div>

        {/* Overall progress bar */}
        <div className="border-b px-4 py-3">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-foreground transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Steps */}
        <div className="px-4 py-5">
          {steps.map((step, index) => {
            const isLast = index === steps.length - 1;

            return (
              <div key={step.id} className="relative flex gap-4">
                {/* Number circle + line */}
                <div className="flex flex-col items-center">
                  {step.status === "completed" ? (
                    <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-foreground">
                      <CheckIcon className="size-4 text-background" />
                    </div>
                  ) : step.status === "current" ? (
                    <div className="flex size-8 shrink-0 items-center justify-center rounded-full border-2 border-foreground bg-card">
                      <span className="font-medium text-foreground text-xs tabular-nums">
                        {step.number}
                      </span>
                    </div>
                  ) : (
                    <div className="flex size-8 shrink-0 items-center justify-center rounded-full border-2 border-muted-foreground/25 bg-card">
                      <span className="text-muted-foreground/50 text-xs tabular-nums">
                        {step.number}
                      </span>
                    </div>
                  )}

                  {/* Connecting bar */}
                  {!isLast && (
                    <div className="my-1 h-10 w-0.5">
                      {step.status === "completed" ? (
                        <div className="h-full w-full bg-foreground" />
                      ) : (
                        <div className="h-full w-full bg-muted-foreground/20" />
                      )}
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className={`flex-1 pt-1 ${isLast ? "pb-0" : "pb-4"}`}>
                  <span
                    className={`font-medium text-sm ${
                      step.status === "upcoming" ? "text-muted-foreground" : "text-foreground"
                    }`}
                  >
                    {step.label}
                  </span>
                  <p
                    className={`mt-0.5 text-xs ${
                      step.status === "upcoming"
                        ? "text-muted-foreground/60"
                        : "text-muted-foreground"
                    }`}
                  >
                    {step.description}
                  </p>

                  {/* Action button for current step */}
                  {step.status === "current" && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="mt-2 h-7 text-xs"
                      onClick={handleComplete}
                    >
                      Mark Complete
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
