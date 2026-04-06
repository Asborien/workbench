import { z } from "zod";
import { readFile, writeFile, mkdir } from "fs/promises";
import { join } from "path";

// ---------------------------------------------------------------------------
// Schema
// ---------------------------------------------------------------------------

const serviceSchema = z.object({
  name: z.string(),
  url: z.string().url(),
  healthPath: z.string().default("/"),
  /** Command to start this service (e.g. "docker compose up postgres") */
  startCommand: z.string().optional(),
  /** Working directory for the start command (defaults to project root) */
  workDir: z.string().optional(),
  /** Whether the workbench should manage this service's lifecycle */
  managed: z.boolean().default(false),
});

export const settingsSchema = z.object({
  /** Display name for this configuration */
  name: z.string().default("My Project"),

  // -- Project ----------------------------------------------------------------
  project: z.object({
    /** Absolute path to the project root (git root) */
    root: z.string(),
    /** GitHub repo in owner/repo format */
    githubRepo: z.string().default(""),
    /** Active milestone name (for board queries) */
    milestone: z.string().default(""),
  }),

  // -- Network ----------------------------------------------------------------
  network: z.object({
    /** WSL IP address — auto-detected or manual override */
    wslIp: z.string().default("localhost"),
    /** Port the workbench runs on */
    dashboardPort: z.number().default(3301),
  }),

  // -- Services ---------------------------------------------------------------
  services: z.array(serviceSchema).default([]),

  // -- Markers ----------------------------------------------------------------
  markers: z.object({
    /** Directory containing Claude Code marker files */
    markerDir: z.string().default(".claude"),
    /** Marker definitions: name → { file, ttlMinutes } */
    definitions: z
      .array(
        z.object({
          name: z.string(),
          file: z.string(),
          ttlMinutes: z.number(),
        }),
      )
      .default([]),
  }),

  // -- Testing ----------------------------------------------------------------
  testing: z
    .object({
      /** Command to run tests in watch mode */
      watchCommand: z.string().default("pnpm test:watch"),
      /** Command to run tests once */
      runCommand: z.string().default("pnpm test"),
    })
    .default({ watchCommand: "pnpm test:watch", runCommand: "pnpm test" }),

  // -- Hooks / Events ---------------------------------------------------------
  events: z.object({
    /** Path to events JSONL file (relative to workbench data dir) */
    logFile: z.string().default("events.jsonl"),
  }),

  // -- Appearance -------------------------------------------------------------
  appearance: z.object({
    theme: z.enum(["light", "dark", "system"]).default("system"),
  }),
});

export type Settings = z.infer<typeof settingsSchema>;
export type Service = z.infer<typeof serviceSchema>;

// ---------------------------------------------------------------------------
// Defaults
// ---------------------------------------------------------------------------

export const defaultSettings: Settings = settingsSchema.parse({
  name: "My Project",
  project: { root: "", githubRepo: "", milestone: "" },
  network: { wslIp: "localhost", dashboardPort: 3301 },
  services: [],
  markers: { markerDir: ".claude", definitions: [] },
  testing: { watchCommand: "pnpm test:watch", runCommand: "pnpm test" },
  events: { logFile: "events.jsonl" },
  appearance: { theme: "system" },
});

// ---------------------------------------------------------------------------
// Persistence
// ---------------------------------------------------------------------------

const DATA_DIR = join(process.cwd(), "data");
const SETTINGS_FILE = join(DATA_DIR, "settings.json");

export async function loadSettings(): Promise<Settings> {
  try {
    const raw = await readFile(SETTINGS_FILE, "utf-8");
    return settingsSchema.parse(JSON.parse(raw));
  } catch {
    return defaultSettings;
  }
}

export async function saveSettings(settings: Settings): Promise<void> {
  const validated = settingsSchema.parse(settings);
  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(SETTINGS_FILE, JSON.stringify(validated, null, 2), "utf-8");
}

export async function loadPreset(presetPath: string): Promise<Settings> {
  const raw = await readFile(presetPath, "utf-8");
  return settingsSchema.parse(JSON.parse(raw));
}
