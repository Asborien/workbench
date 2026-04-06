"use client";

import { useEffect, useState } from "react";
import { Separator } from "@/components/ui/separator";
import { useDashboard } from "@/lib/dashboard-context";
import { ReminderWidget } from "@/components/reminder-widget";
import { useUserPreferences } from "@/hooks/use-user-preferences";

interface ServiceDot {
  name: string;
  healthy: boolean;
}

interface StatusBarProps {
  services?: ServiceDot[];
  branch?: string;
  dirtyCount?: number;
  commitsAhead?: number;
  reminders?: Array<{
    id: string;
    label: string;
    time: string;
    recurrence: "once" | "daily" | "weekdays" | "custom";
    customDays?: number[];
    enabled: boolean;
    sound: boolean;
    durationMinutes?: number;
  }>;
}

export function LiveStatusBar() {
  const { state } = useDashboard();
  const { prefs } = useUserPreferences();
  return (
    <StatusBar
      services={state?.services?.map((s) => ({ name: s.name, healthy: s.healthy })) ?? []}
      branch={state?.git?.branch ?? ""}
      dirtyCount={state?.git?.dirtyCount ?? 0}
      commitsAhead={state?.git?.commitsAhead ?? 0}
      reminders={prefs?.reminders ?? []}
    />
  );
}

export function StatusBar({
  services = [],
  branch = "",
  dirtyCount = 0,
  commitsAhead = 0,
  reminders = [],
}: StatusBarProps) {
  return (
    <div className="flex items-center gap-3 px-4 py-1.5 text-xs text-muted-foreground border-t bg-background">
      {/* Service dots */}
      <div className="flex items-center gap-2">
        {services.map((svc) => (
          <span key={svc.name} className="flex items-center gap-1">
            <span
              className={`w-1.5 h-1.5 rounded-full ${svc.healthy ? "bg-green-400" : "bg-red-400"}`}
            />
            <span>{svc.name}</span>
          </span>
        ))}
      </div>

      {services.length > 0 && <Separator orientation="vertical" className="h-3" />}

      {/* Git state */}
      {branch && (
        <>
          <span className="font-mono truncate max-w-48">{branch}</span>
          {dirtyCount > 0 && <span className="text-yellow-400">{dirtyCount}Δ</span>}
          {commitsAhead > 0 && <span className="text-blue-400">{commitsAhead}↑</span>}
        </>
      )}

      {reminders.length > 0 && (
        <>
          <Separator orientation="vertical" className="h-3" />
          <ReminderWidget reminders={reminders} />
        </>
      )}

      <Clock />
    </div>
  );
}

function Clock() {
  const fmt = () =>
    new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false });
  const [time, setTime] = useState(fmt);

  useEffect(() => {
    const id = setInterval(() => setTime(fmt()), 10000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="ml-auto text-muted-foreground/60" suppressHydrationWarning>
      {time}
    </div>
  );
}
