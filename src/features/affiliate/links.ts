import { foodRecalls } from "@/data/foodRecalls";
import { FEED_PRODUCTS, getFeedProduct, miniWetMultipack } from "./feedProducts";

export const PETEN_NAME = "Peten Koiratarvike";
export const PARTIOAITTA_NAME = "Partioaitta";

export const PETEN_DESTINATIONS = {
  "royal-canin-mini-puppy-gravy": FEED_PRODUCTS["royal-canin-mini-puppy-gravy"].url,
  "hau-hau-puppy": FEED_PRODUCTS["hau-hau-puppy"].url,
  "royal-canin-labrador-puppy": FEED_PRODUCTS["royal-canin-labrador-puppy"].url,
  "royal-canin-giant-puppy-fi": FEED_PRODUCTS["royal-canin-giant-puppy-fi"].url,
  "brit-care-hypoallergenic-junior-large": FEED_PRODUCTS["brit-care-hypoallergenic-junior-large"].url,
  "brit-care-hypoallergenic-adult-large-en": FEED_PRODUCTS["brit-care-hypoallergenic-adult-large-en"].url,
  "hauhau-kana-riisi-kaura-adult-fi": FEED_PRODUCTS["hauhau-kana-riisi-kaura-adult-fi"].url,
  "hauhau-lammas-riisi-kaura-adult-fi": FEED_PRODUCTS["hauhau-lammas-riisi-kaura-adult-fi"].url,
  "hauhau-kana-riisi-kaura-small-fi": FEED_PRODUCTS["hauhau-kana-riisi-kaura-small-fi"].url,
  "primadog-adult-fi": FEED_PRODUCTS["primadog-adult-fi"].url,
  kong_ultimate:
    "https://www.petenkoiratarvike.com/tuote/koiran-turvavyo-kong-ultimate-P203487?pid=203487",
  preparation:
    "https://www.petenkoiratarvike.com/kategoria/koirat/koiranpennut-10",
  puppy_bowl: FEED_PRODUCTS.puppy_bowl.url,
  "royal-canin-medium-puppy-fi": FEED_PRODUCTS["royal-canin-medium-puppy-fi"].url,
  "brit-care-hypoallergenic-puppy":
    FEED_PRODUCTS["brit-care-hypoallergenic-puppy"].url,
  "royal-canin-mini-puppy-fi":
    FEED_PRODUCTS["royal-canin-mini-puppy-fi"].url,
  "royal-canin-maxi-puppy-fi":
    FEED_PRODUCTS["royal-canin-maxi-puppy-fi"].url,
  "royal-canin-mini-adult-fi":
    FEED_PRODUCTS["royal-canin-mini-adult-fi"].url,
} as const;

export const PARTIOAITTA_DESTINATIONS = {
  partioaitta_headlamps:
    "https://www.partioaitta.fi/varusteet/valaisimet/otsalamput/",
  partioaitta_thermos:
    "https://www.partioaitta.fi/varusteet/retkiruokailu/termokset/termospullot/",
  partioaitta_pack: FEED_PRODUCTS.partioaitta_pack.url,
  partioaitta_lamp: FEED_PRODUCTS.partioaitta_lamp.url,
  partioaitta_bottle: FEED_PRODUCTS.partioaitta_bottle.url,
} as const;

const shopDestinations = { ...PETEN_DESTINATIONS, ...PARTIOAITTA_DESTINATIONS };
export type PetenDestination = keyof typeof PETEN_DESTINATIONS;
export type ShopDestination = keyof typeof shopDestinations;

export const SHOP_PLACEMENTS = {
  car_travel: { path: "/guides/retki", retailer: "peten" },
  food_catalog: { path: "/guides/feeding", retailer: "peten" },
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
        (destination === "preparation" || destination === "puppy_bowl") ? "preparation_guide" : "food_result",
    } as const;
  }
  return {
    url: PARTIOAITTA_DESTINATIONS[destination],
    name: PARTIOAITTA_NAME,
    trackingOrigin: "https://in.partioaitta.fi",
    placement:
      destination === "partioaitta_headlamps" || destination === "partioaitta_lamp"
        ? "winter_walk"
        : "day_trip",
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
      const feed = getFeedProduct(key);
      const validOrigin = link.origin === destination.trackingOrigin ||
        (feed && link.origin === new URL(feed.affiliateUrl).origin);
      if (
        validOrigin &&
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

export const ADTRACTION_LINKS: Partial<Record<ShopDestination, string>> = {
  ...Object.fromEntries(
    Object.entries(FEED_PRODUCTS).map(([key, product]) => [key, product.affiliateUrl]),
  ),
  kong_ultimate:
    "https://pin.petenkoiratarvike.com/t/t?a=1979404904&as=2131001890&t=2&tk=1&cupa_sku=203487&fid=2969&url=" +
    PETEN_DESTINATIONS.kong_ultimate,
  ...readAdtractionLinks(import.meta.env.VITE_ADTRACTION_LINKS),
};

export function isFoodShopDestination(key: string): key is PetenDestination {
  return isPetenDestination(key) && getShopDestination(key).placement === "food_result";
}


export function miniWetMultipackAvailable() {
  return foodOfferAvailable("royal-canin-mini-puppy-gravy") && !foodRecalls[miniWetMultipack.url];
}

export function foodOfferAvailable(foodId: string): foodId is PetenDestination {
  return isFoodShopDestination(foodId) && !foodRecalls[foodId] && !foodRecalls[PETEN_DESTINATIONS[foodId]];
}
