"use client";

import {
  ArrowDownIcon,
  ArrowUpIcon,
  EyeIcon,
  EyeOffIcon,
  LayoutDashboardIcon,
  SettingsIcon,
} from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";

interface Widget {
  id: string;
  name: string;
  description: string;
  size: "1x1" | "2x1" | "Full Width";
  enabled: boolean;
  category: string;
}

const initialWidgets: Widget[] = [
  {
    id: "revenue",
    name: "Revenue Chart",
    description: "Monthly revenue trends with year-over-year comparison",
    size: "2x1",
    enabled: true,
    category: "Analytics",
  },
  {
    id: "users",
    name: "Active Users",
    description: "Real-time active user count and session duration",
    size: "1x1",
    enabled: true,
    category: "Analytics",
  },
  {
    id: "orders",
    name: "Recent Orders",
    description: "Latest orders with status and fulfillment tracking",
    size: "Full Width",
    enabled: true,
    category: "Sales",
  },
  {
    id: "health",
    name: "System Health",
    description: "Server uptime, response time, and error rates",
    size: "2x1",
    enabled: false,
    category: "Operations",
  },
  {
    id: "tasks",
    name: "Task Overview",
    description: "Pending tasks, deadlines, and team assignments",
    size: "1x1",
    enabled: true,
    category: "Productivity",
  },
  {
    id: "notifications",
    name: "Recent Notifications",
    description: "System alerts and user activity notifications",
    size: "1x1",
    enabled: false,
    category: "System",
  },
  {
    id: "conversion",
    name: "Conversion Funnel",
    description: "User journey stages with drop-off analysis",
    size: "Full Width",
    enabled: true,
    category: "Analytics",
  },
  {
    id: "support",
    name: "Support Tickets",
    description: "Open tickets by priority and average response time",
    size: "2x1",
    enabled: false,
    category: "Support",
  },
];

const sizeColors = {
  "1x1": "bg-blue-500/10 text-blue-700",
  "2x1": "bg-purple-500/10 text-purple-700",
  "Full Width": "bg-emerald-500/10 text-emerald-700",
};

export default function CrudDashboardWidgets() {
  const [widgets, setWidgets] = useState<Widget[]>(initialWidgets);

  const toggleWidget = (id: string) => {
    setWidgets((prev) => prev.map((w) => (w.id === id ? { ...w, enabled: !w.enabled } : w)));
  };

  const moveWidget = (index: number, direction: "up" | "down") => {
    const newIndex = direction === "up" ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= widgets.length) return;

    const newWidgets = [...widgets];
    [newWidgets[index], newWidgets[newIndex]] = [newWidgets[newIndex], newWidgets[index]];
    setWidgets(newWidgets);
  };

  const enabledCount = widgets.filter((w) => w.enabled).length;

  return (
    <section className="mx-auto w-full max-w-4xl p-4">
      <div className="overflow-hidden rounded-lg border bg-card">
        <div className="border-b px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <LayoutDashboardIcon className="size-4 text-muted-foreground" />
              <span className="text-sm font-medium">Dashboard Widgets</span>
            </div>
            <Button variant="outline" size="sm" className="h-7 gap-1.5 text-xs">
              <SettingsIcon className="size-3.5" />
              Settings
            </Button>
          </div>
        </div>

        <div className="border-b px-4 py-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">
                {enabledCount} of {widgets.length} widgets enabled
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Drag to reorder, toggle to show or hide
              </p>
            </div>
            <Button variant="ghost" size="sm" className="h-7 text-xs">
              Reset to Default
            </Button>
          </div>
        </div>

        <div>
          {widgets.map((widget, index) => (
            <div
              key={widget.id}
              className={`flex items-center gap-3 px-4 py-3 ${
                index !== widgets.length - 1 ? "border-b" : ""
              } ${!widget.enabled ? "opacity-60" : ""}`}
            >
              <div className="flex shrink-0 flex-col gap-1">
                <button
                  type="button"
                  onClick={() => moveWidget(index, "up")}
                  disabled={index === 0}
                  className="rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-30"
                  aria-label="Move up"
                >
                  <ArrowUpIcon className="size-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => moveWidget(index, "down")}
                  disabled={index === widgets.length - 1}
                  className="rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-30"
                  aria-label="Move down"
                >
                  <ArrowDownIcon className="size-3.5" />
                </button>
              </div>

              <div className="min-w-0 flex-1">
                <div className="mb-1 flex items-center gap-2">
                  <span className="text-sm font-medium">{widget.name}</span>
                  <Badge
                    variant="outline"
                    className={`h-5 rounded-md px-1.5 text-xs ${sizeColors[widget.size]}`}
                  >
                    {widget.size}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">{widget.description}</p>
                <div className="mt-1 flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">{widget.category}</span>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {widget.enabled ? (
                  <EyeIcon className="size-4 text-muted-foreground" />
                ) : (
                  <EyeOffIcon className="size-4 text-muted-foreground" />
                )}
                <Switch checked={widget.enabled} onCheckedChange={() => toggleWidget(widget.id)} />
              </div>
            </div>
          ))}
        </div>

        <div className="border-t px-4 py-3">
          <div className="flex items-center justify-between">
            <p className="text-xs text-muted-foreground">Changes are saved automatically</p>
            <Button size="sm" className="h-7 text-xs">
              Apply Changes
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
