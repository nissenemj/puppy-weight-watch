import { describe, expect, it } from "vitest";
import { getCatalogFeedProduct } from "./catalogProducts";
import { getFeedProduct } from "./feedProducts";

const acana = {
  product_code: "ACANA_PUPPY_DRY",
  name: "Acana Puppy & Junior",
  manufacturer: "Acana",
  food_type: "Kuiva",
  nutrition_type: "Täysravinto",
} as const;

describe("catalogue package matches", () => {
  it.each(["ACANA_PUPPY_DRY", "ACANA_PUPPY"])(
    "keeps the feed's selected variant for %s",
    (code) => {
      const product = getCatalogFeedProduct({ ...acana, product_code: code });
      expect(product?.url).toBe(
        "https://www.petenkoiratarvike.com/tuote/acana-dog-puppy-junior-P113505?pid=113508",
      );
      const tracking = new URL(product!.affiliateUrl);
      expect(tracking.searchParams.get("cupa_sku")).toBe("113508");
      expect(tracking.searchParams.get("url")).toBe(product?.url);
    },
  );

  it("keeps wet and dry Mini Puppy packages separate", () => {
    const mini = {
      ...acana,
      manufacturer: "Royal Canin",
      name: "Royal Canin Mini Puppy",
      product_code: "RC_MINI_PUPPY_DRY",
    };
    expect(getCatalogFeedProduct(mini)).toEqual(
      getFeedProduct("royal-canin-mini-puppy-fi"),
    );
    const wet = {
      ...mini,
      name: "Royal Canin Mini Puppy (märkäruoka)",
      product_code: "RC_MINI_PUPPY_WET",
      food_type: "Märkä",
    } as const;
    expect(getCatalogFeedProduct(wet)?.url).toContain("?pid=139342");
    expect(
      getCatalogFeedProduct({ ...wet, food_type: "Kuiva" }),
    ).toBeUndefined();
  });

  it("requires matching identity, recipe name, food type and complete food", () => {
    expect(
      getCatalogFeedProduct({ ...acana, product_code: "UNKNOWN" }),
    ).toBeUndefined();
    expect(
      getCatalogFeedProduct({ ...acana, manufacturer: "Other brand" }),
    ).toBeUndefined();
    expect(
      getCatalogFeedProduct({ ...acana, name: "Acana Puppy Large Breed" }),
    ).toBeUndefined();
    expect(
      getCatalogFeedProduct({ ...acana, food_type: "Raaka" }),
    ).toBeUndefined();
    expect(
      getCatalogFeedProduct({ ...acana, nutrition_type: "Täydennysravinto" }),
    ).toBeUndefined();
  });
});
