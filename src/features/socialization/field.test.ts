import {
  newScrapbookDraft,
  newScrapbookPage,
} from "@/features/annual-book/scrapbook";
import { withMemory } from "@/features/annual-book/withMemory";
import { afterEach, describe, expect, it, vi } from "vitest";
import { exercises, followUp, groups, outcomes } from "./field";
import { addEntry, forget, prefix, readEntries } from "./log";
import { localDay } from "@/utils/localDay";

describe("choosing a safe next step", () => {
  it("offers a specific fallback in every situation", () => {
    expect(new Set(exercises.map((x) => x.id)).size).toBe(20);
    expect(new Set(exercises.map((x) => x.easy)).size).toBe(exercises.length);
    for (const group of groups)
      expect(exercises.filter((x) => x.group === group)).toHaveLength(4);
    expect(outcomes).toHaveLength(4);
    for (const task of exercises) {
      expect(followUp(task.id, 0, false).next).toBe(task.repeat);
      expect(followUp(task.id, 0, true).next).toBe(task.easy);
      expect(followUp(task.id, 1, false)).toMatchObject({
        next: task.easy,
        pause: false,
      });
    }
  });
  it("never offers a retry after fear, sustained excitement or hesitation at the easiest level", () => {
    for (const task of exercises) {
      expect(followUp(task.id, 1, true).pause).toBe(true);
      for (const easy of [false, true]) {
        expect(followUp(task.id, 2, easy)).toMatchObject({
          pause: true,
          now: expect.stringContaining("Lopeta"),
        });
        expect(followUp(task.id, 3, easy).pause).toBe(true);
      }
    }
  });
});
const entry = {
  activity: "passerby",
  date: localDay(),
  name: "  Milo ",
  note: "  Katsoi rauhassa  ",
  easy: false,
  response: 0,
} as const;
describe("private browser diary", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });
  it("preserves unrelated storage and keeps records from both writers, newest event day first", () => {
    localStorage.setItem("other-key", "abc");
    const a = addEntry(entry);
    const b = addEntry({ ...entry, date: "2020-02-29", name: "Noki" });
    expect(readEntries().rows).toEqual([
      { ...a, note: "Katsoi rauhassa", name: "Milo" },
      b,
    ]);
    forget(a.id);
    expect(readEntries().rows).toEqual([b]);
    expect(localStorage.getItem("other-key")).toBe("abc");
  });
  it("isolates malformed, stale and mis-keyed rows without rewriting them", () => {
    const a = addEntry(entry);
    localStorage.setItem(prefix + "bad", "{");
    localStorage.setItem(prefix + "mismatch", JSON.stringify(a));
    localStorage.setItem(
      prefix + "old",
      JSON.stringify({ ...a, activity: "retired" }),
    );
    expect(readEntries()).toEqual({ rows: [a], skipped: true, blocked: false });
    expect(localStorage.getItem(prefix + "bad")).toBe("{");
  });
  it("rejects impossible dates, excessive free text and future entries", () => {
    for (const date of ["2025-02-29", "9999-12-31", "2024-06-31"])
      expect(() => addEntry({ ...entry, date })).toThrow();
    expect(() => addEntry({ ...entry, note: "a".repeat(141) })).toThrow();
    expect(readEntries().rows).toHaveLength(0);
  });
  it("does not claim to save or remove an old record if storage is full", () => {
    const before = addEntry(entry);
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("Full", "QuotaExceededError");
    });
    expect(() => addEntry({ ...entry, name: "Z" })).toThrow("Full");
    expect(readEntries().rows).toEqual([before]);
  });
});

it("replaces only an untouched placeholder, keeps an edited page and never evicts a full book", () => {
  const draft = newScrapbookDraft();
  const page = { ...newScrapbookPage("poster"), title: "Polkupyörä pihalla" };
  expect(withMemory(draft, page).pages).toEqual([page]);
  draft.pages[0].caption = "Ensimmäinen ilta";
  expect(withMemory(draft, page).pages).toEqual([draft.pages[0], page]);
  expect(draft.pages).toHaveLength(1);
  const full = {
    ...draft,
    pages: Array.from({ length: 24 }, () => newScrapbookPage()),
  };
  expect(() => withMemory(full, page)).toThrow("24");
  expect(full.pages).toHaveLength(24);
});
