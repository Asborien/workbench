"use client";

import { useEffect, useState } from "react";
import { Settings as SettingsIcon, Download, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { Settings } from "@/lib/settings";

export default function SettingsPage() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then(setSettings);
  }, []);

  async function save() {
    if (!settings) return;
    setSaving(true);
    setMessage(null);
    const res = await fetch("/api/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    setSaving(false);
    if (res.ok) {
      setMessage("Settings saved");
    } else {
      const body = await res.json();
      setMessage(`Error: ${body.error}`);
    }
  }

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
        setMessage("Config loaded — click Save to apply");
      } catch {
        setMessage("Invalid JSON file");
      }
    };
    input.click();
  }

  if (!settings) {
    return <p className="text-muted-foreground">Loading settings...</p>;
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <SettingsIcon className="h-5 w-5" />
          <h2 className="text-2xl font-semibold tracking-tight">Settings</h2>
        </div>
        <div className="flex gap-2">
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

      {/* Project */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Project</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Field
            label="Display Name"
            value={settings.name}
            onChange={(v) => setSettings({ ...settings, name: v })}
          />
          <Field
            label="Project Root (absolute path)"
            value={settings.project.root}
            onChange={(v) =>
              setSettings({
                ...settings,
                project: { ...settings.project, root: v },
              })
            }
            placeholder="/home/user/dev/my-project"
          />
          <Field
            label="GitHub Repo (owner/repo)"
            value={settings.project.githubRepo}
            onChange={(v) =>
              setSettings({
                ...settings,
                project: { ...settings.project, githubRepo: v },
              })
            }
            placeholder="owner/repo"
          />
          <Field
            label="Milestone"
            value={settings.project.milestone}
            onChange={(v) =>
              setSettings({
                ...settings,
                project: { ...settings.project, milestone: v },
              })
            }
          />
        </CardContent>
      </Card>

      {/* Network */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Network</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Field
            label="WSL IP (or localhost)"
            value={settings.network.wslIp}
            onChange={(v) =>
              setSettings({
                ...settings,
                network: { ...settings.network, wslIp: v },
              })
            }
          />
          <Field
            label="Dashboard Port"
            value={String(settings.network.dashboardPort)}
            onChange={(v) =>
              setSettings({
                ...settings,
                network: {
                  ...settings.network,
                  dashboardPort: parseInt(v, 10) || 3301,
                },
              })
            }
          />
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex items-center gap-4">
        <Button onClick={save} disabled={saving}>
          {saving ? "Saving..." : "Save Settings"}
        </Button>
        {message && (
          <span className="text-sm text-muted-foreground">{message}</span>
        )}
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
    <div className="space-y-1">
      <label className="text-xs text-muted-foreground">{label}</label>
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="font-mono text-sm"
      />
    </div>
  );
}
