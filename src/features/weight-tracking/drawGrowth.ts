import { formatDay } from "@/features/annual-book/model";
import { changeLabel, kgText, type Reading } from "./explorer";
import { ageInDays } from "./growthReference";

export type Content = { entries: Reading[]; name: string; demo?: boolean };

export function draw(
  canvas: HTMLCanvasElement,
  { entries, name, demo }: Content,
  photo: HTMLImageElement | null,
) {
  const c = canvas.getContext("2d");
  if (!c) throw Error("Canvas unavailable");
  const ink = "#103a32",
    paper = "#fffaf0",
    gold = "#ffd991",
    rust = "#974432";
  const first = entries[0],
    last = entries[entries.length - 1];
  const elapsed = ageInDays(first.date, last.date);
  c.fillStyle = paper;
  c.fillRect(0, 0, 1080, 1350);
  c.fillStyle = ink;
  c.fillRect(0, 0, 1080, 440);
  c.save();
  c.beginPath();
  c.rect(0, 0, 1080, 440);
  c.clip();
  c.strokeStyle = "#265046";
  c.lineWidth = 2;
  for (let i = 0; i < 10; i++) {
    c.beginPath();
    c.arc(835, 220, 183 + 26 * i, -Math.PI, Math.PI);
    c.stroke();
  }
  c.restore();
  const text = (
    value: string,
    x: number,
    y: number,
    font: string,
    color = ink,
    max = 950,
    align: CanvasTextAlign = "left",
  ) => {
    c.fillStyle = color;
    c.textAlign = align;
    c.font = font;
    c.fillText(value, x, y, max);
  };
  text(
    demo ? "ESIMERKKI   /   KASVUKÄYRÄ" : "OMA KASVUKÄYRÄ",
    68,
    100,
    "bold 34px sans-serif",
    gold,
    568,
  );
  text(
    name.trim() || "Pentuni",
    64,
    257,
    "italic 118px Georgia, serif",
    paper,
    548,
  );
  text(
    entries.length === 1 ? "Yksi punnitus" : entries.length + " punnitusta",
    70,
    362,
    "40px sans-serif",
    paper,
    560,
  );
  c.save();
  c.beginPath();
  c.arc(835, 220, 158, 0, 2 * Math.PI);
  c.lineWidth = 5;
  c.strokeStyle = gold;
  c.stroke();
  c.clip();
  if (photo) {
    const size = Math.min(photo.naturalWidth, photo.naturalHeight);
    c.drawImage(
      photo,
      (photo.naturalWidth - size) / 2,
      (photo.naturalHeight - size) / 2,
      size,
      size,
      677,
      62,
      316,
      316,
    );
  } else {
    c.fillStyle = gold;
    c.fillRect(677, 62, 316, 316);
    c.translate(714, 114);
    c.scale(5.6, 5.6);
    c.lineCap = c.lineJoin = "round";
    c.lineWidth = 1.6;
    c.strokeStyle = ink;
    c.stroke(
      new Path2D(
        "M5 33c3-4 4-8 3-13C6 12 11 5 20 5c6 0 10 3 11 9l6 2c0 6-4 9-10 9h-3l1 7M7 29l17 3 M16 10c-4 3-5 12 0 14 5 2 7-5 5-11",
      ),
    );
    c.fillStyle = ink;
    c.beginPath();
    c.arc(26, 14, 1.4, 0, 2 * Math.PI);
    c.fill();
    c.fill(new Path2D("M33 16l3 1-2 2Z"));
  }
  c.restore();
  const facts = elapsed ? [first, last] : [first];
  facts.forEach((v, i) => {
    const x = i ? 1008 : 70,
      align = i ? "right" : "left";
    text(formatDay(v.date), x, 534, "38px sans-serif", ink, 444, align);
    text(kgText(v.weight), x, 632, "82px Georgia, serif", ink, 430, align);
  });
  const max = entries.reduce((m, e) => Math.max(m, e.weight), 0);
  const step = Math.ceil((max * 1.04 * 10) / 4) / 10;
  for (let i = 0; i <= 4; i++) {
    const y = 1060 - i * 82;
    text(
      kgText(i * step),
      134,
      y + 10,
      "28px sans-serif",
      "#425c52",
      108,
      "right",
    );
    c.beginPath();
    c.moveTo(160, y);
    c.lineTo(997, y);
    c.strokeStyle = "#c6cec2";
    c.lineWidth = 2;
    c.stroke();
  }
  const points = entries.map((e) => ({
    x: elapsed ? 160 + (837 * ageInDays(first.date, e.date)) / elapsed : 578,
    y: 1060 - (e.weight * 82) / step,
  }));
  c.beginPath();
  points.forEach((p) => c.lineTo(p.x, p.y));
  c.strokeStyle = ink;
  c.lineJoin = "round";
  c.lineWidth = 7;
  c.stroke();
  points.forEach(({ x, y }, i) => {
    const end = i === points.length - 1;
    if (!end && i && points.length > 70) return;
    c.beginPath();
    c.arc(x, y, end ? 15 : 9, 0, 2 * Math.PI);
    c.fillStyle = end ? rust : ink;
    c.fill();
    c.strokeStyle = paper;
    c.lineWidth = 3;
    c.stroke();
  });
  text(
    elapsed
      ? `Muutos ${changeLabel(first.weight, last.weight)}  ·  ${elapsed} ${elapsed === 1 ? "päivä" : "päivää"}`
      : "Yksi piste, yksi punnitus.",
    65,
    1170,
    "italic 50px Georgia, serif",
    rust,
  );
  text(
    demo ? "Kuvitteelliset mittaukset" : "Mitatut painot",
    68,
    1280,
    "33px sans-serif",
    ink,
    490,
  );
  text(
    "pentulaskuri.com",
    1008,
    1280,
    "bold 38px Georgia, serif",
    ink,
    400,
    "right",
  );
}
