import { execSync } from "child_process";

/**
 * Detect the WSL2 IP address.
 * Falls back to "localhost" on non-WSL systems.
 */
export function detectWslIp(): string {
  try {
    const ip = execSync("hostname -I", { encoding: "utf-8" })
      .trim()
      .split(/\s+/)[0];
    if (ip && /^\d+\.\d+\.\d+\.\d+$/.test(ip)) return ip;
  } catch {
    // Not on WSL or hostname not available
  }
  return "localhost";
}
