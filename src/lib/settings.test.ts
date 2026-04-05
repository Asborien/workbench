import { describe, it, expect, vi, beforeEach } from "vitest";
import { settingsSchema, defaultSettings, loadSettings, saveSettings } from "./settings";
import { readFile, writeFile, mkdir } from "fs/promises";

vi.mock("fs/promises");

const mockedReadFile = vi.mocked(readFile);
const mockedWriteFile = vi.mocked(writeFile);
const mockedMkdir = vi.mocked(mkdir);

describe("settingsSchema", () => {
  it("parses valid settings", () => {
    const result = settingsSchema.parse({
      name: "Test",
      project: { root: "/tmp/test" },
      network: {},
      services: [],
      markers: {},
      events: {},
      appearance: {},
    });
    expect(result.name).toBe("Test");
    expect(result.project.root).toBe("/tmp/test");
    expect(result.network.wslIp).toBe("localhost");
    expect(result.network.dashboardPort).toBe(3301);
  });

  it("applies defaults for missing optional fields", () => {
    const result = settingsSchema.parse({
      project: { root: "/tmp" },
      network: {},
      markers: {},
      events: {},
      appearance: {},
    });
    expect(result.name).toBe("My Project");
    expect(result.appearance.theme).toBe("system");
    expect(result.events.logFile).toBe("events.jsonl");
    expect(result.markers.markerDir).toBe(".claude");
  });

  it("rejects invalid service URLs", () => {
    expect(() =>
      settingsSchema.parse({
        project: { root: "/tmp" },
        services: [{ name: "test", url: "not-a-url", healthPath: "/" }],
      }),
    ).toThrow();
  });

  it("validates theme enum", () => {
    expect(() =>
      settingsSchema.parse({
        project: { root: "/tmp" },
        appearance: { theme: "neon" },
      }),
    ).toThrow();
  });
});

describe("defaultSettings", () => {
  it("has expected shape", () => {
    expect(defaultSettings.name).toBe("My Project");
    expect(defaultSettings.project.root).toBe("");
    expect(defaultSettings.services).toEqual([]);
    expect(defaultSettings.markers.definitions).toEqual([]);
  });
});

describe("loadSettings", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns parsed settings from file", async () => {
    const saved = {
      name: "Loaded",
      project: { root: "/dev/project", githubRepo: "org/repo", milestone: "" },
      network: { wslIp: "localhost", dashboardPort: 3301 },
      services: [],
      markers: { markerDir: ".claude", definitions: [] },
      events: { logFile: "events.jsonl" },
      appearance: { theme: "dark" },
    };
    mockedReadFile.mockResolvedValue(JSON.stringify(saved));

    const result = await loadSettings();
    expect(result.name).toBe("Loaded");
    expect(result.appearance.theme).toBe("dark");
  });

  it("returns defaults when file does not exist", async () => {
    mockedReadFile.mockRejectedValue(new Error("ENOENT"));

    const result = await loadSettings();
    expect(result).toEqual(defaultSettings);
  });

  it("returns defaults when file contains invalid JSON", async () => {
    mockedReadFile.mockResolvedValue("not json");

    const result = await loadSettings();
    expect(result).toEqual(defaultSettings);
  });
});

describe("saveSettings", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedMkdir.mockResolvedValue(undefined);
    mockedWriteFile.mockResolvedValue(undefined);
  });

  it("validates and writes settings to disk", async () => {
    await saveSettings(defaultSettings);
    expect(mockedMkdir).toHaveBeenCalled();
    expect(mockedWriteFile).toHaveBeenCalledWith(
      expect.stringContaining("settings.json"),
      expect.any(String),
      "utf-8",
    );
  });

  it("throws on invalid settings", async () => {
    await expect(
      saveSettings({ name: 123 } as unknown as typeof defaultSettings),
    ).rejects.toThrow();
  });
});
