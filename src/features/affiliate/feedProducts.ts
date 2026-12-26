import royalCaninMiniWet from "@/assets/peten/royal-canin-mini-puppy-wet.webp";
import foodPaths from "./petenFoodPaths.json";
import savottaNiukka from "@/assets/partioaitta/savotta-niukka.webp";
import petzlTikkina from "@/assets/partioaitta/petzl-tikkina.webp";
import thermosFbb500 from "@/assets/partioaitta/thermos-fbb-500.webp";
import britCarePuppy from "@/assets/peten/brit-care-puppy.webp";
import royalCaninMiniPuppy from "@/assets/peten/royal-canin-mini-puppy.webp";
import royalCaninMediumPuppy from "@/assets/peten/royal-canin-medium-puppy.webp";
import royalCaninMaxiPuppy from "@/assets/peten/royal-canin-maxi-puppy.webp";
import royalCaninMiniAdult from "@/assets/peten/royal-canin-mini-adult.webp";
import trixieBowl from "@/assets/peten/trixie-teraskuppi.webp";

import hauHauPentuEmo from "@/assets/peten/hau-hau-pentu-emo.webp";
import royalCaninLabradorPuppy from "@/assets/peten/royal-canin-labrador-puppy.webp";
import royalCaninGiantPuppy from "@/assets/peten/royal-canin-giant-puppy.webp";
import britCareJuniorLarge from "@/assets/peten/brit-care-junior-large.webp";
import britCareAdultLarge from "@/assets/peten/brit-care-adult-large.webp";
import hauHauKanaRiisiKaura from "@/assets/peten/hau-hau-kana-riisi-kaura.webp";
import hauHauLammasRiisiKaura from "@/assets/peten/hau-hau-lammas-riisi-kaura.webp";
import hauHauPienille from "@/assets/peten/hau-hau-pienille.webp";
import primadogChickenPotato from "@/assets/peten/primadog-chicken-potato.webp";

function feedProduct(name: string, image: string, url: string, tracking: string) {
  return { name, image, url, affiliateUrl: tracking + "&url=" + url };
}

const multipackSku = "1393421393424";
export type PetenFoodSku = Exclude<keyof typeof foodPaths, typeof multipackSku>;

export function petenFoodPackage(name: string, image: string, sku: PetenFoodSku) {
  const url = `https://www.petenkoiratarvike.com/tuote/${foodPaths[sku]}?pid=${sku}`;
  return { sku, ...feedProduct(name, image, url,
    `https://pin.petenkoiratarvike.com/t/t?a=1979404904&as=2131001890&t=2&tk=1&cupa_sku=${sku}&fid=2969`) };
}

export const miniWetFoodName = "Royal Canin Mini Puppy Gravy";
export const miniWetPackPouches = { standard: 12, multipack: 48 } as const;

// This multipack has its own merchant URL and SKU despite sharing a GTIN with the 12-pack.
export const miniWetMultipack = {
  name: `${miniWetFoodName}, ${miniWetPackPouches.multipack} × 85 g (4 × 12 pussia)`,
  sku: multipackSku,
  url: `https://www.petenkoiratarvike.com/tuote/${foodPaths[multipackSku]}`,
};
export const miniWetMultipackTracking = "https://pin.petenkoiratarvike.com/t/t?a=1979404904&as=2131001890&t=2&tk=1&cupa_sku=1393421393424&fid=2969&url=" + miniWetMultipack.url;

