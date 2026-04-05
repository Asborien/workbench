export interface ServiceStatus {
  name: string;
  url: string;
  healthy: boolean;
  responseMs: number | null;
}

export async function collectServices(
  services: Array<{ name: string; url: string; healthPath: string }>,
): Promise<ServiceStatus[]> {
  return Promise.all(
    services.map(async (svc) => {
      const start = Date.now();
      try {
        const res = await fetch(`${svc.url}${svc.healthPath}`, {
          signal: AbortSignal.timeout(3000),
        });
        return {
          name: svc.name,
          url: svc.url,
          healthy: res.ok,
          responseMs: Date.now() - start,
        };
      } catch {
        return {
          name: svc.name,
          url: svc.url,
          healthy: false,
          responseMs: null,
        };
      }
    }),
  );
}
