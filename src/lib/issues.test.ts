import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  loadIssues,
  getActiveIssue,
  getParkedIssues,
  activateIssue,
  parkIssue,
  removeIssue,
  updateIssueGates,
} from "./issues";
import type { IssueContext } from "./issues";
import { readFile, writeFile, mkdir } from "fs/promises";

vi.mock("fs/promises");

const mockedReadFile = vi.mocked(readFile);
const mockedWriteFile = vi.mocked(writeFile);
const mockedMkdir = vi.mocked(mkdir);

const makeIssue = (overrides: Partial<IssueContext> = {}): IssueContext => ({
  issue: 1,
  branch: "1-test",
  status: "active",
  activatedAt: "2026-01-01T00:00:00Z",
  gates: {},
  ...overrides,
});

function setupIssues(issues: IssueContext[]) {
  mockedReadFile.mockResolvedValue(JSON.stringify(issues));
  mockedMkdir.mockResolvedValue(undefined);
  mockedWriteFile.mockResolvedValue(undefined);
}

describe("loadIssues", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns issues from file", async () => {
    const issues = [makeIssue()];
    mockedReadFile.mockResolvedValue(JSON.stringify(issues));

    const result = await loadIssues();
    expect(result).toHaveLength(1);
    expect(result[0].issue).toBe(1);
  });

  it("returns empty array when file missing", async () => {
    mockedReadFile.mockRejectedValue(new Error("ENOENT"));
    const result = await loadIssues();
    expect(result).toEqual([]);
  });
});

describe("getActiveIssue", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns the active issue", async () => {
    setupIssues([
      makeIssue({ issue: 1, status: "parked" }),
      makeIssue({ issue: 2, status: "active" }),
    ]);

    const active = await getActiveIssue();
    expect(active?.issue).toBe(2);
  });

  it("returns null when no active issue", async () => {
    setupIssues([makeIssue({ status: "parked" })]);
    const active = await getActiveIssue();
    expect(active).toBeNull();
  });
});

describe("getParkedIssues", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns only parked issues", async () => {
    setupIssues([
      makeIssue({ issue: 1, status: "active" }),
      makeIssue({ issue: 2, status: "parked" }),
      makeIssue({ issue: 3, status: "parked" }),
    ]);

    const parked = await getParkedIssues();
    expect(parked).toHaveLength(2);
    expect(parked.map((i) => i.issue)).toEqual([2, 3]);
  });
});

describe("activateIssue", () => {
  beforeEach(() => vi.clearAllMocks());

  it("parks current active and activates new issue", async () => {
    setupIssues([makeIssue({ issue: 1, status: "active" })]);

    const result = await activateIssue(2, "2-new-feature");
    expect(result.find((i) => i.issue === 1)?.status).toBe("parked");
    expect(result.find((i) => i.issue === 2)?.status).toBe("active");
  });

  it("reactivates a previously parked issue", async () => {
    setupIssues([
      makeIssue({ issue: 1, status: "active" }),
      makeIssue({ issue: 2, status: "parked", branch: "2-old" }),
    ]);

    const result = await activateIssue(2, "2-old");
    expect(result.find((i) => i.issue === 2)?.status).toBe("active");
    expect(result.find((i) => i.issue === 1)?.status).toBe("parked");
  });

  it("saves to disk", async () => {
    setupIssues([]);
    await activateIssue(5, "5-feature");
    expect(mockedWriteFile).toHaveBeenCalled();
  });
});

describe("parkIssue", () => {
  beforeEach(() => vi.clearAllMocks());

  it("parks an active issue with reason", async () => {
    setupIssues([makeIssue({ issue: 1, status: "active" })]);

    const result = await parkIssue(1, "switching to #2");
    expect(result[0].status).toBe("parked");
    expect(result[0].reason).toBe("switching to #2");
    expect(result[0].parkedAt).toBeTruthy();
  });

  it("does not park already-parked issues", async () => {
    setupIssues([makeIssue({ issue: 1, status: "parked" })]);

    const result = await parkIssue(1);
    expect(result[0].status).toBe("parked");
  });
});

describe("removeIssue", () => {
  beforeEach(() => vi.clearAllMocks());

  it("removes an issue by number", async () => {
    setupIssues([makeIssue({ issue: 1 }), makeIssue({ issue: 2 })]);

    const result = await removeIssue(1);
    expect(result).toHaveLength(1);
    expect(result[0].issue).toBe(2);
  });
});

describe("updateIssueGates", () => {
  beforeEach(() => vi.clearAllMocks());

  it("updates gates and counts for matching issue", async () => {
    setupIssues([makeIssue({ issue: 1 })]);

    await updateIssueGates(1, { context: { exists: true, expired: false } }, 5, 2);

    const written = JSON.parse(mockedWriteFile.mock.calls[0][1] as string);
    expect(written[0].gates.context.exists).toBe(true);
    expect(written[0].dirtyCount).toBe(5);
    expect(written[0].commitsAhead).toBe(2);
  });
});
