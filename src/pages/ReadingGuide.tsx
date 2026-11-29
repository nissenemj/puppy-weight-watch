import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { PageIntro } from "@/components/PageIntro";
import site from "@/data/sitePages.json";

const page = site.pages["/guides/luettavaa"];

const topics = [
  {
    id: "koulutus",
    title: "Positiivinen vahvistaminen ja pentuarki",
    articles: [
      {
        title: "Miksi pentu puree?",
        description: "Mistä näykkiminen voi johtua ja mitä pennulle voi tarjota purtavaksi.",
        source: "Anna Sydänheimo · Koirakoulu Pawsiteam",
        url: "https://www.pawsiteam.fi/kouluttaminen/pentu-puree/",
      },
      {
        title: "Mistä pennun koulutus alkaa?",
        description: "Huomaa ja palkitse toivottu käytös tavallisissa arjen tilanteissa.",
        source: "Anna Sydänheimo · Koirakoulu Pawsiteam",
        url: "https://www.pawsiteam.fi/kouluttaminen/koiranpennun-koulutus/",
      },
      {
        title: "Voiko haistelu olla palkkio?",
        description: "Miten ympäristön hajut vaikuttavat harjoitteluun ja miten niitä voi hyödyntää.",
        source: "Jaana Pohjola · Eläinkoulutus.fi",
        url: "https://elainkoulutus.fi/koira/tyytyvainen-harrastuskoira/koira-haistelee-eika-keskity-harjoitukseen/",
      },
      {
        title: "Raapimalauta osaksi kynsihuoltoa",
        description: "Kaksi palkitsemiseen perustuvaa tapaa opettaa koiraa käyttämään raapimalautaa.",
        source: "Anna Sydänheimo · Koirakoulu Pawsiteam",
        url: "https://www.pawsiteam.fi/kasittely/raapimalauta-koiralle/",
      },
      {
        title: "Miksi kouluttaa palkitsemalla?",
        description: "Taustaa palkitsemiselle sekä esimerkkejä koiran tärkeistä arkitaidoista.",
        source: "Suomen Kennelliitto",
        url: "https://www.kennelliitto.fi/tietoa-meista/blogi/miten-kouluttaa-koiria-tuloksekkaasti-ja-elainystavallisesti",
      },
    ],
  },
  {
    id: "ruokinta",
    title: "Ruokinta ja ravitsemus",
    articles: [
      {
        title: "Miten pennun ruokinta alkaa kotona?",
        description: "Ensimmäisten viikkojen ateriarytmi ja asteittainen siirtyminen uuteen ruokaan.",
        source: "Evidensia",
        url: "https://evidensia.fi/hoitovinkit/koiranpennun-ruokinta/",
      },
      {
        title: "Mitä ruokapussin merkinnät kertovat?",
        description: "Mistä näet, kenelle ruoka sopii ja onko se täysrehua vai täydennysrehua.",
        source: "Ruokavirasto",
        url: "https://www.ruokavirasto.fi/elaimet/rehut/tietoa-rehuista/lemmikkielainten-ruoka/tietoa-pakkausmerkinnoista/",
      },
      {
        title: "Miten treeninamit lasketaan mukaan?",
        description: "Miten makupalat ja puruherkut huomioidaan päivän energiansaannissa.",
        source: "WSAVA · englanniksi · PDF",
        url: "https://wsava.org/wp-content/uploads/2025/11/WSAVA_GuidetoTreats_Dogs_251107.pdf",
      },
      {
        title: "Mitä vaa’an lukeman lisäksi voi seurata?",
        description: "Miten kylkiluiden tunnustelu ja vyötärön muoto auttavat arvioimaan kuntoluokkaa.",
        source: "Eläinlääkäri Noora",
        url: "https://www.elainlaakarinoora.fi/koiran-kuntoluokitus-ja-energiansaanti/",
      },
    ],
  },
];

export default function ReadingGuide() {
  return (
    <div className="site-page site-guides editorial-reading">
      <Link to="/guides" className="site-link mb-2">
        <ArrowLeft size={16} aria-hidden="true" /> Tietopankki
      </Link>
      <PageIntro title={page.heading} description={page.description} />
      {topics.map(({ id, title, articles }) => (
        <section key={id} className="site-guide-section !py-6" aria-labelledby={id}>
          <h2 id={id}>{title}</h2>
          <ul className="site-guide-links editorial-guide-links" role="list">
            {articles.map(({ title, description, source, url }) => (
              <li className="site-guide-link" key={url}>
                <article className="min-w-0">
                  <h3>{title}</h3>
                  <p>{description}</p>
                  <small>{source}</small>
                  <a href={url} className="site-link" aria-label={`Avaa alkuperäinen juttu: ${title}`}>
                    Avaa alkuperäinen juttu <ArrowUpRight size={16} aria-hidden="true" />
                  </a>
                </article>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <Link to="/calculator" className="site-link">
        Siirry ruokalaskuriin <ArrowRight size={16} aria-hidden="true" />
      </Link>
    </div>
  );
}
