import { describe, expect, it } from "vitest";
import {
  growthMeasurements,
  MAX_REFERENCE_AGE,
  MIN_REFERENCE_AGE,
  referenceWeights,
} from "./growthReference";
import {
  changeLabel,
  nearestDay,
  referenceAt,
  timeline,
  xLabels,
  type Reference,
} from "./explorer";

const group: Reference = {
  sex: "female",
  group: 3,
  ageToday: 184,
  baseline: { position: 3, from: 92 },
};
const entries = growthMeasurements(
  [
    { id: "first", date: "2026-03-01", weight: 4.5 },
    { id: "second", date: "2026-04-03", weight: 6.25 },
    { id: "third", date: "2026-06-05", weight: 9.78 },
    { id: "fourth", date: "2026-06-30", weight: 10.08 },
  ],
  "2026-01-01",
  "2026-07-04",
);

describe("growth timeline", () => {
  it("uses elapsed calendar days, including the boundary of each period", () => {
    const all = timeline(entries, null, 0);
    expect(all.data.map((d) => d.day)).toEqual([0, 33, 96, 121]);
    expect(timeline(entries, null, 12).visible.map((x) => x.day)).toEqual([
      96, 121,
    ]);
    expect(timeline(entries, null, 4).from).toBe(93);
    const boundary = timeline(
      [...entries.slice(0, 3), { ...entries[3], date: "2026-07-03" }],
      null,
      4,
    );
    expect(boundary.visible.map((x) => x.day)).toEqual([96, 124]);
    expect(nearestDay(all.visible, -2)).toBe(0);
    expect(nearestDay(all.visible, 60)).toBe(1);
    expect(nearestDay(all.visible, 74)).toBe(2);
    expect(nearestDay(all.visible, 190)).toBe(3);
  });
  it("never turns a reference day into a weighing, even at the reference limits", () => {
    const all = timeline(entries, group, 0);
    expect(
      all.data.filter((p) => p.measured !== undefined).map((p) => p.measured),
    ).toEqual(entries.map((e) => e.weight));
    expect(all.data[0].interval).toBeUndefined();
    expect(referenceAt(group, MIN_REFERENCE_AGE - 1)).toEqual({});
    expect(referenceAt(group, MIN_REFERENCE_AGE).expected).toBeUndefined();
    expect(referenceAt(group, MAX_REFERENCE_AGE + 1)).toEqual({});
    expect(referenceAt(group, MAX_REFERENCE_AGE).expected).toBeDefined();
    expect(
      all.data.find((p) => p.day === group.ageToday)?.measured,
    ).toBeUndefined();
  });
  it("keeps the original baseline and group through zoom and leaves the source untouched", () => {
    const zoom = timeline(entries, group, 4);
    const d = entries.at(-1)!.ageDays;
    const values = referenceWeights(group.sex, group.group, d)!;
    expect(zoom.data.at(-1)).toMatchObject({
      day: d,
      expected: values[3],
      median: values[4],
      interval: [values[2], values[6]],
    });
    expect(zoom.data.at(-1)).toEqual(
      timeline(entries, group, 0).data.find((p) => p.day === d),
    );
    expect(entries).toHaveLength(4);
  });
  it("includes the full measured range, even for one stable measurement or an empty plot", () => {
    for (const list of [
      [],
      [entries[0]],
      [entries[0], { ...entries[1], weight: 4.501 }],
    ]) {
      const m = timeline(list, null, 0);
      expect(m.to).toBeGreaterThan(m.from);
      expect(m.ticks.at(-1)).toBeGreaterThan(m.ticks[0]);
      for (const row of m.visible) {
        expect(m.ticks[0]).toBeLessThanOrEqual(row.weight);
        expect(m.ticks.at(-1)).toBeGreaterThanOrEqual(row.weight);
      }
    }
  });
  it("does not extend the reference beyond 104 weeks or discard adult history in the measured view", () => {
    const older = [
      ...entries,
      { ...entries[3], date: "2029-01-01", ageDays: 1096 },
    ];
    const puppy = timeline(older, { ...group, ageToday: 1096 }, 0);
    expect(puppy.to).toBe(MAX_REFERENCE_AGE);
    expect(puppy.visible).toHaveLength(4);
    const own = timeline(older, null, 0);
    expect(own.visible).toHaveLength(5);
    expect([...xLabels(own, false, 224).values()].at(-1)).toBe("1.1.29");
  });
  it("formats gains and losses at gram precision", () => {
    expect(changeLabel(6.7, 6.65)).toBe("−50 g");
    expect(changeLabel(4, 4.14)).toBe("+140 g");
    expect(changeLabel(1.9, 3.535)).toBe("+1,635 kg");
    expect(changeLabel(20, 20)).toBe("0 g");
  });
});
