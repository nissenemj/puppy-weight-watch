import { useSyncExternalStore } from "react";
import { trackGa4ShopClick } from "@/utils/ga4";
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

  if (choice !== "allowed") return null;

  const { id, width, height } = compact
    ? { id: "1471943107", width: 300, height: 250 }
    : { id: "1471943109", width: 980, height: 120 };
  const placement = `a=${id}&as=2131001890`;

  return (
    <aside aria-label="Mainos · Partioaitta" className="mt-8 text-sm">
      <a
        className="inline-flex max-w-full flex-col items-start gap-1.5"
        href={`https://in.partioaitta.fi/t/t?${placement}&t=2&tk=1`}
        target="_blank"
        rel="sponsored noopener noreferrer"
        onClick={() => trackGa4ShopClick("outdoor_banner", true)}
      >
        <span className="font-semibold">Mainos · Partioaitta</span>
        <img
          src={`https://track.adtraction.com/t/t?${placement}&t=1&tk=1&i=1`}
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
