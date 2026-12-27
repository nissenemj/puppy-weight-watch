import { describe, expect, it, vi } from "vitest";
import { newScrapbookDraft } from "@/features/annual-book/scrapbook";
import { bookMemories, ownedBooks, type Book } from "./sources";
import { buildStory, localMemories, type Moment } from "./story";

vi.mock("@/integrations/supabase/client", () => ({
  SUPABASE_URL: "https://test.supabase.co",
  supabase: {},
}));
const today = "2026-12-27";
const picture = (date: string, id = date): Moment => ({
  date,
  id,
  title: id,
  text: "",
  image: { kind: "local", src: "image", alt: "pentu" },
});
const weight = (date: string, weight: number, id = date) => ({
  id,
  date,
  weight,
});
describe("growth story", () => {
  it("aligns photos, corrections and text with actual calendar days without backfilling from the future", () => {
    const memories = [
      picture("2026-03-30", "A"),
      picture("2026-03-28"),
      picture("2026-03-30", "B"),
      picture("2026-03-31"),
    ];
    const weights = [
      weight("2026-04-04", 4.4),
      weight("2026-03-30", 4.1, "2"),
      weight("2026-03-30", 4, "1"),
    ];
    const story = buildStory(
      { memories, weights, birth: "2026-03-01", name: "Noki" },
      today,
    );
    expect(story.frames.map((f) => [f.day, f.reading?.weight])).toEqual([
      [0, undefined],
      [2, 4.1],
      [2, 4.1],
      [3, 4.1],
      [7, 4.4],
    ]);
    expect(story.stops.map((s) => s.index)).toEqual([0, 1, 3, 4]);
    expect(story.pictures.map((f) => f.photo?.id)).toEqual([
      "2026-03-28",
      "A",
      "B",
      "2026-03-31",
    ]);
    expect(story.frames[3].reading?.date).toBe("2026-03-30");
    expect(story.frames.at(-1)).toMatchObject({
      age: 34,
      previous: { weight: 4.1 },
      photo: { date: "2026-03-31" },
    });
    expect(story.points.map((p) => p.day)).toEqual([2, 7]);
  });
  it("handles an empty book, lone measurements and photos without inventing a starting point", () => {
    const base = { name: "Halla", weights: [], memories: [] };
    expect(buildStory(base, today).frames).toHaveLength(0);
    const justWeight = buildStory(
      { ...base, weights: [weight(today, 5.25)] },
      today,
    );
    expect(justWeight.frames[0].photo).toBeUndefined();
    expect(justWeight.frames[0].day).toBe(0);
    expect(
      buildStory({ ...base, memories: [picture(today)] }, today).points,
    ).toHaveLength(0);
  });
  it("excludes future, impossible and pre-birth entries and counts omissions", () => {
    const data = {
      name: "Halla",
      birth: "2026-02-02",
      memories: ["2026-01-30", "2026-02-29", "2027-01-01", today].map((d) =>
        picture(d),
      ),
      weights: [
        weight("2026-02-01", 1),
        weight(today, NaN),
        weight("2027-01-01", 2),
      ],
    };
    expect(buildStory(data, today)).toMatchObject({
      memories: 1,
      omitted: 6,
      points: [],
    });
    expect(buildStory({ ...data, demo: true }, today).points).toHaveLength(1);
  });
  it("never includes a trial illustration as a personal photograph", () => {
    const d = newScrapbookDraft();
    const page = d.pages[0];
    d.pages = [
      { ...page, image: "demo", imageSource: "example" },
      {
        ...page,
        id: "b",
        image: "demo2",
        imageSource: "example",
        caption: "Oma teksti",
      },
      { ...page, id: "c", image: "own" },
    ];
    const moments = localMemories(d);
    expect(moments.map((m) => [m.text, m.image?.src])).toEqual([
      ["Oma teksti", undefined],
      ["", "own"],
    ]);
  });
});
const owner_id = "11111111-1111-4111-8111-111111111111";
const other = "22222222-2222-4222-8222-222222222222";
const book: Book = {
  id: "book1",
  dog_id: "dog1",
  owner_id,
  puppy_id: null,
  title: "Noki",
  birth_date: null,
};
const event = {
  book_id: book.id,
  id: "ev1",
  entry_type: "event",
  entry_date: "2026-02-01",
  title: "Kotona",
  description: "Hän nukkui sylissä.",
};
const memory = {
  id: "photo",
  book_id: book.id,
  timeline_entry_id: event.id,
  content_url: owner_id + "/books/book1/photo.jpg",
  content_type: "image",
  caption: "Ilta",
  created_at: "2026-02-07T12:00:00",
};
describe("book boundaries", () => {
  it("keeps other owner, other dog and unknown books out of a dog's story", () => {
    const rows = [
      book,
      { ...book, id: "old", puppy_id: "dog1", dog_id: null },
      { ...book, id: "another", dog_id: "dog2", puppy_id: "dog1" },
      { ...book, owner_id: other },
    ];
    expect(
      ownedBooks(rows, owner_id, { dog: "dog1" }).map((b) => b.id),
    ).toEqual(["book1", "old"]);
    expect(ownedBooks(rows, owner_id, { book: book.id })).toEqual([book]);
    expect(ownedBooks(rows, owner_id, {})).toEqual([]);
  });
  it("uses the corrected date, then event date, labels fallback dates and skips duplicate timeline weights", () => {
    const events = [
      event,
      { ...event, id: "w", entry_type: "weight_measurement" },
    ];
    const one = bookMemories(
      book,
      [memory],
      events,
      new Map([[memory.id, "2026-02-02"]]),
    );
    expect(one.memories).toHaveLength(1);
    expect(one.memories[0]).toMatchObject({
      date: "2026-02-02",
      added: false,
      image: { src: memory.content_url },
      title: event.title,
      text: "Ilta\nHän nukkui sylissä.",
    });
    expect(
      bookMemories(book, [memory], events, new Map()).memories[0].date,
    ).toBe(event.entry_date);
    expect(
      bookMemories(book, [memory], [], new Map()).memories[0],
    ).toMatchObject({ date: "2026-02-07", added: true });
  });
  it("never requests images from a different owner, book folder or remote site", () => {
    const rows = [
      other + "/books/book1/x.jpg",
      owner_id + "/books/other/x.jpg",
      "https://images.invalid/x.jpg",
    ].map((content_url, i) => ({
      ...memory,
      id: String(i),
      caption: "",
      content_url,
    }));
    const result = bookMemories(
      book,
      [...rows, { ...memory, book_id: "other" }],
      [{ ...event, book_id: "other" }],
      new Map(),
    );
    expect(result).toEqual({ memories: [], failed: 3 });
  });
});
