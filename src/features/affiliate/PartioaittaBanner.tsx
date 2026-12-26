import { useSyncExternalStore } from "react";
import compactBanner from "@/assets/partioaitta/retkeily-kompakti.jpg";
import wideBanner from "@/assets/partioaitta/retkeily-levea.jpg";
import { useShopMetrics } from "./useShopMetrics";
import { useAdtractionChoice } from "./choice";

const compactMedia = "(max-width: 767px)";

function subscribeToViewport(notify: () => void) {
  const media = window.matchMedia(compactMedia);
  media.addEventListener("change", notify);
  return () => media.removeEventListener("change", notify);
}

export function PartioaittaBanner() {
  const choice = useAdtractionChoice();
  const compact = useSyncExternalStore(
    subscribeToViewport,
    () => window.matchMedia(compactMedia).matches,
    () => false,
  );

  const { id, src, width, height } = compact
    ? { id: "1471943107", src: compactBanner, width: 300, height: 250 }
    : { id: "1471943109", src: wideBanner, width: 980, height: 120 };
  const affiliate = choice === "allowed";
  const href = affiliate
    ? `https://in.partioaitta.fi/t/t?a=${id}&as=2131001890&t=2&tk=1`
    : "https://www.partioaitta.fi/";
  const metrics = useShopMetrics("outdoor_banner", affiliate, href);

  return (
    <aside aria-label="Mainos · Partioaitta" className="mt-5 text-sm">
      <a
        className="inline-flex max-w-full flex-col items-start gap-1.5"
        href={href}
        target="_blank"
        rel="sponsored noopener noreferrer"
        {...metrics}
      >
        <span className="font-semibold">Mainos · Partioaitta</span>
        <img
          src={src}
          alt="Kaikkea ulkoiluun ja retkeilyyn"
          width={width}
          height={height}
          className="block h-auto max-w-full rounded-sm"
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
        />
        <span className="sr-only"> (avautuu uuteen välilehteen)</span>
      </a>
    </aside>
  );
}
