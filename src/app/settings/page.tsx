"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Settings as SettingsIcon,
  Download,
  Upload,
  Plus,
  Trash2,
  FolderOpen,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import type { Settings } from "@/lib/settings";

export default function SettingsPage() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then(setSettings);
  }, []);

  const save = useCallback(async () => {
    if (!settings) return;
    setSaving(true);
    const res = await fetch("/api/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    setSaving(false);
    if (res.ok) {
      toast.success("Settings saved");
    } else {
      const body = await res.json();
      toast.error(`Error: ${body.error}`);
    }
  }, [settings]);

  function exportSettings() {
    if (!settings) return;
    const blob = new Blob([JSON.stringify(settings, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "workbench-config.json";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Config exported");
  }

  function importSettings() {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json";
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const text = await file.text();
      try {
        const imported = JSON.parse(text);
        setSettings(imported);
        toast.info("Config loaded — click Save to apply");
      } catch {
        toast.error("Invalid JSON file");
      }
    };
    input.click();
  }

  function loadPreset() {
    fetch("/presets/si.json")
      .then((r) => r.json())
      .then((preset) => {
        setSettings(preset);
        toast.info("SI preset loaded — click Save to apply");
      })
      .catch(() => toast.error("Could not load preset"));
  }

  if (!settings) {
    return <p className="text-muted-foreground p-4">Loading settings...</p>;
  }

  const update = (fn: (s: Settings) => Settings) =>
    setSettings((prev) => (prev ? fn(prev) : prev));

  return (
    <div className="mx-auto w-full max-w-2xl space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <SettingsIcon className="h-5 w-5" />
          <h2 className="text-2xl font-semibold tracking-tight">Settings</h2>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={loadPreset}>
            <FolderOpen className="h-3 w-3 mr-1" />
            SI Preset
          </Button>
          <Button variant="outline" size="sm" onClick={importSettings}>
            <Upload className="h-3 w-3 mr-1" />
            Import
          </Button>
          <Button variant="outline" size="sm" onClick={exportSettings}>
            <Download className="h-3 w-3 mr-1" />
            Export
          </Button>
        </div>
      </div>

      {/* Tabbed settings */}
      <div className="overflow-hidden rounded-lg border bg-card">
        <div className="border-b px-6 py-5">
          <h3 className="text-sm font-medium">Configuration</h3>
          <p className="mt-1 text-xs text-muted-foreground">
            Manage your workbench settings and project configuration
          </p>
        </div>

        <div className="px-6 py-5">
          <Tabs className="space-y-5" defaultValue="project">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="project">Project</TabsTrigger>
              <TabsTrigger value="services">Services</TabsTrigger>
              <TabsTrigger value="markers">Markers</TabsTrigger>
              <TabsTrigger value="appearance">Appearance</TabsTrigger>
            </TabsList>

            {/* Project Tab */}
            <TabsContent value="project">
              <div className="space-y-5">
                <Field
                  label="Display Name"
                  value={settings.name}
                  onChange={(v) => update((s) => ({ ...s, name: v }))}
                />
                <Field
                  label="Project Root"
                  value={settings.project.root}
                  onChange={(v) =>
                    update((s) => ({
                      ...s,
                      project: { ...s.project, root: v },
                    }))
                  }
                  placeholder="/home/user/dev/my-project"
                />
                <Field
                  label="GitHub Repo (owner/repo)"
                  value={settings.project.githubRepo}
                  onChange={(v) =>
                    update((s) => ({
                      ...s,
                      project: { ...s.project, githubRepo: v },
                    }))
                  }
                  placeholder="owner/repo"
                />
                <Field
                  label="Milestone"
                  value={settings.project.milestone}
                  onChange={(v) =>
                    update((s) => ({
                      ...s,
                      project: { ...s.project, milestone: v },
                    }))
                  }
                />

                <Separator />

                <div className="grid gap-4 sm:grid-cols-2">
                  <Field
                    label="WSL IP"
                    value={settings.network.wslIp}
                    onChange={(v) =>
                      update((s) => ({
                        ...s,
                        network: { ...s.network, wslIp: v },
                      }))
                    }
                  />
                  <Field
                    label="Dashboard Port"
                    value={String(settings.network.dashboardPort)}
                    onChange={(v) =>
                      update((s) => ({
                        ...s,
                        network: {
                          ...s.network,
                          dashboardPort: parseInt(v, 10) || 3301,
                        },
                      }))
                    }
                  />
                </div>

                <Button className="w-full" onClick={save} disabled={saving}>
                  {saving ? "Saving..." : "Save Changes"}
                </Button>
              </div>
            </TabsContent>

            {/* Services Tab */}
            <TabsContent value="services">
              <div className="space-y-4">
                {settings.services.map((svc, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-3 rounded-md border p-3"
                  >
                    <div className="flex-1 grid gap-3 sm:grid-cols-3">
                      <Field
                        label="Name"
                        value={svc.name}
                        onChange={(v) =>
                          update((s) => ({
                            ...s,
                            services: s.services.map((x, j) =>
                              j === i ? { ...x, name: v } : x
                            ),
                          }))
                        }
                      />
                      <Field
                        label="URL"
                        value={svc.url}
                        onChange={(v) =>
                          update((s) => ({
                            ...s,
                            services: s.services.map((x, j) =>
                              j === i ? { ...x, url: v } : x
                            ),
                          }))
                        }
                      />
                      <Field
                        label="Health Path"
                        value={svc.healthPath}
                        onChange={(v) =>
                          update((s) => ({
                            ...s,
                            services: s.services.map((x, j) =>
                              j === i ? { ...x, healthPath: v } : x
                            ),
                          }))
                        }
                      />
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="mt-5 text-destructive"
                      onClick={() =>
                        update((s) => ({
                          ...s,
                          services: s.services.filter((_, j) => j !== i),
                        }))
                      }
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                ))}

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    update((s) => ({
                      ...s,
                      services: [
                        ...s.services,
                        { name: "", url: "http://localhost:", healthPath: "/" },
                      ],
                    }))
                  }
                >
                  <Plus className="h-3.5 w-3.5 mr-1" />
                  Add Service
                </Button>

                <Button className="w-full" onClick={save} disabled={saving}>
                  {saving ? "Saving..." : "Save Changes"}
                </Button>
              </div>
            </TabsContent>

            {/* Markers Tab */}
            <TabsContent value="markers">
              <div className="space-y-4">
                <Field
                  label="Marker Directory"
                  value={settings.markers.markerDir}
                  onChange={(v) =>
                    update((s) => ({
                      ...s,
                      markers: { ...s.markers, markerDir: v },
                    }))
                  }
                />

                <Separator />

                {settings.markers.definitions.map((def, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-3 rounded-md border p-3"
                  >
                    <div className="flex-1 grid gap-3 sm:grid-cols-3">
                      <Field
                        label="Name"
                        value={def.name}
                        onChange={(v) =>
                          update((s) => ({
                            ...s,
                            markers: {
                              ...s.markers,
                              definitions: s.markers.definitions.map((x, j) =>
                                j === i ? { ...x, name: v } : x
                              ),
                            },
                          }))
                        }
                      />
                      <Field
                        label="File"
                        value={def.file}
                        onChange={(v) =>
                          update((s) => ({
                            ...s,
                            markers: {
                              ...s.markers,
                              definitions: s.markers.definitions.map((x, j) =>
                                j === i ? { ...x, file: v } : x
                              ),
                            },
                          }))
                        }
                      />
                      <Field
                        label="TTL (minutes)"
                        value={String(def.ttlMinutes)}
                        onChange={(v) =>
                          update((s) => ({
                            ...s,
                            markers: {
                              ...s.markers,
                              definitions: s.markers.definitions.map((x, j) =>
                                j === i
                                  ? { ...x, ttlMinutes: parseInt(v, 10) || 30 }
                                  : x
                              ),
                            },
                          }))
                        }
                      />
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="mt-5 text-destructive"
                      onClick={() =>
                        update((s) => ({
                          ...s,
                          markers: {
                            ...s.markers,
                            definitions: s.markers.definitions.filter(
                              (_, j) => j !== i
                            ),
                          },
                        }))
                      }
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                ))}

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    update((s) => ({
                      ...s,
                      markers: {
                        ...s.markers,
                        definitions: [
                          ...s.markers.definitions,
                          { name: "", file: "", ttlMinutes: 30 },
                        ],
                      },
                    }))
                  }
                >
                  <Plus className="h-3.5 w-3.5 mr-1" />
                  Add Marker
                </Button>

                <Button className="w-full" onClick={save} disabled={saving}>
                  {saving ? "Saving..." : "Save Changes"}
                </Button>
              </div>
            </TabsContent>

            {/* Appearance Tab */}
            <TabsContent value="appearance">
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <span className="text-xs font-medium text-muted-foreground">
                    Theme
                  </span>
                  <Select
                    value={settings.appearance.theme}
                    onValueChange={(v) =>
                      update((s) => ({
                        ...s,
                        appearance: {
                          ...s.appearance,
                          theme: v as "light" | "dark" | "system",
                        },
                      }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="light">Light</SelectItem>
                      <SelectItem value="dark">Dark</SelectItem>
                      <SelectItem value="system">System</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center justify-between rounded-md px-1 py-3">
                  <div>
                    <span className="text-sm font-medium">
                      Compact Pipeline Strip
                    </span>
                    <p className="text-xs text-muted-foreground">
                      Show abbreviated stage labels in the header
                    </p>
                  </div>
                  <Switch disabled />
                </div>

                <div className="flex items-center justify-between rounded-md px-1 py-3">
                  <div>
                    <span className="text-sm font-medium">
                      Auto-refresh Interval
                    </span>
                    <p className="text-xs text-muted-foreground">
                      How often to poll for state changes (default: 5s)
                    </p>
                  </div>
                  <Badge variant="outline">5s</Badge>
                </div>

                <Button className="w-full" onClick={save} disabled={saving}>
                  {saving ? "Saving..." : "Save Changes"}
                </Button>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <div className="space-y-1.5">
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="font-mono text-sm"
      />
    </div>
  );
}
