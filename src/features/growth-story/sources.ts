import { supabase } from "@/integrations/supabase/client";
import { loadAnnualDraft } from "@/features/annual-book/draftStorage";
import { puppyBookImagePath } from "@/services/puppyBookStorage";
import { localDay } from "@/utils/localDay";
import type { Database } from "@/integrations/supabase/types";
import type { Moment, StoryInput } from "./story";

type Tables = Database["public"]["Tables"];
export type Book = Pick<
  Tables["puppy_books"]["Row"],
  "id" | "owner_id" | "dog_id" | "puppy_id" | "title" | "birth_date"
>;
type Memory = Pick<
  Tables["memories"]["Row"],
  | "book_id"
  | "id"
  | "timeline_entry_id"
  | "content_url"
  | "content_type"
  | "caption"
  | "created_at"
>;
type Entry = Pick<
  Tables["timeline_entries"]["Row"],
  "book_id" | "id" | "entry_date" | "entry_type" | "title" | "description"
>;
export const bookDog = (b: Book) => b.dog_id || b.puppy_id || null;
export function ownedBooks(
  rows: Book[],
  user: string,
  scope: { dog?: string; book?: string },
) {
  return rows.filter(
    (b) =>
      b.owner_id === user &&
      (scope.book
        ? b.id === scope.book
        : !!scope.dog && bookDog(b) === scope.dog),
  );
}
export function bookMemories(
  book: Book,
  memories: Memory[],
  entries: Entry[],
  dates: Map<string, string>,
) {
  const events = new Map(
    entries
      .filter(
        (e) => e.book_id === book.id && e.entry_type !== "weight_measurement",
      )
      .map((e) => [e.id, e]),
  );
  const used = new Set<string>();
  const result: Moment[] = [];
  let failed = 0;
  for (const m of memories) {
    if (m.book_id !== book.id) continue;
    const event = m.timeline_entry_id
      ? events.get(m.timeline_entry_id)
      : undefined;
    const caption = m.caption?.trim() || "";
    const path =
      m.content_type === "image" ? puppyBookImagePath(m.content_url) : null;
    const parts = path?.split("/");
    // New uploads belong to the book folder. Older object paths are still scoped to the owner.
    const allowed =
      path &&
      parts?.[0] === book.owner_id &&
      (parts[1] !== "books" || parts[2] === book.id);
    if (m.content_type === "image" && !allowed) failed++;
    const image = allowed
      ? {
          kind: "private" as const,
          src: path,
          alt: caption || event?.title || "Pentukirjan kuva",
        }
      : undefined;
    if (!image && !caption) continue;
    const created = localDay(m.created_at ?? "");
    const corrected = dates.get(m.id);
    const eventDay = event?.entry_date?.slice(0, 10);
    const date = corrected || eventDay || created;
    if (event) used.add(event.id);
    const title = event?.title || (image ? "Kuvahetki" : "Päivän muisto");
    result.push({
      id: "memory-" + m.id,
      date,
      title,
      text: [caption, event?.description?.trim()].filter(Boolean).join("\n"),
      image,
      added: !eventDay && date === created,
    });
  }
  for (const e of events.values()) {
    if (!used.has(e.id))
      result.push({
        id: "event-" + e.id,
        date: e.entry_date.slice(0, 10),
        title: e.title,
        text: e.description ?? "",
      });
  }
  return { memories: result, failed };
}
export async function listBooks(
  owner: string,
  scope: { dog?: string; book?: string },
  signal: AbortSignal,
) {
  const session = await supabase.auth.getUser();
  if (
    session.error ||
    session.data.user?.id !== owner ||
    (!scope.dog && !scope.book)
  )
    throw Error("Kirjaudu uudelleen.");
  let query = supabase
    .from("puppy_books")
    .select("id,owner_id,dog_id,puppy_id,title,birth_date")
    .eq("owner_id", owner);
  query = scope.book
    ? query.eq("id", scope.book)
    : query.or(`dog_id.eq.${scope.dog},puppy_id.eq.${scope.dog}`);
  const result = await query
    .order("created_at", { ascending: false })
    .abortSignal(signal);
  if (result.error) throw Error("Kirjoja ei voitu hakea.");
  return ownedBooks(result.data, owner, scope);
}

export async function readStory(
  book: Book,
  signal: AbortSignal,
): Promise<StoryInput> {
  const owner = book.owner_id;
  const dog = bookDog(book);
  const [photos, events, measurements, draft] = await Promise.all([
    supabase
      .from("memories")
      .select(
        "book_id,id,timeline_entry_id,content_url,content_type,caption,created_at",
      )
      .eq("book_id", book.id)
      .order("created_at")
      .order("id")
      .limit(1000)
      .abortSignal(signal),
    supabase
      .from("timeline_entries")
      .select("book_id,id,entry_date,entry_type,title,description")
      .eq("book_id", book.id)
      .order("entry_date")
      .order("id")
      .limit(1000)
      .abortSignal(signal),
    dog
      ? supabase
          .from("weight_entries")
          .select("id,date,weight,created_at,user_id,dog_id")
          .eq("dog_id", dog)
          .eq("user_id", owner)
          .order("date")
          .order("id")
          .limit(1000)
          .abortSignal(signal)
      : null,
    loadAnnualDraft(book.id, owner, signal).catch(() => undefined),
  ]);
  if (photos.error || events.error || measurements?.error)
    throw Error("Tietojen haku epäonnistui.");
  const notes: string[] = [];
  if (!dog)
    notes.push("Kirjalla ei ole yhdistettyä koiraa. Punnitukset puuttuvat.");
  if (draft === undefined)
    notes.push(
      "Kirjan päivämääräkorjauksia ei saatu haettua. Näytetään alkuperäiset päivät.",
    );
  if (
    [photos.data, events.data, measurements?.data].some(
      (rows) => rows?.length === 1000,
    )
  )
    notes.push(
      "Kustakin tietolähteestä näytetään enintään 1 000 ensimmäistä merkintää.",
    );
  const dates = new Map(draft?.data.memories.map((m) => [m.id, m.date]));
  const { memories, failed } = bookMemories(
    book,
    photos.data,
    events.data,
    dates,
  );
  if (failed) notes.push("Kaikkia kuvia ei voitu avata tästä kirjasta.");
  const weights = (measurements?.data ?? [])
    .filter((row) => row.user_id === owner && row.dog_id === dog)
    .map((row) => ({ ...row, created_at: row.created_at ?? undefined }));
  return {
    memories,
    weights,
    birth: book.birth_date ?? undefined,
    name: draft?.data.puppyName.trim() || book.title,
    notes,
  };
}
