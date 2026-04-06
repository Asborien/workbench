// ---------------------------------------------------------------------------
// Reminder engine — runs client-side, checks against user preferences
// ---------------------------------------------------------------------------

export interface Reminder {
  id: string;
  label: string;
  time: string; // HH:MM
  durationMinutes?: number;
  recurrence: "once" | "daily" | "weekdays" | "custom";
  customDays?: number[]; // 0=Sun, 6=Sat
  enabled: boolean;
  sound: boolean;
}

export interface ReminderAlert {
  reminder: Reminder;
  firedAt: Date;
  snoozedUntil?: Date;
}

/**
 * Check which reminders should fire right now.
 */
export function checkReminders(reminders: Reminder[], now = new Date()): Reminder[] {
  const currentTime = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  const currentDay = now.getDay(); // 0=Sun

  return reminders.filter((r) => {
    if (!r.enabled) return false;
    if (r.time !== currentTime) return false;

    switch (r.recurrence) {
      case "once":
        return true;
      case "daily":
        return true;
      case "weekdays":
        return currentDay >= 1 && currentDay <= 5;
      case "custom":
        return r.customDays?.includes(currentDay) ?? false;
      default:
        return false;
    }
  });
}

/**
 * Get the next upcoming reminder and time until it fires.
 */
export function getNextReminder(
  reminders: Reminder[],
  now = new Date(),
): { reminder: Reminder; minutesUntil: number } | null {
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const currentDay = now.getDay();

  let closest: { reminder: Reminder; minutesUntil: number } | null = null;

  for (const r of reminders) {
    if (!r.enabled) continue;

    // Check if this reminder fires today
    const firestoday =
      r.recurrence === "daily" ||
      r.recurrence === "once" ||
      (r.recurrence === "weekdays" && currentDay >= 1 && currentDay <= 5) ||
      (r.recurrence === "custom" && r.customDays?.includes(currentDay));

    if (!firestoday) continue;

    const [h, m] = r.time.split(":").map(Number);
    const reminderMinutes = h * 60 + m;
    const diff = reminderMinutes - currentMinutes;

    if (diff <= 0) continue; // Already passed today

    if (!closest || diff < closest.minutesUntil) {
      closest = { reminder: r, minutesUntil: diff };
    }
  }

  return closest;
}

/**
 * Format minutes until as human-readable string.
 */
export function formatMinutesUntil(minutes: number): string {
  if (minutes < 1) return "now";
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rem = minutes % 60;
  return rem > 0 ? `${hours}h ${rem}m` : `${hours}h`;
}

/**
 * Built-in reminder presets users can add.
 */
export const REMINDER_PRESETS: Omit<Reminder, "id">[] = [
  {
    label: "Take a break",
    time: "10:00",
    durationMinutes: 10,
    recurrence: "weekdays",
    enabled: true,
    sound: true,
  },
  {
    label: "Hydration check",
    time: "11:00",
    recurrence: "daily",
    enabled: true,
    sound: false,
  },
  {
    label: "Stretch & eye rest",
    time: "14:00",
    durationMinutes: 5,
    recurrence: "weekdays",
    enabled: true,
    sound: true,
  },
  {
    label: "End of day review",
    time: "17:00",
    durationMinutes: 15,
    recurrence: "weekdays",
    enabled: true,
    sound: true,
  },
];
