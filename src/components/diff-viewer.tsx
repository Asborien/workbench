"use client";

import { useEffect, useState, useMemo } from "react";
import DOMPurify from "dompurify";
import { html } from "diff2html";
import { ColorSchemeType } from "diff2html/lib/types";
import "diff2html/bundles/css/diff2html.min.css";

interface DiffViewerProps {
  file?: string;
  staged?: boolean;
}

export function DiffViewer({ file, staged = false }: DiffViewerProps) {
  const [diff, setDiff] = useState<string>("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const abortController = new AbortController();
    const params = new URLSearchParams();
    if (file) params.set("file", file);
    if (staged) params.set("staged", "1");

    fetch(`/api/diff?${params}`, { signal: abortController.signal })
      .then((r) => r.text())
      .then((text) => {
        setDiff(text);
        setLoading(false);
      })
      .catch(() => {
        if (!abortController.signal.aborted) setLoading(false);
      });

    return () => abortController.abort();
  }, [file, staged]);

  const rendered = useMemo(() => {
    if (!diff) return "";
    return html(diff, {
      drawFileList: false,
      outputFormat: "line-by-line",
      matching: "lines",
      colorScheme: ColorSchemeType.DARK,
    });
  }, [diff]);

  if (loading) {
    return <div className="text-xs text-muted-foreground p-4">Loading diff...</div>;
  }

  if (!diff) {
    return <div className="text-xs text-muted-foreground p-4">No changes to display</div>;
  }

  return (
    <div
      className="diff-viewer overflow-auto text-xs [&_.d2h-wrapper]:bg-transparent [&_.d2h-file-header]:bg-muted/30 [&_.d2h-file-header]:text-foreground [&_.d2h-code-line-ctn]:bg-transparent [&_.d2h-code-line]:bg-transparent [&_.d2h-ins]:bg-green-500/10 [&_.d2h-del]:bg-red-500/10 [&_.d2h-info]:bg-blue-500/10 [&_.d2h-code-line-prefix]:select-none [&_.d2h-file-diff]:border-border [&_td]:border-border/30 [&_.d2h-diff-table]:font-mono"
      dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(rendered) }}
    />
  );
}
