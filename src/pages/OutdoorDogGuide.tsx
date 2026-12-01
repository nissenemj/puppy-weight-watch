import { PhotoCredit } from "@/components/PhotoCredit";
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import {
  ArrowLeft,
  ArrowUpRight,
  Backpack,
  Check,
  Compass,
  Map,
  Moon,
  Trees,
  Wind,
} from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import SEO from "@/components/SEO";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { AdtractionPreferences, PartnerShopLink } from "@/features/affiliate/AffiliateLinks";
import { ADTRACTION_LINKS } from "@/features/affiliate/links";
import { PartioaittaBanner } from "@/features/affiliate/PartioaittaBanner";
import sunsetPhoto from "@/assets/guide-photos/ilta-kalliolla.webp";
import snowPhoto from "@/assets/editorial-snow.webp";
import carPhoto from "@/assets/retki-automatka.webp";
import kongProductPhoto from "@/assets/kong-ultimate-peten.webp";
import retkiLandscape from "@/assets/retki-map-landscape.webp";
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
  mapPoint: [number, number];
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
      tabIndex={-1}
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

function RetkiStage({ scene, id, onSelect }: {
  scene: RetkiScene;
  id?: string;
  onSelect?: (event: MouseEvent<HTMLAnchorElement>, id: SceneId) => void;
}) {
  const reducedMotion = useReducedMotion();
  const StageIcon = scene.icon;
  const activeIndex = retkiScenes.indexOf(scene);
  const [x, y] = scene.mapPoint;

  return (
    <aside id={id} className="retki-stage" aria-label="Retken eteneminen">
      <div className="retki-stage-topline">
        <span>Retken etapit</span>
        <span aria-hidden="true">{scene.number} / {retkiScenes.length}</span>
      </div>
      <div className="retki-stage-art">
        <img
          src={retkiLandscape}
          alt=""
          width={768}
          height={960}
          loading="lazy"
          decoding="async"
        />
        <motion.div
          className="retki-map-light"
          aria-hidden="true"
          initial={false}
          animate={{ left: `${x}%`, top: `${y}%` }}
          transition={{ duration: reducedMotion ? 0 : 0.7, ease: "easeInOut" }}
        />
        <svg
          className="retki-map-trail"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
          focusable="false"
        >
          <path className="retki-map-trail-shadow" d={mapTrail.join(" ")} />
          <path className="retki-map-trail-guide" d={mapTrail.join(" ")} />
          {mapTrail.map((segment, index) => (
            <motion.path
              key={segment}
              className="retki-map-trail-travelled"
              d={segment}
              strokeOpacity={index < activeIndex ? 1 : 0}
              initial={false}
              animate={{ pathLength: index < activeIndex ? 1 : 0 }}
              transition={{ duration: reducedMotion ? 0 : 0.7, ease: "easeInOut" }}
            />
          ))}
        </svg>
        <ol className="retki-map-stops" role="list" aria-label="Retken vaiheet">
          {retkiScenes.map((step) => (
            <li
              key={step.id}
              style={{ left: `${step.mapPoint[0]}%`, top: `${step.mapPoint[1]}%` }}
            >
              <a
                href={`#retki-${step.id}`}
                onClick={onSelect && ((event) => onSelect(event, step.id))}
                aria-label={`${step.number}: ${step.label}`}
                aria-current={step.id === scene.id ? "step" : undefined}
                title={step.label}
              >
                <span aria-hidden="true">{step.number}</span>
              </a>
            </li>
          ))}
        </ol>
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
    mapPoint: [21, 79],
  },
  {
    id: "reppu",
    number: "02",
    label: "Reppu mukaan",
    title: "Pakkaa vain se, mikä tekee olosta hyvän.",
    accent: "#75986d",
    icon: Backpack,
    mapPoint: [62, 61],
  },
  {
    id: "polku",
    number: "03",
    label: "Polulla",
    title: "Nuuhkiminen kuuluu matkaan.",
    accent: "#6f9aaa",
    icon: Trees,
    mapPoint: [32, 39],
  },
  {
    id: "paluu",
    number: "04",
    label: "Takaisin kotiin",
    title: "Hyvä retki jättää tilaa seuraavalle.",
    accent: "#b77b5b",
    icon: Moon,
    mapPoint: [76, 20],
  },
];

const mapTrail = [
  "M 21 79 C 27 84 35 82 44 74 C 50 68 57 69 62 61",
  "M 62 61 C 67 51 50 53 39 49 C 31 46 27 43 32 39",
  "M 32 39 C 39 34 47 44 57 34 C 64 27 65 23 76 20",
];

