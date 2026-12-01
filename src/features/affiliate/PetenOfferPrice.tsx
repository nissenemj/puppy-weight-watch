import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";

type Offer = { price: number; lowest30: number | null; perKg: number | null; validUntil: number };
type Snapshot = { checkedAt: number; offers: Record<string, Offer> };

const currency = new Intl.NumberFormat("fi-FI", { style: "currency", currency: "EUR" });
const euros = (cents: number) => currency.format(cents / 100);
const positive = (value: number | null): value is number =>
  typeof value === "number" && Number.isSafeInteger(value) && value > 0;

async function fetchOffers(): Promise<Snapshot> {
  const response = await fetch("/api/peten-food-offers", { credentials: "omit" });
  if (!response.ok) throw new Error("Hintoja ei saatu");
  return response.json();
}

export function PetenOfferPrice({ sku }: { sku: string }) {
  const { data } = useQuery({
    queryKey: ["peten-food-offers"],
    queryFn: fetchOffers,
    staleTime: 5 * 60_000,
    refetchInterval: 5 * 60_000,
    retry: false,
  });
  const offer = data?.offers?.[sku];
  const expires = offer && data ? Math.min(offer.validUntil, data.checkedAt + 3600) * 1000 : 0;
  const [, updateClock] = useState(0);
  useEffect(() => {
    const delay = expires - Date.now();
    if (!(delay > 0)) return;
    const timeout = window.setTimeout(() => updateClock(n => n + 1), delay + 1);
    return () => clearTimeout(timeout);
  }, [expires]);

  if (!offer || !positive(offer.price) || !(expires > Date.now())) return null;
  const lowest = offer.lowest30;
  const label = positive(lowest) && offer.price < lowest ? "Tarjous" : "Hinta Petellä";
  return (
    <span className="peten-offer-price">
      <b>{label} {euros(offer.price)}</b>
      {positive(offer.perKg) && <small>{euros(offer.perKg)} / kg</small>}
      {positive(lowest) && <small>Alin hinta 30 päivän aikana {euros(lowest)}</small>}
    </span>
  );
}
