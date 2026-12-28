import { afterEach, expect, it } from "vitest";
import { calendarEvent, nextWeek } from "./calendar";
import { parseMeasuredWeight, secondWithinFortnight } from "./measurements";
import { referralOrigin } from "@/utils/ga4";
import { rememberBookReturn, takeBookReturn } from "@/utils/authReturn";

afterEach(() => {
  localStorage.clear();
  sessionStorage.clear();
});

it("accepts measured decimal kilos only at database precision", () => {
  expect(parseMeasuredWeight(" 2,35 ")).toBe(2.35);
  for (const raw of ["", "0", "7–9", "-1", "5.005", "201", "2e1"])
    expect(parseMeasuredWeight(raw)).toBeNull();
});

it("uses local days and measures just the first return within fourteen days", () => {
  const first = {
    id: "a",
    weight: 4,
    date: "2026-03-19",
    created_at: "2026-03-19T13:00:00",
  };
  const returning = new Date("2026-04-02T18:00:00");
  expect(secondWithinFortnight([first], returning)).toBe(true);
  expect(secondWithinFortnight([first], new Date("2026-04-03T08:01:00"))).toBe(
    false,
  );
  expect(secondWithinFortnight([first], new Date(first.created_at))).toBe(
    false,
  );
  expect(
    secondWithinFortnight(
      [first, { ...first, created_at: "2026-03-25T18:00:00" }],
      returning,
    ),
  ).toBe(false);
});

it("folds UTF-8 calendar lines and rejects expired or injected values", () => {
  const now = new Date("2026-12-28T13:00:00");
  const key = "b".repeat(32);
  expect(nextWeek(now)).toBe("2027-01-04");
  const ics = calendarEvent("2027-01-04", "09:15", true, key, now)!;
  for (const line of ics.split("\r\n"))
    expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
  expect(ics.replace(/\r\n /g, "")).toContain(
    "URL:https://www.pentulaskuri.com/weight-tracker?vaihe=aikuinen#punnitus-" +
      key,
  );
  expect(ics).toContain("BEGIN:VALARM\r\n");
  expect(ics).toContain(
    "DTSTART:" +
      new Date("2027-01-04T09:15:00")
        .toISOString()
        .replace(/[-:]|\.\d{3}/g, ""),
  );
  expect(calendarEvent("2026-12-28", "12:00", false, key, now)).toBeNull();
  expect(calendarEvent("2027-02-29", "09:10", false, key, now)).toBeNull();
  expect(
    calendarEvent("2027-01-04", "09:10", false, "local\r\nATTENDEE:x", now),
  ).toBeNull();
});

it("limits return routes and strips social referral details", () => {
  const hash = "#punnitus-" + "a".repeat(32);
  rememberBookReturn("?next=weights&vaihe=aikuinen", hash);
  sessionStorage.clear();
  expect(takeBookReturn("?next=weights")).toBe(
    "/weight-tracker?vaihe=aikuinen" + hash,
  );
  expect(rememberBookReturn("?next=weights", "#https://example.invalid")).toBe(
    "/weight-tracker#siirra",
  );
  expect(referralOrigin("https://l.instagram.com/?ref=sensitive")).toBe(
    "https://l.instagram.com/",
  );
  expect(referralOrigin("https://facebook.com.invalid/?secret")).toBe("");
  expect(referralOrigin("not a URL")).toBe("");
});
