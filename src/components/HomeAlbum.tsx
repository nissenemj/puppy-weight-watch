import { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { PhotoCredit } from "./PhotoCredit";
import summer from "@/assets/editorial-home.webp";
import small from "@/assets/editorial-home-small.webp";
import ball from "@/assets/editorial-ball.webp";
import snow from "@/assets/editorial-snow.webp";

const photos = [
  {
    src: summer,
    title: "Ensimmäinen kesä",
    position: "50% 5%",
    alt: "Punaruskea pentu istuu puuportaiden vieressä.",
  },
  {
    src: ball,
    title: "Oma pallo",
    position: "42% 34%",
    alt: "Pentu makaa lattialla vihreä pallo tassujensa välissä.",
  },
  {
    src: snow,
    title: "Lumiset kuonot",
    position: "48% 74%",
    alt: "Kaksi koiraa seisoo lumessa ulkoilutakeissa.",
  },
];

export function HomeAlbum() {
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(0);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(false);

  async function turn(step: number) {
    if (pending) return;
    const next = (index + step + photos.length) % photos.length;
    setError(false);
    setPending(true);
    // Keep the current image and caption together until the next is decoded.
    try {
      const preload = new Image();
      if (next === 0) {
        preload.sizes = "(min-width:1024px) 50vw,100vw";
        preload.srcset = `${small} 624w, ${summer} 1152w`;
      }
      preload.src = photos[next].src;
      await preload.decode();
      setDirection(step);
      setIndex(next);
    } catch {
      setError(true);
    } finally {
      setPending(false);
    }
  }

  return (
    <figure
      className="site-home-photo"
      aria-label="Ludon ja Frodon kuva-albumi"
    >
      <div className="album-window">
        <motion.img
          key={index}
          src={photos[index].src}
          srcSet={index === 0 ? `${small} 624w, ${summer} 1152w` : undefined}
          sizes="(min-width:1024px) 50vw,100vw"
          width={1152}
          height={1000}
          alt={photos[index].alt}
          style={{ objectPosition: photos[index].position }}
          fetchPriority="high"
          decoding="async"
          initial={
            direction && !reduced ? { x: 10 * direction, scale: 1.045 } : false
          }
          animate={{ x: 0, scale: 1 }}
          transition={{ duration: reduced ? 0 : 0.22, ease: [0.2, 0, 0, 1] }}
        />
      </div>
      <figcaption>
        <div aria-live="polite" aria-atomic="true">
          <span>{photos[index].title}</span>
          <PhotoCredit />
          {error && <p>Kuva ei latautunut. Yritä uudelleen.</p>}
        </div>
        <div className="album-controls" aria-busy={pending}>
          <button
            type="button"
            aria-label="Edellinen kuva"
            aria-disabled={pending}
            onClick={() => turn(-1)}
          >
            <ArrowLeft size={18} aria-hidden />
          </button>
          <span>
            {index + 1} / {photos.length}
          </span>
          <button
            type="button"
            aria-label="Seuraava kuva"
            aria-disabled={pending}
            onClick={() => turn(1)}
          >
            <ArrowRight size={18} aria-hidden />
          </button>
        </div>
      </figcaption>
    </figure>
  );
}
