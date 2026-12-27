import { afterEach, describe, expect, it, vi } from "vitest";
import { blankPlan, equipment, readPlan, revise, savePlan } from "./packing";

describe("personal trail checklist", () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    sessionStorage.clear();
  });

  it("only carries over marks for items that still meet the requirement", () => {
    const solo = revise(blankPlan, {
      selected: ["car", "rain"],
      extra: "Pallo",
    });
    const full = revise(solo, {
      packed: equipment(solo).map((item) => item.id),
    });
    const duo = revise(full, {
      selected: ["duo", "car", "break"],
      extra: "Viltti",
    });
    expect(duo.packed).toEqual(["bags", "light"]);
    expect(equipment(duo).map((item) => item.id)).toEqual([
      "water2",
      "leash2",
      "bags",
      "light",
      "car2",
      "break",
      "extra",
    ]);
    expect(revise(duo, { selected: ["rain"] }).packed).toEqual([
      "bags",
      "light",
    ]);
  });

  it("restores a checklist for this tab and day only", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 27, 23, 55));
    const plan = revise(blankPlan, { packed: ["light", "light", "extra"] });
    expect(plan.packed).toEqual(["light"]);
    expect(savePlan(plan)).toBe(true);
    expect(readPlan()).toEqual(plan);
    vi.setSystemTime(new Date(2026, 11, 28, 0, 5));
    expect(readPlan()).toEqual(blankPlan);
  });

  it("stays usable when storage is disabled", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    expect(readPlan()).toEqual(blankPlan);
    expect(savePlan(blankPlan)).toBe(false);
  });
});
