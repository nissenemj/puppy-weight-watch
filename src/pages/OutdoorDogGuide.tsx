import { PhotoCredit } from "@/components/PhotoCredit";
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import { trackGa4Hike } from "@/utils/ga4";
import type { LucideIcon } from "lucide-react";
import {
  ArrowLeft,
  ArrowUpRight,
  Backpack,
  ArrowDown,
  Compass,
  Map,
  Moon,
  Trees,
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
  const Icon = scene.icon;

  return (
    <section
      id={`retki-${scene.id}`}
      tabIndex={-1}
      className="retki-scene"
      style={{ "--scene-accent": scene.accent } as CSSProperties}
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
    </section>
  );
}

const packItems = [
  "Vettä molemmille ja koiran kuppi",
  "Talutin ja sopivat valjaat",
  "Kakkapussit",
  "Hämärällä valo ja heijastimet",
];

function PackingList() {
  const [packed, setPacked] = useState<string[]>([]);
  const started = useRef(false);

  return (
    <fieldset className="retki-pack-checklist">
      <legend>Oma pakkauslista</legend>
      <span role="status">{packed.length === packItems.length ? "Kaikki mukana" : `${packed.length} / ${packItems.length} mukana`}</span>
      {packItems.map(item => (
        <label key={item}>
          <input type="checkbox" checked={packed.includes(item)} onChange={event => {
            const checked = event.currentTarget.checked;
            if (checked && !started.current) {
              started.current = true;
              trackGa4Hike("packing");
            }
            setPacked(items => checked ? [...items, item] : items.filter(value => value !== item));
          }} />
          {item}
        </label>
      ))}
    </fieldset>
  );
}

const shortNames = ["Lähtö", "Reppu", "Polku", "Paluu"];

function RetkiStage({ scene, id, onSelect, controls, moving = false }: {
  scene: RetkiScene;
  id?: string;
  onSelect?: (event: MouseEvent<HTMLAnchorElement>, id: SceneId) => void;
  controls?: ReactNode;
  moving?: boolean;
}) {
  const StageIcon = scene.icon;
  const activeIndex = retkiScenes.indexOf(scene);

  return (
    <aside id={id} className="retki-stage" aria-label="Retken eteneminen" data-moving={moving}>
      {controls}
      <div className="retki-stage-field">
        <div className="retki-stage-window">
          <div className="retki-stage-art">
            <img src={retkiLandscape} alt="" width={768} height={960} loading="lazy" decoding="async" />
            <svg className="retki-map-trail" viewBox="0 0 100 100" preserveAspectRatio="none"
              aria-hidden="true" focusable="false">
              <path className="retki-map-trail-shadow" d={mapTrail.join(" ")} />
              <path className="retki-map-trail-guide" d={mapTrail.join(" ")} />
              {mapTrail.map((segment, index) => (
                <path key={segment} className="retki-map-trail-travelled" d={segment}
                  pathLength="1" strokeOpacity={index < activeIndex ? 1 : 0} />
              ))}
            </svg>
            {moving && (
              <>
                {retkiScenes.map((step, index) => (
                  <span key={step.id} className="retki-waypoint" aria-hidden="true"
                    style={{ left: `${step.mapPoint[0]}%`, top: `${step.mapPoint[1]}%` }}>
                    {index + 1}
                  </span>
                ))}
                <span className="retki-map-light" aria-hidden="true" />
              </>
            )}
          </div>
        </div>
        <ol className="retki-map-stops" role="list" aria-label="Retken vaiheet">
          {retkiScenes.map((step, index) => (
            <li key={step.id} style={{ left: `${step.mapPoint[0]}%`, top: `${step.mapPoint[1]}%` }}>
              <a href={`#retki-${step.id}`}
                onClick={onSelect && ((event) => onSelect(event, step.id))}
                aria-label={`${step.number}: ${step.label}`}
                aria-current={step.id === scene.id ? "step" : undefined} title={step.label}>
                <span aria-hidden="true">{step.number}</span>
                <b aria-hidden="true">{shortNames[index]}</b>
              </a>
            </li>
          ))}
        </ol>
      </div>
      <div className="retki-stage-caption">
        <div className="retki-stage-icon">
          <StageIcon size={22} strokeWidth={1.5} aria-hidden="true" />
        </div>
        <div>
          <p>{scene.label}</p>
          <strong>{scene.title}</strong>
        </div>
      </div>
    </aside>
  );
}

