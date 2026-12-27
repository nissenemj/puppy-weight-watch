import { newAdultTables, newPuppyTables } from "./feedingTables";

const ANIMAL_INGREDIENTS = {
  duck: "Ankka",
  horse: "Hevonen",
  rabbit: "Kani",
  ostrich: "Strutsi",
  chicken: "Kana",
  turkey: "Kalkkuna",
  poultry: "Siipikarja",
  lamb: "Lammas",
  beef: "Nauta",
  pork: "Sika",
  fish: "Kala",
  egg: "Kananmuna",
  dairy: "Maito",
  shellfish: "Äyriäiset ja nilviäiset",
};

export const FOOD_INGREDIENT_LABELS = {
  ...ANIMAL_INGREDIENTS,
  wheat: "Vehnä",
  soy: "Soija",
  corn: "Maissi",
  rice: "Riisi",
  oat: "Kaura",
  barley: "Ohra",
  pea: "Herne",
  potato: "Peruna",
};

export type AnimalIngredient = keyof typeof ANIMAL_INGREDIENTS;
export type FoodIngredient = keyof typeof FOOD_INGREDIENT_LABELS;

export interface FoodIngredients {
  proteins: readonly AnimalIngredient[];
  ingredients: readonly FoodIngredient[];
  crudeProteinPercent: number;
  unspecifiedAnimal?: boolean;
  // Partial ingredient declarations only support exclusions explicitly confirmed by a source.
  confirmedAbsent?: readonly FoodIngredient[];
  note?: string;
  sourceUrl?: string;
}

const hauHauChicken = {
  proteins: ["chicken", "poultry"],
  ingredients: ["rice", "oat", "pea"],
  note: "Siipikarjajauho sisältää kanaa. Muita siipikarjalajeja ei eritellä.",
} satisfies Partial<FoodIngredients>;

const britCareLamb = {
  proteins: ["lamb"],
  ingredients: ["chicken", "fish", "rice", "pea"],
  note: "Ainesosissa mainitaan kananrasva, lohiöljy ja alkuperältään erittelemätön luonnollinen aromi.",
} satisfies Partial<FoodIngredients>;

const royalCaninPoultry = {
  proteins: ["poultry"],
  ingredients: ["fish", "wheat", "soy", "corn", "rice"],
  unspecifiedAnimal: true,
  note: "Kalaöljy kuuluu ainesosiin. Siipikarjalajia ei eritellä.",
} satisfies Partial<FoodIngredients>;

const royalCaninMixed = {
  ...royalCaninPoultry,
  proteins: ["poultry", "beef", "pork"],
} satisfies Partial<FoodIngredients>;

// Each entry describes the recipe in the product's linked composition source.
export const DOG_FOOD_INGREDIENTS: Readonly<
  Partial<Record<string, FoodIngredients>>
