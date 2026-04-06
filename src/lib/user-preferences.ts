import { z } from "zod";
import { readFile, writeFile, mkdir } from "fs/promises";
import { join, dirname } from "path";

// ---------------------------------------------------------------------------
// Schema
// ---------------------------------------------------------------------------

export const userPreferencesSchema = z.object({
  appearance: z
    .object({
      theme: z.enum(["light", "dark", "system"]).default("system"),
      sidebarCollapsed: z.boolean().default(false),
      compactPipeline: z.boolean().default(false),
      advancedPipeline: z.boolean().default(false),
    })
    .default({
      theme: "system",
      sidebarCollapsed: false,
      compactPipeline: false,
      advancedPipeline: false,
    }),

  wellbeing: z
    .object({
      caffeinate: z.boolean().default(false),
      focusMode: z.boolean().default(false),
      sessionActive: z.boolean().default(false),
      sessionSeconds: z.number().default(0),
      lastBreakAt: z.string().nullable().default(null),
      musicPlaying: z.boolean().default(false),
    })
    .default({
      caffeinate: false,
      focusMode: false,
      sessionActive: false,
      sessionSeconds: 0,
      lastBreakAt: null,
      musicPlaying: false,
    }),

  notifications: z
    .object({
      breakReminder: z.boolean().default(true),
      breakIntervalMinutes: z.number().default(25),
      soundEnabled: z.boolean().default(false),
    })
    .default({ breakReminder: true, breakIntervalMinutes: 25, soundEnabled: false }),

  reminders: z
    .array(
      z.object({
        id: z.string(),
        label: z.string(),
        time: z.string(), // HH:MM format
        durationMinutes: z.number().optional(),
        recurrence: z.enum(["once", "daily", "weekdays", "custom"]).default("once"),
        customDays: z.array(z.number()).optional(), // 0=Sun, 6=Sat
        enabled: z.boolean().default(true),
        sound: z.boolean().default(true),
      }),
    )
    .default([]),

  onboarding: z
    .object({
      completed: z.boolean().default(false),
      completedAt: z.string().nullable().default(null),
    })
    .default({ completed: false, completedAt: null }),
});

export type UserPreferences = z.infer<typeof userPreferencesSchema>;

// ---------------------------------------------------------------------------
// Defaults
// ---------------------------------------------------------------------------

export const defaultPreferences: UserPreferences = userPreferencesSchema.parse({});

// ---------------------------------------------------------------------------
// Persistence
// ---------------------------------------------------------------------------

function prefsPath(userId: string): string {
  return join(process.cwd(), "data", "users", `${userId}.json`);
}

export async function loadPreferences(userId: string): Promise<UserPreferences> {
  try {
    const raw = await readFile(prefsPath(userId), "utf-8");
    return userPreferencesSchema.parse(JSON.parse(raw));
  } catch {
    return defaultPreferences;
  }
}

export async function savePreferences(
  userId: string,
  prefs: Partial<UserPreferences>,
): Promise<UserPreferences> {
  const existing = await loadPreferences(userId);

  // Deep merge: top-level keys merge, nested objects merge
  const merged: UserPreferences = {
    appearance: { ...existing.appearance, ...prefs.appearance },
    wellbeing: { ...existing.wellbeing, ...prefs.wellbeing },
    notifications: { ...existing.notifications, ...prefs.notifications },
    reminders: prefs.reminders ?? existing.reminders,
    onboarding: { ...existing.onboarding, ...prefs.onboarding },
  };

  const validated = userPreferencesSchema.parse(merged);
  const path = prefsPath(userId);
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, JSON.stringify(validated, null, 2), "utf-8");
  return validated;
}
