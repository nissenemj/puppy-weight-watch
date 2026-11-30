import { Link } from "react-router-dom";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import SEO from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { AdtractionPreferences, PartnerShopLink } from "@/features/affiliate/AffiliateLinks";
import { ADTRACTION_LINKS } from "@/features/affiliate/links";
import { PartioaittaBanner } from "@/features/affiliate/PartioaittaBanner";
import snowPhoto from "@/assets/editorial-snow.webp";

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

export default function OutdoorDogGuide() {
  return (
    <article className="site-page">
      <SEO
        title="Talvilenkille ja lähiretkelle koiran kanssa"
        siteName="Pentulaskuri"
        description="Valitse pitävät kengät, huolehdi näkyvyydestä ja pakkaa koiran lähiretkelle vettä sekä muutama tarpeellinen varuste."
        type="article"
      />
      <Link to="/guides" className="site-link">
        <ArrowLeft size={16} aria-hidden="true" /> Takaisin tietopankkiin
      </Link>
      <AdtractionPreferences compact />
      <header className="outdoor-guide-hero">
        <div>
          <h1>Talvilenkille ja lähiretkelle koiran kanssa</h1>
          <p>
            Aamulenkin jäinen jalkakäytävä ja viikonlopun metsäpolku vaativat
            eri asioita. Valitse varusteet sen mukaan, missä liikutte ja mitä
            teillä on jo kotona.
          </p>
          <nav aria-label="Ulkoiluoppaan osiot">
            <a className="site-link" href="#talvilenkki">Talvilenkki</a>
            <a className="site-link" href="#lahiretki">Lähiretki</a>
          </nav>
        </div>
        <img
          src={snowPhoto}
          alt="Kaksi koiraa seisoo lumessa ulkoilutakeissa."
          width={768}
          height={1024}
          fetchPriority="high"
        />
      </header>
      <div className="outdoor-guide-content">
        <section id="talvilenkki" aria-labelledby="talvilenkki-title">
          <h2 id="talvilenkki-title">Koiran talvilenkki liukkaalla ja pimeällä</h2>
          <ul>
            <li>
              <strong>Valitse kengät tavalliselle reitillesi.</strong> Jos jäätä
              on usein, sovita nastakenkiä. Satunnaisille liukkaille voi riittää
              omaan kenkään sopiva irrotettava liukueste.
            </li>
            <li>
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
              <strong>Sovita lenkki koiran kylmänsietoon.</strong> Pakkasessa
              tassujen nostelu ja tärinä voivat kertoa palelemisesta. Jos
              koira palelee, lyhennä lenkkiä. Tarkista lenkin jälkeen
              anturoiden välit ja huuhtele mahdollinen tiesuola pois.
            </li>
          </ul>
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
        </section>
        <section id="lahiretki" aria-labelledby="lahiretki-title">
          <h2 id="lahiretki-title">Ensimmäiselle lähiretkelle</h2>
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
          <PartioaittaBanner />
          <section
            id="koirametsat"
            className="outdoor-map-card"
            aria-labelledby="koirametsat-title"
          >
            <h3 id="koirametsat-title">Koirametsät Suomessa</h3>
            <p>
              Etsi aidattuja koirametsiä Suomen Koirametsät -palvelusta. Tarkista
              varaus ja saapumisohjeet kohteen omilta sivuilta.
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
          </section>
        </section>
      </div>
    </article>
  );
}
