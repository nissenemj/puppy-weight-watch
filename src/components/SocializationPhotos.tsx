import { useState } from "react";
import { ArrowRight, Check, ChevronLeft, ChevronRight } from "lucide-react";
import { PhotoCredit } from "@/components/PhotoCredit";
import { showResult, reach } from "@/features/socialization/scroll";
import type { ExerciseId } from "@/features/socialization/field";
import cat from "@/assets/guide-photos/kissa-ja-pentu.webp";
import dogs from "@/assets/guide-photos/koirat-leikissa.webp";
import donkey from "@/assets/guide-photos/aasi-aidalla.webp";
import cart from "@/assets/guide-photos/ostoskarryt.webp";

const scenes = [
  {
    id: "cat",
    src: cat,
    focus: "50% 40%",
    height: 896,
    alt: "Kissa ja ruskea pentu istuvat vierekkäin nurmikolla.",
    name: "Kissa pihalla",
    situation:
      "Pentu jää tuijottamaan kissaa. Kissa vilkaisee pihaporttia ja sen häntä alkaa viuhtoa. Mitä teet?",
    answers: [
      "Odottelen, kumpi liikkuu ensin.",
      "Vien pennun rauhassa kauemmas.",
      "Annan pennun käydä nuuhkaisemassa.",
    ],
    best: 1,
    why: "Vapauta kissan kulkureitti ja estä takaa-ajo. Kun eläimet vasta tutustuvat, käytä estettä ja anna molempien poistua.",
  },
  {
    id: "play",
    src: dogs,
    focus: "50% 62%",
    height: 896,
    alt: "Kaksi kiharatukkaista koiraa juoksee nurmella.",
    name: "Leikki nurmella",
    situation:
      "Kutsutte koirat hetkeksi erilleen. Toinen palaa heti, toinen jää seisomaan ihmisen jalkojen taakse. Miten jatkat?",
    answers: [
      "Päätän leikin tähän.",
      "Houkuttelemme molemmat takaisin leikkiin.",
      "Heitän lelun koirien väliin.",
    ],
    best: 0,
    why: "Leikkiin tarvitaan kaksi halukasta koiraa. Tue sitä, joka vetäytyy. Anna molempien rauhoittua omassa tilassaan.",
  },
  {
    id: "donkey",
    src: donkey,
    focus: "50% 58%",
    height: 896,
    alt: "Kytketty pentu katsoo puuaidan alta kurkottavaa aasia.",
    name: "Laitumen reunalla",
    situation:
      "Aasi kurottaa aidan ali ja pentu nojaa taaksepäin. Missä on turvallisin katselupaikka?",
    answers: [
      "Aivan aidassa kiinni.",
      "Aidan vieressä pentu sylissäni.",
      "Selvästi kauempana aidasta.",
    ],
    best: 2,
    why: "Kuvan etäisyys on turhan pieni. Siirry pois eläimen ulottuvilta. Pidä koira kytkettynä ja tarkkaile myös laiduneläimen reaktiota.",
  },
  {
    id: "carts",
    src: cart,
    focus: "50% 64%",
    height: 1195,
    alt: "Ruskea pentu istuu ostoskärryissä kaupassa.",
    name: "Kärryjen kolina",
    situation:
      "Kärryjono kolahtaa ja pentu säpsähtää. Miten helpotat tilannetta?",
    answers: [
      "Jään odottamaan seuraavaa kolahdusta.",
      "Siirryn rauhalliseen paikkaan.",
      "Menen lähemmäs tutkimaan kärryjä.",
    ],
    best: 1,
    why: "Lopeta nyt. Toisena päivänä voitte kuunnella ääniä kaukaa suojaisesta paikasta. Kuvan kärrykyytiä ei tarvita.",
  },
] as const;
export default function SocializationPhotos({
  practice,
}: {
  practice: (id: ExerciseId) => void;
}) {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const current = scenes[index],
    chosen = answers[index];
  function change(delta: number) {
    setIndex((n) => (n + delta + scenes.length) % scenes.length);
  }
  return (
    <section
      id="kohtaamisia-arjessa"
      tabIndex={-1}
      aria-labelledby="so-cases"
      className="so-cases"
    >
      <div className="so-section-title">
        <h2 id="so-cases">Mitä tekisit?</h2>
        <div className="so-cycle">
          <button
            type="button"
            aria-label="Edellinen kuvatehtävä"
            onClick={() => change(-1)}
          >
            <ChevronLeft aria-hidden />
          </button>
          <span>
            {index + 1} / {scenes.length}
          </span>
          <button
            type="button"
            aria-label="Seuraava kuvatehtävä"
            onClick={() => change(1)}
          >
            <ChevronRight aria-hidden />
          </button>
        </div>
      </div>
      <div className="so-case">
        <figure>
          <img
            src={current.src}
            loading="eager"
            decoding="async"
            width={672}
            height={current.height}
            alt={current.alt}
            style={{ objectPosition: current.focus }}
          />
          <figcaption>
            <PhotoCredit />
          </figcaption>
        </figure>
        <div>
          <div aria-live="polite" aria-atomic="true">
            <p className="so-kicker">
              Kuvatehtävä {index + 1} · {current.name}
            </p>
            <h3 id="so-question">{current.situation}</h3>
          </div>
          <div
            role="group"
            aria-labelledby="so-question"
            className="so-answers"
          >
            {current.answers.map((item, i) => (
              <button
                type="button"
                key={item}
                aria-pressed={i === chosen}
                onClick={(e) => {
                  setAnswers((a) => ({ ...a, [index]: i }));
                  showResult(
                    e.currentTarget.parentElement?.parentElement ?? null,
                  );
                }}
              >
                <span>
                  {chosen === i && chosen === current.best ? (
                    <Check aria-hidden size={16} />
                  ) : (
                    String.fromCharCode(65 + i)
                  )}
                </span>
                {item}
              </button>
            ))}
          </div>
          <div role="status">
            {chosen !== undefined && (
              <p className="so-reason">
                <strong>
                  {chosen === current.best
                    ? "Hyvä ratkaisu."
                    : "Kokeile toisin."}
                </strong>{" "}
                {current.why}
              </p>
            )}
          </div>
          {chosen !== undefined && (
            <div className="so-buttons">
              {index < scenes.length - 1 && (
                <button
                  type="button"
                  className="so-main"
                  onClick={() => {
                    change(1);
                    requestAnimationFrame(() => reach("kohtaamisia-arjessa"));
                  }}
                >
                  Seuraava tilanne <ChevronRight size={17} aria-hidden />
                </button>
              )}
              <button
                type="button"
                className="so-plain"
                onClick={() => practice(current.id)}
              >
                Avaa tähän sopiva harjoitus <ArrowRight size={16} aria-hidden />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
