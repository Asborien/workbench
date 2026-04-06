import { spawn, type ChildProcess } from "child_process";
import type { Service } from "@/lib/settings";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface ManagedService {
  name: string;
  process: ChildProcess;
  startedAt: Date;
  logs: string[];
  status: "starting" | "running" | "stopped" | "error";
  exitCode: number | null;
}

export interface ServiceInfo {
  name: string;
  managed: boolean;
  status: "starting" | "running" | "stopped" | "error" | "unmanaged";
  pid: number | null;
  uptime: number | null;
  exitCode: number | null;
  logCount: number;
}

// ---------------------------------------------------------------------------
// In-memory process registry
// ---------------------------------------------------------------------------

const MAX_LOG_LINES = 2000;
const services = new Map<string, ManagedService>();

// ---------------------------------------------------------------------------
// Operations
// ---------------------------------------------------------------------------

export function startService(serviceConfig: Service, projectRoot: string): ServiceInfo {
  const { name, startCommand, workDir } = serviceConfig;

  if (!startCommand) {
    throw new Error(`Service "${name}" has no startCommand configured`);
  }

  // Kill existing if running
  const existing = services.get(name);
  if (existing && existing.process && !existing.process.killed) {
    existing.process.kill("SIGTERM");
  }

  const [cmd, ...args] = startCommand.split(" ");
  const cwd = workDir || projectRoot;

  const proc = spawn(cmd, args, {
    cwd,
    shell: true,
    env: { ...process.env, FORCE_COLOR: "1" },
    stdio: ["ignore", "pipe", "pipe"],
  });

  const managed: ManagedService = {
    name,
    process: proc,
    startedAt: new Date(),
    logs: [],
    status: "starting",
    exitCode: null,
  };

  services.set(name, managed);

  const appendLog = (line: string) => {
    managed.logs.push(line);
    if (managed.logs.length > MAX_LOG_LINES) {
      managed.logs = managed.logs.slice(-MAX_LOG_LINES);
    }
  };

  proc.stdout?.on("data", (chunk: Buffer) => {
    managed.status = "running";
    for (const line of chunk.toString().split("\n")) {
      if (line) appendLog(line);
    }
  });

  proc.stderr?.on("data", (chunk: Buffer) => {
    managed.status = "running";
    for (const line of chunk.toString().split("\n")) {
      if (line) appendLog(line);
    }
  });

  proc.on("close", (code) => {
    managed.status = code === 0 ? "stopped" : "error";
    managed.exitCode = code;
    appendLog(`[process exited with code ${code}]`);
  });

  proc.on("error", (err) => {
    managed.status = "error";
    appendLog(`[process error: ${err.message}]`);
  });

  return getServiceInfo(name, serviceConfig);
}

export function stopService(name: string): ServiceInfo | null {
  const managed = services.get(name);
  if (!managed) return null;

  if (managed.process && !managed.process.killed) {
    managed.process.kill("SIGTERM");

    // Force kill after 5 seconds if still alive
    setTimeout(() => {
      if (managed.process && !managed.process.killed) {
        managed.process.kill("SIGKILL");
      }
    }, 5000);
  }

  managed.status = "stopped";
  managed.logs.push("[stopped by user]");

  return getServiceInfo(name, null);
}

export function restartService(serviceConfig: Service, projectRoot: string): ServiceInfo {
  stopService(serviceConfig.name);
  // Small delay to allow process cleanup
  return startService(serviceConfig, projectRoot);
}

export function getServiceInfo(name: string, config: Service | null): ServiceInfo {
  const managed = services.get(name);

  if (!managed) {
    return {
      name,
      managed: !!config?.managed,
      status: config?.managed ? "stopped" : "unmanaged",
      pid: null,
      uptime: null,
      exitCode: null,
      logCount: 0,
    };
  }

  return {
    name,
    managed: true,
    status: managed.status,
    pid: managed.process.pid ?? null,
    uptime: managed.status === "running" ? Date.now() - managed.startedAt.getTime() : null,
    exitCode: managed.exitCode,
    logCount: managed.logs.length,
  };
}

export function getServiceLogs(name: string, tail = 100): string[] {
  const managed = services.get(name);
  if (!managed) return [];
  return managed.logs.slice(-tail);
}

export function getAllServiceInfo(configs: Service[]): ServiceInfo[] {
  return configs.map((c) => getServiceInfo(c.name, c));
}

// Clean up on process exit
process.on("exit", () => {
  for (const [, managed] of services) {
    if (managed.process && !managed.process.killed) {
      managed.process.kill("SIGTERM");
    }
  }
});
