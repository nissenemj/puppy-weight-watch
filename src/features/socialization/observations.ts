import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import { z } from "zod";
import { day } from "@/features/annual-book/model";
import { exercises, exerciseFor, outcomes, type ExerciseId } from "./field";
import type { RecordEntry } from "./log";
import type { Moment } from "@/features/growth-story/story";

const table = "socialization_observations";
type Row = Database["public"]["Tables"][typeof table]["Row"];
export type DogScope = { owner: string; dog: string };
export type Observation = Omit<RecordEntry, "name">;
export type ObservationDraft = Omit<Observation, "recorded">;
const fields = "id,user_id,dog_id,day,activity,easy,response,note,created_at";
const rowSchema = z.object({
  id: z.string().uuid(),
  user_id: z.string().uuid(),
  dog_id: z.string().uuid(),
  day,
  activity: z.custom<ExerciseId>((v) => exercises.some((t) => t.id === v)),
  easy: z.boolean(),
  response: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3)]),
  note: z.string().max(140),
  created_at: z.string().refine((v) => Number.isFinite(Date.parse(v))),
});
export function parseObservation(row: Row, scope: DogScope): Observation {
  const valid = rowSchema.parse(row);
  if (valid.user_id !== scope.owner || valid.dog_id !== scope.dog)
    throw Error("Havainnon koira ei täsmää.");
  return {
    id: valid.id,
    date: valid.day,
    activity: valid.activity,
    easy: valid.easy,
    response: valid.response,
    note: valid.note,
    recorded: Date.parse(valid.created_at),
  };
}
export function ordered<T extends Observation>(rows: T[]) {
  return rows.sort(
    (a, b) =>
      b.date.localeCompare(a.date) ||
      b.recorded - a.recorded ||
      b.id.localeCompare(a.id),
  );
}

// Immutable rows. For an unchanged diary, the foreground poll only needs
// the most recent insert and the count (including deletes on other devices).
export type Snapshot = { rows: Observation[]; stamp: string };
export async function fetchObservations(
  scope: DogScope,
  signal: AbortSignal,
  previous?: Snapshot,
): Promise<Snapshot> {
  const { owner, dog } = scope;
  if (previous) {
    const fresh = await supabase
      .from(table)
      .select("id,created_at", { count: "exact" })
      .eq("user_id", owner)
      .eq("dog_id", dog)
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .limit(1)
      .abortSignal(signal);
    if (fresh.error) throw Error("Havaintoja ei saatu päivitettyä.");
    const last = fresh.data[0];
    if (
      fresh.count !== null &&
      previous.stamp === [fresh.count, last?.id, last?.created_at].join("/")
    )
      return previous;
  }
  const collected: Observation[] = [];
  let cursor: string | undefined, latest: Row | undefined;
  while (true) {
    // Keyset paging avoids skipping another row when an older observation is removed.
    let query = supabase
      .from(table)
      .select(fields)
      .eq("user_id", owner)
      .eq("dog_id", dog)
      .order("id")
      .limit(500);
    if (cursor) query = query.gt("id", cursor);
    const result = await query.abortSignal(signal);
    if (result.error) throw Error("Havaintoja ei voitu hakea.");
    for (const row of result.data) {
      if (row.user_id !== owner || row.dog_id !== dog) continue;
      collected.push(parseObservation(row, scope));
      if (
        !latest ||
        row.created_at > latest.created_at ||
        (row.created_at === latest.created_at && row.id > latest.id)
      )
        latest = row;
    }
    if (result.data.length < 500) break;
    const next = result.data[result.data.length - 1].id;
    if (cursor && next <= cursor) throw Error("Päiväkirjan luku keskeytyi.");
    cursor = next;
  }
  return {
    rows: ordered(collected),
    stamp: [collected.length, latest?.id, latest?.created_at].join("/"),
  };
}
export function sameObservation(a: ObservationDraft, b: ObservationDraft) {
  return (
    a.id === b.id &&
    a.date === b.date &&
    a.activity === b.activity &&
    a.easy === b.easy &&
    a.response === b.response &&
    a.note === b.note
  );
}
export async function saveObservation(
  scope: DogScope,
  draft: ObservationDraft,
) {
  const payload = {
    id: draft.id,
    user_id: scope.owner,
    dog_id: scope.dog,
    day: draft.date,
    activity: draft.activity,
    response: draft.response,
    easy: draft.easy,
    note: draft.note,
  };
  const result = await supabase
    .from(table)
    .insert(payload)
    .select(fields)
    .single();
  let row = result.data;
  if (result.error?.code === "23505") {
    // The first acknowledgement may have been lost. Only accept an exact replay.
    const check = await supabase
      .from(table)
      .select(fields)
      .eq("user_id", scope.owner)
      .eq("dog_id", scope.dog)
      .eq("id", draft.id)
      .maybeSingle();
    row = check.data;
    if (!row && !check.error)
      throw Error("Tämä merkintä on jo liitetty tilisi toiseen koiraan.");
  }
  if (!row)
    throw Error(
      "Tallennusta ei voitu vahvistaa. Tarkista yhteys ja yritä uudelleen.",
    );
  const confirmed = parseObservation(row, scope);
  if (!sameObservation(draft, confirmed))
    throw Error(
      "Tilillä on jo erilainen havainto samalla tunnisteella. Tarkista päiväkirja ennen uutta tallennusta.",
    );
  return confirmed;
}
export async function removeObservation(scope: DogScope, id: string) {
  const result = await supabase
    .from(table)
    .delete()
    .eq("user_id", scope.owner)
    .eq("dog_id", scope.dog)
    .eq("id", id)
    .select("id");
  if (result.error || result.data.length !== 1 || result.data[0]?.id !== id)
    throw Error("Poistoa ei voitu vahvistaa. Päivitä päiväkirja.");
}
export const observationText = (entry: Observation) =>
  [
    outcomes[entry.response] + (entry.easy ? " · Helpompi tapa" : ""),
    entry.note,
  ]
    .filter(Boolean)
    .join("\n");
export const asMoment = (entry: Observation): Moment => ({
  id: "observation-" + entry.id,
  date: entry.date,
  title: exerciseFor(entry.activity).title,
  text: observationText(entry),
  observation: entry.id,
});
export const guideUrl = (dog: string, section = "merkinnat") =>
  "/guides/socialization?koira=" + encodeURIComponent(dog) + "#" + section;
export const bookUrl = (
  book: string,
  section: "aikajana" | "kasvu",
  id?: string,
) =>
  "/puppy-book?kirja=" +
  encodeURIComponent(book) +
  "&osio=" +
  section +
  (id ? "&havainto=" + encodeURIComponent(id) : "");
