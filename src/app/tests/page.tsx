import { TestTube2 } from "lucide-react";

export default function TestsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <TestTube2 className="h-5 w-5" />
        <h2 className="text-2xl font-semibold tracking-tight">Tests & CI</h2>
      </div>
      <p className="text-muted-foreground">
        Live test watcher output, CI gate status, and failure details. Coming in Phase 3.
      </p>
    </div>
  );
}
