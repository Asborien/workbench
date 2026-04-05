"use client";

import { useState } from "react";
import {
  GitBranch,
  FileEdit,
  FilePlus,
  FileX,
  FileQuestion,
  Clock,
  ChevronDown,
  ChevronRight,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { DiffViewer } from "@/components/diff-viewer";
import { useDashboard } from "@/lib/dashboard-context";

const statusIcons: Record<string, typeof FileEdit> = {
  M: FileEdit,
  A: FilePlus,
  D: FileX,
  "?": FileQuestion,
};

const statusColors: Record<string, string> = {
  M: "text-yellow-400",
  A: "text-green-400",
  D: "text-red-400",
  "?": "text-muted-foreground",
};

function parseFileStatus(line: string): { status: string; path: string } {
  const status = line.slice(0, 2).trim() || "?";
  const path = line.slice(2).trim();
  return { status: status.charAt(0), path };
}

export default function GitPage() {
  const { state } = useDashboard();
  const [selectedFile, setSelectedFile] = useState<string | null>(null);
  const [showAllCommits, setShowAllCommits] = useState(false);

  const git = state?.git;
  const files = (git?.dirtyFiles ?? []).map(parseFileStatus);
  const commits = git?.recentCommits ?? [];
  const visibleCommits = showAllCommits ? commits : commits.slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-2">
        <GitBranch className="h-5 w-5" />
        <h2 className="text-2xl font-semibold tracking-tight">
          Git & Changes
        </h2>
      </div>

      {!git ? (
        <p className="text-muted-foreground">No git data available</p>
      ) : (
        <>
          {/* Branch + stats */}
          <div className="flex flex-wrap items-center gap-3">
            <Badge variant="outline" className="font-mono text-sm px-3 py-1">
              {git.branch}
            </Badge>
            {git.issueNumber && (
              <Badge variant="outline" className="text-blue-400 border-blue-500/50">
                #{git.issueNumber}
              </Badge>
            )}
            {git.commitsAhead > 0 && (
              <Badge variant="outline" className="text-blue-400 border-blue-500/50">
                {git.commitsAhead} ahead
              </Badge>
            )}
            {git.commitsBehind > 0 && (
              <Badge variant="outline" className="text-orange-400 border-orange-500/50">
                {git.commitsBehind} behind
              </Badge>
            )}
          </div>

          <div className="grid gap-4 lg:grid-cols-[280px_1fr]">
            {/* File list */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">
                  Changed Files ({files.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <ScrollArea className="max-h-[500px]">
                  {files.length === 0 ? (
                    <p className="text-xs text-muted-foreground p-4">
                      Working tree clean
                    </p>
                  ) : (
                    <div className="divide-y divide-border/50">
                      {files.map((f) => {
                        const Icon = statusIcons[f.status] ?? FileQuestion;
                        const color = statusColors[f.status] ?? "text-muted-foreground";
                        const isSelected = selectedFile === f.path;
                        return (
                          <button
                            key={f.path}
                            onClick={() =>
                              setSelectedFile(isSelected ? null : f.path)
                            }
                            className={`flex items-center gap-2 w-full px-4 py-2 text-left text-xs hover:bg-accent/50 transition-colors ${
                              isSelected ? "bg-accent" : ""
                            }`}
                          >
                            <Icon className={`h-3.5 w-3.5 shrink-0 ${color}`} />
                            <span className="font-mono truncate">{f.path}</span>
                            <span className={`ml-auto text-[10px] shrink-0 ${color}`}>
                              {f.status}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </ScrollArea>
              </CardContent>
            </Card>

            {/* Diff viewer */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium font-mono">
                  {selectedFile ?? "All Changes"}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <ScrollArea className="max-h-[500px]">
                  <DiffViewer file={selectedFile ?? undefined} />
                </ScrollArea>
              </CardContent>
            </Card>
          </div>

          {/* Commit log */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Clock className="h-4 w-4" />
                Recent Commits
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-1">
                {visibleCommits.map((c) => (
                  <div
                    key={c.hash}
                    className="flex items-baseline gap-3 text-sm py-1"
                  >
                    <span className="font-mono text-xs text-muted-foreground shrink-0 w-16">
                      {c.hash.slice(0, 7)}
                    </span>
                    <span className="truncate min-w-0">{c.message}</span>
                    <span className="text-xs text-muted-foreground/60 shrink-0 ml-auto">
                      {c.time}
                    </span>
                  </div>
                ))}
              </div>
              {commits.length > 5 && (
                <button
                  onClick={() => setShowAllCommits(!showAllCommits)}
                  className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground mt-2 transition-colors"
                >
                  {showAllCommits ? (
                    <>
                      <ChevronDown className="h-3 w-3" /> Show less
                    </>
                  ) : (
                    <>
                      <ChevronRight className="h-3 w-3" /> Show all{" "}
                      {commits.length} commits
                    </>
                  )}
                </button>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
