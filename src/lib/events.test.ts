import { describe, it, expect, vi, beforeEach } from "vitest";
import { appendEvent, readEvents, isValidEvent } from "./events";
import { readFile, appendFile, mkdir } from "fs/promises";

vi.mock("fs/promises");

const mockedReadFile = vi.mocked(readFile);
const mockedAppendFile = vi.mocked(appendFile);
const mockedMkdir = vi.mocked(mkdir);

describe("isValidEvent", () => {
  it("returns true for valid events", () => {
    expect(isValidEvent("session_start")).toBe(true);
    expect(isValidEvent("commit")).toBe(true);
    expect(isValidEvent("merge")).toBe(true);
    expect(isValidEvent("pr_create")).toBe(true);
  });

  it("returns false for invalid events", () => {
    expect(isValidEvent("invalid")).toBe(false);
    expect(isValidEvent("")).toBe(false);
    expect(isValidEvent("SESSION_START")).toBe(false);
  });
});

describe("readEvents", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("parses JSONL file into events", async () => {
    const lines = [
      JSON.stringify({ ts: "2026-01-01T00:00:00Z", event: "session_start" }),
      JSON.stringify({ ts: "2026-01-01T00:05:00Z", event: "commit", issue: 42 }),
    ].join("\n");

    mockedReadFile.mockResolvedValue(lines);

    const events = await readEvents();
    expect(events).toHaveLength(2);
    expect(events[0].event).toBe("session_start");
    expect(events[1].issue).toBe(42);
  });

  it("returns empty array when file does not exist", async () => {
    mockedReadFile.mockRejectedValue(new Error("ENOENT"));
    const events = await readEvents();
    expect(events).toEqual([]);
  });

  it("handles empty file", async () => {
    mockedReadFile.mockResolvedValue("");
    const events = await readEvents();
    expect(events).toEqual([]);
  });

  it("skips blank lines", async () => {
    const lines = [
      JSON.stringify({ ts: "2026-01-01T00:00:00Z", event: "commit" }),
      "",
      JSON.stringify({ ts: "2026-01-01T00:01:00Z", event: "push" }),
    ].join("\n");

    mockedReadFile.mockResolvedValue(lines);
    const events = await readEvents();
    expect(events).toHaveLength(2);
  });
});

describe("appendEvent", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedMkdir.mockResolvedValue(undefined);
    mockedAppendFile.mockResolvedValue(undefined);
  });

  it("appends event as JSON line", async () => {
    await appendEvent({ ts: "2026-01-01T00:00:00Z", event: "commit" });

    expect(mockedMkdir).toHaveBeenCalled();
    expect(mockedAppendFile).toHaveBeenCalledWith(
      expect.stringContaining("events.jsonl"),
      expect.stringContaining('"event":"commit"'),
      "utf-8",
    );
  });

  it("adds timestamp if missing", async () => {
    await appendEvent({ ts: "", event: "push" });

    const written = mockedAppendFile.mock.calls[0][1] as string;
    const parsed = JSON.parse(written.trim());
    expect(parsed.ts).toBeTruthy();
    expect(parsed.ts).not.toBe("");
  });
});
