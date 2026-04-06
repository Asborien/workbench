"use client";

import {
  GitPullRequest,
  ExternalLink,
  CheckCircle2,
  XCircle,
  Loader2,
  AlertTriangle,
  GitMerge,
  Eye,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { GitHubPRState } from "@/lib/dashboard-context";

interface PRDetailCardProps {
  pr: GitHubPRState;
}

export function PRDetailCard({ pr }: PRDetailCardProps) {
  const checksIcon =
    pr.checksStatus === "PASSING" ? (
      <CheckCircle2 className="size-3.5 text-emerald-400" />
    ) : pr.checksStatus === "FAILING" ? (
      <XCircle className="size-3.5 text-red-400" />
    ) : pr.checksStatus === "PENDING" ? (
      <Loader2 className="size-3.5 text-blue-400 animate-spin" />
    ) : null;

  const reviewIcon =
    pr.reviewDecision === "APPROVED" ? (
      <CheckCircle2 className="size-3.5 text-emerald-400" />
    ) : pr.reviewDecision === "CHANGES_REQUESTED" ? (
      <AlertTriangle className="size-3.5 text-yellow-400" />
    ) : pr.reviewDecision === "REVIEW_REQUIRED" ? (
      <Eye className="size-3.5 text-muted-foreground" />
    ) : null;

  const mergeableLabel =
    pr.mergeable === "CONFLICTING"
      ? "Conflicts"
      : pr.mergeable === "MERGEABLE"
        ? "No conflicts"
        : null;

  const borderColor =
    pr.state === "MERGED"
      ? "border-purple-500/30 bg-purple-500/5"
      : pr.checksStatus === "FAILING" || pr.mergeable === "CONFLICTING"
        ? "border-red-500/30 bg-red-500/5"
        : pr.reviewDecision === "APPROVED" && pr.checksStatus === "PASSING"
          ? "border-emerald-500/30 bg-emerald-500/5"
          : "border-blue-500/30 bg-blue-500/5";

  if (pr.state === "MERGED") {
    return (
      <Card className={borderColor}>
        <CardContent className="flex items-center gap-3 py-3">
          <GitMerge className="size-5 text-purple-400 shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium">PR #{pr.number} merged</p>
            <p className="text-xs text-muted-foreground truncate">{pr.title}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={borderColor}>
      <CardContent className="py-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <GitPullRequest className="size-5 text-blue-400 shrink-0 mt-0.5" />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <p className="text-sm font-medium">
                  PR #{pr.number}
                  {pr.draft && (
                    <Badge variant="outline" className="ml-2 text-[10px] px-1.5 py-0">
                      Draft
                    </Badge>
                  )}
                </p>
              </div>
              <p className="text-xs text-muted-foreground truncate mt-0.5">{pr.title}</p>

              {/* Status row */}
              <div className="flex items-center gap-4 mt-2 text-xs">
                {/* CI checks */}
                <span className="flex items-center gap-1.5">
                  {checksIcon}
                  <span className="text-muted-foreground">
                    {pr.checksStatus === "PASSING"
                      ? "CI passing"
                      : pr.checksStatus === "FAILING"
                        ? "CI failing"
                        : pr.checksStatus === "PENDING"
                          ? "CI running"
                          : "No checks"}
                  </span>
                </span>

                {/* Reviews */}
                <span className="flex items-center gap-1.5">
                  {reviewIcon}
                  <span className="text-muted-foreground">
                    {pr.reviewDecision === "APPROVED"
                      ? "Approved"
                      : pr.reviewDecision === "CHANGES_REQUESTED"
                        ? "Changes requested"
                        : pr.reviewDecision === "REVIEW_REQUIRED"
                          ? "Awaiting review"
                          : "No reviews"}
                  </span>
                </span>

                {/* Merge status */}
                {mergeableLabel && (
                  <span className="flex items-center gap-1.5">
                    {pr.mergeable === "CONFLICTING" ? (
                      <AlertTriangle className="size-3.5 text-red-400" />
                    ) : (
                      <CheckCircle2 className="size-3.5 text-emerald-400" />
                    )}
                    <span className="text-muted-foreground">{mergeableLabel}</span>
                  </span>
                )}

                {/* Diff size */}
                <span className="text-muted-foreground">
                  <span className="text-emerald-400">+{pr.additions}</span>{" "}
                  <span className="text-red-400">-{pr.deletions}</span>
                </span>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <Button
              size="sm"
              variant="outline"
              className="h-7 text-xs"
              onClick={() => window.open(pr.url, "_blank")}
            >
              View PR
              <ExternalLink className="ml-1 size-3" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
