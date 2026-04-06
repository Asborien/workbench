"use client";

import { useEffect, useState } from "react";
import { Bell } from "lucide-react";
import { getNextReminder, formatMinutesUntil, type Reminder } from "@/lib/reminders";

interface ReminderWidgetProps {
  reminders: Reminder[];
}

export function ReminderWidget({ reminders }: ReminderWidgetProps) {
  const [next, setNext] = useState<{ label: string; minutesUntil: number } | null>(null);

  useEffect(() => {
    function update() {
      const result = getNextReminder(reminders);
      setNext(result ? { label: result.reminder.label, minutesUntil: result.minutesUntil } : null);
    }
    update();
    const interval = setInterval(update, 30000);
    return () => clearInterval(interval);
  }, [reminders]);

  if (!next) return null;

  return (
    <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
      <Bell className="size-3" />
      <span className="truncate max-w-[120px]">{next.label}</span>
      <span className="text-muted-foreground/60">in {formatMinutesUntil(next.minutesUntil)}</span>
    </span>
  );
}
