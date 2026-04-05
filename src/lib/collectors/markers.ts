import { stat } from "fs/promises";
import { join } from "path";

export interface MarkerStatus {
  name: string;
  file: string;
  exists: boolean;
  ageMinutes: number | null;
  ttlMinutes: number;
  remainingMinutes: number | null;
  expired: boolean;
}

export async function collectMarkers(
  projectRoot: string,
  markerDir: string,
  definitions: Array<{ name: string; file: string; ttlMinutes: number }>,
): Promise<MarkerStatus[]> {
  const results: MarkerStatus[] = [];
  const now = Date.now();

  for (const def of definitions) {
    const fullPath = join(projectRoot, markerDir, def.file);
    try {
      const s = await stat(fullPath);
      const ageMs = now - s.mtimeMs;
      const ageMinutes = Math.round(ageMs / 60000);
      const remainingMinutes = Math.max(0, def.ttlMinutes - ageMinutes);
      results.push({
        name: def.name,
        file: def.file,
        exists: true,
        ageMinutes,
        ttlMinutes: def.ttlMinutes,
        remainingMinutes,
        expired: remainingMinutes <= 0,
      });
    } catch {
      results.push({
        name: def.name,
        file: def.file,
        exists: false,
        ageMinutes: null,
        ttlMinutes: def.ttlMinutes,
        remainingMinutes: null,
        expired: true,
      });
    }
  }

  return results;
}