const retkiScenes: RetkiScene[] = [
  {
    id: "alku",
    number: "01",
    label: "Ennen kuin lähdetään",
    title: "Lähdetään pienelle retkelle.",
    accent: "#d8b35d",
    icon: Compass,
    mapPoint: [21, 79],
  },
  {
    id: "reppu",
    number: "02",
    label: "Reppu mukaan",
    title: "Vielä vesikuppi.",
    accent: "#75986d",
    icon: Backpack,
    mapPoint: [62, 61],
  },
  {
    id: "polku",
    number: "03",
    label: "Polulla",
    title: "Kuono määrää tahdin.",
    accent: "#6f9aaa",
    icon: Trees,
    mapPoint: [32, 39],
  },
  {
    id: "paluu",
    number: "04",
    label: "Takaisin kotiin",
    title: "Mikä jäi mieleen?",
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
  const startsAtPack = hash === "#retki-reppu" || hash === "#lahiretki";
  const [moving, setMoving] = useState(() => !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const change = () => setMoving(!preference.matches);
    preference.addEventListener("change", change);
    return () => preference.removeEventListener("change", change);
  }, []);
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
    const stage = document.getElementById("retkikartta");
    const trail = Array.from(stage?.querySelectorAll<SVGPathElement>(".retki-map-trail-travelled") ?? []);
    const lengths = moving ? trail.map(path => path.getTotalLength()) : [];
    let frame: number | undefined;
    function updateScene() {
      frame = undefined;
      const readingPosition = Math.max(window.innerHeight * 0.45,
        window.innerWidth < 768 && stage ? stage.offsetHeight + 84 : 120);
      const tops = sections.map(section => section.element?.getBoundingClientRect().top ?? Infinity);
      const index = tops.reduce((current, top, i) => top <= readingPosition ? i : current, 0);
      setActiveScene(sections[index].id);
      if (!stage || !moving || !trail.length) return;

      // Follow each curve between the two corresponding headings, even for long sections.
      const segment = Math.min(index, trail.length - 1);
      const distance = Math.max(1, tops[segment + 1] - tops[segment]);
      const progress = Math.max(0, Math.min(1, (readingPosition - tops[segment]) / distance));
      const point = trail[segment].getPointAtLength(progress * lengths[segment]);
      stage.style.setProperty("--trail-x", `${point.x}%`);
      stage.style.setProperty("--trail-y", `${point.y}%`);
      trail.forEach((path, i) => {
        path.style.setProperty("--remaining", String(i < segment ? 0 : i > segment ? 1 : 1 - progress));
      });
    }
    function scheduleUpdate() {
      if (frame === undefined) frame = requestAnimationFrame(updateScene);
    }
    updateScene();
    const observer = new ResizeObserver(scheduleUpdate);
    if (stage) observer.observe(stage);
    for (const section of sections) if (section.element) observer.observe(section.element);
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      if (frame !== undefined) cancelAnimationFrame(frame);
    };
  }, [moving]);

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
        <a className="site-link" href={dogForestMap} target="_blank" rel="noreferrer" onClick={() => trackGa4Hike("map")}>
          <Map size={17} aria-hidden="true" /> Koirametsät <ArrowUpRight size={14} aria-hidden="true" />
        </a>
      </div>
      <header className="retki-hero">
        <div className="retki-hero-copy">
          <p className="retki-kicker"><span /> Retkiopas · Ludo ja Frodo</p>
          <h1>Kaksi kuonoa, <em>yksi polku.</em></h1>
          <p className="retki-hero-lead">
            Kuinka pitkälle pääsee, jos jokaisen kannon saa haistella?
            Pakkaa reppu ja lähde Ludon ja Frodon kanssa lähimetsään.
          </p>
          <nav className="retki-anchor-nav" aria-label="Retken vaiheet">
            <a href="#retki-alku" aria-label="Lähde retkelle · 01 Ennen kuin lähdetään">
              Lähde retkelle <ArrowDown size={16} aria-hidden="true" />
            </a>
            <a href="#retki-reppu" aria-label="Avaa pakkauslista · 02 Reppu mukaan">Avaa pakkauslista</a>
            <a href="#retki-polku">03 Polulla</a>
            <a href="#retki-paluu">04 Takaisin kotiin</a>
          </nav>
          <p className="retki-disclosure">Sisältää Peten Koiratarvikkeen ja Partioaitan mainoslinkkejä.</p>
        </div>
        <figure className="retki-hero-photo" id="ilta-kalliolla">
          <img src={sunsetPhoto} width={800} height={1067} fetchPriority="high"
            alt="Ludo ja Frodo seisovat ilta-auringon valaisemalla kalliolla metsän reunassa." />
          <figcaption><PhotoCredit /></figcaption>
        </figure>
      </header>

      <div className="retki-story-layout">
        <RetkiStage scene={active} id="retkikartta" moving={moving} controls={
          <div className="retki-stage-topline">
            <span>Tarinakartta</span>
            <Dialog open={mapOpen} onOpenChange={(open) => {
              if (open) mapReturnPosition.current = window.scrollY;
              setMapOpen(open);
            }}>
              <DialogTrigger asChild>
                <Button ref={mapTrigger} type="button" className="retki-mobile-map">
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
            <button type="button" className="retki-motion" onClick={() => setMoving(value => !value)}>
              {moving ? "Liike pois" : "Liike päälle"}
            </button>
            <a href={dogForestMap} target="_blank" rel="noreferrer" onClick={() => trackGa4Hike("map")}>
              Koirametsät <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          </div>
        } />
        <div className="retki-story">
          <StoryScene scene={retkiScenes[0]}>
            <p>
              Valitse reitti, jolta voi tarvittaessa kääntyä takaisin. Pennulle
              lähimetsän polku voi olla jo kokonainen retki. Kiireetön pysähdys
              sammalen tuoksuun on osa matkaa.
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
              <h3 id="automatka-title">Ludon ja Frodon paikat takapenkillä</h3>
              <p>
                KONG Ultimate on koiran autovaljaisiin liitettävä kiinnitysvyö. Tarkista autosi kiinnityspisteet ja valjaiden yhteensopivuus ennen käyttöä. Liikenneturva suosittelee testattuja autovaljaita tai kuljetushäkkiä.
              </p>
              <div className="retki-inline-links">
                <a className="site-link" href="https://www.kongcompany.com/kong-ultimate-safety-tether/">KONGin tuote- ja kiinnitysohje</a>
                <a className="site-link" href="https://www.liikenneturva.fi/ajankohtaista/vapaa-koira-autossa-voi-vaarantaa-muut/">Liikenneturvan ohje koiran kuljettamiseen</a>
              </div>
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
              {!startsAtPack && <AdtractionPreferences compact />}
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
            <p>Rastita varusteet sitä mukaa kuin pakkaat. Lyhyelle lähiretkelle kelpaa tuttu reppu.</p>
            <PackingList />
            <aside className="retki-gear" aria-label="Retkivarusteet Partioaitasta">
              {startsAtPack && <AdtractionPreferences compact />}
              <PartnerShopLink destination="partioaitta_pack" label="Päiväreppu" />
              <p className="retki-extra-gear">Jos retki venyy iltaan, ota mukaan otsalamppu ja lämmintä juotavaa.</p>
              <div className="retki-gear-products">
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
            <figure className="retki-evening-photo">
              <img src={snowPhoto} width={768} height={1024} loading="lazy" decoding="async"
                alt="Kaksi koiraa seisoo lumisella retkipolulla." />
              <figcaption>Samalla polulla voi talvella olla aivan uudet tuoksut. <PhotoCredit /></figcaption>
            </figure>
            <p>Minkä kohdan koirasi olisi halunnut haistella vielä kerran?</p>
            <Link to="/puppy-book?osio=muistot" className="site-link">Tallenna retkimuisto pentukirjaan →</Link>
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
                    <a href={dogForestMap} target="_blank" rel="noreferrer" onClick={() => trackGa4Hike("map")}>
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
