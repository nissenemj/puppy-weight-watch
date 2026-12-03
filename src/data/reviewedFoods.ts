import type { DogFood } from "@/services/dogFoodService";
import { catalogCalculatorFood } from "./catalogCalculatorFood";
import products from "./reviewedFoodProducts.json";

export const nutrientLabels = {
  protein: "Proteiini",
  fat: "Rasva",
  fibre: "Raakakuitu",
  ash: "Tuhka",
  moisture: "Kosteus",
  calcium: "Kalsium",
  phosphorus: "Fosfori",
} as const;

export interface ReviewedFood {
  code: string;
  matches: { code: string; name: string; brand: string; form: string }[];
  name: string;
  manufacturer: string;
  foodType: DogFood["food_type"] | "Kypsäpakaste";
  nutritionType: "Täysravinto" | "Täydennysravinto";
  lifeStage: string;
  composition: string;
  proteins: string[];
  analysis: Partial<Record<keyof typeof nutrientLabels, number>>;
  packs: string[];
  kcalPer100g?: number;
  checked: string;
  sources: { label: string; url: string }[];
  note?: string;
  wheatFree?: boolean;
  grainFree?: boolean;
  glutenFree?: boolean;
}

export const reviewedFoods = products as ReviewedFood[];
export const catalogFoodType = (food: DogFood) =>
  food.review?.foodType ?? food.food_type;
const recipesByCode = new Map(
  reviewedFoods.flatMap((recipe) =>
    recipe.matches.map((match) => [match.code, { match, recipe }] as const),
  ),
);

function applyRecipe(food: DogFood, recipe: ReviewedFood): DogFood {
  const { analysis } = recipe;
  const dates = { dog_food_id: food.id, created_at: recipe.checked };
  const calculator = catalogCalculatorFood({ ...food, nutrition_type: recipe.nutritionType });
  const existingAlerts = food.nutrition?.special_features?.filter((value) =>
    value.startsWith("VAROITUS"),
  );
  return {
    ...food,
    review: recipe,
    nutrition_type: recipe.nutritionType,
    ingredients: recipe.composition,
    // Generic seed-table portions cannot be carried across nutrition and recipe revisions.
    dosage_method: calculator ? ("lifeStage" in calculator ? "Nykyinen_Paino" : "Odotettu_Aikuispaino_Ja_Ikä") : "Ei_Tietoa",
    feeding_guidelines: [],
    notes: undefined,
    feeding_schedule: undefined,
    special_features: [],
    protein_percentage: analysis.protein,
    fat_percentage: analysis.fat,
    food_ingredients: recipe.proteins.map((name, index) => ({
      ...dates,
      id: food.id + ":protein:" + index,
      ingredient_type: "protein",
      ingredient_name: name,
      order_index: index,
    })),
    // Free-from claims and composition must describe the same recipe version.
    allergens: [],
    nutrition: {
      ...dates,
      id: food.id,
      protein_percentage: analysis.protein,
      fat_percentage: analysis.fat,
      fiber_percentage: analysis.fibre,
      moisture_percentage: analysis.moisture,
      grain_free: recipe.grainFree === true,
      wheat_free: recipe.wheatFree === true || recipe.grainFree === true,
      gluten_free: recipe.glutenFree === true,
      special_features: [
        ...(existingAlerts ?? []),
        ...(recipe.code === "BC_PUPPY_DRY_LAMB" ? ["Hypoallergeeninen"] : []),
      ],
    },
  };
}

function newCatalogFood(recipe: ReviewedFood): DogFood {
  return applyRecipe(
    {
      id: "recipe:" + recipe.code,
      product_code: recipe.code,
      name: recipe.name,
      manufacturer: recipe.manufacturer,
      // Database enum predates cooked frozen products. The public form always comes from the recipe.
      food_type: recipe.foodType === "Kypsäpakaste" ? "Märkä" : recipe.foodType,
      nutrition_type: recipe.nutritionType,
      dosage_method: "Ei_Tietoa",
      created_at: recipe.checked,
    },
    recipe,
  );
}

export function reviewFoodCatalog(
  stored: DogFood[],
  showLegacy = false,
): DogFood[] {
  const codes = new Set(stored.map((food) => food.product_code));
  const result: DogFood[] = [];
  const reviewedRows = new Map<string, DogFood>();
  for (const food of stored) {
    // These placeholders lack a recipe identity and conflict with a specific sourced product.
    if (
      !showLegacy &&
      food.name === "Puppy" &&
      ((food.product_code === "NEU-PUPPY" && food.manufacturer === "Neu") ||
        (food.product_code === "NUT-PUPPY" &&
          food.manufacturer === "Nutriment by RAUH!"))
    )
      continue;
    const entry = recipesByCode.get(food.product_code);
    const recipe =
      entry &&
      entry.match.name === food.name &&
      entry.match.brand === food.manufacturer &&
      entry.match.form === food.food_type
        ? entry.recipe
        : reviewedFoods.find(
            (item) =>
              !item.matches.length &&
              item.code === food.product_code &&
              item.name === food.name &&
              item.manufacturer === food.manufacturer &&
              item.foodType === food.food_type,
          );
    // Replace the known misspelling in the public view, but don't surface an
    // unverified variant or overwrite the raw row in the admin legacy view.
    if (food.product_code === "DM_VIMVELI" && food.manufacturer === "Dagsmark") {
      if (showLegacy) {
        result.push(food);
        continue;
      }
      if (!recipe) continue;
    }
    if (!recipe) {
      result.push(food);
      continue;
    }
    const reviewed = applyRecipe(food, recipe);
    if (recipe.code === "DM_VIMVELI") {
      // The former seed row's energy and provenance don't describe this label.
      reviewed.energy_content = undefined;
      reviewed.country_of_origin = undefined;
      reviewed.ingredient_origin = undefined;
    }
    if (showLegacy) {
      result.push(reviewed);
      continue;
    }
    const previous = reviewedRows.get(recipe.code);
    const chosen =
      !previous || food.product_code === recipe.code ? reviewed : previous;
    chosen.catalogRowIds = [...(previous?.catalogRowIds ?? []), food.id];
    const warning =
      previous?.nutrition?.special_features?.some((flag) =>
        flag.startsWith("VAROITUS"),
      ) ||
      reviewed.nutrition?.special_features?.some((flag) =>
        flag.startsWith("VAROITUS"),
      );
    if (warning && chosen.nutrition)
      chosen.nutrition.special_features = Array.from(
        new Set([
          ...(chosen.nutrition.special_features ?? []),
          ...(previous?.nutrition?.special_features ?? []),
          ...(reviewed.nutrition?.special_features ?? []),
        ]),
      );
    reviewedRows.set(recipe.code, chosen);
  }
  result.push(...reviewedRows.values());
  for (const recipe of reviewedFoods) {
    if (
      (!recipe.matches.length && !codes.has(recipe.code)) ||
      // Reviewed Dagsmark data remains available even if the old row is absent.
      (recipe.code === "DM_VIMVELI" && !showLegacy && !reviewedRows.has(recipe.code))
    )
      result.push(newCatalogFood(recipe));
  }
  return result.sort(
    (a, b) =>
      a.manufacturer.localeCompare(b.manufacturer, "fi") ||
      (a.review?.name ?? a.name).localeCompare(b.review?.name ?? b.name, "fi"),
  );
}
