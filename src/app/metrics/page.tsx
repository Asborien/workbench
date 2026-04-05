import { BarChart3 } from "lucide-react";

export default function MetricsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <BarChart3 className="h-5 w-5" />
        <h2 className="text-2xl font-semibold tracking-tight">Metrics & Velocity</h2>
      </div>
      <p className="text-muted-foreground">
        Cycle time charts, stage breakdown, estimate vs actual, and trends. Coming in Phase 4.
      </p>
    </div>
  );
}
