export type Daily = { low: number; high: number };
export type Pack = { size: string; price: string };

// The same daily ration applies to both packs. Store unrounded values until display.
function positive(raw: string, decimals: number, max: number) {
  const value = raw.trim().replace(",", ".");
  if (
    !/^\d+(?:\.\d+)?$/.test(value) ||
    (value.split(".")[1]?.length ?? 0) > decimals
  )
    return null;
  const n = Number(value);
  return n > 0 && n <= max ? n : null;
}

export function estimate(pack: Pack, daily: Daily, pouchGrams?: number) {
  const size = pouchGrams
    ? positive(pack.size, 0, 1000)
    : positive(pack.size, 3, 100);
  const price = positive(pack.price, 2, 9999);
  const grams = size && Math.round(size * (pouchGrams ?? 1000));
  if (
    !grams ||
    daily.low <= 0 ||
    daily.high < daily.low ||
    !Number.isFinite(daily.low + daily.high + grams)
  )
    return null;
  return {
    days: { low: grams / daily.high, high: grams / daily.low },
    perKg: price === null ? null : (price * 1000) / grams,
  };
}

export function cost(perKg: number, daily: Daily, days: number) {
  const rate = (perKg / 1000) * days;
  return { low: rate * daily.low, high: rate * daily.high };
}

const day = new Intl.NumberFormat("fi-FI", { maximumFractionDigits: 1 });
const euros = new Intl.NumberFormat("fi-FI", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function interval({ low, high }: Daily, money = false) {
  const format = (v: number) =>
    money
      ? v > 0 && v < 0.01
        ? "alle 0,01"
        : euros.format(v)
      : v < 0.1
        ? "alle 0,1"
        : day.format(v);
  const first = format(low);
  const last = format(high);
  return (first === last ? first : first + "–" + last) + (money ? " €" : " pv");
}
