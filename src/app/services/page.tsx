"use client";

import { MonitorDot, CheckCircle2, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useEffect, useState } from "react";
import { useDashboard } from "@/lib/dashboard-context";
import { ServiceCard } from "@/components/service-card";
import Link from "next/link";
import type { Service } from "@/lib/settings";

export default function ServicesPage() {
  const { state, loading } = useDashboard();
  const [settingsServices, setSettingsServices] = useState<Service[]>([]);

  // Fetch full settings to get startCommand/managed fields
  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then((s) => setSettingsServices(s.services ?? []))
      .catch(() => {});
  }, []);

  const services = state?.services ?? [];
  const healthyCount = services.filter((s) => s.healthy).length;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <MonitorDot className="h-5 w-5" />
          <h2 className="text-2xl font-semibold tracking-tight">Services</h2>
          {!loading && services.length > 0 && (
            <Badge variant="outline" className="ml-2 text-xs">
              {healthyCount === services.length ? (
                <span className="flex items-center gap-1 text-emerald-400">
                  <CheckCircle2 className="size-3" />
                  All healthy
                </span>
              ) : (
                <span className="flex items-center gap-1 text-yellow-400">
                  <XCircle className="size-3" />
                  {healthyCount}/{services.length} healthy
                </span>
              )}
            </Badge>
          )}
        </div>
      </div>

      {/* Service Cards */}
      {loading ? (
        <div className="space-y-3">
          <Skeleton className="h-20 rounded-lg" />
          <Skeleton className="h-20 rounded-lg" />
          <Skeleton className="h-20 rounded-lg" />
        </div>
      ) : services.length === 0 ? (
        <div className="rounded-lg border border-dashed p-8 text-center">
          <p className="text-sm text-muted-foreground">
            No services configured.{" "}
            <Link href="/settings" className="text-primary underline-offset-4 hover:underline">
              Add services in Settings
            </Link>{" "}
            to monitor health and manage lifecycles.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {services.map((svc) => {
            const config = settingsServices.find((s) => s.name === svc.name);
            return (
              <ServiceCard
                key={svc.name}
                name={svc.name}
                url={svc.url}
                healthy={svc.healthy}
                responseMs={svc.responseMs}
                managed={config?.managed ?? false}
                startCommand={config?.startCommand}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
