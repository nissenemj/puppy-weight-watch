import { describe, expect, it } from "vitest";
import { catalogCalculatorFood } from "./catalogCalculatorFood";

const mini = {
  product_code: "RC_MINI_PUPPY_DRY",
  name: "Royal Canin Mini Puppy",
  manufacturer: "Royal Canin",
  food_type: "Kuiva",
  nutrition_type: "Täysravinto",
} as const;

describe("annostelutietokannan yhteys laskuriin", () => {
  it.each(["RC_MINI_PUPPY_DRY", "RC_MINI_PUPPY"])("avaa saman reseptin myös vanhalla tunnuksella %s", product_code => {
    expect(catalogCalculatorFood({ ...mini, product_code })?.id).toBe("royal-canin-mini-puppy-fi");
  });
  it("ei yhdistä samannimistä märkäruokaa, eri reseptiä eikä epäselvää tunnusta", () => {
    expect(catalogCalculatorFood({ ...mini, food_type: "Märkä" })).toBeUndefined();
    expect(catalogCalculatorFood({ ...mini, name: "Royal Canin Mini Adult" })).toBeUndefined();
    expect(catalogCalculatorFood({ ...mini, product_code: "RC-PUPPY" })).toBeUndefined();
    expect(catalogCalculatorFood({ ...mini, nutrition_type: "Täydennysravinto" })).toBeUndefined();
  });
});
