import { ArrowUp, ArrowUpRight, MapPin, Plus } from "lucide-react";
import { Link } from "react-router-dom";
const dogsTrust = "https://www.dogstrust.org.uk/dog-advice/";
const sources = [
  [
    "AVSAB · Pennun varhaiset kokemukset (PDF)",
    "https://avsab.org/wp-content/uploads/2019/01/Puppy-Socialization-Position-Statement-FINAL.pdf",
  ],
  [
    "Ruokavirasto · Koirien rokotteet",
    "https://www.ruokavirasto.fi/elaimet/elainlaakarit/palvelut-elainlaakareille/rokoteneuvonta/elainlajikohtaiset-rokotteet-ja-rokotussuosituksia/koirien-rokotteet/",
  ],
  [
    "Dogs Trust · Pennun sosiaalistaminen",
    dogsTrust + "puppy/puppy-socialisation-introduction",
  ],
  [
    "Dogs Trust · Koiran elekieli",
    dogsTrust + "understanding-your-dog/body-language",
  ],
  [
    "Dogs Trust · Koirien tutustuminen",
    dogsTrust + "puppy/introduce-puppy-to-other-dogs",
  ],
  [
    "Dogs Trust · Koira ja kissa",
    dogsTrust + "life-with-your-dog/at-home/dogs-and-cats-living-together",
  ],
  [
    "Dogs Trust · Lapsi ja koira (PDF)",
    "https://www.dogstrust.org.uk/downloads/living-happily-together-guide-2024.pdf",
  ],
];
const questions = [
  {
    id: "mita-on-sosiaalistaminen",
    q: "Mitä sosiaalistaminen tarkoittaa?",
    a: "Pentu tutustuu vähitellen ihmisiin, eläimiin, ääniin, paikkoihin ja käsittelyyn. Tavoitteena on, että se voi tuntea olonsa turvalliseksi arjessa. Jos pentu näkee bussin, vilkaisee sinua ja jatkaa nuuskimista, siinä on jo yksi hyvä kokemus. Bussiin ei tarvitse vielä nousta.",
  },
  {
    id: "superpennun-mielen-rakennuspalikat",
    q: "Milloin aloitan? Entä jos pentu on jo vanhempi?",
    a: "Ensimmäiset kolme kuukautta ovat erityisen tärkeää aikaa. Kysy kasvattajalta, millaisia ihmisiä, ääniä ja ympäristöjä pentu jo tuntee. Aloita kotona pennulle tutusta asiasta. Vanhempikin koira oppii. Jos jokin on jäänyt väliin, kiirehtiminen ei auta.",
  },
  {
    id: "turvallisuuden-varmistaminen",
    q: "Mitä voimme tehdä ennen täyttä rokotussuojaa?",
    a: "Aloittakaa kodin äänistä, käsittelystä ja ikkunasta katselusta. Ulkona pentu voi tarkkailla maailmaa turvallisesta kantokassista, jos se on sille mieluisa. Vältä tuntemattomia koiria, koirapuistoja, ulosteita ja vilkkaita koirien kulkupaikkoja. Parvovirus voi aiheuttaa pennulle vakavan taudin. Kysy omalta eläinlääkäriltä, miten pennun rokotukset ja paikallinen tartuntatilanne vaikuttavat ulkoiluun, koiratapaamisiin ja ryhmiin osallistumiseen.",
  },
  {
    id: "sosiaalistaminen-luottamuksen-rakentamista",
    q: "Mistä tiedän, että etäisyys on sopiva?",
    a: "Huomioi sekä ympäristö että pentu. Jos pentu voi vilkaista, kääntyä takaisin ja jatkaa omia puuhiaan rennosti, pysykää siinä. Älä vie pentua lähemmäs vain siksi, että se syö namin. Jännittyminen, poispäin kääntyminen ja vetäytyminen ovat syitä keskeyttää. Vieras saa kuulla yksinkertaisen pyynnön ”Me vain katselemme tänään, kiitos.”",
  },
  {
    id: "turvalliset-kohtaamiset-leikki",
    q: "Pitääkö pennun tervehtiä muita koiria?",
    a: "Rauhallinen ohitus riittää. Kun tapaaminen on turvallinen, valitse yksi tuttu, terve ja rokotettu koira. Aloittakaa väljällä paikalla samaan suuntaan liikkuen. Jos leikitte turvallisessa aitauksessa, pitäkää pieniä taukoja. Lopeta, jos toinen väistää, piiloutuu tai joutuu jatkuvasti jahdatuksi.",
  },
  {
    id: "erityistarpeet",
    q: "Entä jos pentu on arka tai innostuu liikaa?",
    a: "Aralle pennulle voi riittää ovenraosta katselu. Vauhdikas pentu tarvitsee tilaa, jossa sen ei tarvitse rynnätä tervehtimään. Jos pentu kiihtyy eikä pysty irrottautumaan, siirtykää suojaan. Tarjoa molemmille tuttu paikka, johon voi vetäytyä lepäämään kesken päivän.",
  },
  {
    id: "lapsi-ja-pentu",
    q: "Miten lapsi ja pentu tutustuvat turvallisesti?",
    a: "Aikuinen valvoo läheltä ja keskittyy kohtaamiseen. Anna lapsen istua rauhallisesti ja pennun valita etäisyys. Jättäkää halailu ja kasvojen vieminen pennun lähelle väliin. Anna nukkuvan tai syövän koiran olla rauhassa. Kun et pysty valvomaan, erota lapsi ja koira esimerkiksi tukevalla portilla.",
  },
  {
    id: "ongelmatilanteita",
    q: "Mitä teen, jos pentu jähmettyy, murisee tai pelkää?",
    a: "Lopeta tilanne. Pyydä muita pysymään loitolla, avaa pennulle turvallinen poistumisreitti ja siirry sen kanssa rauhaan. Älä rankaise murinasta tai pakota kohtaamaan jännittävää asiaa. Jos käytös muuttuu äkillisesti, epäilet kipua tai pelko on voimakasta, pitkittyy tai haittaa arkea, ota yhteys eläinlääkäriin. Palkitsemiseen perustuvaa koulutusta käyttävä ammattilainen voi auttaa jatkossa.",
  },
];
export default function ReadMore() {
  return (
    <>
      <section
        id="opas"
        className="so-faq"
        tabIndex={-1}
        aria-labelledby="so-learn"
      >
        <h2 id="so-learn">Usein kysyttyä</h2>
        <div>
          {questions.map(({ id, q, a }) => (
            <details id={id} key={id}>
              <summary>
                {q}
                <Plus size={19} aria-hidden />
              </summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>
      <section
        className="so-local"
        tabIndex={-1}
        id="paikalliset-resurssit"
        aria-labelledby="so-near"
      >
        <div>
          <p className="so-kicker">
            <MapPin aria-hidden size={17} />
            Omalla alueella
          </p>
          <h2 id="so-near">Löydä pentukurssi ja harjoittelupaikka läheltäsi</h2>
        </div>
        <div>
          <p>
            Kysy ennen varausta, saako pentu seurata sivusta, onko ryhmässä
            tilaa väistää ja miten kouluttaja toimii pennun pelätessä. Tarkista
            myös hygienia ja rokotusvaatimukset. Suosi palkitsemiseen perustuvaa
            opetusta.
          </p>
          <a href="https://www.elaintenkouluttajat.com/kouluttajat/">
            Etsi kouluttaja omalta alueeltasi{" "}
            <ArrowUpRight size={17} aria-hidden />
          </a>
          <a href="https://www.kennelliitto.fi/ota-yhteytta/kennelpiirit/">
            Löydä oma kennelpiirisi <ArrowUpRight size={17} aria-hidden />
          </a>
          <Link to="/guides/retki#koirametsat">
            Etsi koirametsä kartalta <ArrowUpRight size={17} aria-hidden />
          </Link>
        </div>
      </section>
      <details className="so-sources">
        <summary>
          Lähteet ja kuvitus <Plus aria-hidden size={19} />
        </summary>
        <p>
          Harjoitukset ovat käytännön sovelluksia. Kuvat pennun asennoista on
          tehty tekoälyllä. Arvioi aina koko tilanne ja oman pentusi tavallinen
          käytös. Tietovisan tilanteet on kirjoitettu valokuvien pohjalta.
        </p>
        {sources.map(([name, url]) => (
          <a href={url} key={url}>
            {name} <ArrowUpRight size={15} aria-hidden />
          </a>
        ))}
      </details>
      <div className="so-foot">
        <Link to="/puppy-book-landing#kokeile-kantta">Aloita pentukirja</Link>
        <a href="#alku">
          Takaisin alkuun <ArrowUp size={16} aria-hidden />
        </a>
      </div>
    </>
  );
}
