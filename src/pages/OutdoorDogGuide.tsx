import { useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowLeft, ArrowUpRight, Flashlight, Footprints, PawPrint } from "lucide-react";
import SEO from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { AdtractionPreferences, PartnerShopLink } from "@/features/affiliate/AffiliateLinks";
import { ADTRACTION_LINKS } from "@/features/affiliate/links";
import { PartioaittaBanner } from "@/features/affiliate/PartioaittaBanner";
import snowPhoto from "@/assets/editorial-snow.webp";
import trailPhoto from "@/assets/editorial-sand.webp";
import restingPhoto from "@/assets/editorial-book-hero.webp";
import shoreIllustration from "@/assets/puppy-journal-shore.webp";
import "./outdoor-story.css";

const visibilityGuide = "https://www.liikenneturva.fi/liikenteessa/heijastin/";
const winterFootwearGuide =
  "https://www.liikenneturva.fi/liikenteessa/pitoa-jalankulkuun/";
const coldWeatherGuide =
  "https://evidensia.fi/hoitovinkit/elainlaakari-nain-suojaat-lemmikkisi-pakkasilla/";
const winterPawCare =
  "https://www.agria.fi/artikkelit/koira/hoito-ja-kaytos/koiran-tassuhuolto-talvella/";
const unscentedPawWax =
  "https://www.pienisaippuapaja.fi/tuote/nalan-tassuvaha/";
const hikingWithDog =
  "https://www.luontoon.fi/fi/lajit/retkeily-ja-ulkoilu/vinkit/retkensuunnittelu/koiran-kanssa-retkelle";
const dogNationalParkArticle =
  "https://www.koiramme.fi/jutut/koiran-kanssa/kansallispuistot-kutsuvat/";
const dogForestMap = "https://www.suomenkoirametsat.com/map";
const dogForestsByRegion = "https://www.suomenkoirametsat.com/regions";

function OutdoorPhoto({
  src,
  alt,
  width,
  height,
  className,
  priority = false,
}: {
  src: string;
  alt: string;
  width: number;
  height: number;
  className: string;
  priority?: boolean;
}) {
  const frame = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: frame,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [28, -28]);

  return (
    <div ref={frame} className={`outdoor-photo ${className}`}>
      <motion.img
        src={src}
        alt={alt}
        width={width}
        height={height}
        fetchPriority={priority ? "high" : undefined}
        loading={priority ? undefined : "lazy"}
        decoding={priority ? undefined : "async"}
        style={reducedMotion ? undefined : { y }}
      />
    </div>
  );
}

