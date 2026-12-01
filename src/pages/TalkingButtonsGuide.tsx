import stellaPhoto from "@/assets/guide-photos/stella-kirja.webp";
import { PhotoCredit } from "@/components/PhotoCredit";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import Footer from "@/components/Footer";
import { PageIntro } from "@/components/PageIntro";
import SEO from "@/components/SEO";

const study =
  "https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0307189";

export default function TalkingButtonsGuide() {
  return (
    <article className="site-page">
      <SEO
        title="Koiran puhenapit ja Ludon kokemus"
        siteName="Pentulaskuri"
        description="Opeta koiralle sana ensin arjen tilanteessa ja siirrä tuttu sana vasta sitten puhenappiin. Katso, miten Frodo käyttää ruokaan liittyvää nappia."
        image="/media/ludo-puhenapit.webp"
        type="article"
      />
      <Link to="/guides" className="site-link">
        <ArrowLeft size={16} aria-hidden="true" /> Takaisin tietopankkiin
      </Link>
      <div className="talking-buttons-hero">
        <div>
          <PageIntro
            title="Ludon puhenapit"
            description="Ludo käyttää Hunger for Words -puhenappeja aktiivisesti. Meillä opetus alkaa siitä, että koira oppii yhdistämään puhutun sanan tuttuun tapahtumaan. Vasta sitten sana siirtyy nappiin."
          />
          <a className="site-link" href="#frodo-puhenappi">
            Katso video Frodosta
          </a>
        </div>
        <figure>
          <img
            src="/media/ludo-puhenapit.webp"
            alt="Punaruskea koira seisoo värikkäiden puhenappien vieressä."
            width={900}
            height={1200}
            fetchPriority="high"
          />
          <figcaption><PhotoCredit /></figcaption>
        </figure>
      </div>
      <div className="talking-buttons-content">
        <section aria-labelledby="button-practice">
          <h2 id="button-practice">Ensin sana arjessa, sitten nappiin</h2>
          <p>
            Opetuksen ydin on toisto. Käytä samaa sanaa juuri ennen siihen
            liittyvää tapahtumaa. Kun sana alkaa ennakoida koiralle tuttua
            tapahtumaa, voit ottaa sen käyttöön myös puhenapissa.
          </p>
          <ol className="mt-3">
            <li>
              <strong>”Ruokaa”.</strong> Sano ”ruokaa” juuri ennen kuin annat
              koiralle ruoan. Toista sama sana ruokailuhetkissä ja anna ruoka
              heti perään.
            </li>
            <li>
              <strong>”Leikitään”.</strong> Sano ”leikitään” aina, kun olette
              aloittamassa leikkiä, ja aloittakaa leikki heti.
            </li>
            <li>
              <strong>Tallenna tuttu sana nappiin.</strong> Kun yhteys on
              koiralle tuttu, nauhoita sama sana nappiin. Paina aluksi itse
              nappia tutussa tilanteessa ja tee heti se, mitä sana tarkoittaa.
              Anna koiran tutustua nappiin omassa tahdissaan.
            </li>
          </ol>
        </section>
        <section id="frodo-puhenappi" aria-labelledby="frodo-video-title">
          <h2 id="frodo-video-title">Frodo painaa ruokaan liittyvää nappia</h2>
          <figure className="talking-buttons-video">
            <video
              controls
              playsInline
              preload="none"
              width={498}
              height={532}
              poster="/media/frodo-puhenappi.webp"
              aria-labelledby="frodo-video-title"
            >
              <source src="/media/frodo-puhenappi.mp4" type="video/mp4" />
              <source src="/media/frodo-puhenappi.webm" type="video/webm" />
              <track
                kind="captions"
                src="/media/frodo-puhenappi-fi.vtt"
                srcLang="fi"
                label="Suomi"
              />
            </video>
            <figcaption>
              Frodo istuu ruokakupin vieressä, painaa tassulla oranssia nappia
              ja katsoo ylös.
            </figcaption>
          </figure>
          <a
            className="site-link"
            href="/media/frodo-puhenappi.mp4"
            target="_blank"
            rel="noopener noreferrer"
          >
            Avaa video suoraan (MP4)
            <span className="sr-only"> (avautuu uuteen välilehteen)</span>
          </a>
        </section>
        <section aria-labelledby="button-vocabulary">
          <h2 id="button-vocabulary">Parhaimmillaan käytössä 42 sanaa</h2>
          <p>
            Napeissamme on ollut nimisanoja, teonsanoja ja tunnesanoja, kuten
            ”harmittaa” ja ”iloinen”. Sanastoon on kuulunut myös abstraktimpia
            sanoja, kuten ”apua” ja ”lisää”.
          </p>
        </section>
        <section aria-labelledby="button-experience">
          <h2 id="button-experience">Miten alkuperäiset napit toimivat meillä?</h2>
          <p>
            Ludon käyttämissä alkuperäisissä Hunger for Words -napeissa ei ole
            virtakytkintä. Nollauspainike on sivussa, ja meillä tallenne on
            nollautunut, kun nappi on liikkunut kuljetuksessa. Jos napit
            kulkevat usein mukana, kannattaa tarkistaa virtakytkin ja
            nollauspainikkeen sijainti ennen ostoa.
          </p>
        </section>
        <section aria-labelledby="button-books">
          <h2 id="button-books">Mistä meidän innostuksemme alkoi</h2>
          <figure className="stella-book-photo">
            <img src={stellaPhoto} width={560} height={996} loading="lazy" decoding="async"
              alt="Ruskea koira kurkistaa Kuinka Stella oppi puhumaan -kirjan vierestä. Kannen kulmasta puuttuu pala." />
            <figcaption>Meidän kappaleemme kirjasta <em>Kuinka Stella oppi puhumaan</em>. <PhotoCredit /></figcaption>
          </figure>
          <ul className="talking-buttons-resources">
            <li>
              <h3>Kuinka Stella oppi puhumaan</h3>
              <p>
                Innostuksemme puhenappeihin alkoi Christina Hungerin kirjasta,
                jossa hän kertoo, miten hän otti ääninapit käyttöön Stella-koiransa
                kanssa.
              </p>
              <a
                className="site-link"
                href="https://www.adlibris.com/fi/kirja/kuinka-stella-oppi-puhumaan-9789177193760"
              >
                Katso suomenkielinen äänikirja Adlibriksessa
              </a>
            </li>
            <li>
              <h3>Your Dog Can Talk</h3>
              <p>
                Hungerin vuonna 2025 julkaisema englanninkielinen harjoituskirja
                käy läpi puhenappien käytön aloittamista ja sanaston
                laajentamista.
              </p>
              <a
                className="site-link"
                href="https://www.adlibris.com/fi/kirja/your-dog-can-talk-9780593835791"
              >
                Katso englanninkielinen harjoituskirja Adlibriksessa
              </a>
            </li>
          </ul>
        </section>
        <section aria-labelledby="button-course">
          <h2 id="button-course">Puhenappikurssi suomeksi</h2>
          <p>
            Pawsiteamin Puhuva koira -äänipainikekurssilla harjoitellaan
            ääninappien käyttöä oman koiran kanssa. Linkki vie syksyn 2026
            kurssikuvaukseen. Tarkista seuraava ajankohta järjestäjältä.
          </p>
          <a className="site-link" href="https://www.pawsiteam.fi/tuote/puhuva-koira-26/">
            Katso Pawsiteamin kurssikuvaus
          </a>
        </section>
        <section aria-labelledby="button-research">
          <h2 id="button-research">Mitä tutkimuksessa havaittiin?</h2>
          <p>
            Vuoden 2024 tutkimuksessa nappeihin tottuneet koirat reagoivat
            tilanteeseen sopivasti leikkiin ja ulkoiluun liittyviin sanoihin.
            Tutkimus tarkasteli koirien reaktioita ihmisen painamiin nappeihin.
          </p>
          <a
            className="site-link"
            href={study}
            target="_blank"
            rel="noopener noreferrer"
          >
            Lue tutkimus PLOS ONE -lehdessä
            <span className="sr-only"> (avautuu uuteen välilehteen)</span>
          </a>
        </section>
      </div>
      <Footer />
    </article>
  );
}
