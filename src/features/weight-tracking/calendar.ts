import { localDay } from "@/utils/localDay";
import { stableKey } from "./transfer";
import { isMeasurementDay } from "./measurements";
import site from "@/data/sitePages.json";

export function nextWeek(now = new Date()) {
  const day = new Date(now);
  day.setHours(12, 0, 0, 0);
  day.setDate(day.getDate() + 7);
  return localDay(day);
}

// Match against the signed-in owner's dogs only. No account ID, dog ID, name
// or recorded weight is needed in the calendar or in a request URL.
export function reminderKey(id: string) {
  return stableKey("pentulaskuri/calendar/" + id);
}

const stamp = (value: Date) => value.toISOString().replace(/[-:]|\.\d{3}/g, "");
function fold(line: string) {
  const encoder = new TextEncoder();
  const lines = [""];
  for (const char of line) {
    if (encoder.encode(lines[lines.length - 1] + char).length > 75)
      lines.push(" ");
    lines[lines.length - 1] += char;
  }
  return lines.join("\r\n");
}

export function calendarEvent(
  day: string,
  time: string,
  adult: boolean,
  key: string,
  now = new Date(),
) {
  const start = new Date(day + "T" + time + ":00");
  if (
    !isMeasurementDay(day, "9999-12-31") ||
    !/^[0-2]\d:[0-5]\d$/.test(time) ||
    !Number.isFinite(start.getTime()) ||
    start <= now ||
    localDay(start) !== day ||
    start.getHours() !== Number(time.slice(0, 2)) ||
    start.getMinutes() !== Number(time.slice(3)) ||
    !/^(?:[a-f0-9]{32}|local)$/.test(key)
  )
    return null;
  const url =
    site.origin +
    "/weight-tracker" +
    (adult ? "?vaihe=aikuinen" : "") +
    "#punnitus-" +
    key;
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Pentulaskuri//Punnitus//FI",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    "UID:" + key + "-" + stamp(start) + "@pentulaskuri.com",
    "DTSTAMP:" + stamp(now),
    "DTSTART:" + stamp(start),
    "DTEND:" + stamp(new Date(+start + 600000)),
    "SUMMARY:Punnitse koira",
    "CLASS:PRIVATE",
    "TRANSP:TRANSPARENT",
    "DESCRIPTION:Avaa painonseuranta ja kirjaa tämän päivän paino.\\n" + url,
    "URL:" + url,
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    "TRIGGER:PT0S",
    "DESCRIPTION:Punnitse koira",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ]
    .map(fold)
    .join("\r\n");
}
