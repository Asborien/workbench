import { GitBranch } from "lucide-react";

export default function GitPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <GitBranch className="h-5 w-5" />
        <h2 className="text-2xl font-semibold tracking-tight">Git & Changes</h2>
      </div>
      <p className="text-muted-foreground">
        Branch info, file changes, diff viewer, and commit log. Coming in Phase 2.
      </p>
    </div>
  );
}
