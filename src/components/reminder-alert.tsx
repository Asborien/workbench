"use client";

import { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bell, X, Clock, AlarmClockCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { checkReminders, type Reminder } from "@/lib/reminders";
import { useUserPreferences } from "@/hooks/use-user-preferences";

interface ActiveAlert {
  reminder: Reminder;
  firedAt: Date;
}

export function ReminderAlertProvider({ children }: { children: React.ReactNode }) {
  const { prefs, update } = useUserPreferences();
  const [activeAlert, setActiveAlert] = useState<ActiveAlert | null>(null);
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());

  // Check every 30 seconds
  const reminders = prefs?.reminders;
  useEffect(() => {
    if (!reminders || reminders.length === 0) return;

    function check() {
      const firing = checkReminders(reminders!);
      for (const r of firing) {
        // Don't re-fire if already dismissed this minute
        const key = `${r.id}-${new Date().getHours()}-${new Date().getMinutes()}`;
        if (dismissed.has(key)) continue;
        setActiveAlert({ reminder: r, firedAt: new Date() });
        break;
      }
    }

    check();
    const interval = setInterval(check, 30000);
    return () => clearInterval(interval);
  }, [reminders, dismissed]);

  const dismiss = useCallback(() => {
    if (!activeAlert) return;
    const key = `${activeAlert.reminder.id}-${new Date().getHours()}-${new Date().getMinutes()}`;
    setDismissed((prev) => new Set(prev).add(key));
    setActiveAlert(null);
  }, [activeAlert]);

  const snooze = useCallback(
    (minutes: number) => {
      if (!activeAlert) return;
      // Dismiss now, it'll re-fire via a one-time reminder
      const snoozeTime = new Date(Date.now() + minutes * 60000);
      const snoozeReminder: Reminder = {
        id: `snooze-${activeAlert.reminder.id}-${Date.now()}`,
        label: `${activeAlert.reminder.label} (snoozed)`,
        time: `${String(snoozeTime.getHours()).padStart(2, "0")}:${String(snoozeTime.getMinutes()).padStart(2, "0")}`,
        recurrence: "once",
        enabled: true,
        sound: activeAlert.reminder.sound,
      };
      update({
        reminders: [...(prefs?.reminders ?? []), snoozeReminder],
      });
      dismiss();
    },
    [activeAlert, prefs?.reminders, update, dismiss],
  );

  const done = useCallback(() => {
    if (!activeAlert) return;
    // If it's a one-time reminder, disable it
    if (activeAlert.reminder.recurrence === "once") {
      update({
        reminders: (prefs?.reminders ?? []).map((r) =>
          r.id === activeAlert.reminder.id ? { ...r, enabled: false } : r,
        ),
      });
    }
    dismiss();
  }, [activeAlert, prefs?.reminders, update, dismiss]);

  return (
    <>
      {children}
      <AnimatePresence>
        {activeAlert && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-4 left-1/2 -translate-x-1/2 z-[100] w-full max-w-md"
          >
            <div className="rounded-xl border-2 border-primary bg-card shadow-2xl shadow-primary/20 p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex size-10 items-center justify-center rounded-full bg-primary/10">
                    <Bell className="size-5 text-primary animate-bounce" />
                  </div>
                  <div>
                    <p className="font-semibold text-base">{activeAlert.reminder.label}</p>
                    <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                      <Clock className="size-3" />
                      {activeAlert.reminder.time}
                      {activeAlert.reminder.durationMinutes && (
                        <span> · {activeAlert.reminder.durationMinutes} min</span>
                      )}
                    </p>
                  </div>
                </div>
                <button
                  onClick={dismiss}
                  className="text-muted-foreground hover:text-foreground"
                  aria-label="Dismiss reminder"
                >
                  <X className="size-4" />
                </button>
              </div>

              <div className="flex items-center gap-2 mt-4">
                <Button size="sm" variant="outline" onClick={() => snooze(5)} className="text-xs">
                  5 min
                </Button>
                <Button size="sm" variant="outline" onClick={() => snooze(10)} className="text-xs">
                  10 min
                </Button>
                <Button size="sm" variant="outline" onClick={() => snooze(15)} className="text-xs">
                  15 min
                </Button>
                <Button size="sm" onClick={done} className="text-xs ml-auto">
                  <AlarmClockCheck className="size-3 mr-1" />
                  Done
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
