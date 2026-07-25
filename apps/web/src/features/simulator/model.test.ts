import { describe, expect, test } from "bun:test";
import { cloneProject, DEFAULT_PROJECT, getActiveDevice, parseProject } from "./model";
import { historyReducer, type HistoryState } from "./use-project-history";

describe("simulator project model", () => {
  test("resolves preset and custom devices", () => {
    expect(getActiveDevice(DEFAULT_PROJECT).label).toBe("iPhone 15 Pro");
    const custom = cloneProject(DEFAULT_PROJECT);
    custom.deviceId = "custom";
    custom.customDevice.width = 375;
    expect(getActiveDevice(custom).width).toBe(375);
  });

  test("merges missing fields when importing a version 1 project", () => {
    const input = cloneProject(DEFAULT_PROJECT);
    delete (input.statusBar as Partial<typeof input.statusBar>).charging;
    input.page.items[0].image = "assets/project-default.png";
    const parsed = parseProject(input);
    expect(parsed.statusBar.charging).toBe(false);
    expect(parsed.page.items).toHaveLength(3);
    expect(parsed.page.items[0].image).toBe("assets/project-play.png");
  });

  test("rejects unsupported project data", () => {
    expect(() => parseProject({ version: 2 })).toThrow();
  });
});

describe("history reducer", () => {
  test("supports change, undo, and redo", () => {
    const initial: HistoryState = { past: [], present: cloneProject(DEFAULT_PROJECT), future: [] };
    const changed = cloneProject(DEFAULT_PROJECT);
    changed.page.totalAmount = "100.00";

    const next = historyReducer(initial, { type: "change", project: changed });
    expect(next.present.page.totalAmount).toBe("100.00");

    const undone = historyReducer(next, { type: "undo" });
    expect(undone.present.page.totalAmount).toBe("83,345.73");

    const redone = historyReducer(undone, { type: "redo" });
    expect(redone.present.page.totalAmount).toBe("100.00");
  });
});
