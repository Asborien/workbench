import { MonitorDot } from "lucide-react";

export default function ServicesPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <MonitorDot className="h-5 w-5" />
        <h2 className="text-2xl font-semibold tracking-tight">Services</h2>
      </div>
      <p className="text-muted-foreground">
        Embedded Storybook, app preview, GitHub board, and more. Coming in Phase 5.
      </p>
    </div>
  );
}
