import { localDay } from "@/utils/localDay";

export interface WeightMeasurement {
  id: string;
  date: string;
  weight: number;
  created_at?: string;
}

export function compareMeasurements(
  a: WeightMeasurement,
  b: WeightMeasurement,
) {
  return (
    a.date.localeCompare(b.date) ||
    (a.created_at ?? "").localeCompare(b.created_at ?? "") ||
    a.id.localeCompare(b.id)
  );
}

export function isMeasurementDay(value: string, today: string) {
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
    value < "0001-01-01" ||
    value > today
  )
    return false;
  const date = new Date(`${value}T12:00:00Z`);
  return (
    Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
}

export function isWeightFollowUp(previous: WeightMeasurement[], now: Date) {
  const today = localDay(now);
  if (previous.some((entry) => entry.date === today)) return false;
  const first = previous.reduce((earliest, entry) => {
    const created = Date.parse(entry.created_at ?? "");
    return Number.isFinite(created) ? Math.min(earliest, created) : earliest;
  }, Infinity);
  return (
    first < now.getTime() &&
    localDay(new Date(first)) < today &&
    now.getTime() - first <= 30 * 24 * 60 * 60 * 1000
  );
}

/** A separate day with a real return visit. Ignore edits, backfills and
 * duplicate submissions on the same calendar day. */
export function secondWithinFortnight(
  previous: WeightMeasurement[],
  now: Date,
) {
  const today = localDay(now);
  if (!previous.length || previous.some((row) => row.date >= today))
    return false;
  const days = new Set(previous.map((row) => localDay(row.created_at ?? "")));
  if (days.size !== 1) return false;
  const elapsed = (Date.parse(today) - Date.parse([...days][0])) / 86400000;
  return elapsed >= 1 && elapsed <= 14;
}

export function parseMeasuredWeight(raw: string) {
  const value = raw.trim().replace(",", ".");
  if (!/^(?:\d+(?:\.\d{0,2})?|\.\d{1,2})$/.test(value)) return null;
  const kg = Number(value);
  return kg > 0 && kg <= 200 ? kg : null;
}
