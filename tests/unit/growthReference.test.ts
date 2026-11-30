import { describe, expect, it } from "vitest";
import {
  ageInDays,
  growthBaseline,
  growthMeasurements,
  referencePosition,
  referenceWeights,
  weightAtPosition,
} from "@/features/weight-tracking/growthReference";

const entry = (date: string, weight: number, hour = "12") => ({
  id: date + hour,
  date,
  weight,
  created_at: date + "T" + hour + ":00:00Z",
});
const birth = "2026-08-01";
const today = "2026-12-05";

describe("published puppy growth curves", () => {
  it("uses the labelled sex and weight axes of the original figures", () => {
    expect(referenceWeights("female", 0, 84)?.[4]).toBeCloseTo(1.26);
    expect(referenceWeights("male", 0, 84)?.[4]).toBeCloseTo(1.34);
    expect(referenceWeights("female", 3, 140)?.[4]).toBeCloseTo(12.85);
    expect(referenceWeights("male", 4, 728)?.[4]).toBeCloseTo(34.19);
  });

  it("supports all ten published panels and does not extrapolate beyond them", () => {
    for (const sex of ["female", "male"] as const) {
      for (let group = 0; group < 5; group += 1) {
        for (let age = 84; age <= 728; age += 1) {
          const weights = referenceWeights(sex, group, age)!;
          expect(weights).toHaveLength(9);
          expect(
            weights.every(
              (weight, index) => weight > (weights[index - 1] ?? 0),
            ),
          ).toBe(true);
        }
      }
    }
    expect(referenceWeights("female", 0, 83)).toBeNull();
    expect(referenceWeights("male", 0, 729)).toBeNull();
    expect(referenceWeights("male", 5, 100)).toBeNull();
  });

  it("interpolates actual age in days and keeps the same position between centiles", () => {
    expect(ageInDays("2026-03-28", "2026-03-30")).toBe(2);
    expect(referenceWeights("female", 1, 87)?.[4]).toBeCloseTo(
      2.15 + ((2.33 - 2.15) * 3) / 7,
      9,
    );

    const entries = growthMeasurements(
      [
        entry("2026-12-03", 4.5),
        entry("2026-10-24", 2.365),
        entry("2026-10-23", 99),
        entry("2026-11-07", 2.755),
        entry("2026-10-24", 2.0, "11"),
        entry("2026-11-04", 99),
        entry("2026-12-06", 99),
        entry("2026-09-31", 99),
      ],
      birth,
      today,
    );
    const baseline = growthBaseline(entries, "female", 1);
    expect(baseline.status).toBe("ready");
    if (baseline.status !== "ready") return;
    expect(baseline.first.date).toBe("2026-10-24");
    expect(baseline.second.date).toBe("2026-11-07");
    expect(baseline.position).toBeCloseTo(4.5);
    expect(
      weightAtPosition(referenceWeights("female", 1, 126)!, baseline.position),
    ).toBeCloseTo(3.475);
  });

  it("withholds an individual estimate for too-close, inconsistent or out-of-range baseline weights", () => {
    const status = (entries: ReturnType<typeof entry>[]) =>
      growthBaseline(growthMeasurements(entries, birth, today), "female", 1)
        .status;
    expect(status([entry("2026-10-24", 2.15), entry("2026-11-06", 2.51)])).toBe(
      "needs-measurements",
    );
    expect(status([entry("2026-10-24", 2.15), entry("2026-11-07", 3.56)])).toBe(
      "inconsistent",
    );
    expect(status([entry("2026-10-24", 2.15), entry("2026-11-07", 30)])).toBe(
      "outside-reference",
    );
    expect(referencePosition(referenceWeights("female", 1, 84)!, 1.05)).toBe(0);
    expect(referencePosition(referenceWeights("female", 1, 84)!, 4.23)).toBe(8);
  });
});
