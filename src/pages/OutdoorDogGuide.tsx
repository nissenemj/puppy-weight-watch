import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import {
  ArrowLeft,
  ArrowUpRight,
  Backpack,
  Check,
  Compass,
  Footprints,
  Leaf,
  Map,
  Moon,
  Sparkles,
  Sun,
  Trees,
  Wind,
} from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import SEO from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { AdtractionPreferences, PartnerShopLink } from "@/features/affiliate/AffiliateLinks";
import { ADTRACTION_LINKS } from "@/features/affiliate/links";
import { PartioaittaBanner } from "@/features/affiliate/PartioaittaBanner";
import snowPhoto from "@/assets/editorial-snow.webp";
import "@/styles/retki.css";

const visibilityGuide = "https://www.liikenneturva.fi/liikenteessa/heijastin/";
const winterFootwearGuide = "https://www.liikenneturva.fi/liikenteessa/pitoa-jalankulkuun/";
const coldWeatherGuide =
  "https://evidensia.fi/hoitovinkit/elainlaakari-nain-suojaat-lemmikkisi-pakkasilla/";
const winterPawCare =
  "https://www.agria.fi/artikkelit/koira/hoito-ja-kaytos/koiran-tassuhuolto-talvella/";
const unscentedPawWax = "https://www.pienisaippuapaja.fi/tuote/nalan-tassuvaha/";
const hikingWithDog =
  "https://www.luontoon.fi/fi/lajit/retkeily-ja-ulkoilu/vinkit/retkensuunnittelu/koiran-kanssa-retkelle";
const dogNationalParkArticle =
  "https://www.koiramme.fi/jutut/koiran-kanssa/kansallispuistot-kutsuvat/";
const dogForestMap = "https://www.suomenkoirametsat.com/map";
const dogForestsByRegion = "https://www.suomenkoirametsat.com/regions";

type SceneId = "alku" | "reppu" | "polku" | "paluu";
const legacyAnchorIds: Record<string, string | undefined> = {
  "#talvilenkki": "retki-alku",
  "#lahiretki": "retki-reppu",
};

type RetkiScene = {
  id: SceneId;
  number: string;
  label: string;
  title: string;
  accent: string;
  icon: LucideIcon;
};

