import { OpeningBook } from "@/features/annual-book/OpeningBook";
import { useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowRight, Camera, ChartNoAxesCombined, PenLine } from "lucide-react";
import SEO from "@/components/SEO";
import { BookCoverTrial } from "@/features/annual-book/BookCoverTrial";
import { BookJourney } from "@/features/annual-book/BookJourney";
import { BookSpreadPicker } from "@/features/annual-book/BookSpreadPicker";
import { MobileOptimizedLayout } from "@/components/MobileOptimizedLayout";
import shoreIllustration from "@/assets/puppy-journal-shore.webp";
import "@/styles/puppy-journal.css";
import "@/styles/puppy-book-landing.css";

const stories = [
  {
    icon: Camera,
    title: "Kuvat ja omat sanat",
    text: "Ensimmäinen kotipäivä, lempipaikka ja se tavallinen tiistai. Lisää kuva tai kirjoita hetki talteen.",
  },
  {
    icon: ChartNoAxesCombined,
    title: "Kasvu osana tarinaa",
    text: "Pyyhkäise kuvaa ja katso sen päivän tai sitä edeltävä punnitus. Voit myös valita kasvukäyrän ja punnitukset tulostettavaan kirjaan.",
    example: "/muistokirja?tila=kasvutarina",
  },
  {
    icon: PenLine,
    title: "Kirje isommalle sinulle",
    text: "Mitä haluaisit muistaa tästä päivästä? Oma kirje saa paikan kirjan lopussa.",
  },
];
const steps = [
  {
    title: "Tallenna hetki",
    text: "Kuva, muutama sana tai kokonainen tarina. Yksi muisto riittää alkuun.",
  },
  {
    title: "Valitse kirjan ilme",
    text: "Oma nimi ja kansikuva, kolme kansiväriä. Lisää kasvukäyrä ja kirje, jos haluat.",
  },
  {
    title: "Tulosta tai tallenna PDF",
    text: "Katsele tarinaa lukutilassa. Tallenna valmis kirja selaimen tulostusikkunasta.",
  },
];

export default function PuppyBookLanding() {
  const { hash } = useLocation();
  const story = useRef<HTMLElement>(null);

  useEffect(() => {
    if (hash === "#kuvasta-kirjan-sivuksi") {
      story.current?.focus({ preventScroll: true });
      story.current?.scrollIntoView();
    }
  }, [hash]);

  return (
    <MobileOptimizedLayout>
      <div className="puppy-journal journal-book-landing">
        <SEO
          title="Pentukirja: pennun ensimmäinen vuosi omaksi kirjaksi"
          siteName="Pentulaskuri"
          description="Kuvat, kasvun hetket ja hassut tavat omaan pentukirjaan. Valitse kirjan ilme, selaa aukeamia ja tulosta kirja tai tallenna se PDF-tiedostona. Tutustu maksuttomaan esimerkkiin."
          keywords="pentukirja, pennun ensimmäinen vuosi, koiran oma kirja, kasvuseuranta"
        />
        <section className="book-landing-hero" aria-labelledby="main-heading">
          <div className="book-landing-hero-copy">
            <h1 id="main-heading">
              Pennun ensimmäinen vuosi.
              <br />
              <em>Teidän tarinanne.</em>
            </h1>
            <p className="journal-lead">
              Valitse kuva ja kirjoita yksi lause. Siitä alkaa oma pentukirjasi.
            </p>
            <div className="book-landing-actions">
              <a href="#kokeile-kantta" className="journal-button">
                Tee ensimmäinen sivu <ArrowRight size={18} aria-hidden="true" />
              </a>
              <Link to="/puppy-book" className="book-landing-text-link">
                Aloita oma kirja <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <Link to="/muistokirja" className="book-landing-text-link">
                Selaa esimerkkikirjaa{" "}
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
            </div>
            <p className="book-landing-free">
              Ensimmäistä sivua voi kokeilla ilman kirjautumista.
            </p>
          </div>
          <OpeningBook />
        </section>

        <section
          id="kuvasta-kirjan-sivuksi"
          ref={story}
          tabIndex={-1}
          className="book-landing-story"
          aria-labelledby="book-story-title"
        >
          <div className="book-landing-story-copy">
            <h2 id="book-story-title">Kuvasta kirjan sivuksi.</h2>
            <div className="book-landing-stories">
              {stories.map(({ icon: Icon, title, text, example }) => (
                <div className="book-landing-story-row" key={title}>
                  <Icon size={24} strokeWidth={1.5} aria-hidden="true" />
                  <div>
                    <h3>{title}</h3>
                    <p>{text}</p>
                    {example && (
                      <Link to={example} className="book-landing-text-link">
                        Katso Nupun kasvutarina{" "}
                        <ArrowRight size={18} aria-hidden />
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <BookSpreadPicker />
        </section>

        <BookCoverTrial />
        <BookJourney />

        <section
          className="book-landing-process"
          aria-labelledby="book-process-title"
        >
          <h2 id="book-process-title" className="sr-only">
            Näin oma pentukirja syntyy
          </h2>
          <ol>
            {steps.map((step, index) => (
              <li key={step.title}>
                <span aria-hidden="true">0{index + 1}</span>
                <div>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section
          className="book-landing-finale"
          aria-labelledby="book-start-title"
        >
          <img
            src={shoreIllustration}
            width={1400}
            height={467}
            alt=""
            loading="lazy"
            decoding="async"
          />
          <h2 id="book-start-title">Yksi hetki riittää alkuun.</h2>
          <p>Voit jatkaa kirjaa omaan tahtiisi.</p>
          <div className="book-landing-actions">
            <Link to="/puppy-book" className="journal-button">
              Aloita oma pentukirja <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <Link to="/muistokirja" className="book-landing-text-link">
              Katso pentukirjan esimerkki
            </Link>
          </div>
        </section>
        <p className="book-landing-disclosure">
          Erillisen Nupun esimerkkikirjan tiedot ja mittaukset ovat
          kuvitteellisia. Sen kuvitus ja tämän sivun piirrokset on tehty
          tekoälyllä. Omaan kirjaasi tulevat omat kuvasi ja tekstisi.
        </p>
      </div>
    </MobileOptimizedLayout>
  );
}
