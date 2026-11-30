import { describe, expect, it } from "vitest";
import { ADULT_DOG_FOODS } from "./adultDogFoods";
import { PUPPY_DOG_FOODS } from "./puppyDogFoods";
import {
  DOG_FOOD_INGREDIENTS,
  matchesFoodIngredients,
} from "./dogFoodIngredients";

describe("Ruokien proteiini- ja ainesosarajaus", () => {
  it("löytää koostumuksen jokaiselle laskurissa olevalle ruoalle", () => {
    const ids = [...PUPPY_DOG_FOODS, ...ADULT_DOG_FOODS].map((food) => food.id);
    expect(Object.keys(DOG_FOOD_INGREDIENTS).sort()).toEqual(ids.sort());
  });

  it("huomioi kananrasvan ja lohiöljyn ainesosissa", () => {
    const recipe = DOG_FOOD_INGREDIENTS["brit-care-hypoallergenic-puppy"];
    expect(matchesFoodIngredients(recipe, "lamb", [])).toBe(true);
    expect(matchesFoodIngredients(recipe, "chicken", [])).toBe(false);
    expect(matchesFoodIngredients(recipe, "fish", [])).toBe(false);
    expect(matchesFoodIngredients(recipe, "lamb", ["chicken"])).toBe(false);
    expect(matchesFoodIngredients(recipe, "lamb", ["fish"])).toBe(false);
  });

  it("huomioi hydrolysoidun kananmaksan lampaan lisäksi", () => {
    const recipe = DOG_FOOD_INGREDIENTS["hauhau-lammas-riisi-kaura-adult-fi"];
    expect(matchesFoodIngredients(recipe, "chicken", [])).toBe(true);
    expect(matchesFoodIngredients(recipe, "lamb", ["chicken"])).toBe(false);
  });

  it("jättää erittelemättömän eläinperäisen ainesosan pois eläinlajirajauksesta", () => {
    const recipe = DOG_FOOD_INGREDIENTS["royal-canin-x-small-puppy-fi"];
    expect(matchesFoodIngredients(recipe, "poultry", ["oat", "pea"])).toBe(
      true,
    );
    expect(matchesFoodIngredients(recipe, "poultry", ["lamb"])).toBe(false);
    expect(matchesFoodIngredients(recipe, "chicken", [])).toBe(false);
  });

  it("käsittelee kanan osana siipikarjaa ja yhdistää poissulut", () => {
    const recipe = DOG_FOOD_INGREDIENTS["primadog-adult-fi"];
    expect(matchesFoodIngredients(recipe, "poultry", ["wheat", "soy"])).toBe(
      true,
    );
    expect(matchesFoodIngredients(recipe, "", ["poultry"])).toBe(false);
    expect(matchesFoodIngredients(recipe, "poultry", ["wheat", "fish"])).toBe(
      false,
    );
  });

  it("näyttää puuttuvalla koostumuksella varustetun ruoan vain ilman rajausta", () => {
    expect(matchesFoodIngredients(undefined, "", [])).toBe(true);
    expect(matchesFoodIngredients(undefined, "", ["chicken"])).toBe(false);
    expect(matchesFoodIngredients(undefined, "lamb", [])).toBe(false);
  });
});