export const FEED_PRODUCTS = {
  "royal-canin-mini-puppy-gravy": petenFoodPackage(
    `${miniWetFoodName}, ${miniWetPackPouches.standard} × 85 g`, royalCaninMiniWet, "139342",
  ),
  "hau-hau-puppy": petenFoodPackage(
    "Hau-Hau Champion Pennuille ja emoille", hauHauPentuEmo, "216687",
  ),
  "royal-canin-labrador-puppy": petenFoodPackage(
    "Royal Canin Labrador Retriever Puppy", royalCaninLabradorPuppy, "005991",
  ),
  "royal-canin-giant-puppy-fi": petenFoodPackage(
    "Royal Canin Giant Puppy", royalCaninGiantPuppy, "001450",
  ),
  "brit-care-hypoallergenic-junior-large": petenFoodPackage(
    "Brit Care Hypoallergenic Junior Large Breed", britCareJuniorLarge, "201836",
  ),
  "brit-care-hypoallergenic-adult-large-en": petenFoodPackage(
    "Brit Care Hypoallergenic Adult Large Breed", britCareAdultLarge, "201839",
  ),
  "hauhau-kana-riisi-kaura-adult-fi": petenFoodPackage(
    "Hau-Hau Champion Kanaa, riisiä ja kauraa", hauHauKanaRiisiKaura, "216690",
  ),
  "hauhau-lammas-riisi-kaura-adult-fi": petenFoodPackage(
    "Hau-Hau Champion Lammasta, riisiä ja kauraa", hauHauLammasRiisiKaura, "216689",
  ),
  "hauhau-kana-riisi-kaura-small-fi": petenFoodPackage(
    "Hau-Hau Champion Kanaa, riisiä ja kauraa pienille koirille", hauHauPienille, "216688",
  ),
  "primadog-adult-fi": petenFoodPackage(
    "PrimaDog Chicken & Potato", primadogChickenPotato, "154031",
  ),
  "partioaitta_pack": feedProduct(
    "Savotta Niukka 20 l", savottaNiukka,
    "https://www.partioaitta.fi/savotta-paivareppu-unisex-niukka-20l-black-3012897/",
    "https://in.partioaitta.fi/t/t?a=1487388055&as=2131001890&t=2&tk=1&cupa_sku=PAR_6419134210508&fid=2195",
  ),
  "partioaitta_lamp": feedProduct(
    "Petzl Tikkina", petzlTikkina,
    "https://www.partioaitta.fi/petzl-otsalamppu-tikkina-green-3005183/?sku=3342540839083",
    "https://in.partioaitta.fi/t/t?a=1487388055&as=2131001890&t=2&tk=1&cupa_sku=3342540839083&fid=168",
  ),
  "partioaitta_bottle": feedProduct(
    "Thermos FBB 0,5 l", thermosFbb500,
    "https://www.partioaitta.fi/thermos-termospullo-fbb-500-midnight-red-1002899/?sku=200085338139",
    "https://in.partioaitta.fi/t/t?a=1487388055&as=2131001890&t=2&tk=1&cupa_sku=200085338139&fid=168",
  ),
  puppy_bowl: feedProduct(
    "Trixie-teräskuppi liukuesteellä", trixieBowl,
    "https://www.petenkoiratarvike.com/tuote/koiran-teraskuppi-liukuesteella-trixie-P105504?pid=105504",
    "https://pin.petenkoiratarvike.com/t/t?a=1979404904&as=2131001890&t=2&tk=1&cupa_sku=105504&fid=2969",
  ),
  "brit-care-hypoallergenic-puppy": petenFoodPackage(
    "Brit Care Hypoallergenic Puppy", britCarePuppy, "201829",
  ),
  "royal-canin-mini-puppy-fi": petenFoodPackage(
    "Royal Canin Mini Puppy", royalCaninMiniPuppy, "026605",
  ),
  "royal-canin-maxi-puppy-fi": petenFoodPackage(
    "Royal Canin Maxi Puppy", royalCaninMaxiPuppy, "001404",
  ),
  "royal-canin-medium-puppy-fi": petenFoodPackage(
    "Royal Canin Medium Puppy, kuivaruoka", royalCaninMediumPuppy, "001397",
  ),
  "royal-canin-mini-adult-fi": petenFoodPackage(
    "Royal Canin Mini Adult, 2 kg", royalCaninMiniAdult, "207783",
  ),
} as const;

export function getFeedProduct(key: string) {
  if (Object.prototype.hasOwnProperty.call(FEED_PRODUCTS, key)) {
    return FEED_PRODUCTS[key as keyof typeof FEED_PRODUCTS];
  }
}
