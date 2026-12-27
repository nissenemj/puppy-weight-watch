import { PhotoCredit } from "@/components/PhotoCredit";
import { TrailMapLink } from "@/components/TrailMapLink";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import outdoorPhoto from "@/assets/editorial-snow.webp";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import { PageIntro } from "@/components/PageIntro";

const guideGroups = [
  {
    title: "Ennen pennun tuloa",
    guides: [
      {
        title: "Pennun tuloon valmistautuminen",
        description: "Valmistele koti, sovi perheen arki ja kokoa perustarvikkeet.",
        href: "/guides/pennun-hankinnat",
      },
    ],
  },
  {
    title: "Ensimmäiset viikot",
    guides: [
      {
        title: "Pennun sosiaalistaminen",
        description: "Lue pennun eleitä, valitse pieni harjoitus ja kirjaa, mikä auttoi.",
        href: "/guides/socialization",
      },
      {
        title: "Turvallisuusopas",
        description: "Ruokinnan turvallisuus, yksilöllinen neuvonta ja ajankohtaiset tiedotteet.",
        href: "/guides/safety",
      },
    ],
  },
  {
    title: "Ruokinta ja kasvu",
    guides: [
      {
        title: "Pennun ruokintaopas",
        description: "Ravintoaineet, ruokintarutiinit ja pennun kasvu.",
        href: "/guides/puppy-guide",
      },
      {
        title: "Royal Canin Mini Puppy – annostelu",
        description: "Vertaa nappuloita, annospusseja ja niiden yhdistelmää.",
        href: "/guides/royal-canin-mini-puppy",
      },
      {
        title: "Ruokintaohjeet",
        description: "Katso, mitä ruokamäärän arvioimiseen tarvitaan.",
        href: "/guides/feeding",
      },
    ],
  },
  {
    title: "Yhteinen tekeminen",
    guides: [
      {
        title: "Ludon puhenapit",
        description: "Kokeile ensin yhtä tuttua sanaa koirasi kanssa.",
        href: "/guides/koiran-puhenapit",
      },
      {
        title: "Rentoutusprotokolla",
        description: "Karen Overallin 15 päivän ohjelma rauhoittumisen harjoitteluun.",
        href: "/guides/relaxation-protocol",
      },
      {
        title: "Luettavaa koiran arkeen",
        description: "Juttuja palkitsemisesta, pentuarjesta ja ruokinnasta.",
        href: "/guides/luettavaa",
      },
    ],
  },
];

export default function Guides() {
  return (
    <div className="site-page site-guides">
      <SEO
        title="Oppaat pennun arkeen"
        siteName="Pentulaskuri"
        description="Pennun hankinnat, ruokinta, sosiaalistaminen, turvallisuus ja yhteisten taitojen harjoittelu. Valitse aihe ja tutustu oppaaseen."
      />
      <PageIntro
        title="Oppaat pennun arkeen."
        description="Valmistaudu pennun tuloon, löydä apua ensimmäisiin viikkoihin tai lähde yhteiselle retkelle."
      />
      <nav aria-label="Oppaiden oikopolut" className="mb-6 flex flex-wrap gap-x-6 gap-y-2">
        <Link className="site-link min-h-11" to="/guides/retki#koirametsat">Etsi koirametsä <ArrowRight size={16} aria-hidden="true" /></Link>
        <Link className="site-link min-h-11" to="/guides/socialization#paikalliset-resurssit">Löydä pentukurssi <ArrowRight size={16} aria-hidden="true" /></Link>
      </nav>
      <section className="editorial-featured-guide" aria-labelledby="outdoor-guide">
        <figure>
          <img
            src={outdoorPhoto}
            width={768}
            height={1024}
            alt="Kaksi koiraa lumisella retkipolulla."
            decoding="async"
          />
          <figcaption><PhotoCredit /></figcaption>
        </figure>
        <div>
          <h2 id="outdoor-guide">Retki koiran kanssa</h2>
          <p>Lähde Ludon ja Frodon matkaan. Valitse tarinakartalta etappi tai lue koko retkiopas.</p>
          <div className="outing-links">
            <Link to="/guides/retki" className="site-link" aria-label="Avaa opas: Retki koiran kanssa">
              Avaa retkiopas <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <TrailMapLink />
          </div>
        </div>
      </section>
      {guideGroups.map(({ title, guides }, index) => (
        <section key={title} aria-labelledby={`guide-group-${index}`}>
          <h2 id={`guide-group-${index}`} className="mb-3 text-2xl">{title}</h2>
          <div className="site-guide-links editorial-guide-links">
            {guides.map(({ title, description, href }) => {
              const linkText = href === "/guides/luettavaa" ? "Avaa lukuvinkit" : "Avaa opas";

              return (
                <article className="site-guide-link" key={href}>
                  <div>
                    <h3>{title}</h3>
                    <p>{description}</p>
                    <Link to={href} className="site-link" aria-label={`${linkText}: ${title}`}>
                      {linkText} <ArrowRight size={16} aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      ))}
      <Footer />
    </div>
  );
}
