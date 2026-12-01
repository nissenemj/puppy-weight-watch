// Reviewed, product-specific notices. Keep a notice until the restriction has
// been checked against the authority's original publication (docs/adtraction.md).
export interface FoodRecall {
  batches: string;
  sourceUrl: string;
}

export const foodRecalls: Readonly<Partial<Record<string, FoodRecall>>> = {};
