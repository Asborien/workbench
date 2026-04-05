"use client";

import { GitBranch, ExternalLink, Milestone, Hash } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { GitHubIssueState, GitHubMilestoneState, GitState } from "@/lib/dashboard-context";

interface IssueFocusProps {
  issueNumber: number | null;
  branch: string | null;
  githubIssue: GitHubIssueState | null;
  milestone: GitHubMilestoneState | null;
  githubRepo: string;
  git: GitState | null;
}

export function IssueFocus({
  issueNumber,
  branch,
  githubIssue,
  milestone,
  githubRepo,
  git,
}: IssueFocusProps) {
  if (!issueNumber) {
    return (
      <div className="rounded-lg border border-dashed p-6 text-center">
        <p className="text-sm text-muted-foreground">
          No issue branch detected. Check out a branch named with an issue number (e.g.,{" "}
          <code className="text-xs bg-muted px-1 py-0.5 rounded">42-feature-name</code>).
        </p>
      </div>
    );
  }

  const issueUrl = githubRepo ? `https://github.com/${githubRepo}/issues/${issueNumber}` : null;

  return (
    <div className="rounded-lg border bg-card p-4">
      <div className="flex items-start justify-between gap-3">
        {/* Left: Issue info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <Hash className="size-4 text-muted-foreground shrink-0" />
            <span className="text-lg font-bold tabular-nums">{issueNumber}</span>
            {githubIssue && (
              <span className="text-sm text-muted-foreground truncate">{githubIssue.title}</span>
            )}
            {issueUrl && (
              <a
                href={issueUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-foreground transition-colors shrink-0"
              >
                <ExternalLink className="size-3.5" />
              </a>
            )}
          </div>

          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            {branch && (
              <span className="flex items-center gap-1 font-mono">
                <GitBranch className="size-3" />
                {branch}
              </span>
            )}
            {githubIssue?.labels && githubIssue.labels.length > 0 && (
              <div className="flex items-center gap-1">
                {githubIssue.labels.slice(0, 3).map((label) => (
                  <Badge key={label} variant="outline" className="text-[10px] px-1.5 py-0">
                    {label}
                  </Badge>
                ))}
              </div>
            )}
            {git && (
              <span className="flex items-center gap-1.5">
                {git.dirtyCount > 0 && (
                  <Badge
                    variant="outline"
                    className="text-[10px] px-1.5 py-0 text-yellow-500 border-yellow-500/30"
                  >
                    {git.dirtyCount} changed
                  </Badge>
                )}
                {git.commitsAhead > 0 && (
                  <Badge
                    variant="outline"
                    className="text-[10px] px-1.5 py-0 text-blue-500 border-blue-500/30"
                  >
                    {git.commitsAhead} ahead
                  </Badge>
                )}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Milestone progress */}
      {milestone && (
        <div className="mt-3 pt-3 border-t">
          <div className="flex items-center justify-between mb-1.5">
            <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Milestone className="size-3" />
              {milestone.title}
            </span>
            <span className="text-xs font-mono text-muted-foreground">
              {milestone.closedIssues}/{milestone.totalIssues} ({milestone.progressPercent}%)
            </span>
          </div>
          <div className="h-1.5 rounded-full bg-muted overflow-hidden">
            <div
              className="h-full rounded-full bg-primary transition-all duration-500"
              style={{ width: `${milestone.progressPercent}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
