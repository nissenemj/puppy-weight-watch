import { z } from "zod";
import { localDay } from "@/utils/localDay";
import { isMeasurementDay } from "@/features/weight-tracking/measurements";
import { exercises, type ExerciseId } from "./field";

export const prefix = "pentulaskuri:sosiaalistaminen:1:";
const schema = z
  .object({
    id: z.string().uuid(),
    recorded: z.number().int().nonnegative(),
    date: z.string().refine((day) => isMeasurementDay(day, localDay())),
    name: z.string().trim().max(40),
    note: z.string().trim().max(140),
    activity: z.custom<ExerciseId>((id) => exercises.some((e) => e.id === id)),
    response: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3)]),
    easy: z.boolean(),
  })
  .strict();
export type RecordEntry = z.infer<typeof schema>;
export function addEntry(value: Omit<RecordEntry, "id" | "recorded">) {
  const row = schema.parse({
    ...value,
    id: crypto.randomUUID(),
    recorded: Date.now(),
  });
  localStorage.setItem(prefix + row.id, JSON.stringify(row));
  return row;
}
export function readEntries() {
  const rows: RecordEntry[] = [];
  let skipped = false;
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key?.startsWith(prefix)) continue;
      try {
        const row = schema.parse(
          JSON.parse(localStorage.getItem(key) ?? "null"),
        );
        if (key === prefix + row.id) rows.push(row);
        else skipped = true;
      } catch {
        skipped = true;
      }
    }
    rows.sort(
      (a, b) => b.date.localeCompare(a.date) || b.recorded - a.recorded,
    );
    return { rows, skipped, blocked: false };
  } catch {
    return { rows: [], skipped: false, blocked: true };
  }
}
export function forget(id: string) {
  localStorage.removeItem(prefix + z.string().uuid().parse(id));
}

// A move is complete only after the account confirmed the original contents.
// Never remove a value replaced in another tab while the request was in flight.
export function finishMove(entry: RecordEntry) {
  const key = prefix + entry.id;
  const raw = localStorage.getItem(key);
  if (raw === null) return;
  const current = schema.parse(JSON.parse(raw));
  if (JSON.stringify(current) !== JSON.stringify(entry))
    throw Error("Merkintä muuttui selaimessa. Paikallinen versio säilyi.");
  forget(entry.id);
}