export default function OutdoorDogGuide() {
  const { hash } = useLocation();
  const navigate = useNavigate();
  const reducedMotion = useReducedMotion();
  const [activeScene, setActiveScene] = useState<SceneId>("alku");
  const [mapOpen, setMapOpen] = useState(false);
  const selectedStop = useRef<SceneId | null>(null);
  const mapTrigger = useRef<HTMLButtonElement>(null);
  const mapReturnPosition = useRef(0);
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

  function selectStop(event: MouseEvent<HTMLAnchorElement>, id: SceneId) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    selectedStop.current = id;
    setMapOpen(false);
  }

  function focusSelectedStop(event: Event) {
    event.preventDefault();
    const id = selectedStop.current;
    selectedStop.current = null;
    if (!id) {
      mapTrigger.current?.focus({ preventScroll: true });
      window.scrollTo({ top: mapReturnPosition.current, behavior: "instant" });
      return;
    }
    const target = document.getElementById(`retki-${id}`);
    if (!target) return;

    target.focus({ preventScroll: true });
    target.scrollIntoView();
    if (hash !== `#${target.id}`) navigate(`#${target.id}`, { preventScrollReset: true });
  }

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
          <ArrowLeft size={16} aria-hidden="true" /> Takaisin oppaisiin
        </Link>
        <span className="retki-route-label">Oppaat / Ulkoilu</span>
      </div>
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
          <a className="site-link mt-3 min-h-11" href="#koirametsat">Etsi koirametsä <Map size={16} aria-hidden="true" /></a>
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
          <figcaption>Kun reitti on sopiva, pienikin matka riittää. <PhotoCredit /></figcaption>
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
        <RetkiStage scene={active} id="retkikartta" />
        <div className="retki-story">
          <div className="retki-mobile-map">
            <Dialog open={mapOpen} onOpenChange={(open) => {
              if (open) mapReturnPosition.current = window.scrollY;
              setMapOpen(open);
            }}>
              <DialogTrigger asChild>
                <Button ref={mapTrigger} type="button" className="editorial-primary rounded-full shadow-md">
                  <Map size={17} aria-hidden="true" />
                  Etapit {retkiScenes.indexOf(active) + 1}/{retkiScenes.length}
                </Button>
              </DialogTrigger>
              <DialogContent
                className="w-[calc(100%-1rem)] max-w-[26rem] rounded-xl p-4"
                onCloseAutoFocus={focusSelectedStop}
              >
                <DialogHeader className="pr-10 text-left">
                  <DialogTitle>Retken etapit</DialogTitle>
                  <DialogDescription>Valitse vaihe, johon haluat siirtyä retkioppaassa.</DialogDescription>
                </DialogHeader>
                <RetkiStage scene={active} onSelect={selectStop} />
              </DialogContent>
            </Dialog>
          </div>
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
            <aside id="automatka" className="retki-car-story" aria-labelledby="automatka-title">
              <p className="retki-eyebrow">Mainos · Peten Koiratarvike</p>
              <AdtractionPreferences compact />
              <h3 id="automatka-title">Ludon ja Frodon paikat takapenkillä</h3>
              <figure>
                <img src={carPhoto} width={1153} height={2048} loading="lazy" decoding="async"
                  alt="Frodo lepuuttaa päätään Ludon päällä auton takapenkillä. Koirien takana selkänojassa näkyvät turvavyön hihnat." />
                <figcaption>Automatkalla Frodo käyttää Ludoa tyynynä. <PhotoCredit /></figcaption>
              </figure>
              <p>
                Ludolla ja Frodolla on kummallakin oma KONG Ultimate -turvavyö.
                Molemmat löytävät mukavan asennon ja voivat vaihtaa sitä matkan
                aikana. Meillä vyöt ovat pysyneet sotkeutumatta. Se tuo meille
                mielenrauhaa automatkoilla.
              </p>
              <p>
                Vyö kiinnitetään koiran autovaljaisiin. Tarkista auton ja valjaiden
                yhteensopivuus sekä kiinnitysohje ennen käyttöä.{" "}
                <a className="site-link" href="https://www.kongcompany.com/kong-ultimate-safety-tether/">
                  KONGin tuote- ja käyttöohje
                </a>
              </p>
              <figure className="retki-car-product">
                <PartnerShopLink destination="kong_ultimate" label="KONG Ultimate -turvavyö">
                  <img src={kongProductPhoto} width={600} height={600} loading="lazy" decoding="async"
                    alt="Koira istuu auton takaistuimella. KONG Ultimate -turvavyö ulottuu selkänojasta koiran valjaisiin." />
                </PartnerShopLink>
                <figcaption>Tuotekuva Peten Koiratarvikkeen verkkokaupasta.</figcaption>
              </figure>
            </aside>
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
            <aside className="retki-gear" aria-label="Retkivarusteet Partioaitasta">
              <p className="affiliate-product-disclosure">Mainos · Partioaitta</p>
              <div className="retki-gear-products">
                <PartnerShopLink destination="partioaitta_pack" label="Päiväreppu" />
                <PartnerShopLink destination="partioaitta_lamp" label="Otsalamppu" />
                <PartnerShopLink destination="partioaitta_bottle" label="Termospullo" />
              </div>
            </aside>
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
            <figure className="retki-evening-photo" id="ilta-kalliolla">
              <img src={sunsetPhoto} width={800} height={1067} loading="lazy" decoding="async"
                alt="Kaksi ruskeaa koiraa seisoo ilta-auringon valaisemalla kalliolla metsän reunassa." />
              <figcaption>Ludo ja Frodo ilta-auringossa. <PhotoCredit /></figcaption>
            </figure>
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
