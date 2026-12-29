import { describe, expect, it } from "vitest";
import { cost, estimate, interval } from "./pack";

describe("The same ration for both pack sizes", () => {
  const daily = { low: 200, high: 200 };
  it("uses decimal commas, ignores a missing price and rounds only at presentation", () => {
    const quote = estimate({ size: "3,5", price: "24,90" }, daily)!;
    expect(interval(quote.days)).toBe("17,5 pv");
    expect(interval(cost(quote.perKg!, daily, 1), true)).toBe("1,42 €");
    expect(interval(cost(quote.perKg!, daily, 30), true)).toBe("42,69 €");
    expect(estimate({ size: "3.5", price: "" }, daily)).toEqual({
      days: quote.days,
      perKg: null,
    });
  });
  it("inverts a daily range for duration but preserves the order of prices", () => {
    const range = { low: 210, high: 310 };
    const a = estimate({ size: "3", price: "24" }, range)!;
    const b = estimate({ size: "12", price: "72" }, range)!;
    expect(interval(a.days)).toBe("9,7–14,3 pv");
    expect(interval(cost(a.perKg! - b.perKg!, range, 30), true)).toBe(
      "12,60–18,60 €",
    );
    expect(interval(cost(b.perKg!, range, 1), true)).toBe("1,26–1,86 €");
  });
  it("keeps fractional pouches in a ration and only whole pouches in a pack", () => {
    const pack = { size: "12", price: "18" };
    expect(
      interval(estimate(pack, { low: 467.5, high: 467.5 }, 85)!.days),
    ).toBe("2,2 pv");
    expect(interval(estimate(pack, { low: 85, high: 85 }, 85)!.days)).toBe(
      "12 pv",
    );
    expect(estimate({ ...pack, size: "0,5" }, daily, 85)).toBeNull();
  });
  it("rejects malformed or out-of-range values", () => {
    for (const size of [
      "",
      "0",
      "-1",
      "1,0,1",
      "1e1",
      "Infinity",
      "0,0001",
      "101",
      "5kg",
    ])
      expect(estimate({ size, price: "25" }, daily)).toBeNull();
    for (const price of ["0", "-2", "5.091", "99 00", "12345", "€30"])
      expect(estimate({ size: "1", price }, daily)?.perKg).toBeNull();
    for (const low of [0, NaN, 210, -30])
      expect(
        estimate({ size: "4", price: "12" }, { low, high: 200 }),
      ).toBeNull();
  });
});
