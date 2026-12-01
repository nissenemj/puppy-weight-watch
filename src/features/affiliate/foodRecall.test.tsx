import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { FoodRecallNotice } from "@/components/FoodRecallNotice";
import { FoodShopLink } from "./AffiliateLinks";
import { foodOfferAvailable } from "./links";

vi.mock("@/data/foodRecalls", () => ({
  foodRecalls: {
    "royal-canin-mini-puppy-fi": {
      batches: "Testierä ABC",
      sourceUrl: "https://www.ruokavirasto.fi/elaimet/rehut/",
    },
  },
}));

describe("vahvistettu tuotekohtainen takaisinveto", () => {
  it("näyttää erätiedot ja viranomaislähteen ja estää kauppaan siirtymisen", () => {
    const foodId = "royal-canin-mini-puppy-fi";
    render(<><FoodRecallNotice foodId={foodId} /><FoodShopLink foodId={foodId} /></>);
    expect(screen.getByText("Testierä ABC")).toBeInTheDocument();
    expect(screen.getAllByRole("link")).toHaveLength(1);
    expect(screen.getByRole("link")).toHaveAttribute("href", "https://www.ruokavirasto.fi/elaimet/rehut/");
    expect(foodOfferAvailable(foodId)).toBe(false);
    expect(foodOfferAvailable("royal-canin-medium-puppy-fi")).toBe(true);
    expect(foodOfferAvailable("puppy_bowl")).toBe(false);
  });
});
