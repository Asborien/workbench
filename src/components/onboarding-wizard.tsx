"use client";

import { useState } from "react";
import { Command, FolderGit2, MonitorDot, Check } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useUserPreferences } from "@/hooks/use-user-preferences";

interface OnboardingWizardProps {
  onComplete: () => void;
}

const steps = [
  { id: "welcome", label: "Welcome", icon: Command },
  { id: "project", label: "Project", icon: FolderGit2 },
  { id: "services", label: "Services", icon: MonitorDot },
  { id: "done", label: "Done", icon: Check },
];

export function OnboardingWizard({ onComplete }: OnboardingWizardProps) {
  const [step, setStep] = useState(0);
  const [projectRoot, setProjectRoot] = useState("");
  const [githubRepo, setGithubRepo] = useState("");
  const { update } = useUserPreferences();

  const next = () => setStep((s) => Math.min(s + 1, steps.length - 1));
  const prev = () => setStep((s) => Math.max(s - 1, 0));

  const finish = async () => {
    // Save project settings
    if (projectRoot || githubRepo) {
      await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: githubRepo.split("/").pop() || "My Project",
          project: { root: projectRoot, githubRepo, milestone: "" },
          network: { wslIp: "localhost", dashboardPort: 3301 },
          services: [],
          markers: { markerDir: ".claude", definitions: [] },
          testing: { watchCommand: "pnpm test:watch", runCommand: "pnpm test" },
          events: { logFile: "events.jsonl" },
          appearance: { theme: "system" },
        }),
      });
    }

    // Mark onboarding complete
    update({
      onboarding: { completed: true, completedAt: new Date().toISOString() },
    });
    onComplete();
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-lg p-8">
        {/* Step indicator */}
        <div className="flex items-center justify-center gap-2 mb-8">
          {steps.map((s, i) => (
            <div key={s.id} className="flex items-center gap-2">
              <div
                className={`size-8 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                  i < step
                    ? "bg-primary text-primary-foreground"
                    : i === step
                      ? "bg-primary/20 text-primary border-2 border-primary"
                      : "bg-muted text-muted-foreground"
                }`}
              >
                {i < step ? <Check className="size-4" /> : i + 1}
              </div>
              {i < steps.length - 1 && (
                <div className={`w-8 h-0.5 ${i < step ? "bg-primary" : "bg-muted"}`} />
              )}
            </div>
          ))}
        </div>

        {/* Step content */}
        {step === 0 && (
          <div className="text-center space-y-4">
            <div className="flex size-16 items-center justify-center rounded-2xl bg-primary/10 mx-auto">
              <Command className="size-8 text-primary" />
            </div>
            <h2 className="text-2xl font-bold">Welcome to Workbench</h2>
            <p className="text-muted-foreground">
              Your developer command center for Claude Code workflows. Let&apos;s get set up in a
              few quick steps.
            </p>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <h2 className="text-xl font-bold">Project Setup</h2>
            <p className="text-sm text-muted-foreground">
              Point the workbench at your project directory.
            </p>
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium mb-1 block">Project Root</label>
                <Input
                  value={projectRoot}
                  onChange={(e) => setProjectRoot(e.target.value)}
                  placeholder="/home/user/dev/my-project"
                  className="font-mono text-sm"
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">GitHub Repo</label>
                <Input
                  value={githubRepo}
                  onChange={(e) => setGithubRepo(e.target.value)}
                  placeholder="owner/repo"
                  className="font-mono text-sm"
                />
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <h2 className="text-xl font-bold">Services</h2>
            <p className="text-sm text-muted-foreground">
              You can configure services to monitor in Settings later. Common services include your
              dev server, database, and Storybook.
            </p>
            <div className="rounded-lg bg-muted/30 p-4 text-sm text-muted-foreground">
              <p>Services are configured in Settings &gt; Services tab.</p>
              <p className="mt-1">Each service needs: name, URL, and health check path.</p>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="text-center space-y-4">
            <div className="flex size-16 items-center justify-center rounded-2xl bg-emerald-500/10 mx-auto">
              <Check className="size-8 text-emerald-500" />
            </div>
            <h2 className="text-2xl font-bold">You&apos;re all set!</h2>
            <p className="text-muted-foreground">
              The workbench will start monitoring your project. Open the command palette with{" "}
              <kbd className="rounded bg-muted px-1.5 py-0.5 text-xs font-mono">Ctrl+K</kbd> to
              navigate quickly.
            </p>
          </div>
        )}

        {/* Navigation */}
        <div className="flex justify-between mt-8">
          <Button variant="outline" onClick={prev} disabled={step === 0}>
            Back
          </Button>
          {step < steps.length - 1 ? (
            <Button onClick={next}>Continue</Button>
          ) : (
            <Button onClick={finish}>Get Started</Button>
          )}
        </div>
      </Card>
    </div>
  );
}
