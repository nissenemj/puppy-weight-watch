import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Share2 } from "lucide-react";
import site from "@/data/sitePages.json";
import { PUPPY_DOG_FOODS } from "@/data/puppyDogFoods";
import { trackGa4FoodGuideLink } from "@/utils/ga4";
import "@/styles/mini-puppy.css";

const route = "/guides/royal-canin-mini-puppy";
const page = site.pages[route];
const url = site.origin + route;
const dry = PUPPY_DOG_FOODS.find(food => food.id === "royal-canin-mini-puppy-fi");
const wet = PUPPY_DOG_FOODS.find(food => food.id === "royal-canin-mini-puppy-gravy");

function ShareGuide() {
  const [message, setMessage] = useState("");
  async function share() {
    setMessage("");
    try {
      if (navigator.share) {
        await navigator.share({ title: page.heading, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setMessage("Linkki kopioitu.");
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) setMessage(url);
    }
  }
  return (
    <div>
      <button className="site-link" type="button" onClick={share}>
        <Share2 size={16} aria-hidden="true" /> Jaa vertailu
      </button>
      <p role="status">{message}</p>
    </div>
  );
}

export default function MiniPuppyGuide() {
  const [kg, setKg] = useState("");
  if (!wet?.pouchWeightG || !wet.dryFoodWithOnePouch || !dry) {
    return <p>Vertailu ei ole saatavilla. <Link className="site-link" to="/calculator">Avaa ruokalaskuri</Link></p>;
  }
  const pouch = wet.pouchWeightG;
  const rows = wet.rows.filter(row => !row.sourceNote && row.dryGramsWithOnePouch &&
    dry.rows.some(other => other.weightKg === row.weightKg && !other.sourceNote));
  const chosen = rows.find(row => row.weightKg === kg);
  const kibble = dry.rows.find(row => row.weightKg === kg);
  const actions = [
    { entry: "mini_dry", label: "Kuivaruoka", query: dry.id },
    { entry: "mini_wet", label: "Märkäruoka", query: wet.id },
    { entry: "mini_mixed", label: "Märkäruoka ja nappulat", query: wet.id + "&tapa=seka" },
  ] as const;
  return (
    <article className="mini-guide site-page">
      <Link to="/guides/puppy-guide" className="site-link">Pennun ruokintaopas</Link>
      <h1>{page.heading}</h1>
      <p>{page.description}</p>
      <section aria-labelledby="mini-compare">
        <h2 id="mini-compare">Kolme tapaa koota yksi päiväannos</h2>
        <p>Valitse taulukosta yksi vaihtoehto koko päiväksi. Yhdistelmässä yksi {pouch} gramman
          märkäruokapussi korvaa osan nappuloista. Älä laske sarakkeita yhteen.</p>
        <label htmlFor="mini-weight">Pennun arvioitu aikuispaino</label>
        <select value={kg} id="mini-weight" onChange={event => setKg(event.target.value)} aria-describedby="mini-note">
          <option value="">Valitse aikuispaino</option>
          {rows.map(row => <option key={row.weightKg} value={row.weightKg}>{row.weightKg} kg</option>)}
        </select>
        <p id="mini-note">Käytä arviota koiran painosta täysikasvuisena. Jos sopivaa riviä ei löydy, tarkista oman pakkauksen ohje tai kysy valmistajalta.</p>
        <div aria-live="polite">
          {chosen && kibble && (
            <table>
              <caption>Päiväannos, arvioitu aikuispaino {kg} kg</caption>
              <thead>
                <tr>
                  <th scope="col">Ikä</th>
                  <th scope="col">Vain nappulat</th>
                  <th scope="col">Vain märkä&shy;ruoka</th>
                  <th scope="col">Yksi pussi ja nappulat</th>
                </tr>
              </thead>
              <tbody>
                {wet.ages.map((age, index) => {
                  const grams = chosen.gramsPerDay[index];
                  const mixed = chosen.dryGramsWithOnePouch?.[index];
                  const dryGrams = kibble.gramsPerDay[dry.ages.indexOf(age)];
                  if (grams == null || mixed == null || dryGrams == null) return null;
                  return (
                    <tr key={age}>
                      <th scope="row">{age} kk</th>
                      <td>{dryGrams} g</td>
                      <td>{(grams / pouch).toLocaleString("fi-FI")} pss</td>
                      <td>1 pss + {mixed} g</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
        <p>1 pss = {pouch} g Mini Puppy Gravy -märkäruokaa. Nappulat ovat Royal Canin Mini Puppy -kuivaruokaa.</p>
      </section>
      <h2>Jatka ruokalaskuriin</h2>
      <p>Valitse ruokintatapa. Laskurissa voit tarkistaa iän ja aikuispainon sekä katsoa annoksen omalle pennullesi.</p>
      <div className="mini-options">
        {actions.map(({ entry, label, query }) => (
          <Link key={entry} to={"/calculator?ruoka=" + query} onClick={() => trackGa4FoodGuideLink(entry)}>
            {label} <ArrowRight size={17} aria-hidden="true" />
          </Link>
        ))}
      </div>
      <h2>Mistä luvut tulevat?</h2>
      <p>Vertailu käyttää samoja valmistajan taulukoita kuin ruokalaskuri. Tarkista tuotteen nimi ja annostelu pakkauksesta.
        Katso Royal Caninin <a href={dry.sourceUrl}>kuivaruokataulukko</a> sekä <a href={wet.sourceUrl}>märkäruoan ja yhdistelmän taulukot</a>.</p>
      <ShareGuide />
    </article>
  );
}
