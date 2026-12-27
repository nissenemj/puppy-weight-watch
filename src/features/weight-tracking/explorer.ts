import {
  ageInDays,
  MAX_REFERENCE_AGE,
  MIN_REFERENCE_AGE,
  referenceWeights,
  weightAtPosition,
  type ReferenceSex,
} from "./growthReference";
import type { WeightMeasurement } from "./measurements";

export type Reading = WeightMeasurement & { ageDays: number };
export type Reference = {
  sex: ReferenceSex;
  group: number;
  ageToday: number;
  baseline?: { position: number; from: number };
};
type Point = {
  day: number;
  measured?: number;
  interval?: [number, number];
  median?: number;
  expected?: number;
};
export type Period = 0 | 4 | 12;
const number = new Intl.NumberFormat("fi-FI", { maximumFractionDigits: 3 });
export const kgText = (weight: number) => number.format(weight) + " kg";
export const estimateText = (weight: number) =>
  new Intl.NumberFormat("fi-FI", { maximumFractionDigits: 1 }).format(weight) +
  " kg";
export const shortDate = (date: string) =>
  Number(date.slice(8)) + "." + Number(date.slice(5, 7)) + ".";

export function changeLabel(start: number, end: number) {
  const grams = Math.round((end - start) * 1000);
  if (!grams) return "0 g";
  return (
    (grams > 0 ? "+" : "−") +
    (Math.abs(grams) < 1000
      ? Math.abs(grams) + " g"
      : kgText(Math.abs(grams) / 1000))
  );
}

export function referenceAt(reference: Reference, day: number) {
  const ref = referenceWeights(reference.sex, reference.group, day);
  if (!ref) return {};
  const { baseline } = reference;
  return {
    median: ref[4],
    interval: [ref[2], ref[6]] as [number, number],
    expected:
      baseline && day >= baseline.from
        ? weightAtPosition(ref, baseline.position)
        : undefined,
  };
}

// A single, linear day scale. In the absence of a birth date, count from the first measurement.
export function timeline(
  entries: Reading[],
  reference: Reference | null,
  period: Period,
) {
  const end = reference ? MAX_REFERENCE_AGE : Infinity;
  const origin = entries[0]?.date;
  const available = entries
    .filter((entry) => !reference || entry.ageDays <= end)
    .map((entry) => ({
      ...entry,
      day: reference ? entry.ageDays : ageInDays(origin, entry.date),
    }));
  const last = available.at(-1);
  const zoom = period && last && available.length > 1 ? period * 7 : 0;
  let to = reference
    ? Math.min(end, Math.max(140, reference.ageToday + 28))
    : (last?.day ?? 0);
  let from = reference
    ? Math.min(available[0]?.day ?? MIN_REFERENCE_AGE, MIN_REFERENCE_AGE)
    : 0;
  if (zoom && last) {
    to = last.day;
    from = Math.max(from, to - zoom);
  }
  if (to <= from) {
    from -= 1;
    to += 1;
  }
  const visible = available.filter((x) => x.day >= from && x.day <= to);
  const grid = new Map<number, number | undefined>(
    visible.map((x) => [x.day, x.weight]),
  );
  if (reference) {
    const include = (day: number) => {
      if (
        day >= from &&
        day <= to &&
        day >= MIN_REFERENCE_AGE &&
        !grid.has(day)
      )
        grid.set(day, undefined);
    };
    include(from);
    include(to);
    include(reference.ageToday);
    for (let i = MIN_REFERENCE_AGE; i <= to; i += 7) include(i);
  }
  const data: Point[] = [...grid]
    .sort(([a], [b]) => a - b)
    .map(([day, measured]) => ({
      day,
      measured,
      ...(reference ? referenceAt(reference, day) : {}),
    }));
  const values: number[] = [];
  for (const point of data) {
    if (point.measured != null) values.push(point.measured);
    if (point.interval) values.push(...point.interval);
    if (point.expected != null) values.push(point.expected);
  }
  // Do not magnify a stable weight into an apparent large change.
  const ymax = values.reduce((a, b) => Math.max(a, b), 0);
  const ymin = values.reduce((a, b) => Math.min(a, b), ymax);
  const margin = Math.max((ymax - ymin) * 0.07, ymax * 0.05, 0.02);
  const low = Math.max(0, ymin - margin);
  const high = ymax + margin;
  const rawStep = Math.max(0.001, (high - low) / 4.5);
  const exponent = 10 ** Math.floor(Math.log10(rawStep));
  const step =
    ([1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find((v) => v * exponent >= rawStep) ??
      10) * exponent;
  const ticks = Array.from(
    { length: Math.ceil(high / step) - Math.floor(low / step) + 1 },
    (_, i) => Number(((Math.floor(low / step) + i) * step).toFixed(4)),
  );
  return {
    data,
    from,
    to,
    visible,
    ticks,
    available,
    span: last ? last.day - available[0].day : 0,
  };
}
export type Timeline = ReturnType<typeof timeline>;

export function xLabels(model: Timeline, weeks: boolean, width: number) {
  const { from, to, visible } = model;
  const labels = new Map<number, string>();
  if (weeks && to - from >= 7) {
    const first = Math.ceil(from / 7);
    const last = Math.floor(to / 7);
    const step = Math.max(
      1,
      Math.ceil((last - first) / Math.max(1, Math.floor(width / 40))),
    );
    for (let w = first; w <= last; w += step) labels.set(w * 7, String(w));
    return labels;
  }
  if (weeks) {
    for (const entry of visible) labels.set(entry.day, String(entry.day));
    if (labels.size > 3) {
      labels.clear();
      for (const d of [from, Math.floor((from + to) / 2), to])
        labels.set(d, String(d));
    }
    return labels;
  }
  const multipleYears =
    visible[0]?.date.slice(0, 4) !== visible.at(-1)?.date.slice(0, 4);
  const gap = multipleYears ? 78 : 58;
  const last = visible.at(-1);
  if (last) {
    let previous = -Infinity;
    for (const entry of visible) {
      if (
        entry !== last &&
        ((last.day - entry.day) * width) / (to - from) < gap
      )
        continue;
      if (((entry.day - previous) * width) / (to - from) < gap) continue;
      labels.set(
        entry.day,
        shortDate(entry.date) + (multipleYears ? entry.date.slice(2, 4) : ""),
      );
      previous = entry.day;
    }
  }
  return labels;
}

// Binary search avoids allocating on pointermove, including for daily histories.
export function nearestDay(entries: { day: number }[], target: number) {
  let lo = 0,
    hi = entries.length - 1;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (entries[mid].day < target) lo = mid + 1;
    else hi = mid;
  }
  return lo && target - entries[lo - 1].day < entries[lo].day - target
    ? lo - 1
    : lo;
}
