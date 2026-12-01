export const PETEN_NAME = "Peten Koiratarvike";
export const PARTIOAITTA_NAME = "Partioaitta";

export const PETEN_DESTINATIONS = {
  kong_ultimate:
    "https://www.petenkoiratarvike.com/tuote/koiran-turvavyo-kong-ultimate-P203487?pid=203487",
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

export const PARTIOAITTA_DESTINATIONS = {
  partioaitta_headlamps:
    "https://www.partioaitta.fi/varusteet/valaisimet/otsalamput/",
  partioaitta_thermos:
    "https://www.partioaitta.fi/varusteet/retkiruokailu/termokset/termospullot/",
} as const;

const shopDestinations = { ...PETEN_DESTINATIONS, ...PARTIOAITTA_DESTINATIONS };
export type PetenDestination = keyof typeof PETEN_DESTINATIONS;
export type ShopDestination = keyof typeof shopDestinations;

export const SHOP_PLACEMENTS = {
  car_travel: { path: "/guides/retki", retailer: "peten" },
  food_result: { path: "/calculator", retailer: "peten" },
  preparation_guide: { path: "/guides/pennun-hankinnat", retailer: "peten" },
  winter_walk: { path: "/guides/retki", retailer: "partioaitta" },
  day_trip: { path: "/guides/retki", retailer: "partioaitta" },
  outdoor_banner: { path: "/guides/retki", retailer: "partioaitta" },
} as const;
export type ShopPlacement = keyof typeof SHOP_PLACEMENTS;

export function isPetenDestination(value: string): value is PetenDestination {
  return Object.prototype.hasOwnProperty.call(PETEN_DESTINATIONS, value);
}

export function getShopDestination(destination: ShopDestination) {
  if (destination === "kong_ultimate") {
    return {
      url: PETEN_DESTINATIONS.kong_ultimate,
      name: PETEN_NAME,
      trackingOrigin: "https://pin.petenkoiratarvike.com",
      placement: "car_travel",
    } as const;
  }
  if (isPetenDestination(destination)) {
    return {
      url: PETEN_DESTINATIONS[destination],
      name: PETEN_NAME,
      trackingOrigin: "https://track.adtraction.com",
      placement:
        destination === "preparation" ? "preparation_guide" : "food_result",
    } as const;
  }
  return {
    url: PARTIOAITTA_DESTINATIONS[destination],
    name: PARTIOAITTA_NAME,
    trackingOrigin: "https://in.partioaitta.fi",
    placement:
      destination === "partioaitta_headlamps" ? "winter_walk" : "day_trip",
  } as const;
}

function isShopDestination(value: string): value is ShopDestination {
  return Object.prototype.hasOwnProperty.call(shopDestinations, value);
}

export function readAdtractionLinks(raw: string | undefined) {
  const links: Partial<Record<ShopDestination, string>> = {};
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
    if (!isShopDestination(key) || typeof href !== "string") continue;
    const destination = getShopDestination(key);
    try {
      const link = new URL(href);
      if (
        link.origin === destination.trackingOrigin &&
        link.pathname === "/t/t" &&
        !link.username &&
        !link.password &&
        !link.hash &&
        /^[1-9]\d*$/.test(link.searchParams.get("a") ?? "") &&
        /^[1-9]\d*$/.test(link.searchParams.get("as") ?? "") &&
        link.searchParams.getAll("url").length === 1 &&
        link.searchParams.get("url") === destination.url
      ) {
        links[key] = href;
      }
    } catch {
      // A malformed setting leaves the direct product link in use.
    }
  }
  return links;
}

export const ADTRACTION_LINKS = {
  kong_ultimate:
    "https://pin.petenkoiratarvike.com/t/t?a=1979404904&as=2131001890&t=2&tk=1&cupa_sku=203487&fid=2969&url=" +
    PETEN_DESTINATIONS.kong_ultimate,
  ...readAdtractionLinks(import.meta.env.VITE_ADTRACTION_LINKS),
};

export function isFoodShopDestination(key: string): key is PetenDestination {
  return isPetenDestination(key) && getShopDestination(key).placement === "food_result";
}

export const HAS_CALCULATOR_ADTRACTION_LINKS = Object.keys(
  ADTRACTION_LINKS,
).some(isFoodShopDestination);
