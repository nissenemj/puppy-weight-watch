import { describe, it, expect } from "vitest";
import {
  reviewFoodCatalog,
  catalogFoodType,
  reviewedFoods,
} from "./reviewedFoods";
import { catalogDiet } from "./catalogDiet";
import { catalogCalculatorFood } from "./catalogCalculatorFood";
import { getCatalogFeedProduct } from "@/features/affiliate/catalogProducts";
import type { DogFood } from "@/services/dogFoodService";

function stored(code: string): DogFood {
  const match = reviewedFoods
    .flatMap((food) => food.matches)
    .find((item) => item.code === code)!;
  return {
    id: code,
    product_code: code,
    name: match.name,
    manufacturer: match.brand,
    food_type: match.form as DogFood["food_type"],
    nutrition_type: "Täysravinto",
    dosage_method: "Nykyinen_Paino",
    created_at: "",
  };
}

describe("source-reviewed catalogue", () => {
  it("uses explicit recipe evidence over obsolete database claims", () => {
    const rows = ["KAI-PUPPY", "DAG-HAME"].map((code) => ({
      ...stored(code),
      special_features: ["Vehnätön", "Viljaton"],
    }));
    const result = reviewFoodCatalog(rows);
    expect(
      catalogDiet(result.find((f) => f.product_code === "KAI-PUPPY")!)
        .wheatFree,
    ).toBe(false);
    expect(
      catalogDiet(result.find((f) => f.product_code === "DAG-HAME")!),
    ).toMatchObject({ wheatFree: true, grainFree: false });
    expect(rows[0].special_features).toContain("Vehnätön");
  });

  it("keeps Dagsmark packages separate without inheriting a dose or affiliate link", () => {
    const row = {
      ...stored("DM_VIMVELI"),
      id: "131ffe61-424a-4eef-9592-e2e6fea7d411",
      special_features: ["Viljaton"],
      energy_content: 4000,
    };
    const catalogue = reviewFoodCatalog([row]);
    const current = catalogue.find((f) => f.product_code === "DM_VIMVELI")!;
    const other = catalogue.find(
      (f) => f.product_code === "DAG_PENTU_JUNIORI_403_2KG",
    )!;

    expect(current.id).toBe(row.id);
    expect(reviewFoodCatalog([]).find((f) => f.product_code === current.product_code)?.review?.kcalPer100g).toBe(375);
    expect(current.energy_content).toBeUndefined();
    expect(current.review).toMatchObject({
      name: expect.stringContaining("Dagsmark Pentu & Juniori"),
      kcalPer100g: 375,
      packs: ["2 kg (GTIN 6430066386727)"],
    });
    expect(other.review).toMatchObject({
      kcalPer100g: 403,
      packs: ["2 kg (GTIN 6430066383887)"],
    });
    for (const food of [current, other]) {
      expect(catalogDiet(food)).toMatchObject({ wheatFree: true, grainFree: false });
      expect(food.dosage_method).toBe("Ei_Tietoa");
      expect(catalogCalculatorFood(food)).toBeUndefined();
      expect(getCatalogFeedProduct(food)).toBeUndefined();
    }
    expect(reviewFoodCatalog([row], true).find((f) => f.id === row.id)).toEqual(row);
    expect(reviewFoodCatalog([{ ...row, name: "Tuntematon" }]).some((f) => f.id === row.id)).toBe(false);
  });

  it("keeps revisions, unverified identities, raw and cooked food distinct", () => {
    const rows = [
      stored("MUSH_PUPPY_T1"),
      stored("MUSH_PUPPY_RAW_T1"),
      { ...stored("RC_MINI_PUPPY_DRY"), food_type: "Märkä" as const },
    ];
    const result = reviewFoodCatalog(rows);
    expect(
      result.filter((f) => f.review?.code === "MUSH_PUPPY_RAW_T1"),
    ).toHaveLength(1);
    expect(
      result.find((f) => f.product_code === "MUSH_PUPPY_RAW_T1")?.review
        ?.analysis.protein,
    ).toBe(16.2);
    expect(
      result.find((f) => f.product_code === "MUSH_EVERYDAY_ICEBLUE")?.review
        ?.analysis.protein,
    ).toBe(14.8);
    expect(
      result.find((f) => f.product_code === "RC_MINI_PUPPY_DRY")?.review,
    ).toBeUndefined();
    const cooked = result.find((f) => f.product_code === "NEU_PENTUNEU_500G")!;
    expect(catalogFoodType(cooked)).toBe("Kypsäpakaste");
    expect(cooked.nutrition_type).toBe("Täydennysravinto");
    expect(cooked.review?.analysis.calcium).toBeUndefined();
    const beef = result.find(
      (f) => f.product_code === "DIBO_NAUTAJAUHELIHA_500G",
    )!;
    expect(beef.nutrition?.fiber_percentage).toBe(0);
    expect(beef.nutrition_type).toBe("Täydennysravinto");
  });
});