function StoryScene({
  scene,
  children,
}: {
  scene: RetkiScene;
  children: ReactNode;
}) {
  const reducedMotion = useReducedMotion();
  const Icon = scene.icon;

  return (
    <motion.section
      id={`retki-${scene.id}`}
      className="retki-scene"
      style={{ "--scene-accent": scene.accent } as CSSProperties}
      initial={reducedMotion ? false : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: reducedMotion ? 0 : 0.65, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="retki-scene-marker" aria-hidden="true">
        <span>{scene.number}</span>
        <Icon size={18} strokeWidth={1.6} />
      </div>
      <div className="retki-scene-copy">
        <p className="retki-eyebrow">{scene.label}</p>
        <h2>{scene.title}</h2>
        {children}
      </div>
    </motion.section>
  );
}

function RetkiStage({ scene }: { scene: RetkiScene }) {
  const reducedMotion = useReducedMotion();
  const StageIcon = scene.icon;

  return (
    <aside className="retki-stage" aria-label="Retken eteneminen">
      <div className="retki-stage-topline">
        <span>Retkikartta</span>
        <span aria-hidden="true">{scene.number} / 04</span>
      </div>
      <div className="retki-stage-art" aria-hidden="true">
        <div className="retki-stage-horizon" />
        <motion.div
          className="retki-stage-sun"
          animate={reducedMotion ? undefined : { rotate: 360 }}
          transition={{ duration: 38, repeat: Infinity, ease: "linear" }}
        >
          <Sun size={38} strokeWidth={1.2} />
        </motion.div>
        <motion.div
          className="retki-stage-leaf retki-stage-leaf-one"
          animate={reducedMotion ? undefined : { y: [0, -7, 0], rotate: [-9, 4, -9] }}
          transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
        >
          <Leaf size={32} strokeWidth={1.2} />
        </motion.div>
        <motion.div
          className="retki-stage-leaf retki-stage-leaf-two"
          animate={reducedMotion ? undefined : { y: [0, 8, 0], rotate: [12, 0, 12] }}
          transition={{ duration: 9, repeat: Infinity, ease: "easeInOut", delay: 0.4 }}
        >
          <Leaf size={24} strokeWidth={1.2} />
        </motion.div>
        <div className="retki-stage-path retki-stage-path-back" />
        <motion.div
          className="retki-stage-puppy"
          animate={reducedMotion ? undefined : { y: [0, -5, 0], rotate: [-2, 1, -2] }}
          transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
        >
          <Footprints size={78} strokeWidth={1.05} />
        </motion.div>
        <div className="retki-stage-path retki-stage-path-front" />
        <motion.div
          className="retki-stage-sparkle retki-stage-sparkle-one"
          animate={reducedMotion ? undefined : { opacity: [0.35, 1, 0.35], scale: [0.85, 1.1, 0.85] }}
          transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
        >
          <Sparkles size={21} strokeWidth={1.2} />
        </motion.div>
        <motion.div
          className="retki-stage-sparkle retki-stage-sparkle-two"
          animate={reducedMotion ? undefined : { opacity: [0.25, 0.8, 0.25], scale: [1, 0.8, 1] }}
          transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut", delay: 1 }}
        >
          <Sparkles size={14} strokeWidth={1.2} />
        </motion.div>
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={scene.id}
          className="retki-stage-caption"
          initial={reducedMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reducedMotion ? undefined : { opacity: 0, y: -10 }}
          transition={{ duration: reducedMotion ? 0 : 0.3 }}
        >
          <div className="retki-stage-icon">
            <StageIcon size={22} strokeWidth={1.5} aria-hidden="true" />
          </div>
          <div>
            <p>{scene.label}</p>
            <strong>{scene.title}</strong>
          </div>
        </motion.div>
      </AnimatePresence>
      <ol className="retki-stage-progress" aria-label="Retken vaiheet">
        {retkiScenes.map((step) => (
          <li key={step.id} className={step.id === scene.id ? "is-active" : undefined}>
            <a
              href={`#retki-${step.id}`}
              aria-label={`${step.number}: ${step.label}`}
              aria-current={step.id === scene.id ? "step" : undefined}
            >
              <span aria-hidden="true" />
              <span>{step.number}</span>
            </a>
          </li>
        ))}
      </ol>
    </aside>
  );
}

const retkiScenes: RetkiScene[] = [
  {
    id: "alku",
    number: "01",
    label: "Ennen kuin lähdetään",
    title: "Pieni reitti on hyvä alku.",
    accent: "#d8b35d",
    icon: Compass,
  },
  {
    id: "reppu",
    number: "02",
    label: "Reppu mukaan",
    title: "Pakkaa vain se, mikä tekee olosta hyvän.",
    accent: "#75986d",
    icon: Backpack,
  },
  {
    id: "polku",
    number: "03",
    label: "Polulla",
    title: "Nuuhkiminen kuuluu matkaan.",
    accent: "#6f9aaa",
    icon: Trees,
  },
  {
    id: "paluu",
    number: "04",
    label: "Takaisin kotiin",
    title: "Hyvä retki jättää tilaa seuraavalle.",
    accent: "#b77b5b",
    icon: Moon,
  },
];

export default function OutdoorDogGuide() {
  const { hash } = useLocation();
  const reducedMotion = useReducedMotion();
  const [activeScene, setActiveScene] = useState<SceneId>("alku");
  const active = retkiScenes.find((scene) => scene.id === activeScene) ?? retkiScenes[0];

  useEffect(() => {
    if (!hash) return;
    document.getElementById(legacyAnchorIds[hash] ?? hash.slice(1))?.scrollIntoView();
  }, [hash]);

  useEffect(() => {
    const sections = retkiScenes.map(({ id }) => ({
      id,
      element: document.getElementById(`retki-${id}`),
    }));
    let frame: number | undefined;
    function updateScene() {
      frame = undefined;
      const readingPosition = window.innerHeight * 0.45;
      const scene = sections.reduce<SceneId>((current, { id, element }) => {
        return element && element.getBoundingClientRect().top <= readingPosition ? id : current;
      }, "alku");
      setActiveScene(scene);
    }
    function scheduleUpdate() {
      if (frame === undefined) frame = requestAnimationFrame(updateScene);
    }
    updateScene();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    return () => {
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      if (frame !== undefined) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <article className="site-page retki-page">
      <SEO
        title="Retki koiran kanssa | Pentulaskuri"
        siteName="Pentulaskuri"
        description="Lähde pennun kanssa pienelle retkelle: valitse sopiva reitti, pakkaa tarpeellinen ja anna nuuhkimiselle aikaa."
        type="article"
      />
      <div className="retki-back-row">
        <Link to="/guides" className="site-link">
          <ArrowLeft size={16} aria-hidden="true" /> Takaisin tietopankkiin
        </Link>
        <span className="retki-route-label">Tietopankki / Ulkoilu</span>
      </div>
      <AdtractionPreferences compact />
      <header className="retki-hero">
        <div className="retki-hero-copy">
          <p className="retki-kicker"><span /> ULKOILUOPAS · RETKI</p>
          <h1>Lähdetään pienelle retkelle.</h1>
          <p className="retki-hero-lead">
            Retki ei tarvitse pitkää ajomatkaa tai suurta rinkkaa. Se voi olla
            lähimetsän kierros, jossa keliin varautuminen, rauhallinen tahti ja
            yhteinen pysähdys tekevät matkasta hyvän.
          </p>
          <nav className="retki-anchor-nav" aria-label="Retken vaiheet">
            {retkiScenes.map((scene) => (
              <a key={scene.id} className="site-link" href={`#retki-${scene.id}`}>
                {scene.number} {scene.label}
              </a>
            ))}
          </nav>
        </div>
        <motion.figure
          className="retki-hero-photo"
          initial={reducedMotion ? false : { opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: reducedMotion ? 0 : 0.8, ease: [0.22, 1, 0.36, 1] }}
        >
          <img
            src={snowPhoto}
            alt="Kaksi koiraa seisoo lumisella retkipolulla."
            width={768}
            height={1024}
            fetchPriority="high"
          />
          <figcaption>Kun reitti on sopiva, pienikin matka riittää.</figcaption>
        </motion.figure>
      </header>

      <div className="retki-intro-note">
        <span className="retki-note-icon" aria-hidden="true"><Wind size={20} /></span>
        <p>
          <strong>Retken perusajatus:</strong> suunnittele niin, että koiralla on
          lupa kulkea omaan tahtiinsa — ja sinulla aikaa huomata, mitä polulla tapahtuu.
        </p>
      </div>

      <div className="retki-story-layout">
        <RetkiStage scene={active} />
        <div className="retki-story">
          <StoryScene scene={retkiScenes[0]}>
            <p>
              Valitse reitti, jolta voi tarvittaessa kääntyä takaisin. Pennulle
              lähimetsän lyhyt polku on usein kiinnostavampi kuin pitkä suoritus:
              uusi tuoksu, pehmeä sammal ja pieni tauko ovat jo retki.
            </p>
            <ul>
              <li>
                <strong>Katso keli ensin.</strong> Jäällä tavallinen reitti voi
                tarvita pitäviä kenkiä tai irrotettavia liukuesteitä. Tarkista,
                että sekä omat että koiran tassut pysyvät varmoina.
              </li>
              <li>
                <strong>Pidä suunnitelma joustavana.</strong> Tarkista kohteen
                ohjeet etukäteen, pidä koira kytkettynä ja jätä reittiin tilaa
                nuuhkimiselle sekä tauolle.
              </li>
            </ul>
            <div className="retki-inline-links">
              <a className="site-link" href={winterFootwearGuide} target="_blank" rel="noreferrer">
                Liikenneturva · Pitoa jalankulkuun <ArrowUpRight size={15} aria-hidden="true" />
              </a>
              <a className="site-link" href={hikingWithDog} target="_blank" rel="noreferrer">
                Luontoon · Koiran kanssa retkelle <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            </div>
          </StoryScene>

          <StoryScene scene={retkiScenes[1]}>
            <p>
              Hyvä retkireppu on kevyt ja tuttu. Lyhyelle lähiretkelle riittää
              usein se, mitä tarvitset tavallisella lenkillä — kunhan molemmille
              löytyy vettä ja näkyvyys on kunnossa.
            </p>
            <ul>
              <li>
                <strong>Vettä molemmille.</strong> Ota mukaan pullo ja koiralle
                kuppi. Kakkapussit, tuttu talutin ja pieni pyyhe kulkevat samassa
                taskussa.
                {ADTRACTION_LINKS.partioaitta_thermos && (
                  <div className="retki-partner-link">
                    <PartnerShopLink destination="partioaitta_thermos" label="Termospullot" />
                  </div>
                )}
              </li>
              <li>
                <strong>Näkyvyys mukaan, vaikka aurinko paistaisi.</strong> Heijastava
                liivi, valjaat tai talutin auttaa hämärässä. Otsalamppu tekee
                paluusta rennomman, jos metsässä viivytään.
                {ADTRACTION_LINKS.partioaitta_headlamps && (
                  <div className="retki-partner-link">
                    <PartnerShopLink destination="partioaitta_headlamps" label="Otsalamput" />
                  </div>
                )}
              </li>
            </ul>
            <div className="retki-pack-checklist" aria-label="Retkirepun muistilista">
              <span><Check size={15} aria-hidden="true" /> vesi</span>
              <span><Check size={15} aria-hidden="true" /> kuppi</span>
              <span><Check size={15} aria-hidden="true" /> talutin</span>
              <span><Check size={15} aria-hidden="true" /> näkyvyys</span>
            </div>
          </StoryScene>

          <StoryScene scene={retkiScenes[2]}>
            <p>
              Retken tärkein mittari ei ole kilometrit. Se on se, miltä koirasta
              tuntuu kulkea. Anna pennun pysähtyä, katsoa ja nuuhkia — ja seuraa,
              milloin keli alkaa tuntua liian kylmältä tai raskaalta.
            </p>
            <ul>
              <li>
                <strong>Tarkkaile tassuja ja olemusta.</strong> Tassujen nostelu,
                tärinä tai halu kääntyä voi kertoa palelemisesta. Lyhennä lenkkiä,
                jos koira palelee, ja huuhtele tiesuola pois kotiin palatessa.
              </li>
              <li>
                <strong>Suojaa anturat tarvittaessa.</strong> Tarkista anturoiden
                välit ja kuivaa tassut. Hajusteeton tassuvaha voi auttaa kuivia
                anturoita, mutta tutustu tuotteeseen ja koiran omaan tarpeeseen.
              </li>
            </ul>
            <div className="retki-inline-links">
              <a className="site-link" href={coldWeatherGuide} target="_blank" rel="noreferrer">
                Evidensia · Koiran ulkoilu pakkasella <ArrowUpRight size={15} aria-hidden="true" />
              </a>
              <a className="site-link" href={winterPawCare} target="_blank" rel="noreferrer">
                Agria · Koiran tassuhuolto talvella <ArrowUpRight size={15} aria-hidden="true" />
              </a>
              <a className="site-link" href={unscentedPawWax} target="_blank" rel="noreferrer">
                Nalan tassuvaha · Pieni Saippuapaja <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            </div>
          </StoryScene>

          <StoryScene scene={retkiScenes[3]}>
            <p>
              Kotiinpaluu on osa retkeä. Kuivaa tassut, tarjoa vettä ja anna
              koiralle rauhallinen hetki palautua. Kun ensimmäinen retki tuntuu
              sopivalta, seuraava voi olla vain hieman erilainen.
            </p>
            <ul>
              <li>
                <strong>Palaa ennen kuin väsyttää liikaa.</strong> Pakkasella ja
                hämärässä tuttu lyhyt reitti on parempi kuin viimeinen kilometri,
                joka menee selviytymiseksi.
              </li>
              <li>
                <strong>Tallenna hyvä paikka.</strong> Koirametsä tai lähipolku
                voi olla seuraavan retken tukikohta. Tarkista aina kohteen varaus- ja
                saapumisohjeet omilta sivuilta.
              </li>
            </ul>
            <section id="koirametsat" className="retki-map-card" aria-labelledby="koirametsat-title">
              <div className="retki-map-card-icon" aria-hidden="true"><Map size={24} /></div>
              <div>
                <p className="retki-eyebrow">Seuraava pysähdys</p>
                <h3 id="koirametsat-title">Etsi koirametsä Suomesta</h3>
                <p>
                  Selaa aidattuja koirametsiä kartalta ja tarkista kohteen omat ohjeet ennen lähtöä.
                </p>
                <div className="retki-map-actions">
                  <Button asChild>
                    <a href={dogForestMap} target="_blank" rel="noreferrer">
                      Avaa koirametsäkartta <ArrowUpRight size={16} aria-hidden="true" />
                    </a>
                  </Button>
                  <a className="site-link" href={dogForestsByRegion} target="_blank" rel="noreferrer">
                    Selaa maakunnittain <ArrowUpRight size={15} aria-hidden="true" />
                  </a>
                </div>
              </div>
            </section>
          </StoryScene>

          <div className="retki-sources">
            <div>
              <p className="retki-eyebrow">Lue lisää ja tarkista ajantasaiset ohjeet</p>
              <h2>Retki rakentuu pienistä, hyvistä päätöksistä.</h2>
            </div>
            <div className="retki-source-grid">
              <a href={visibilityGuide} target="_blank" rel="noreferrer">Liikenneturva · Heijastimet <ArrowUpRight size={15} aria-hidden="true" /></a>
              <a href={dogNationalParkArticle} target="_blank" rel="noreferrer">Koiramme · Kansallispuistot <ArrowUpRight size={15} aria-hidden="true" /></a>
            </div>
          </div>
          <PartioaittaBanner />
        </div>
      </div>
    </article>
  );
}
