import type { ReactNode } from "react";
import { PetenOfferPrice } from "./PetenOfferPrice";
import { getFeedProduct, miniWetMultipack, miniWetMultipackTracking, miniWetPackPouches } from "./feedProducts";
import { Link } from "react-router-dom";
import { ExternalLink } from "lucide-react";
import { setAdtractionChoice, useAdtractionChoice } from "./choice";
import {
  ADTRACTION_LINKS,
  getShopDestination,
  foodOfferAvailable,
  miniWetMultipackAvailable,
  type ShopDestination,
  type ShopPlacement,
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
  const shop = getShopDestination(destination);
  return (
    <ShopProductAnchor
      shop={shop}
      trackingUrl={ADTRACTION_LINKS[destination]}
      product={getFeedProduct(destination)}
      label={label}
      reportPlacement={shop.placement === "food_result" || destination === "puppy_bowl"}
    >
      {children}
    </ShopProductAnchor>
  );
}

type FeedProduct = NonNullable<ReturnType<typeof getFeedProduct>>;

const days = new Intl.NumberFormat("fi-FI", { maximumFractionDigits: 1 });

function packDurationLabel(pouches: number, pouchesPerDay?: number) {
  if (!pouchesPerDay || pouchesPerDay <= 0 || !Number.isFinite(pouchesPerDay)) return "";
  return ` · Riittää tällä annoksella noin ${days.format(pouches / pouchesPerDay)} vrk`;
}

function AdditionalPackage({ url, placement, pouchesPerDay }: {
  url: string;
  placement: "food_result" | "food_catalog";
  pouchesPerDay?: number;
}) {
  if (url !== getFeedProduct("royal-canin-mini-puppy-gravy")?.url || !miniWetMultipackAvailable()) return null;
  return <ShopProductAnchor
    shop={{ name: "Peten Koiratarvike", url: miniWetMultipack.url, placement }}
    label={miniWetMultipack.name + packDurationLabel(miniWetPackPouches.multipack, pouchesPerDay)}
    trackingUrl={miniWetMultipackTracking}
    reportPlacement
  />;
}

export function CatalogPackageLink({ product }: { product: FeedProduct }) {
  return (
    <div className="affiliate-food-store catalog-food-package">
      <p className="affiliate-product-disclosure">Mainos · Peten Koiratarvike</p>
      <ShopProductAnchor
        shop={{ name: "Peten Koiratarvike", url: product.url, placement: "food_catalog" }}
        trackingUrl={product.affiliateUrl}
        product={product}
        label="Katso pakkaus ja hinta Peten Koiratarvikkeessa"
        reportPlacement
      />
      <AdditionalPackage url={product.url} placement="food_catalog" />
    </div>
  );
}

function ShopProductAnchor({ shop, trackingUrl, product, label, children, reportPlacement }: {
  shop: { name: string; url: string; placement: ShopPlacement };
  trackingUrl?: string;
  product?: FeedProduct;
  label?: string;
  children?: ReactNode;
  reportPlacement?: boolean;
}) {
  const foodSku = product && (shop.placement === "food_result" || shop.placement === "food_catalog")
    ? new URL(product.url).searchParams.get("pid") : null;
  const choice = useAdtractionChoice();
  let affiliateHref = choice === "allowed" ? trackingUrl : undefined;
  if (affiliateHref && reportPlacement) {
    const url = new URL(affiliateHref);
    url.searchParams.set("epi", shop.placement);
    affiliateHref = url.href;
  }
  return (
    <a
      className={product ? "affiliate-store-link affiliate-product-link" : "affiliate-store-link"}
      data-catalog-package={shop.placement === "food_catalog" ? true : undefined}
      href={affiliateHref ?? shop.url}
      target="_blank"
      rel={
        product || trackingUrl || affiliateHref || shop.placement === "car_travel"
          ? "sponsored noopener noreferrer"
          : "noopener noreferrer"
      }
      onClick={() => trackGa4ShopClick(shop.placement, Boolean(affiliateHref))}
    >
      {children}
      {product ? (
        <>
          <img src={product.image} width={160} height={160} loading="lazy" decoding="async" alt="" />
          <span className="affiliate-product-copy">
            <strong>{product.name}</strong>
            {foodSku && <PetenOfferPrice sku={foodSku} />}
            <span>{label}</span>
            {shop.name === "Partioaitta" && <small>Mainos · {shop.name}</small>}
          </span>
        </>
      ) : (
        <span>Mainoslinkki · {shop.name}{label && ` · ${label}`}</span>
      )}
      <ExternalLink size={16} aria-hidden="true" />
      <span className="sr-only"> (avautuu uuteen välilehteen)</span>
    </a>
  );
}

export function FoodShopLink({ foodId, pouchesPerDay }: { foodId: string; pouchesPerDay?: number }) {
  if (!foodOfferAvailable(foodId)) return null;
  const dose = foodId === "royal-canin-mini-puppy-gravy" ? pouchesPerDay : undefined;
  return (
    <div className="affiliate-food-store">
      <p className="affiliate-product-disclosure">Mainos · Peten Koiratarvike</p>
      <PartnerShopLink
        destination={foodId}
        label={"Katso hinta ja pakkauskoot Peten Koiratarvikkeessa" + packDurationLabel(miniWetPackPouches.standard, dose)}
      />
      <AdditionalPackage url={getShopDestination(foodId).url} placement="food_result" pouchesPerDay={dose} />
      <AdtractionPreferences compact />
    </div>
  );
}
