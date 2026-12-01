import type { DogFood, FoodAllergen } from "@/services/dogFoodService";
import { catalogCalculatorFood } from "./catalogCalculatorFood";
import { DOG_FOOD_INGREDIENTS } from "./dogFoodIngredients";

export const dietLabels = {
  wheatFree: "Vehnätön",
  grainFree: "Viljaton",
  glutenFree: "Gluteeniton",
} as const;

export type CatalogDiet = keyof typeof dietLabels;
const normalize = (text: string) => text.trim().toLocaleLowerCase("fi");

// These legacy names cover multiple recipes or do not identify a verifiable product.
// For example, Farm Food HE Classic contains wheat, while HE Gluten Free is a different recipe.
const ambiguousLegacyProducts = new Set([
  "FF-HE", "FF_HE_PUPPY", "EUK-LIGHT", "KAI-PUPPY", "MON-PUPPY",
  "BI-PENTU", "ANI-VF", "DAG-PUPPY", "MUSH-VP", "MUSH_PUPPY_RAW_T2", "MUSH_PUPPY_T2",
]);

const wheatIngredient = /(?:^|[^\p{L}])(?:[\p{L}]*vehnä(?!tön|ttöm)[\p{L}]*|spelt[\p{L}]*|wheat(?![- ]free)[\p{L}]*)(?:$|[^\p{L}])/iu;
const otherCereal = /(?:^|[^\p{L}])(?:kaura|ohra|riisi|ruis|maissi)[\p{L}]*(?:$|[^\p{L}])/iu;

export function catalogDiet(food: DogFood): Record<CatalogDiet, boolean> {
  if (food.review) return {
    wheatFree: food.review.wheatFree === true || food.review.grainFree === true,
    grainFree: food.review.grainFree === true,
    glutenFree: food.review.glutenFree === true,
  };
  const unknown = { wheatFree: false, grainFree: false, glutenFree: false };
  if (ambiguousLegacyProducts.has(food.product_code)) return unknown;

  const claims = new Set([...(food.special_features ?? []), ...(food.nutrition?.special_features ?? [])].map(normalize));
  const free = new Set(food.allergens?.filter(a => a.allergen_type === "free_from").map(a => normalize(a.allergen_name)));
  const contains = food.allergens?.filter(a => a.allergen_type === "contains").map(a => a.allergen_name) ?? [];
  const ingredients = [food.ingredients ?? "", ...(food.food_ingredients ?? []).map(i => i.ingredient_name), ...contains];
  const calculator = catalogCalculatorFood(food);
  const knownIngredients = calculator && DOG_FOOD_INGREDIENTS[calculator.id]?.ingredients;
  const hasWheat = ingredients.some(i => wheatIngredient.test(i)) || knownIngredients?.includes("wheat");
  // https://dagsmarkpetfood.fi/collections/koiran-kuivaruoat
  // The current Dagsmark Häme is fish and oats. Its older catalogue entry says fish and potato.
  const knownOatRecipe = (food.manufacturer === "Dagsmark" && food.product_code === "DAG-HAME") ||
    (food.manufacturer === "Jahti&Vahti" && ["JV_PUPPY", "JV-PENTU", "JV_PENTU"].includes(food.product_code));
  const hasCereal = contains.some(i => normalize(i) === "vilja") || hasWheat || ingredients.some(i => otherCereal.test(i)) ||
    knownIngredients?.some(i => ["corn", "rice", "oat", "barley"].includes(i)) || knownOatRecipe;

  // Printed claims apply to these particular dry recipes, independently of shop availability.
  // https://emea.acana.com/en/dogs/dog-food/eu-aca-puppy-junior.html
  const dryComplete = food.food_type === "Kuiva" && food.nutrition_type === "Täysravinto";
  const acanaPuppy = dryComplete && food.manufacturer === "Acana" && food.name === "Acana Puppy & Junior" &&
    ["ACANA_PUPPY_DRY", "ACANA_PUPPY"].includes(food.product_code);
  // Hau-Hau Pentu & Emo label: EAN 6430076899088. Brit Care Hypoallergenic Puppy: Peten SKU 201829.
  const grainClaim = Boolean(acanaPuppy || food.nutrition?.grain_free || claims.has("viljaton") || free.has("vilja"));
  const grainFree = !hasCereal && grainClaim;
  const wheatClaim = Boolean(calculator?.id === "hau-hau-puppy" || calculator?.id === "brit-care-hypoallergenic-puppy" || food.nutrition?.wheat_free || claims.has("vehnätön") || free.has("vehnä"));
  const glutenClaim = Boolean(food.nutrition?.gluten_free || claims.has("gluteeniton") || free.has("gluteeni"));
  return {
    grainFree,
    wheatFree: !hasWheat && (wheatClaim || grainFree),
    glutenFree: glutenClaim && !contains.some(i => normalize(i) === "gluteeni"),
  };
}

export function visibleFreeFrom(food: DogFood): FoodAllergen[] {
  const diet = catalogDiet(food);
  const keyByName: Record<string, CatalogDiet | undefined> = { vehnä: "wheatFree", vilja: "grainFree", gluteeni: "glutenFree" };
  return (food.allergens ?? []).filter(a => {
    const key = keyByName[normalize(a.allergen_name)];
    return a.allergen_type === "free_from" && (!key || diet[key]);
  });
}

const dietaryClaims: [CatalogDiet, RegExp][] = [
  ["grainFree", /(?:^|[^\p{L}])(?:viljaton|ei viljaa)(?:$|[^\p{L}])/iu],
  ["wheatFree", /(?:^|[^\p{L}])(?:vehnätön|ei vehnää)(?:$|[^\p{L}])/iu],
  ["glutenFree", /(?:^|[^\p{L}])(?:gluteeniton|ei gluteenia)(?:$|[^\p{L}])/iu],
];

export function supportsDietClaimsIn(food: DogFood, text: string) {
  const claimed = dietaryClaims.filter(([, pattern]) => pattern.test(text));
  if (!claimed.length) return true;
  const diet = catalogDiet(food);
  return claimed.every(([key]) => diet[key]);
}

export function visibleNutritionFeatures(food: DogFood) {
  return (food.nutrition?.special_features ?? []).filter(feature => supportsDietClaimsIn(food, feature));
}
