import { type ReactNode, useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";

type Offer = { price: number; lowest30: number | null; perKg: number | null; validUntil: number };
type Snapshot = { checkedAt: number; stock?: Record<string, boolean>; offers: Record<string, Offer> };

const currency = new Intl.NumberFormat("fi-FI", { style: "currency", currency: "EUR" });
const euros = (cents: number) => currency.format(cents / 100);
const positive = (value: number | null): value is number =>
  typeof value === "number" && Number.isSafeInteger(value) && value > 0;

async function fetchOffers(): Promise<Snapshot> {
  const response = await fetch("/api/peten-food-offers", { credentials: "omit" });
  if (!response.ok) throw new Error("Hintoja ei saatu");
  return response.json();
}

// Do not advertise a package last known to be unavailable while waiting for the feed.
const unavailableAtLaunch = new Set(["214106", "207783"]);

export function PetenPackage({ sku, name, children }: {
  sku: string;
  name: string;
  children: (price: ReactNode) => ReactNode;
}) {
  const { data } = useQuery({
    queryKey: ["peten-food-offers"],
    queryFn: fetchOffers,
    staleTime: 5 * 60_000,
    refetchInterval: 5 * 60_000,
    retry: false,
  });
  const offer = data?.offers?.[sku];
  const stockExpiry = data ? (data.checkedAt + 3600) * 1000 : 0;
  const priceExpiry = offer ? Math.min(offer.validUntil * 1000, stockExpiry) : 0;
  const now = Date.now();
  const expires = priceExpiry > now ? priceExpiry : stockExpiry;
  const [, updateClock] = useState(0);
  useEffect(() => {
    const delay = expires - Date.now();
    if (!(delay > 0)) return;
    const timeout = window.setTimeout(() => updateClock(n => n + 1), delay + 1);
    return () => clearTimeout(timeout);
  }, [expires]);

  const inStock = data?.stock?.[sku];
  const knownUnavailable = inStock === false || (inStock == null && unavailableAtLaunch.has(sku));
  if (knownUnavailable || (data?.stock && (inStock !== true || stockExpiry <= now))) {
    return (
      <span className="peten-unavailable">
        <strong>{name}</strong>
        {stockExpiry > now && inStock === false
          ? "Tämä pakkauskoko on loppunut Peten Koiratarvikkeesta."
          : "Tämän pakkauskoon saatavuutta ei ole vahvistettu."}
      </span>
    );
  }
  return children(offer && positive(offer.price) && priceExpiry > now ? <PetenOfferPrice offer={offer} /> : null);
}

function PetenOfferPrice({ offer }: { offer: Offer }) {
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
