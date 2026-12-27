import {
  ageInDays,
  growthMeasurements,
} from "@/features/weight-tracking/growthReference";
import {
  isMeasurementDay,
  type WeightMeasurement,
} from "@/features/weight-tracking/measurements";
import type { ScrapbookDraft } from "@/features/annual-book/scrapbook";
import { localDay } from "@/utils/localDay";

export type StoryImage = {
  kind: "private" | "local" | "example";
  src: string;
  alt: string;
};
export type Moment = {
  id: string;
  date: string;
  title: string;
  text: string;
  image?: StoryImage;
  added?: boolean;
  page?: string;
  observation?: string;
};
export type StoryInput = {
  memories: Moment[];
  weights: WeightMeasurement[];
  birth?: string;
  name: string;
  notes?: string[];
  demo?: boolean;
};
export type Frame = {
  id: string;
  date: string;
  day: number;
  moment?: Moment;
  photo?: Moment;
  reading?: WeightMeasurement;
  previous?: WeightMeasurement;
  age?: number;
};
export function buildStory(input: StoryInput, today = localDay()) {
  const until = input.demo ? "9999-12-31" : today;
  const birth =
    input.birth && isMeasurementDay(input.birth, until) ? input.birth : "";
  const weights = growthMeasurements(input.weights, birth, until);
  const memories = input.memories.filter(
    (m) => isMeasurementDay(m.date, until) && m.date >= birth,
  );
  const groups = new Map<string, Moment[]>();
  for (const m of memories) {
    if (!groups.has(m.date)) groups.set(m.date, []);
    groups.get(m.date)!.push(m);
  }
  const byDay = new Map(weights.map((w) => [w.date, w]));
  const dates = Array.from(new Set([...groups.keys(), ...byDay.keys()])).sort();
  const origin = dates[0];
  const frames: Frame[] = [];
  const pictures: Frame[] = [];
  const stops: { day: number; index: number }[] = [];
  let photo: Moment | undefined;
  let reading: WeightMeasurement | undefined;
  let previous: WeightMeasurement | undefined;
  for (const date of dates) {
    const row = byDay.get(date);
    if (row) {
      previous = reading;
      reading = row;
    }
    const day = ageInDays(origin, date);
    const moments = groups
      .get(date)
      ?.sort((a, b) => Number(!!b.image) - Number(!!a.image)) ?? [undefined];
    stops.push({ day, index: frames.length });
    for (const moment of moments) {
      if (moment?.image) photo = moment;
      const frame: Frame = {
        id: moment ? "m" + moment.id : "w" + date,
        day,
        date,
        moment,
        photo,
        reading,
        previous,
        age: birth ? ageInDays(birth, date) : undefined,
      };
      frames.push(frame);
      if (moment?.image) pictures.push(frame);
    }
  }
  const points = weights.map((w) => ({ ...w, day: ageInDays(origin, w.date) }));
  return {
    frames,
    points,
    stops,
    pictures,
    memories: memories.length,
    omitted:
      input.memories.length -
      memories.length +
      input.weights.length -
      weights.length,
  };
}
export type Story = ReturnType<typeof buildStory>;
export function localMemories(draft: ScrapbookDraft) {
  const result: Moment[] = [];
  for (const p of draft.pages) {
    const image =
      p.imageSource === "own" && p.image
        ? {
            kind: "local" as const,
            src: p.image,
            alt: p.imageDescription || p.title || "Oma kuva",
          }
        : undefined;
    const text = [p.caption.trim(), p.quote.trim()].filter(Boolean).join("\n");
    if (!image && !text) continue;
    result.push({
      id: p.id,
      date: p.date,
      title: p.title || "Kirjan sivu",
      text,
      image,
    });
  }
  return result;
}
