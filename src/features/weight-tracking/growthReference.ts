import {
  isMeasurementDay,
  compareMeasurements,
  type WeightMeasurement,
} from "./measurements";
import reference from "./salt2017-reference.json";

const DAY_MS = 86_400_000;
export const MIN_REFERENCE_AGE = 12 * 7;
export const MAX_REFERENCE_AGE = 104 * 7;
const MIN_BASELINE_INTERVAL = 14;
const MAX_BASELINE_DISTANCE = 2;

export type ReferenceSex = keyof typeof reference;
export const REFERENCE_GROUPS = [
  "Alle 6,5 kg",
  "6,5–alle 9 kg",
  "9–alle 15 kg",
  "15–alle 30 kg",
  "30–40 kg",
] as const;
export const REFERENCE_SOURCE = "https://doi.org/10.1371/journal.pone.0182064";

export function ageInDays(birthDate: string, measurementDate: string) {
  return (
    (Date.parse(measurementDate + "T00:00:00Z") -
      Date.parse(birthDate + "T00:00:00Z")) /
    DAY_MS
  );
}

function between(left: number, right: number, fraction: number) {
  return left + (right - left) * fraction;
}

/** The nine published centiles, in order from 0.4% to 99.6%. */
export function referenceWeights(
  sex: ReferenceSex,
  group: number,
  ageDays: number,
) {
  if (
    !Number.isFinite(ageDays) ||
    ageDays < MIN_REFERENCE_AGE ||
    ageDays > MAX_REFERENCE_AGE
  )
    return null;
  const rows = reference[sex]?.[group];
  if (!rows) return null;
  const row = (ageDays - MIN_REFERENCE_AGE) / 7;
  const lower = Math.floor(row);
  return rows[lower].map((kg, index) =>
    between(kg, rows[Math.ceil(row)][index], row - lower),
  );
}

/** Published centile lines are equally spaced on the normal-score scale. */
export function referencePosition(weights: number[], kg: number) {
  if (
    !Number.isFinite(kg) ||
    kg < weights[0] ||
    kg > weights[weights.length - 1]
  )
    return null;
  const upper = weights.findIndex((weight) => weight >= kg);
  if (upper === 0) return 0;
  return (
    upper -
    1 +
    (kg - weights[upper - 1]) / (weights[upper] - weights[upper - 1])
  );
}

export function weightAtPosition(weights: number[], position: number) {
  const lower = Math.floor(position);
  return between(
    weights[lower],
    weights[Math.ceil(position)],
    position - lower,
  );
}

export function growthMeasurements(
  entries: WeightMeasurement[],
  birthDate: string,
  today: string,
) {
  const byDate = new Map<string, WeightMeasurement>();
  for (const entry of [...entries].sort(compareMeasurements)) {
    if (
      Number.isFinite(entry.weight) &&
      entry.weight > 0 &&
      entry.weight <= 200 &&
      isMeasurementDay(entry.date, today) &&
      entry.date >= birthDate
    ) {
      byDate.set(entry.date, entry);
    }
  }
  return Array.from(byDate.values(), (entry) => ({
    ...entry,
    ageDays: ageInDays(birthDate, entry.date),
  }));
}

type AgedMeasurement = ReturnType<typeof growthMeasurements>[number];

export function growthBaseline(
  entries: AgedMeasurement[],
  sex: ReferenceSex,
  group: number,
) {
  const first = entries.find(
    ({ ageDays }) =>
      ageDays >= MIN_REFERENCE_AGE && ageDays <= MAX_REFERENCE_AGE,
  );
  const second =
    first &&
    entries.find(
      ({ ageDays }) =>
        ageDays >= first.ageDays + MIN_BASELINE_INTERVAL &&
        ageDays <= MAX_REFERENCE_AGE,
    );
  if (!first || !second) return { status: "needs-measurements" } as const;

  const selection = [first, second].map(({ ageDays, weight }) => {
    const weights = referenceWeights(sex, group, ageDays);
    return weights && referencePosition(weights, weight);
  });
  const [a, b] = selection;
  if (a === null || b === null) return { status: "outside-reference" } as const;
  if (Math.abs(a - b) >= MAX_BASELINE_DISTANCE)
    return { status: "inconsistent" } as const;

  return { status: "ready", position: (a + b) / 2, first, second } as const;
}
