import { localDay } from "@/utils/localDay";

export interface WeightMeasurement {
  id: string;
  date: string;
  weight: number;
  created_at?: string;
}

export function compareMeasurements(a: WeightMeasurement, b: WeightMeasurement) {
  return (
    a.date.localeCompare(b.date) ||
    (a.created_at ?? "").localeCompare(b.created_at ?? "") ||
    a.id.localeCompare(b.id)
  );
}

export function isMeasurementDay(value: string, today: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value < "0001-01-01" || value > today)
    return false;
  const date = new Date(`${value}T12:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function isWeightFollowUp(
  previous: WeightMeasurement[],
  now: Date,
) {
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
