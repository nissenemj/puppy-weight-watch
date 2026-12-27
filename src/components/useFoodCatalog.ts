import { useState } from "react";
import {
  DOG_FOOD_INGREDIENTS,
  ingredientState,
  matchesFoodIngredients,
  type AnimalIngredient,
  type FoodIngredient,
} from "@/data/dogFoodIngredients";

type CatalogFood = { id: string; name: string; sourceUrl: string };
type FoodFilters = {
  protein: AnimalIngredient | "";
  excluded: FoodIngredient[];
};

export function useFoodCatalog(foods: readonly CatalogFood[]) {
  const [filters, setFilters] = useState<FoodFilters>({
    protein: "",
    excluded: [],
  });
  const { protein, excluded } = filters;
  const available: CatalogFood[] = [];
  const omitted: {
    food: CatalogFood;
    reason: "protein" | "present" | "unknown";
    ingredients: FoodIngredient[];
  }[] = [];

  // Count each recipe once, even when several exclusions apply.
  for (const food of foods) {
    const recipe = DOG_FOOD_INGREDIENTS[food.id];
    if (matchesFoodIngredients(recipe, protein, excluded)) {
      available.push(food);
    } else if (!recipe) {
      omitted.push({ food, reason: "unknown", ingredients: excluded });
    } else if (!matchesFoodIngredients(recipe, protein, [])) {
      omitted.push({ food, reason: "protein", ingredients: [] });
    } else {
      const present = excluded.filter(
        (key) => ingredientState(recipe, key) === "present",
      );
      omitted.push(
        present.length
          ? { food, reason: "present", ingredients: present }
          : {
              food,
              reason: "unknown",
              ingredients: excluded.filter(
                (key) => ingredientState(recipe, key) === "unknown",
              ),
            },
      );
    }
  }

  return {
    foods,
    available,
    omitted,
    protein,
    excluded,
    setFilters,
    empty: available.length === 0,
  };
}

export type FoodCatalog = ReturnType<typeof useFoodCatalog>;
