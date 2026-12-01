import { Link } from "react-router-dom";
import { IllustratedGuideIntro } from "@/components/GuideIllustration";
import { MobileOptimizedLayout } from "@/components/MobileOptimizedLayout";
import InfoCard from "@/components/InfoCard";
import BackToTopButton from "@/components/BackToTopButton";

export default function FoodTypes() {
  return (
    <MobileOptimizedLayout>
      <div className="container mx-auto max-w-4xl space-y-6 px-4 py-8">
        <IllustratedGuideIntro
          title="Penturuokien tyypit"
          description="Mistä tunnistat pennun pääruoaksi sopivan tuotteen ja miten löydät sen päiväannoksen?"
          artwork="feeding"
        />
        <InfoCard title="Aloita pakkauksen merkinnöistä">
          <p>Kasvaville koirille tarkoitettu täysravinto kattaa pennun päivittäiset ravintoainetarpeet, kun sitä annetaan sopiva määrä. Täydennysravinto on tarkoitettu muun ruoan rinnalle. Tarkista molemmissa tapauksissa pakkauksesta käyttötarkoitus, ikävaihe ja annosteluohje.</p>
          <a className="site-link mt-3" href="https://europeanpetfood.org/self-regulation/nutritional-guidelines/">FEDIAFin ravitsemusohjeet</a>
        </InfoCard>
        <InfoCard title="Kuivaruoka ja märkäruoka">
          <div className="space-y-3">
            <p>Kuivaruoan päiväannos on helppo punnita kerralla ja jakaa aterioihin. Voit ottaa myös harjoittelunamit samasta annoksesta. Pidä raikasta vettä saatavilla.</p>
            <p>Märkäruoka sisältää enemmän vettä, joten sama grammamäärä voi sisältää eri määrän energiaa. Jos käytät kahta ruokaa, tarkista valmistajan yhdistelmäruokintaohje. Noudata avatun pakkauksen säilytysohjetta.</p>
            <p>Kun vertaat hintoja, laske paljonko juuri oman pentusi päiväannos maksaa. Eri kokoisten ja eri määrän vettä sisältävien pakkausten kilohinnat kertovat vain osan kustannuksesta.</p>
            <Link to="/calculator" className="site-link">Tarkista oman penturuoan päiväannos</Link>
          </div>
        </InfoCard>
        <InfoCard title="Raakaruoka ja hygienia">
          <div className="space-y-3">
            <p>Raaka liha voi sisältää esimerkiksi salmonellaa ja kampylobakteereja. Pese kädet, välineet ja ruokakuppi huolellisesti käsittelyn jälkeen. Tarkista myös, onko tuote kasvavalle koiralle tarkoitettu täysravinto vai täydennysravinto.</p>
            <p>Jos haluat koostaa pennun ruokavalion itse, pyydä eläinlääkäriltä apua sen suunnitteluun. Pelkkä lihan määrä ei kerro, saako pentu kasvua varten sopivasti energiaa, kalsiumia ja muita ravintoaineita.</p>
            <a className="site-link" href="https://www.ruokavirasto.fi/elaimet/rehut/tietoa-rehuista/lemmikkielainten-ruoka/koirien-ja-kissojen-ruoka/raakaruoka/">Ruokaviraston ohje raakaruoan käsittelyyn</a>
          </div>
        </InfoCard>
        <InfoCard title="Mitä tutkimus kertoo ruokavaliosta ja iho-oireista?">
          <div className="space-y-3">
            <p>Helsingin yliopiston kyselytutkimuksessa tarkasteltiin 4 022 koiran pentuajan ruokavaliota ja omistajien myöhemmin ilmoittamia iho-oireita. Joidenkin pentuna syötyjen ruokien ja myöhempien oireiden välillä havaittiin yhteys.</p>
            <p>Tutkimusasetelmasta ei voi päätellä, ehkäiseekö raakaruoka allergiaa tai kuinka paljon sitä tulisi antaa. Jos pennulla on toistuvia iho- tai vatsaoireita, selvitä syy eläinlääkärin kanssa.</p>
            <a className="site-link" href="https://www.helsinki.fi/fi/uutiset/koirat/pentujan-ruokavaliolla-nayttaa-olevan-vaikutus-allergisten-ja-atooppisten-iho-oireiden-kehittymiseen">Helsingin yliopiston kuvaus tutkimuksesta</a>
          </div>
        </InfoCard>
        <nav className="flex flex-wrap justify-between gap-4" aria-label="Lisää ruokinnasta">
          <Link className="site-link" to="/guides">Takaisin oppaisiin</Link>
          <Link className="site-link" to="/guides/feeding">Ruokien annostelutiedot</Link>
        </nav>
        <BackToTopButton />
      </div>
    </MobileOptimizedLayout>
  );
}
