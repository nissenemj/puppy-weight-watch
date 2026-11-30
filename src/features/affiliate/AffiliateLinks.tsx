import { Link } from "react-router-dom";
import { ExternalLink } from "lucide-react";
import { setAdtractionChoice, useAdtractionChoice } from "./choice";
import {
  ADTRACTION_LINKS,
  HAS_ADTRACTION_LINKS,
  isPetenDestination,
  PETEN_DESTINATIONS,
  PETEN_NAME,
  type PetenDestination,
} from "./links";
import { trackGa4ShopClick } from "@/utils/ga4";

export function AdtractionPreferences({
  compact = false,
}: {
  compact?: boolean;
}) {
  const choice = useAdtractionChoice();
  if (!HAS_ADTRACTION_LINKS || (compact && choice === "declined")) return null;

  if (compact && choice === "allowed") {
    return (
      <p className="affiliate-notice">
        Sisältää mainoslinkkejä. Pentulaskuri voi saada ostoksista komission.{" "}
        <Link to="/cookies">Evästeasetukset</Link>
      </p>
    );
  }

  return (
    <section
      className="analytics-preferences affiliate-notice"
      aria-label="Mainoslinkkien seuranta"
    >
      <p>
        Adtraction voi yhdistää mainoslinkin klikkauksen ja ostoksen evästeen
        avulla. Pentulaskuri voi saada ostoksesta komission.{" "}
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
            : "Käytä suoria kauppalinkkejä"}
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

export function PetenShopLink({
  destination,
}: {
  destination: PetenDestination;
}) {
  const choice = useAdtractionChoice();
  const affiliateHref =
    choice === "allowed" ? ADTRACTION_LINKS[destination] : undefined;
  const placement =
    destination === "preparation" ? "preparation_guide" : "food_result";
  return (
    <a
      className="affiliate-store-link"
      href={affiliateHref ?? PETEN_DESTINATIONS[destination]}
      target="_blank"
      rel={
        affiliateHref ? "sponsored noopener noreferrer" : "noopener noreferrer"
      }
      onClick={() => trackGa4ShopClick(placement, Boolean(affiliateHref))}
    >
      {affiliateHref ? `Mainoslinkki · ${PETEN_NAME}` : PETEN_NAME}
      <ExternalLink size={16} aria-hidden="true" />
      <span className="sr-only"> (avautuu uuteen välilehteen)</span>
    </a>
  );
}

export function FoodShopLink({ foodId }: { foodId: string }) {
  if (foodId === "preparation" || !isPetenDestination(foodId)) return null;
  return (
    <div className="affiliate-food-store">
      <span>Sama tuote verkkokaupassa</span>
      <PetenShopLink destination={foodId} />
    </div>
  );
}
