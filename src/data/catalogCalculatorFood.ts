import { ADULT_DOG_FOODS } from "./adultDogFoods";
import { PUPPY_DOG_FOODS } from "./puppyDogFoods";
import type { DogFood } from "@/services/dogFoodService";

// Legacy catalogue rows have more than one product code for the same recipe.
// Only map verified dry recipes to their manufacturer's current feeding table.
const brit = { id: "brit-care-hypoallergenic-puppy", brand: "Brit", names: ["Brit Care Dog Hypoallergenic Puppy Lamb & Rice"] };
const hauHau = { id: "hau-hau-puppy", brand: "Hau-Hau Champion", names: ["Hau-Hau Champion Pentu & Emo"] };
const mini = { id: "royal-canin-mini-puppy-fi", brand: "Royal Canin", names: ["Royal Canin Mini Puppy"] };
const verifiedRecipes: Partial<Record<string, { id: string; brand: string; names: string[] }>> = {
  HHC_PUPPY_DRY: hauHau, HHC_PUPPY: hauHau,
  BC_PUPPY_DRY_LAMB: brit, BC_PUPPY_LAMB: brit,
  RC_MINI_PUPPY_DRY: mini, RC_MINI_PUPPY: mini,
  "RC-MAXI": { id: "royal-canin-maxi-puppy-fi", brand: "Royal Canin", names: ["Royal Canin Maxi Puppy", "Maxi Puppy"] },
};

export function catalogCalculatorFood(food: Pick<DogFood, "product_code" | "manufacturer" | "name" | "food_type" | "nutrition_type">) {
  if (food.food_type === "Märkä" && food.nutrition_type === "Täysravinto") {
    if (food.product_code === "RC_MINI_PUPPY_WET" && food.manufacturer === "Royal Canin" && food.name === "Royal Canin Mini Puppy (märkäruoka)")
      return PUPPY_DOG_FOODS.find(item => item.id === "royal-canin-mini-puppy-gravy");
    if (["BP_WET_BEEF_FULL", "BP_WET_BEEF_COMP"].includes(food.product_code) && food.manufacturer === "Brit" && food.name === "Brit Premium by Nature Beef with Tripe")
      return ADULT_DOG_FOODS.find(item => item.id === "brit-premium-beef-with-tripe");
  }
  const match = verifiedRecipes[food.product_code];
  if (food.food_type !== "Kuiva" || food.nutrition_type !== "Täysravinto" ||
      !match || match.brand !== food.manufacturer || !match.names.includes(food.name)) return undefined;
  return PUPPY_DOG_FOODS.find(item => item.id === match.id);
}
