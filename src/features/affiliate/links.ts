export const PETEN_NAME = "Peten Koiratarvike";

export const PETEN_DESTINATIONS = {
  preparation:
    "https://www.petenkoiratarvike.com/kategoria/koirat/koiranpennut-10",
  "brit-care-hypoallergenic-puppy":
    "https://www.petenkoiratarvike.com/tuote/brit-care-dog-puppy-hypoallergenic-P201829",
  "royal-canin-mini-puppy-fi":
    "https://www.petenkoiratarvike.com/tuote/royal-canin-mini-puppy-P026604",
  "royal-canin-maxi-puppy-fi":
    "https://www.petenkoiratarvike.com/tuote/royal-canin-maxi-puppy-P001404",
  "royal-canin-mini-adult-fi":
    "https://www.petenkoiratarvike.com/tuote/royal-canin-mini-adult-P026608",
} as const;

export type PetenDestination = keyof typeof PETEN_DESTINATIONS;
export type ShopPlacement = "food_result" | "preparation_guide";

export function isPetenDestination(value: string): value is PetenDestination {
  return Object.prototype.hasOwnProperty.call(PETEN_DESTINATIONS, value);
}

export function readAdtractionLinks(raw: string | undefined) {
  const links: Partial<Record<PetenDestination, string>> = {};
  if (!raw) return links;

  let configured: unknown;
  try {
    configured = JSON.parse(raw);
  } catch {
    return links;
  }
  if (
    !configured ||
    typeof configured !== "object" ||
    Array.isArray(configured)
  ) {
    return links;
  }

  for (const [key, href] of Object.entries(configured)) {
    if (!isPetenDestination(key) || typeof href !== "string") continue;
    try {
      const link = new URL(href);
      if (
        link.origin === "https://track.adtraction.com" &&
        link.pathname === "/t/t" &&
        !link.username &&
        !link.password &&
        !link.hash &&
        /^[1-9]\d*$/.test(link.searchParams.get("a") ?? "") &&
        /^[1-9]\d*$/.test(link.searchParams.get("as") ?? "") &&
        link.searchParams.getAll("url").length === 1 &&
        link.searchParams.get("url") === PETEN_DESTINATIONS[key]
      ) {
        links[key] = href;
      }
    } catch {
      // A malformed setting leaves the direct product link in use.
    }
  }
  return links;
}

export const ADTRACTION_LINKS = readAdtractionLinks(
  import.meta.env.VITE_ADTRACTION_LINKS,
);
export const HAS_ADTRACTION_LINKS = Object.keys(ADTRACTION_LINKS).length > 0;
export const HAS_CALCULATOR_ADTRACTION_LINKS = Object.keys(
  ADTRACTION_LINKS,
).some((key) => key !== "preparation");