export default function OutdoorDogGuide() {
  const route = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: route,
    offset: ["start start", "end end"],
  });

  return (
    <article className="site-page outdoor-story">
      <SEO
        title="Talvilenkille ja lähiretkelle koiran kanssa"
        siteName="Pentulaskuri"
        description="Valitse pitävät kengät, huolehdi näkyvyydestä ja pakkaa koiran lähiretkelle vettä sekä muutama tarpeellinen varuste."
        type="article"
      />
      <Link to="/guides" className="site-link">
        <ArrowLeft size={16} aria-hidden="true" /> Takaisin tietopankkiin
      </Link>
      <header className="outdoor-story-hero">
        <div className="outdoor-hero-copy">
          <h1>Talvilenkiltä <em>metsäpolulle.</em></h1>
          <p>
            Pitoa ja valoa koiran talvilenkille. Seuraavalla vapaalla ehditte
            yhdessä lähiretkelle.
          </p>
          <Button asChild className="outdoor-start">
            <a href="#talvilenkki">Aloita retki</a>
          </Button>
        </div>
        <OutdoorPhoto
          src={snowPhoto}
          alt="Kaksi koiraa seisoo lumessa ulkoilutakeissa."
          width={768}
          height={1024}
          className="outdoor-hero-photo"
          priority
        />
      </header>
      <div ref={route} className="outdoor-route">
        <nav className="outdoor-route-nav" aria-label="Ulkoiluoppaan osiot">
          <a href="#talvilenkki">Talvilenkki</a>
          <a href="#lahiretki">Lähiretki</a>
          <a href="#koirametsat">Koirametsät</a>
          {!reducedMotion && (
            <motion.span aria-hidden="true" style={{ scaleX: scrollYProgress }} />
          )}
        </nav>
        <section id="talvilenkki" className="outdoor-winter" aria-labelledby="talvilenkki-title">
          <img
            src={shoreIllustration}
            alt=""
            width={1400}
            height={467}
            loading="lazy"
            decoding="async"
            className="outdoor-winter-landscape"
          />
          <h2 id="talvilenkki-title">Koiran talvilenkki liukkaalla ja pimeällä</h2>
          <ul className="outdoor-winter-tips" role="list">
            <li>
              <Footprints aria-hidden="true" />
              <strong>Valitse kengät tavalliselle reitillesi.</strong> Jos jäätä
              on usein, sovita nastakenkiä. Satunnaisille liukkaille voi riittää
              omaan kenkään sopiva irrotettava liukueste.
            </li>
            <li>
              <Flashlight aria-hidden="true" />
              <strong>Huolehdi molempien näkyvyydestä.</strong> Ota itsellesi
              heijastin ja koiralle heijastava liivi, valjaat tai talutin.
              Otsalamppu auttaa näkemään päivän viimeisellä lenkillä, kun reitti
              jää katuvalojen ulkopuolelle.
              {ADTRACTION_LINKS.partioaitta_headlamps && (
                <div className="mt-2">
                  <PartnerShopLink destination="partioaitta_headlamps" label="Otsalamput" />
                </div>
              )}
            </li>
            <li>
              <PawPrint aria-hidden="true" />
              <strong>Sovita lenkki koiran kylmänsietoon.</strong> Pakkasessa
              tassujen nostelu ja tärinä voivat kertoa palelemisesta. Jos
              koira palelee, lyhennä lenkkiä. Tarkista lenkin jälkeen
              anturoiden välit ja huuhtele mahdollinen tiesuola pois.
            </li>
          </ul>
          <details className="outdoor-winter-sources">
            <summary>Lisää talviulkoilusta ja tassujen hoidosta</summary>
            <div className="outdoor-guide-sources">
            <a className="site-link" href={winterFootwearGuide}>
              Liikenneturva · Talvikengät ja liukuesteet
            </a>
            <a className="site-link" href={visibilityGuide}>
              Liikenneturva · Heijastimet ulkoilijalle ja koiralle
            </a>
            <a className="site-link" href={coldWeatherGuide}>
              Evidensia · Koiran ulkoilu pakkasella
            </a>
            <a className="site-link" href={winterPawCare}>
              Agria · Koiran tassuhuolto talvella
            </a>
            </div>
            <div className="mt-4">
            <p>
              Kuiville anturoille yksi hajusteeton vaihtoehto on kotimainen
              Nalan tassuvaha. Valmistajan mukaan siinä on sheavoita,
              kookosrasvaa, mehiläisvahaa ja rypsiöljyä.
            </p>
            <a className="site-link" href={unscentedPawWax}>
              Nalan tassuvaha · Pieni Saippuapaja
            </a>
            </div>
          </details>
        </section>
        <section id="lahiretki" className="outdoor-trip" aria-labelledby="lahiretki-title">
          <div className="outdoor-trip-grid">
            <OutdoorPhoto
              src={trailPhoto}
              alt="Hiekkakuonoinen pentu seisoo hiekalla."
              width={640}
              height={853}
              className="outdoor-trail-photo"
            />
            <div className="outdoor-trip-copy">
              <h2 id="lahiretki-title">Ensimmäiselle lähiretkelle</h2>
              <p className="outdoor-trip-lead">
                Lähde tutulle polulle. Pysähdy, kun koira löytää jotain nuuskittavaa.
              </p>
              <ul>
            <li>
              <strong>Valitse lyhyt reitti, jolta voi kääntyä.</strong> Jätä
              aikaa nuuskimiseen ja taukoon. Tarkista kohteen ohjeet etukäteen
              ja pidä koira kytkettynä.
            </li>
            <li>
              <strong>Pakkaa vettä molemmille ja koiralle kuppi.</strong> Ota
              mukaan myös tuttu talutin ja kakkapusseja. Pakkaa otsalamppu,
              jos retki voi venyä hämärään. Lyhyelle retkelle riittää usein
              tavallinen reppu.
              {ADTRACTION_LINKS.partioaitta_thermos && (
                <div className="mt-2">
                  <PartnerShopLink destination="partioaitta_thermos" label="Termospullot" />
                </div>
              )}
            </li>
              </ul>
              <div className="outdoor-guide-sources">
            <a className="site-link" href={hikingWithDog}>
              Luontoon · Koiran kanssa retkelle
            </a>
            <a className="site-link" href={dogNationalParkArticle}>
              Koiramme · Kansallispuistot kutsuvat
            </a>
              </div>
            </div>
          </div>
          <div className="outdoor-sponsor">
            <PartioaittaBanner />
            <AdtractionPreferences compact />
          </div>
          <section
            id="koirametsat"
            className="outdoor-destination"
            aria-labelledby="koirametsat-title"
          >
            <OutdoorPhoto
              src={restingPhoto}
              alt="Ruskea pentu lepää nurmikolla."
              width={1000}
              height={750}
              className="outdoor-resting-photo"
            />
            <div className="outdoor-destination-copy">
              <h3 id="koirametsat-title">Koirametsät Suomessa</h3>
              <p>
                Etsi aidattu koirametsä seuraavalle retkelle. Tarkista varaus ja
                saapumisohjeet kohteen omilta sivuilta.
              </p>
              <div className="outdoor-map-actions">
                <Button asChild>
                  <a href={dogForestMap}>
                    Avaa koirametsäkartta <ArrowUpRight size={16} aria-hidden="true" />
                  </a>
                </Button>
                <a className="site-link" href={dogForestsByRegion}>
                  Selaa maakunnittain
                </a>
              </div>
            </div>
          </section>
        </section>
      </div>
    </article>
  );
}
