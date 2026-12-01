import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ExternalLink } from "lucide-react";
import { setAdtractionChoice, useAdtractionChoice } from "./choice";
import {
  ADTRACTION_LINKS,
  getShopDestination,
  isFoodShopDestination,
  type ShopDestination,
} from "./links";
import { trackGa4ShopClick } from "@/utils/ga4";

export function AdtractionPreferences({
  compact = false,
}: {
  compact?: boolean;
}) {
  const choice = useAdtractionChoice();
  if (compact && choice === "declined") return null;

  if (compact && choice === "allowed") {
    return (
      <p className="affiliate-notice">
        Sisältää mainoksia. Pentulaskuri voi saada ostoksista komission.{" "}
        <Link to="/cookies">Evästeasetukset</Link>
      </p>
    );
  }

  return (
    <section
      className="analytics-preferences affiliate-notice"
      aria-label="Adtraction-seuranta"
    >
      <p>
        {compact && <strong>Sisältää mainoksia. </strong>}
        Adtraction voi yhdistää mainoslinkin klikkauksen ostokseen evästeiden
        ja selaintietojen avulla. Pentulaskuri voi saada ostoksesta komission.{" "}
        {compact && <Link to="/cookies">Lisätiedot ja evästeasetukset</Link>}
      </p>
      <div className="analytics-preferences-actions">
        <button
          type="button"
          aria-pressed={choice === "declined"}
          onClick={() => setAdtractionChoice("declined")}
        >
          {choice === "allowed"
            ? "Peru Adtraction-suostumus"
            : "Jatka ilman Adtraction-seurantaa"}
        </button>
        <button
          type="button"
          aria-pressed={choice === "allowed"}
          onClick={() => setAdtractionChoice("allowed")}
        >
          Salli Adtraction-seuranta
        </button>
      </div>
      {!compact && (
        <p role="status">
          {choice === "allowed"
            ? "Adtraction-seuranta on sallittu mainoslinkeissä."
            : "Käytössä ovat suorat kauppalinkit."}
        </p>
      )}
    </section>
  );
}

export function PartnerShopLink({
  destination,
  label,
  children,
}: {
  destination: ShopDestination;
  label?: string;
  children?: ReactNode;
}) {
  const choice = useAdtractionChoice();
  const affiliateHref =
    choice === "allowed" ? ADTRACTION_LINKS[destination] : undefined;
  const shop = getShopDestination(destination);
  return (
    <a
      className="affiliate-store-link"
      href={affiliateHref ?? shop.url}
      target="_blank"
      rel={
        affiliateHref || shop.placement === "car_travel"
          ? "sponsored noopener noreferrer"
          : "noopener noreferrer"
      }
      onClick={() => trackGa4ShopClick(shop.placement, Boolean(affiliateHref))}
    >
      {children}
      <span>{affiliateHref && "Mainoslinkki · "}{shop.name}{label && ` · ${label}`}</span>
      <ExternalLink size={16} aria-hidden="true" />
      <span className="sr-only"> (avautuu uuteen välilehteen)</span>
    </a>
  );
}

export function FoodShopLink({ foodId }: { foodId: string }) {
  if (!isFoodShopDestination(foodId)) return null;
  return (
    <div className="affiliate-food-store">
      <span>Sama tuote verkkokaupassa</span>
      <PartnerShopLink destination={foodId} />
    </div>
  );
}