> = {
  ...Object.fromEntries([...newPuppyTables, ...newAdultTables].map(({ id, recipe }) => [id, recipe])),
  "royal-canin-mini-puppy-gravy": {
    proteins: [], ingredients: [], crudeProteinPercent: 8,
    unspecifiedAnimal: true, confirmedAbsent: [],
    note: "Tuoteselosteessa mainitaan viljat ja eläinperäiset ainekset ryhminä. Niiden lajeja ei eritellä.",
  },
  "brit-premium-beef-with-tripe": {
    proteins: ["beef", "chicken"], ingredients: ["fish", "pea"], crudeProteinPercent: 9,
    unspecifiedAnimal: true, confirmedAbsent: ["wheat", "soy", "corn", "rice", "oat", "barley"],
    note: "Sisältää naudanlihaa, kanaa, naudanmahaa, hernejauhoa ja lohiöljyä. Kollageenin eläinlajia ei eritellä.",
  },
  "hau-hau-puppy": { ...hauHauChicken, crudeProteinPercent: 32 },
  "hauhau-kana-riisi-kaura-adult-fi": {
    ...hauHauChicken,
    crudeProteinPercent: 25,
  },
  "hauhau-kana-riisi-kaura-large-fi": {
    ...hauHauChicken,
    crudeProteinPercent: 24,
  },
  "hauhau-kana-riisi-kaura-small-fi": {
    ...hauHauChicken,
    crudeProteinPercent: 28,
  },
  "hauhau-lammas-riisi-kaura-adult-fi": {
    proteins: ["lamb", "chicken"],
    ingredients: ["poultry", "rice", "oat", "pea"],
    crudeProteinPercent: 23,
    note: "Ainesosissa mainitaan hydrolysoitu kananmaksa ja siipikarjanrasva.",
  },
  "brit-care-hypoallergenic-puppy": {
    ...britCareLamb,
    crudeProteinPercent: 32,
    sourceUrl:
      "https://brit-petfood.es/producto/brit-care-dog-hipoalergenico-puppy/",
  },
  "brit-care-hypoallergenic-junior-large": {
    ...britCareLamb,
    crudeProteinPercent: 28,
  },
  "brit-care-hypoallergenic-adult-large-en": {
    ...britCareLamb,
    crudeProteinPercent: 26,
    sourceUrl:
      "https://brit-petfood.es/producto/brit-care-dog-hypoallergenic-adult-large-breed/",
  },
  "brit-premium-by-nature-adult-s-en": {
    proteins: ["chicken"],
    ingredients: ["fish", "shellfish", "oat", "wheat", "corn"],
    crudeProteinPercent: 28,
    unspecifiedAnimal: true,
    note: "Ainesosissa mainitaan lohiöljy, äyriäisen kuoret, viherhuulisimpukka sekä alkuperältään erittelemätön kollageeni ja rusto.",
  },
  "royal-canin-labrador-puppy": {
    ...royalCaninPoultry,
    crudeProteinPercent: 33,
  },
  "royal-canin-x-small-puppy-fi": {
    ...royalCaninPoultry,
    crudeProteinPercent: 31,
  },
  "royal-canin-giant-puppy-fi": {
    ...royalCaninPoultry,
    crudeProteinPercent: 34,
  },
  "royal-canin-mini-puppy-fi": { ...royalCaninMixed, crudeProteinPercent: 31 },
  "royal-canin-medium-puppy-fi": {
    ...royalCaninMixed,
    crudeProteinPercent: 32,
  },
  "royal-canin-maxi-puppy-fi": { ...royalCaninMixed, crudeProteinPercent: 30 },
  "royal-canin-mini-adult-fi": {
    ...royalCaninMixed,
    ingredients: ["fish", "wheat", "soy", "corn", "barley"],
    crudeProteinPercent: 27,
  },
  "primadog-adult-fi": {
    proteins: ["chicken"],
    ingredients: ["fish", "corn", "potato"],
    crudeProteinPercent: 25,
    note: "Ainesosissa mainitaan lohiöljy.",
  },
};

export function matchesFoodIngredients(
  recipe: FoodIngredients | undefined,
  protein: AnimalIngredient | "",
  excluded: readonly FoodIngredient[],
): boolean {
  if (!protein && excluded.length === 0) return true;
  if (!recipe) return false;

  if (protein === "poultry") {
    if (
      !recipe.proteins.some((source) =>
        ["poultry", "chicken", "turkey", "duck"].includes(source),
      )
    )
      return false;
  } else if (protein && !recipe.proteins.includes(protein)) {
    return false;
  }

  return excluded.every(key => ingredientState(recipe, key) === "absent");
}

export function ingredientState(recipe: FoodIngredients, key: FoodIngredient) {
  const ingredients = [...recipe.proteins, ...recipe.ingredients];
  if (ingredients.includes(key)) return "present";
  if (key === "poultry" && (ingredients.includes("chicken") || ingredients.includes("turkey") || ingredients.includes("duck"))) return "present";
  if (recipe.confirmedAbsent) return recipe.confirmedAbsent.includes(key) ? "absent" : "unknown";
  if (recipe.unspecifiedAnimal && key in ANIMAL_INGREDIENTS) return "unknown";
  if ((key === "chicken" || key === "turkey" || key === "duck") && ingredients.includes("poultry")) return "unknown";
  return "absent";
}
