# CLAUDE.md — Workbench

Developer workbench: a browser-based dashboard for Claude Code development workflows.

---

## What this is

A standalone Next.js app that runs at `localhost:3301` alongside any Claude Code project. It reads from the project's filesystem (git state, marker files, plans) and displays a unified development dashboard: workflow pipeline, git changes, test output, CI status, embedded services, and velocity metrics.

**This is a general-purpose tool.** It works with any project that uses Claude Code hooks and marker files. Project-specific configuration is handled through the settings UI and importable presets.

---

## Tech stack

| Layer           | Tech                                  |
| --------------- | ------------------------------------- |
| Language        | TypeScript (strict mode)              |
| Framework       | Next.js 16 (App Router)               |
| UI              | shadcn/ui + Base UI + Tailwind CSS    |
| Charts          | Recharts                              |
| Icons           | Lucide                                |
| Real-time       | Server-Sent Events via Route Handlers |
| Data            | Local JSONL files (no database)       |
| Process mgmt    | Node.js child_process                 |
| Package manager | pnpm via corepack                     |
| Node.js         | 24 LTS                                |

---

## Key conventions

- **Imports:** `@/` alias for `src/`
- **Styling:** Tailwind CSS only — no CSS modules, no styled-components
- **Components:** shadcn/ui for all standard UI. Custom components only for workbench-specific visualization (pipeline strip, diff viewer, metric charts).
- **API routes:** Next.js Route Handlers in `app/api/`
- **No database.** All state is read from the filesystem or stored in local JSONL/JSON files in `data/`.
- **No secrets in the repo.** This is a public repo. Project-specific URLs, paths, and config live in `data/settings.json` which is gitignored.
- **Settings are user-configurable.** Every value the workbench needs (project path, service ports, GitHub repo, WSL IP) is set through the Settings UI and stored locally.

---

## Running the project

```bash
pnpm install
pnpm dev          # Dev server at port 3301
pnpm typecheck    # Type check
pnpm lint         # ESLint
```

---

## Architecture

```
Browser (localhost:3301)
├── Overview    — pipeline strip, current issue, service health, next action
├── Git         — branch, diff viewer, commit log
├── Tests       — live test watcher output via SSE, CI gate status
├── Services    — tabbed iframes (Storybook, app, GitHub board, etc.)
├── Metrics     — velocity charts, cycle time, estimate vs actual
└── Settings    — full config UI, import/export presets
```

### Collectors

Each collector in `src/lib/collectors/` gathers one slice of state:

| Collector     | Source                    | TTL | Returns                                           |
| ------------- | ------------------------- | --- | ------------------------------------------------- |
| `git.ts`      | `.git/` via child_process | 5s  | branch, dirty files, ahead/behind, recent commits |
| `markers.ts`  | `.claude/` file stats     | 5s  | marker existence, age, TTL remaining              |
| `services.ts` | HTTP health checks        | 10s | up/down for each configured service               |
| `ci.ts`       | `gh` CLI                  | 30s | latest runs, gate breakdown, failures             |
| `github.ts`   | `gh` CLI                  | 60s | current issue, open PR, board status              |

### Settings system

- Full form UI for every config value
- Export/import JSON for portability
- Bundled presets in `presets/`
- Schema validated with Zod in `src/lib/settings.ts`

### Event system (velocity)

Hooks emit events to `data/events.jsonl`. Dashboard computes cycle time, stage durations, estimate vs actual, trends.

---

## Project structure

```
src/
├── app/
│   ├── layout.tsx          # Root layout — sidebar, pipeline strip, status bar
│   ├── page.tsx            # Overview panel
│   ├── git/page.tsx        # Git + changes
│   ├── tests/page.tsx      # Tests + CI
│   ├── services/page.tsx   # Embedded services
│   ├── metrics/page.tsx    # Velocity charts
│   ├── settings/page.tsx   # Settings UI
│   └── api/                # Route handlers
├── components/
│   ├── ui/                 # shadcn components
│   ├── pipeline-strip.tsx  # Workflow stage visualization
│   ├── status-bar.tsx      # Bottom status bar
│   ├── diff-viewer.tsx     # Git diff renderer
│   ├── service-embed.tsx   # Iframe with health check
│   └── metric-charts.tsx   # Recharts velocity charts
├── lib/
│   ├── collectors/         # Data collection modules
│   ├── events.ts           # JSONL read/write
│   ├── metrics.ts          # Velocity computation
│   ├── settings.ts         # Settings schema + read/write
│   └── wsl.ts              # WSL IP detection
└── hooks/
    └── use-sse.ts          # React hook for SSE consumption
```

---

## No project-specific information

This is a public repo. Never commit:

- Project URLs, API keys, or secrets
- Organization names or team member details
- Issue numbers or milestone names
- Any information specific to a particular project

Project-specific values belong in `data/settings.json` (gitignored) or importable presets stored locally.
