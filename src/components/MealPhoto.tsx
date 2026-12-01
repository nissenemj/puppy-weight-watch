import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import mealPhoto from "@/assets/guide-photos/ruokahetki.webp";
import { PhotoCredit } from "@/components/PhotoCredit";

export function MealPhoto() {
  const figure = useRef<HTMLElement>(null);
  const { hash } = useLocation();
  useEffect(() => {
    if (hash === "#ruokahetki") figure.current?.scrollIntoView();
  }, [hash]);
  return (
    <figure id="ruokahetki" ref={figure} className="meal-photo scroll-mt-24">
      <img src={mealPhoto} width={700} height={933} loading="lazy" decoding="async"
        alt="Ruskea pentu syö nurmikolla vaaleanpunaiselta ja keltaiselta nuolualustalta." />
      <figcaption>
        <strong>Ruokahetki nurmikolla</strong>
        <p>Osan koiran päivän ruoasta voi tarjota nuolualustalta. Punnitse annos ennen kuin levität ruoan alustalle.</p>
        <PhotoCredit />
      </figcaption>
    </figure>
  );
}
