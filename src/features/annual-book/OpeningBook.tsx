import { useEffect, useRef, useState } from "react";
import { BookOpen, Book, PawPrint } from "lucide-react";
import { PhotoCredit } from "@/components/PhotoCredit";
import puppy from "@/assets/editorial-book-hero.webp";
import together from "@/assets/guide-photos/ilta-kalliolla.webp";
import "./opening-book.css";

/** A decorative sample. Scrolling stays native and the first manual choice takes over. */
export function OpeningBook() {
  const stage = useRef<HTMLDivElement>(null);
  const [manual, setManual] = useState<boolean | null>(null);
  const [revealed, setRevealed] = useState(true);

  useEffect(() => {
    const element = stage.current;
    if (!element || manual !== null) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    const update = () => {
      frame = 0;
      const { top, height } = element.getBoundingClientRect();
      const start = Math.max(0, window.scrollY + top + height - window.innerHeight + 80);
      const distance = Math.min(275, Math.max(110, (window.scrollY + top - start) * 0.48));
      const progress = reduced.matches ? 1 : Math.max(0, Math.min(1, (window.scrollY - start) / distance));
      element.style.setProperty("--opening", String(progress));
      setRevealed(progress >= 0.5);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    reduced.addEventListener("change", schedule);
    const size = new ResizeObserver(schedule);
    size.observe(element.closest("section") ?? element);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      reduced.removeEventListener("change", schedule);
      size.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [manual]);

  const open = manual ?? revealed;
  return (
    <figure className="opening-book">
      <div className="opening-stage" ref={stage} data-manual={manual ?? undefined} aria-hidden="true">
        <div className="opening-volume">
          <div className="opening-page">
            <PawPrint aria-hidden="true" />
            <strong>Ilta kalliolla.</strong>
            <span>Ludo ja Frodo nostivat kuonot kohti viimeisiä auringonsäteitä.</span>
            <i>01</i>
          </div>
          <div className="opening-leaf">
            <div className="opening-cover">
              <span>Ludo &amp; Frodo</span>
              <img src={puppy} width="1000" height="750" fetchPriority="high" alt="" />
              <strong>Ensimmäinen<br />vuosi</strong>
              <PawPrint />
            </div>
            <div className="opening-inside">
              <img src={together} width="800" height="1067" alt="" />
            </div>
          </div>
        </div>
      </div>
      <figcaption>
        <span className="sr-only">
          {open
            ? "Esimerkkiaukeama Ilta kalliolla. Ludo ja Frodo seisovat vierekkäin ilta-auringossa."
            : "Ludon ja Frodon pentukirjan kannessa on kuva nurmikolla makaavasta pennusta."}
        </span>
        <button type="button" onClick={() => setManual(!open)}>
          {open ? <Book size={17} aria-hidden="true" /> : <BookOpen size={17} aria-hidden="true" />}
          {open ? "Näytä kansi" : "Avaa kirja"}
        </button>
        <PhotoCredit />
      </figcaption>
    </figure>
  );
}
