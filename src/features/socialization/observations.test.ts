import { afterEach, describe, expect, it, vi } from "vitest";
import { buildStory } from "@/features/growth-story/story";
import { rememberBookReturn, takeBookReturn } from "@/utils/authReturn";
import { addEntry, finishMove, prefix, readEntries } from "./log";
import {
  asMoment,
  ordered,
  parseObservation,
  sameObservation,
} from "./observations";
vi.mock("@/integrations/supabase/client", () => ({
  SUPABASE_URL: "https://test.supabase.co",
  supabase: {},
}));
const scope = {
  owner: "11111111-1111-4111-8111-111111111111",
  dog: "22222222-2222-4222-8222-222222222222",
};
const row = {
  id: "33333333-3333-4333-8333-333333333333",
  user_id: scope.owner,
  dog_id: scope.dog,
  activity: "dog",
  response: 1,
  day: "2026-03-03",
  note: "Etäisyys auttoi.",
  easy: true,
  created_at: "2026-03-03T08:30:00Z",
};
const obs = parseObservation(row, scope);
afterEach(() => {
  localStorage.clear();
  sessionStorage.clear();
});
describe("socialization across devices", () => {
  it("rejects foreign owners, other dogs, malformed days and unsupported responses", () => {
    for (const delta of [
      { dog_id: scope.owner },
      { user_id: scope.dog },
      { day: "2026-02-29" },
      { activity: "unlisted" },
      { response: 4 },
      { note: "x".repeat(141) },
    ])
      expect(() => parseObservation({ ...row, ...delta }, scope)).toThrow();
  });
  it("accepts only identical retries regardless of server timestamps", () => {
    expect(sameObservation(obs, { ...obs })).toBe(true);
    for (const delta of [
      { id: scope.dog },
      { date: "2026-03-04" },
      { easy: false },
      { note: "Toinen" },
      { response: 0 as const },
      { activity: "cat" as const },
    ])
      expect(sameObservation(obs, { ...obs, ...delta })).toBe(false);
  });
  it("sorts by calendar day first and keeps individual observations, photo and weight on the same day", () => {
    const later = { ...obs, id: scope.dog, recorded: obs.recorded + 10 };
    const earlier = {
      ...later,
      date: "2026-03-02",
      recorded: obs.recorded + 100,
    };
    expect(ordered([obs, earlier, later])).toEqual([later, obs, earlier]);
    const story = buildStory(
      {
        name: "Pentu",
        memories: [
          asMoment(later),
          asMoment(obs),
          {
            id: "photo",
            date: obs.date,
            title: "Kuva",
            text: "",
            image: { kind: "local", src: "test", alt: "pentu" },
          },
        ],
        weights: [{ date: obs.date, weight: 4, id: "measurement" }],
      },
      obs.date,
    );
    expect(story.frames.map((f) => f.moment?.observation)).toEqual([
      undefined,
      later.id,
      obs.id,
    ]);
    expect(story.frames[2].photo?.id).toBe("photo");
    expect(story.frames[2].reading?.weight).toBe(4);
    expect(story.frames[2].moment?.text).toContain(obs.note);
    expect(story.pictures).toHaveLength(1);
  });
  it("leaves a browser entry changed from another tab during a transfer intact", () => {
    const entry = addEntry({
      name: "Pentu",
      date: obs.date,
      activity: obs.activity,
      easy: true,
      response: 1,
      note: obs.note,
    });
    localStorage.setItem(
      prefix + entry.id,
      JSON.stringify({ ...entry, note: "Uusi versio" }),
    );
    expect(() => finishMove(entry)).toThrow();
    expect(readEntries().rows[0]?.note).toBe("Uusi versio");
  });
  it("returns from sign-in once without accepting a foreign dog or a custom redirect", () => {
    const page = "/guides/socialization#merkinnat";
    expect(
      rememberBookReturn(
        "?next=socialization&koira=someone&redirect=https://example.com",
      ),
    ).toBe(page);
    sessionStorage.clear();
    expect(takeBookReturn()).toBe(page);
    expect(takeBookReturn()).toBe("/");
    expect(rememberBookReturn("?next=//example.com")).toBe("/");
  });
});
