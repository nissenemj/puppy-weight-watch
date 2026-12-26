import { useEffect, useRef, useSyncExternalStore } from "react";
import { getAnalyticsChoice, subscribeToAnalyticsChoice, trackGa4ShopLink } from "@/utils/ga4";
import type { ShopPlacement } from "./links";

/** One impression per displayed link, after half of it has been on screen for a second. */
export function useShopMetrics(placement: ShopPlacement, sponsored: boolean, href: string) {
  const consent = useSyncExternalStore(subscribeToAnalyticsChoice, getAnalyticsChoice, () => null);
  const ref = useRef<HTMLAnchorElement>(null);
  const seen = useRef<string>();
  useEffect(() => {
    const anchor = ref.current;
    if (!anchor || consent !== "allowed" || seen.current === href || !window.IntersectionObserver) return;
    let timer: number | undefined;
    let visible = false;
    const schedule = () => {
      window.clearTimeout(timer);
      if (!visible || document.hidden || seen.current === href) return;
      timer = window.setTimeout(() => {
        if (document.hidden || !anchor.isConnected) return;
        if (trackGa4ShopLink("partner_offer_view", placement, sponsored)) {
          seen.current = href;
          observer.disconnect();
        }
      }, 1000);
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= 0.5;
      schedule();
    }, { threshold: 0.5 });
    observer.observe(anchor);
    document.addEventListener("visibilitychange", schedule);
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
      document.removeEventListener("visibilitychange", schedule);
    };
  }, [consent, href, placement, sponsored]);
  return { ref, onClick: () => trackGa4ShopLink("partner_shop_click", placement, sponsored) };
}
