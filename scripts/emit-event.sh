#!/bin/bash
# emit-event.sh — Append a lifecycle event to the workbench event log.
#
# Usage (from any Claude Code hook):
#   "$WORKBENCH_DIR/scripts/emit-event.sh" "event_name" "issue_number" &
#
# The trailing & ensures the hook returns immediately (<10ms overhead).
# Events are appended to data/events.jsonl in the workbench directory.
#
# Environment:
#   WORKBENCH_DIR  — path to the workbench repo (default: ~/dev/asborien/workbench)
#   WORKBENCH_PORT — dashboard port for instant SSE notification (default: 3301)

set -uo pipefail

EVENT="${1:-}"
ISSUE="${2:-}"
BRANCH=$(git branch --show-current 2>/dev/null || echo "")
TIMESTAMP=$(date -u +%Y-%m-%dT%H:%M:%SZ)

if [ -z "$EVENT" ]; then
  exit 0
fi

WORKBENCH_DIR="${WORKBENCH_DIR:-$HOME/dev/asborien/workbench}"
WORKBENCH_PORT="${WORKBENCH_PORT:-3301}"
DATA_DIR="$WORKBENCH_DIR/data"

# Ensure data directory exists
mkdir -p "$DATA_DIR"

# Append to JSONL (primary — always works)
echo "{\"ts\":\"$TIMESTAMP\",\"event\":\"$EVENT\",\"issue\":${ISSUE:-null},\"branch\":\"$BRANCH\"}" \
  >> "$DATA_DIR/events.jsonl"

# Notify dashboard server (secondary — fire and forget)
curl -sf -X POST "http://localhost:${WORKBENCH_PORT}/api/events" \
  -H "Content-Type: application/json" \
  -d "{\"event\":\"$EVENT\",\"issue\":${ISSUE:-null},\"branch\":\"$BRANCH\"}" \
  > /dev/null 2>&1 || true
