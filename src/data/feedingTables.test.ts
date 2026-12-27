import { describe, expect, it } from "vitest";
import { ADULT_DOG_FOODS } from "./adultDogFoods";
import { PUPPY_DOG_FOODS } from "./puppyDogFoods";
import {
  DOG_FOOD_INGREDIENTS,
  ingredientState,
  matchesFoodIngredients,
} from "./dogFoodIngredients";
import { newAdultTables, newPuppyTables } from "./feedingTables";
import { adultFoodAmount } from "../utils/adultFeeding";

describe("manufacturer charts", () => {
  it("uses a unique key across both life stages and attaches composition to every product", () => {
    const all = [...PUPPY_DOG_FOODS, ...ADULT_DOG_FOODS];
    expect(PUPPY_DOG_FOODS).toHaveLength(31);
    expect(ADULT_DOG_FOODS).toHaveLength(76);
    expect(new Set(all.map((item) => item.id)).size).toBe(all.length);
    for (const product of all) {
      expect(
        DOG_FOOD_INGREDIENTS[product.id]?.crudeProteinPercent,
      ).toBeGreaterThan(0);
      expect(product.sourceUrl).toMatch(/^https:\/\//);
    }
  });

  it("aligns ages, weights, ranges and missing entries", () => {
    for (const food of newPuppyTables) {
      expect(new Set(food.ages).size).toBe(food.ages.length);
      expect(new Set(food.rows.map((row) => row.weightKg)).size).toBe(
        food.rows.length,
      );
      for (const row of food.rows) {
        expect(row.gramsPerDay).toHaveLength(food.ages.length);
        expect(row.gramsPerDay.some((grams) => grams !== null)).toBe(true);
        if (row.upperGrams)
          expect(row.upperGrams).toHaveLength(food.ages.length);
        row.gramsPerDay.forEach((value, i) => {
          if (value !== null) expect(value).toBeGreaterThan(0);
          if (!row.upperGrams) return;
          if (value === null) expect(row.upperGrams[i]).toBeNull();
          else expect(row.upperGrams[i]).toBeGreaterThanOrEqual(value);
        });
      }
    }
    const cocker = newPuppyTables.find((food) => food.id === "rc-4133-fi")!;
    expect(
      cocker.rows.find((row) => row.weightKg === "12")!.gramsPerDay[
        cocker.ages.indexOf("8")
      ],
    ).toBeNull();
    const large = newPuppyTables.find(
      (food) => food.id === "hills-puppy-large-breed-chicken-dry-fi",
    )!;
    expect(large.currentWeight).toBe(true);
    expect(
      large.rows.find((row) => row.weightKg === "20")!.gramsPerDay,
    ).toEqual([550, 460, 365, 330]);
  });

  it("keeps every adult dose on its exact row without inventing energy values", () => {
    for (const chart of newAdultTables) {
      const food = ADULT_DOG_FOODS.find((item) => item.id === chart.id)!;
      let previous = 0;
      for (const [kg, grams] of chart.feeding) {
        expect(kg).toBeGreaterThan(previous);
        expect(grams).toBeGreaterThan(0);
        const result = adultFoodAmount(kg, food, "manufacturer", "low", 2);
        expect(result?.gramsPerDay).toBe(grams);
        expect(result?.kcalPerDay).toBeNull();
        previous = kg;
      }
      expect(() => adultFoodAmount(previous, food, "energy", "low", 2)).toThrow(
        /energiasisältö/,
      );
    }
  });

  it("keeps fats and ambiguous ingredients separate from protein sources", () => {
    const beef = DOG_FOOD_INGREDIENTS["josera-junior-pure-beef"]!;
    expect(matchesFoodIngredients(beef, "beef", ["wheat", "chicken"])).toBe(
      true,
    );
    expect(matchesFoodIngredients(beef, "fish", [])).toBe(false);
    expect(ingredientState(beef, "fish")).toBe("present");
    expect(ingredientState(beef, "pea")).toBe("unknown");
    expect(ingredientState(DOG_FOOD_INGREDIENTS["rc-4133-fi"]!, "duck")).toBe(
      "unknown",
    );
  });
});
