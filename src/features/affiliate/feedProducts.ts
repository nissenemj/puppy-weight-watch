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

export function petenFoodPackage(name: string, image: string, sku: string, productPath: string) {
  const url = `https://www.petenkoiratarvike.com/tuote/${productPath}?pid=${sku}`;
  return feedProduct(name, image, url,
    `https://pin.petenkoiratarvike.com/t/t?a=1979404904&as=2131001890&t=2&tk=1&cupa_sku=${sku}&fid=2969`);
}

export const FEED_PRODUCTS = {
  "hau-hau-puppy": petenFoodPackage(
    "Hau-Hau Champion Pennuille ja emoille", hauHauPentuEmo, "216687",
    "hau-hau-champion-kana-riisi-ja-kaura-pennuille-P205338",
  ),
  "royal-canin-labrador-puppy": petenFoodPackage(
    "Royal Canin Labrador Retriever Puppy", royalCaninLabradorPuppy, "005991",
    "royal-canin-labrador-retriever-puppy-12-kg-P005991",
  ),
  "royal-canin-giant-puppy-fi": petenFoodPackage(
    "Royal Canin Giant Puppy", royalCaninGiantPuppy, "001450",
    "royal-canin-giant-puppy-P001414",
  ),
  "brit-care-hypoallergenic-junior-large": petenFoodPackage(
    "Brit Care Hypoallergenic Junior Large Breed", britCareJuniorLarge, "201836",
    "brit-care-dog-junior-large-breed-hypoallergenic-P201837",
  ),
  "brit-care-hypoallergenic-adult-large-en": petenFoodPackage(
    "Brit Care Hypoallergenic Adult Large Breed", britCareAdultLarge, "201839",
    "brit-care-dog-adult-large-breed-hypoallergenic-P201838",
  ),
  "hauhau-kana-riisi-kaura-adult-fi": petenFoodPackage(
    "Hau-Hau Champion Kanaa, riisiä ja kauraa", hauHauKanaRiisiKaura, "216690",
    "hau-hau-champion-kanaa-riisia-ja-kauraa-P205334",
  ),
  "hauhau-lammas-riisi-kaura-adult-fi": petenFoodPackage(
    "Hau-Hau Champion Lammasta, riisiä ja kauraa", hauHauLammasRiisiKaura, "216689",
    "hau-hau-champion-lammas-riisi-ja-kaura-P205335",
  ),
  "hauhau-kana-riisi-kaura-small-fi": petenFoodPackage(
    "Hau-Hau Champion Kanaa, riisiä ja kauraa pienille koirille", hauHauPienille, "216688",
    "hau-hau-champion-pienille-koirille-P208688",
  ),
  "primadog-adult-fi": petenFoodPackage(
    "PrimaDog Chicken & Potato", primadogChickenPotato, "154031",
    "primadog-chicken-potato-P139586",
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
  "brit-care-hypoallergenic-puppy": feedProduct(
    "Brit Care Hypoallergenic Puppy", britCarePuppy,
    "https://www.petenkoiratarvike.com/tuote/brit-care-dog-puppy-hypoallergenic-P201829?pid=201829",
    "https://pin.petenkoiratarvike.com/t/t?a=1979404904&as=2131001890&t=2&tk=1&cupa_sku=201829&fid=2969",
  ),
  "royal-canin-mini-puppy-fi": feedProduct(
    "Royal Canin Mini Puppy", royalCaninMiniPuppy,
    "https://www.petenkoiratarvike.com/tuote/royal-canin-mini-puppy-P026604?pid=026605",
    "https://pin.petenkoiratarvike.com/t/t?a=1979404904&as=2131001890&t=2&tk=1&cupa_sku=026605&fid=2969",
  ),
  "royal-canin-maxi-puppy-fi": feedProduct(
    "Royal Canin Maxi Puppy", royalCaninMaxiPuppy,
    "https://www.petenkoiratarvike.com/tuote/royal-canin-maxi-puppy-P001404?pid=001404",
    "https://pin.petenkoiratarvike.com/t/t?a=1979404904&as=2131001890&t=2&tk=1&cupa_sku=001404&fid=2969",
  ),
  "royal-canin-medium-puppy-fi": feedProduct(
    "Royal Canin Medium Puppy, kuivaruoka", royalCaninMediumPuppy,
    "https://www.petenkoiratarvike.com/tuote/royal-canin-medium-puppy-P001397?pid=001397",
    "https://pin.petenkoiratarvike.com/t/t?a=1979404904&as=2131001890&t=2&tk=1&cupa_sku=001397&fid=2969",
  ),
  "royal-canin-mini-adult-fi": feedProduct(
    "Royal Canin Mini Adult", royalCaninMiniAdult,
    "https://www.petenkoiratarvike.com/tuote/royal-canin-mini-adult-P026608?pid=207783",
    "https://pin.petenkoiratarvike.com/t/t?a=1979404904&as=2131001890&t=2&tk=1&cupa_sku=207783&fid=2969",
  ),
} as const;

export function getFeedProduct(key: string) {
  if (Object.prototype.hasOwnProperty.call(FEED_PRODUCTS, key)) {
    return FEED_PRODUCTS[key as keyof typeof FEED_PRODUCTS];
  }
}
