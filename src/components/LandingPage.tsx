import { PhotoCredit } from "@/components/PhotoCredit";
import { TrailMapLink } from "@/components/TrailMapLink";
import { GuestMemory } from "@/components/GuestMemory";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, PawPrint, ShoppingBag, Shield, HeartHandshake, MessageCircle, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import SEO from "@/components/SEO";
import Footer from "@/components/Footer";
import { useGuestAuth } from "@/contexts/GuestAuthContext";
import puppyHome from "@/assets/editorial-home.webp";
import puppyHomeSmall from "@/assets/editorial-home-small.webp";
import sunsetPhoto from "@/assets/guide-photos/ilta-kalliolla.webp";
import { BookPhotoSpread } from "@/components/BookPhotoSpread";
import { day, formatDay } from "@/features/annual-book/model";
import { compareMeasurements, type WeightMeasurement } from "@/features/weight-tracking/measurements";
import { createWebApplicationSchema } from "@/utils/structuredData";
import { trackGa4HomeAction } from "@/utils/ga4";
import { trackHeroCTAClicked, trackPageViewed } from "@/utils/analytics";

const guides = [
  {
    icon: ShoppingBag,
    title: "Valmistaudu pennun tuloon",
    text: "Valmistele koti, sovi perheen arki ja tallenna ensimmäinen kuva pentukirjaan.",
    href: "/guides/pennun-hankinnat",
  },
  {
    icon: HeartHandshake,
    title: "Pennun ruokintaopas",
    text: "Katso, miten pakkauksen taulukosta löytyy oman pentusi päiväannos.",
    href: "/guides/puppy-guide",
  },
  {
    icon: Shield,
    title: "Kotikierros pennun korkeudelta",
    text: "Käy läpi kodin turvallisuutta ja pennun ympäristöä.",
    href: "/guides/pennun-hankinnat#kotikierros",
  },
  {
    icon: MessageCircle,
    title: "Ludon puhenapit",
    text: "Tutustu puhenappeihin ja kokeile yhtä tuttua sanaa koiran kanssa.",
    href: "/guides/koiran-puhenapit",
  },
];

