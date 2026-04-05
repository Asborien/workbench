"use client";

import { Separator } from "@/components/ui/separator";

interface ServiceDot {
  name: string;
  healthy: boolean;
}

interface StatusBarProps {
  services?: ServiceDot[];
  branch?: string;
  dirtyCount?: number;
  commitsAhead?: number;
}

export function StatusBar({
  services = [],
  branch = "",
  dirtyCount = 0,
  commitsAhead = 0,
}: StatusBarProps) {
  return (
    <div className="flex items-center gap-3 px-4 py-1.5 text-xs text-muted-foreground border-t bg-background">
      {/* Service dots */}
      <div className="flex items-center gap-2">
        {services.map((svc) => (
          <span key={svc.name} className="flex items-center gap-1">
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                svc.healthy ? "bg-green-400" : "bg-red-400"
              }`}
            />
            <span>{svc.name}</span>
          </span>
        ))}
      </div>

      {services.length > 0 && (
        <Separator orientation="vertical" className="h-3" />
      )}

      {/* Git state */}
      {branch && (
        <>
          <span className="font-mono truncate max-w-48">{branch}</span>
          {dirtyCount > 0 && (
            <span className="text-yellow-400">{dirtyCount}Δ</span>
          )}
          {commitsAhead > 0 && (
            <span className="text-blue-400">{commitsAhead}↑</span>
          )}
        </>
      )}

      <div className="ml-auto text-muted-foreground/60">
        {new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        })}
      </div>
    </div>
  );
}
