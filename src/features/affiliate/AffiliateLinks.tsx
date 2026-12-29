import type { ReactNode } from "react";
import { PetenPackage } from "./PetenOfferPrice";
import { FEED_PRODUCTS, miniWetFoodName, getFeedProduct, miniWetMultipack, miniWetMultipackTracking, miniWetPackPouches } from "./feedProducts";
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
import { useShopMetrics } from "./useShopMetrics";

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
        Luvallasi Adtraction yhdistää klikkauksen ostokseen evästeiden ja selaintietojen avulla. Pentulaskuri voi saada komission.{" "}
        {compact && <Link to="/cookies">Evästeasetukset</Link>}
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

const miniWetId = "royal-canin-mini-puppy-gravy";
const miniWetProduct = FEED_PRODUCTS[miniWetId];

function MiniWetPackages({ placement, pouchesPerDay }: {
  placement: "food_result" | "food_catalog";
  pouchesPerDay?: number;
}) {
  const packages: {
    url: string;
    trackingUrl?: string;
    pouches: number;
    sku: string;
  }[] = [{
    url: miniWetProduct.url,
    trackingUrl: placement === "food_catalog" ? miniWetProduct.affiliateUrl : ADTRACTION_LINKS[miniWetId],
    pouches: miniWetPackPouches.standard,
    sku: miniWetProduct.sku,
  }];
  if (miniWetMultipackAvailable()) {
    packages.push({
      url: miniWetMultipack.url, trackingUrl: miniWetMultipackTracking,
      pouches: miniWetPackPouches.multipack, sku: miniWetMultipack.sku,
    });
  }
  return (
    <div className="wet-package-comparison">
      <div className="wet-package-heading">
        <img src={miniWetProduct.image} width={72} height={72} loading="lazy" decoding="async" alt="" />
        <strong>{miniWetFoodName}</strong>
      </div>
      <div className="wet-package-options">
        {packages.map(({ url, trackingUrl, pouches, sku }) => (
          <PetenPackage key={url} sku={sku} name={`${pouches} × 85 g`}>
            {price => (
              <ShopAnchor shop={{ url, placement }} trackingUrl={trackingUrl}
                reportPlacement sponsored className="wet-package-card">
                <strong>{pouches} × 85 g</strong>
                <span className="sr-only"> {miniWetFoodName}. </span>
                {pouchesPerDay != null && Number.isFinite(pouchesPerDay) && pouchesPerDay > 0 && (
                  <span className="wet-package-duration">Riittää noin <b>{days.format(pouches / pouchesPerDay)} vrk</b></span>
                )}
                {price}
                <span className="wet-package-action">Katso hinta <ExternalLink size={15} aria-hidden="true" /></span>
              </ShopAnchor>
            )}
          </PetenPackage>
        ))}
      </div>
    </div>
  );
}

export function CatalogPackageLink({ product }: { product: FeedProduct }) {
  return (
    <div className="affiliate-food-store catalog-food-package">
      <p className="affiliate-product-disclosure">Mainos · Peten Koiratarvike</p>
      {product.url === miniWetProduct.url ? <MiniWetPackages placement="food_catalog" /> : (
        <ShopProductAnchor
          shop={{ name: "Peten Koiratarvike", url: product.url, placement: "food_catalog" }}
          trackingUrl={product.affiliateUrl}
          product={product}
          label="Katso pakkaus ja hinta Peten Koiratarvikkeessa"
          reportPlacement
        />
      )}
    </div>
  );
}

type ShopAnchorProps = {
  shop: { url: string; placement: ShopPlacement };
  trackingUrl?: string;
  reportPlacement?: boolean;
  sponsored?: boolean;
  className: string;
  children: ReactNode;
};

function ShopAnchor({ shop, trackingUrl, reportPlacement, sponsored, className, children }: ShopAnchorProps) {
  const choice = useAdtractionChoice();
  let affiliateHref = choice === "allowed" ? trackingUrl : undefined;
  if (affiliateHref && reportPlacement) {
    const url = new URL(affiliateHref);
    url.searchParams.set("epi", shop.placement);
    affiliateHref = url.href;
  }
  const href = affiliateHref ?? shop.url;
  const metrics = useShopMetrics(shop.placement, Boolean(affiliateHref), href);
  return (
    <a
      className={className}
      data-catalog-package={shop.placement === "food_catalog" ? true : undefined}
      href={href}
      target="_blank"
      rel={
        sponsored || trackingUrl || shop.placement === "car_travel"
          ? "sponsored noopener noreferrer"
          : "noopener noreferrer"
      }
      {...metrics}
    >
      {children}
      <span className="sr-only"> (avautuu uuteen välilehteen)</span>
    </a>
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
  const renderLink = (price: ReactNode) => (
    <ShopAnchor shop={shop} trackingUrl={trackingUrl} reportPlacement={reportPlacement} sponsored={Boolean(product)}
      className={product ? "affiliate-store-link affiliate-product-link" : "affiliate-store-link"}>
      {children}
      {product ? (
        <>
          <img src={product.image} width={160} height={160} loading="lazy" decoding="async" alt="" />
          <span className="affiliate-product-copy">
            <strong>{product.name}</strong>
            {price}
            <span>{label}</span>
            {shop.name === "Partioaitta" && <small>Mainos · {shop.name}</small>}
          </span>
        </>
      ) : (
        <span>Mainoslinkki · {shop.name}{label && ` · ${label}`}</span>
      )}
      <ExternalLink size={16} aria-hidden="true" />
    </ShopAnchor>
  );
  return foodSku && product
    ? <PetenPackage sku={foodSku} name={product.name}>{renderLink}</PetenPackage>
    : renderLink(null);
}

export function FoodShopLink({ foodId, pouchesPerDay, id }: { foodId: string; pouchesPerDay?: number; id?: string }) {
  if (!foodOfferAvailable(foodId)) return null;
  return (
    <div className="affiliate-food-store" id={id} tabIndex={-1}>
      <p className="affiliate-product-disclosure">Mainos · Peten Koiratarvike</p>
      <AdtractionPreferences compact />
      {foodId === miniWetId ? <MiniWetPackages placement="food_result" pouchesPerDay={pouchesPerDay} /> : (
        <PartnerShopLink destination={foodId} label="Katso hinta ja pakkauskoot Peten Koiratarvikkeessa" />
      )}
    </div>
  );
}