export default function LandingPage() {
  const [hasMemory, setHasMemory] = useState(false);
  const { isGuest, guestWeightEntries } = useGuestAuth();
  const lastWeight = isGuest
    ? guestWeightEntries.reduce<WeightMeasurement | undefined>((latest, entry) => {
        if (
          typeof entry?.id !== "string" ||
          !Number.isFinite(entry.weight) ||
          entry.weight <= 0 ||
          !day.safeParse(entry.date).success ||
          (entry.created_at != null && typeof entry.created_at !== "string")
        ) return latest;

        return !latest || compareMeasurements(entry, latest) > 0 ? entry : latest;
      }, undefined)
    : undefined;

  useEffect(() => {
    trackPageViewed("Homepage", "/");
  }, []);
  return (
    <div className="site-page site-home">
      <SEO
        title="Ruokalaskuri, painonseuranta ja pentukirja"
        siteName="Pentulaskuri"
        description="Seuraa pennun painoa, arvioi ruokamäärää ja tallenna yhteiset hetket omaan pentukirjaan. Työkaluja ja oppaita pennun arkeen."
        structuredData={createWebApplicationSchema()}
      />
      <section className="site-home-hero" aria-labelledby="home-title">
        <div>
          <h1 id="home-title">
            Pennun arki, <em>päivä kerrallaan.</em>
          </h1>
          <p className="site-home-lead">
            Laske päiväannos, seuraa pennun kasvua ja tallenna päivän muisto. Voit aloittaa ilman tiliä.
          </p>
          {lastWeight && (
            <section className="site-home-weighing" aria-labelledby="home-last-weighing">
              <div>
                <h2 id="home-last-weighing">Viimeisin punnitus</h2>
                <strong>{new Intl.NumberFormat("fi-FI").format(lastWeight.weight)} kg</strong>
                <p>
                  Mitattu <time dateTime={lastWeight.date}>{formatDay(lastWeight.date)}</time>
                  {" · tallessa tässä selaimessa"}
                </p>
              </div>
              <Button
                asChild
                className="editorial-primary"
                onClick={() => {
                  trackHeroCTAClicked("Kirjaa uusi paino", "/weight-tracker");
                  trackGa4HomeAction("weight");
                }}
              >
                <Link to="/weight-tracker#uusi-punnitus">
                  Kirjaa uusi paino <Plus size={16} aria-hidden="true" />
                </Link>
              </Button>
            </section>
          )}
          <div className="site-home-actions">
            <Button
              asChild
              variant={lastWeight ? "outline" : "default"}
              className={lastWeight ? "editorial-secondary" : "editorial-primary"}
              onClick={() => {
                trackHeroCTAClicked("Laske ruokamäärä", "/calculator");
                trackGa4HomeAction("food");
              }}
            >
              <Link to="/calculator">Laske ruokamäärä <ArrowRight className="hidden min-[360px]:block" size={16} aria-hidden="true" /></Link>
            </Button>
            {!lastWeight && (
              <Button
                asChild
                variant="outline"
                className="editorial-secondary"
                onClick={() => {
                  trackHeroCTAClicked("Kirjaa paino", "/weight-tracker");
                  trackGa4HomeAction("weight");
                }}
              >
                <Link to="/weight-tracker#uusi-punnitus">Kirjaa paino</Link>
              </Button>
            )}
          </div>
          <GuestMemory onHasMemory={setHasMemory} />
        </div>
        <figure className="site-home-photo">
          <div className="home-paw-trail" aria-hidden="true">
            <PawPrint /><PawPrint />
          </div>
          <img
            src={puppyHome}
            srcSet={`${puppyHomeSmall} 624w, ${puppyHome} 1152w`}
            sizes="(min-width:1024px) 50vw,100vw"
            width={1152}
            height={1000}
            alt="Punaruskea pentu istuu puuportaiden vieressä."
            fetchPriority="high"
            decoding="async"
          />
          <figcaption><span>Ensimmäinen kesä</span><PhotoCredit /></figcaption>
        </figure>
      </section>
      <section className="site-book-feature" aria-labelledby="home-book-title">
        <div>
          <p className="editorial-kicker">Pentukirja</p>
          <h2 id="home-book-title">Pienet hetket kirjaksi.</h2>
          <p>
            Hiekkaa kuonossa. Pallo tassujen välissä. Kokoa pennun ensimmäisen
            vuoden kuvat ja muistot omaksi kirjaksi. {!hasMemory && "Ensimmäistä sivua voi kokeilla ilman tiliä."}
          </p>
          <div className="home-book-links">
            <Button asChild className="editorial-primary">
              <Link to="/puppy-book-landing#kokeile-kantta" onClick={() => trackGa4HomeAction("book")}>
                {hasMemory ? "Avaa pentukirjani" : "Tee ensimmäinen kirjasivu"}
              </Link>
            </Button>
            <Link to="/puppy-book-landing" className="site-link" onClick={() => trackGa4HomeAction("book_preview")}>
              <BookOpen size={17} aria-hidden="true" /> Kurkista Ludon ja Frodon kirjaan
            </Link>
          </div>
        </div>
        <BookPhotoSpread />
      </section>
      <section
        className="site-guide-section"
        aria-labelledby="home-guides-title"
      >
        <h2 id="home-guides-title">Oppaat pennun arkeen</h2>
        <div className="site-guide-links">
          {guides.map(({ icon: Icon, title, text, href }) => (
            <article className="site-guide-link" key={href}>
              <Icon size={26} strokeWidth={1.5} aria-hidden="true" />
              <div>
                <h3>
                  <Link to={href} className="home-guide-title">
                    {title} <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                </h3>
                <p>{text}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
      <section className="home-outing" aria-labelledby="home-outing-title">
        <figure>
          <img src={sunsetPhoto} width="800" height="1067" loading="lazy" decoding="async"
            alt="Ludo ja Frodo seisovat vierekkäin kalliolla ilta-auringossa." />
          <figcaption><PhotoCredit /></figcaption>
        </figure>
        <div>
          <h2 id="home-outing-title">Ludon ja Frodon retkellä.</h2>
          <p>Seuraa tassunjälkiä kotiovelta metsään ja takaisin. Matkan varrelta löydät pakkauslistan ja Suomen koirametsät.</p>
          <div className="outing-links">
            <Link to="/guides/retki" onClick={() => trackGa4HomeAction("retki")}>
              Lähde retkelle <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <TrailMapLink onClick={() => trackGa4HomeAction("retki")} />
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
}
