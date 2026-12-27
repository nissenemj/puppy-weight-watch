import { equipment, type Plan } from "./packing";

// Rasterize a single local, shareable picture. No location or plan is sent to a service.
export async function makeCard(
  plan: Plan,
  image: HTMLImageElement | null,
): Promise<Blob> {
  const rows = equipment(plan);
  const card = document.createElement("canvas");
  card.width = 1080;
  card.height = 1350 + Math.max(0, rows.length - 4) * 114;
  const ctx = card.getContext("2d");
  if (!ctx) throw new Error("Image export unavailable");
  ctx.fillStyle = "#f8f6ed";
  ctx.fillRect(0, 0, card.width, card.height);
  ctx.fillStyle = "#17382e";
  ctx.fillRect(0, 0, 1080, 548);

  if (image?.complete && image.naturalWidth) {
    ctx.drawImage(image, 0, 80, 768, 390, 0, 0, 1080, 548);
    const shade = ctx.createLinearGradient(0, 0, 0, 548);
    shade.addColorStop(0, "#10271dbb");
    shade.addColorStop(0.42, "#10271d37");
    shade.addColorStop(1, "#10271df7");
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, 1080, 548);
  }
  ctx.strokeStyle = "#ffda84";
  ctx.lineWidth = 3;
  ctx.setLineDash([4, 12]);
  ctx.beginPath();
  ctx.moveTo(0, 248);
  ctx.bezierCurveTo(200, 220, 202, 120, 470, 201);
  ctx.bezierCurveTo(719, 287, 814, 162, 1080, 140);
  ctx.stroke();
  ctx.setLineDash([]);
  for (const [x, y] of [
    [121, 215],
    [308, 168],
    [586, 229],
    [930, 166],
  ]) {
    ctx.beginPath();
    ctx.fillStyle = "#ffda84";
    ctx.arc(x, y, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x, y, 18, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = "#fff9e9";
  ctx.font = "600 34px sans-serif";
  ctx.fillText("PENTULASKURI    /    RETKIKORTTI", 65, 94);
  ctx.font = "italic 100px Georgia, serif";
  ctx.fillText(plan.title.trim() || "Metsäretki", 60, 393, 956);
  ctx.font = "40px sans-serif";
  ctx.fillText(
    `${new Date().toLocaleDateString("fi-FI")}   ·   ${plan.selected.includes("duo") ? "Kaksi koiraa" : "Yksi koira"}`,
    65,
    480,
  );

  ctx.fillStyle = "#16392f";
  ctx.font = "60px Georgia, serif";
  ctx.fillText("Oma pakkauslista", 65, 658);
  ctx.textAlign = "right";
  ctx.font = "bold 42px sans-serif";
  ctx.fillText(`${plan.packed.length} / ${rows.length}`, 1010, 655);
  ctx.textAlign = "left";
  rows.forEach((item, index) => {
    const y = 767 + index * 114;
    ctx.fillStyle = "#ccd2c4";
    ctx.fillRect(65, y - 56, 950, 2);
    ctx.strokeStyle = ctx.fillStyle = "#174438";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(98, y, 25, 0, 2 * Math.PI);
    if (plan.packed.includes(item.id)) {
      ctx.fill();
      ctx.strokeStyle = "#fff9e9";
      ctx.beginPath();
      ctx.moveTo(85, y);
      ctx.lineTo(95, y + 9);
      ctx.lineTo(112, y - 10);
    }
    ctx.stroke();
    ctx.font = "43px sans-serif";
    ctx.fillText(item.name, 151, y + 14, 863);
  });
  ctx.font = "italic 39px Georgia, serif";
  ctx.fillText("pentulaskuri.com/guides/retki", 65, card.height - 65);
  return new Promise((resolve, reject) => {
    card.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Empty card"))),
      "image/png",
    );
  });
}
