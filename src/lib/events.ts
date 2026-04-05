import { readFile, appendFile, mkdir } from "fs/promises";
import { join, dirname } from "path";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface WorkbenchEvent {
  ts: string;
  event: string;
  issue?: number;
  branch?: string;
  session?: string;
  meta?: Record<string, unknown>;
}

const VALID_EVENTS = [
  "session_start",
  "plan_enter",
  "plan_exit",
  "context_prepared",
  "first_edit",
  "commit",
  "push",
  "standards_pass",
  "security_pass",
  "ci_sim_pass",
  "pr_create",
  "ci_pass",
  "merge",
] as const;

export type EventType = (typeof VALID_EVENTS)[number];

// ---------------------------------------------------------------------------
// Read / Write
// ---------------------------------------------------------------------------

function eventsPath(): string {
  return join(process.cwd(), "data", "events.jsonl");
}

export async function appendEvent(event: WorkbenchEvent): Promise<void> {
  const path = eventsPath();
  await mkdir(dirname(path), { recursive: true });
  const line = JSON.stringify({ ...event, ts: event.ts || new Date().toISOString() });
  await appendFile(path, line + "\n", "utf-8");
}

export async function readEvents(): Promise<WorkbenchEvent[]> {
  try {
    const raw = await readFile(eventsPath(), "utf-8");
    return raw
      .trim()
      .split("\n")
      .filter(Boolean)
      .map((line) => JSON.parse(line) as WorkbenchEvent);
  } catch {
    return [];
  }
}

export function isValidEvent(event: string): event is EventType {
  return (VALID_EVENTS as readonly string[]).includes(event);
}
