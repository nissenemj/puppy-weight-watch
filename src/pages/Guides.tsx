import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import guidePhoto from "@/assets/editorial-guide.webp";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import { PageIntro } from "@/components/PageIntro";

export default function Guides() {
  const guides = [
    {
      title: "Pennun tuloon valmistautuminen",
      description:
        "Valmistele koti, sovi perheen arki ja kokoa perustarvikkeet. Tallenna ensimmäinen kuvasivu pentukirjaan.",
      href: "/guides/pennun-hankinnat",
    },
    {
      title: "Sosialisaatio-opas",
      description:
        "Opettele sosialisoimaan pentusi turvallisesti ja tehokkaasti",
      href: "/guides/socialization",
    },
    {
      title: "Turvallisuusopas",
      description:
        "Ruokinnan turvallisuus, yksilöllinen neuvonta ja ajankohtaiset tiedotteet.",
      href: "/guides/safety",
    },
    {
      title: "Ruokintaohjeet",
      description: "Tietoa koiranpennun ruokinnasta ja ruokamääristä",
      href: "/guides/feeding",
    },
    {
      title: "Rentoutusprotokolla",
      description:
        "Karen Overallin 15 päivän ohjelma koiran rauhoittamiseen ja impulssikontrolliin",
      href: "/guides/relaxation-protocol",
    },
    {
      title: "Luettavaa koiran arkeen",
      description: "Juttuja palkitsemisesta, pentuarjesta ja ruokinnasta.",
      href: "/guides/luettavaa",
    },
    {
      title: "Ludon puhenapit",
      description: "Näin voit kokeilla tallennettavaa puhenappia koiran kanssa.",
      href: "/guides/koiran-puhenapit",
    },
    {
      title: "Talvilenkille ja lähiretkelle koiran kanssa",
      description: "Pitoa jäiselle lenkille, näkyvyyttä pimeään ja varusteet koiran lähiretkelle.",
      href: "/guides/koiran-talviulkoilu",
    },
  ] as const;

  return (
    <div className="site-page site-guides">
      <SEO
        title="Tietopankki: oppaita pennun arkeen"
        siteName="Pentulaskuri"
        description="Pennun hankinnat, ruokinta, sosiaalistaminen, turvallisuus ja yhteisten taitojen harjoittelu. Valitse aihe ja tutustu oppaaseen."
      />
      <PageIntro
        title="Oppaat pennun arkeen."
        description="Hankinnat, ensimmäiset yhteiset viikot ja uudet taidot. Löydä teille ajankohtainen opas."
      />
      <section
        className="editorial-featured-guide"
        aria-labelledby="featured-guide"
      >
        <img
          src={guidePhoto}
          width={1000}
          height={750}
          alt="Pentu nuuhkii päivänkakkaroita."
          decoding="async"
          fetchPriority="high"
        />
        <div>
          <h2 id="featured-guide">Pennun ruokintaopas.</h2>
          <p>
            Ravintoaineet, ruokintarutiinit ja pennun kasvu.
          </p>
          <Link to="/guides/puppy-guide" className="site-link">
            Lue opas
          </Link>
        </div>
      </section>
      <section
        aria-label="Kaikki pentuoppaat"
        className="site-guide-links editorial-guide-links"
      >
        {guides.map(({ title, description, href }) => {
            const linkText = href === "/guides/luettavaa" ? "Avaa lukuvinkit" : "Avaa opas";

            return (
              <article className="site-guide-link" key={href}>
                <div>
                  <h2>{title}</h2>
                  <p>{description}</p>
                  <Link to={href} className="site-link" aria-label={`${linkText}: ${title}`}>
                    {linkText} <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                </div>
              </article>
            );
          })}
      </section>
      <Footer />
    </div>
  );
}
