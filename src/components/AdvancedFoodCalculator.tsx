import { PackBudget } from "@/features/food-calculation/PackBudget";
import { FoodWeight } from "@/features/weight-tracking/FoodWeight";
import { useRememberedFood } from "@/components/useRememberedFood";
import { useEffect, useId, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from "@/components/ui/card";
import { PUPPY_DOG_FOODS } from "@/data/puppyDogFoods";
import { FoodCatalogField } from "@/components/FoodCatalogField";
import { useFoodCatalog } from "@/components/useFoodCatalog";
import { MissingFoodFeedback } from "@/components/MissingFoodFeedback";
import { foodOfferAvailable } from "@/features/affiliate/links";
import { FoodShopLink } from "@/features/affiliate/AffiliateLinks";
import {
  trackGa4FoodIssue,
  trackGa4FoodResult,
  trackGa4FoodStart,
} from "@/utils/ga4";

const grams = new Intl.NumberFormat("fi-FI", { maximumFractionDigits: 1 });
const calories = new Intl.NumberFormat("fi-FI", { maximumFractionDigits: 0 });
const checkedDate = new Intl.DateTimeFormat("fi-FI", { timeZone: "UTC" });

function portion(low: number, high?: number | null) {
  return high == null ? grams.format(low) : `${grams.format(low)}–${grams.format(high)}`;
}

function MealSplit({ dailyGrams, upperGrams, wetPouchGrams }: { dailyGrams: number; upperGrams?: number | null; wetPouchGrams?: number }) {
  const [meals, setMeals] = useState("");
  const count = Number(meals);

  return (
    <details className="food-meal-split">
      <summary>Jaa aterioille</summary>
      <label className="puppy-food-field">
        Aterioita päivässä
        <select value={meals} onChange={(event) => setMeals(event.target.value)}>
          <option value="">Valitse aterioiden määrä</option>
          {[1, 2, 3, 4, 5].map((value) => <option key={value} value={value}>{value}</option>)}
        </select>
      </label>
      <p aria-live="polite">
        {count > 0 && (wetPouchGrams !== undefined
          ? `${grams.format(wetPouchGrams / count)} g märkäruokaa ja ${grams.format(dailyGrams / count)} g nappuloita / ateria.`
          : `${portion(dailyGrams / count, upperGrams ? upperGrams / count : null)} g / ateria, ${count} ${count === 1 ? "ateria" : "ateriaa"} päivässä.`)}
      </p>
    </details>
  );
}

export default function AdvancedFoodCalculator({
  requestedFood = null,
  mixedRequested = false,
}: { requestedFood?: string | null; mixedRequested?: boolean } = {}) {
  const id = useId();
  const resultRegion = useRef<HTMLDivElement>(null);
  const catalog = useFoodCatalog(PUPPY_DOG_FOODS);
  const { remembered, remember, notice } = useRememberedFood("puppy", PUPPY_DOG_FOODS);
  const [foodId, setFoodId] = useState(() =>
    requestedFood === null ? remembered : PUPPY_DOG_FOODS.find((item) => item.id === requestedFood)?.id ?? "",
  );
  const [weightKg, setWeightKg] = useState("");
  const [age, setAge] = useState("");
  const [mixWithKibble, setMixWithKibble] = useState(mixedRequested);
  const [submitted, setSubmitted] = useState(false);
  const [stale, setStale] = useState(false);
  const food = PUPPY_DOG_FOODS.find((item) => item.id === foodId);
  const row = food?.rows.find((item) => item.weightKg === weightKg);
  const sourceNote = row?.sourceNote;
  const mixed = Boolean(mixWithKibble && food?.dryFoodWithOnePouch && food.pouchWeightG);
  const chartGrams = mixed ? row?.dryGramsWithOnePouch : row?.gramsPerDay;
  const amount = sourceNote ? null : chartGrams?.[food?.ages.indexOf(age) ?? -1] ?? null;
  const upper = row?.upperGrams?.[food?.ages.indexOf(age) ?? -1];
  const weightLabel = food?.currentWeight ? "Pennun nykyinen paino" : "Arvioitu aikuispaino";
  const pouchesPerDay = amount !== null && food?.pouchWeightG
    ? (mixed ? 1 : amount / food.pouchWeightG)
    : undefined;
  const transition = food?.transition;
  const nextFood = transition?.age === age ? transition.food : undefined;
  const nextStep = [
    [foodId, "Valitse ensin käytössä oleva penturuoka."],
    [weightKg, food?.currentWeight ? "Valitse pennun nykyistä painoa vastaava taulukon rivi." : "Valitse pennun arvioitua aikuispainoa vastaava taulukon rivi."],
    [age, "Valitse pennun nykyistä ikää vastaava taulukon sarake."],
  ].find(([value]) => !value)?.[1];
  const dailyKcal =
    !mixed && amount !== null && food?.energyKcalPerKg
      ? (amount * food.energyKcalPerKg) / 1000
      : null;

  function revealResult() {
    resultRegion.current?.focus({ preventScroll: true });
    resultRegion.current?.scrollIntoView?.({ block: "start" });
  }

  useEffect(() => {
    if (submitted) revealResult();
  }, [submitted]);

  return (
    <div
      className={`food-calculator-workspace${food && submitted ? " has-result" : ""}`}
    >
      <Card className="food-input-panel">
        <CardHeader>
          <h2 className="food-panel-title">Pennun ruoka-annos</h2>
          <CardDescription>
            Valitse sama tuote kuin pakkauksessa.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            className="space-y-4"
            onChange={() => {
              if (foodId && (remembered === foodId || requestedFood === foodId)) trackGa4FoodStart("puppy");
              if (submitted) setStale(true);
              setSubmitted(false);
            }}
            onSubmit={(event) => {
              event.preventDefault();
              if (!food || sourceNote) return;
              setStale(false);
              setSubmitted(true);
              if (submitted) revealResult();
              if (amount !== null) trackGa4FoodResult("puppy", "table", foodId);
              else if (!nextFood && row && food?.ages.includes(age))
                trackGa4FoodIssue("puppy", "table_row");
            }}
          >
            <FoodCatalogField
              id={`${id}-food`}
              stage="puppy"
              catalog={catalog}
              label="Käytössä oleva penturuoka"
              placeholder="Valitse ruoka"
              value={foodId}
              onChange={(nextFoodId) => {
                if (nextFoodId) trackGa4FoodStart("puppy");
                if (submitted) setStale(true);
                setSubmitted(false);
                setFoodId(nextFoodId);
                setAge("");
                setWeightKg("");
                setMixWithKibble(false);
              }}
            />
            {remembered && <div className="space-y-1">
              <p>{remembered === foodId ? "Selain muisti tämän ruoan. Tarkista pennun ikä ja taulukossa käytettävä paino ennen laskemista." : "Selaimen muistissa on aiemmin valittu ruoka."}</p>
              <button type="button" className="site-link" onClick={() => remember("")}>Unohda tallennettu ruoka</button>
            </div>}
            <span className="sr-only" aria-live="polite">{notice}</span>
            {notice.startsWith("Ruokavalintaa ei") && <p role="alert">{notice}</p>}
            {food?.dryFoodWithOnePouch && food.pouchWeightG && (
              <fieldset>
                <legend className="font-semibold">Ruokintatapa</legend>
                <div className="food-feeding-modes">
                  <label>
                    <input type="radio" name={`${id}-feeding-mode`} checked={!mixed} onChange={() => setMixWithKibble(false)} />
                    Pelkkä märkäruoka
                  </label>
                  <label>
                    <input type="radio" name={`${id}-feeding-mode`} checked={mixed} onChange={() => setMixWithKibble(true)} />
                    Märkäruoka ja nappulat
                  </label>
                </div>
                {mixed && <p className="site-field-hint">Valmistajan yhdistelmässä on yksi {food.pouchWeightG} g:n märkäruokapussi ja pennun iän ja aikuispainon mukainen määrä {food.dryFoodWithOnePouch} -nappuloita päivässä.</p>}
              </fieldset>
            )}
            {food && (
              <>
                <label className="puppy-food-field">
                  {weightLabel} taulukossa
                  <select
                    value={weightKg}
                    onChange={(event) => setWeightKg(event.target.value)}
                    aria-describedby={`${id}-weight-hint`}
                    required
                  >
                    <option value="">Valitse taulukon paino</option>
                    {food.rows.map((item) => (
                      <option key={item.weightKg} value={item.weightKg}>
                        {item.weightKg} kg{item.sourceNote && " (vain lähdetaulukko)"}
                      </option>
                    ))}
                  </select>
                </label>
                <p id={`${id}-weight-hint`} className="site-field-hint">
                  {food.currentWeight ? "Käytä pennun tämänhetkistä painoa." : "Valitse valmistajan ilmoittama rivi pennun arvioidun aikuispainon mukaan."} {food.tableNote}
                </p>
              </>
            )}
            {food && !sourceNote && (
              <label className="puppy-food-field">
                Pennun ikä taulukossa
                <select value={age} onChange={(event) => setAge(event.target.value)} required>
                  <option value="">Valitse ikä</option>
                  {food.ages.map((item) => <option key={item} value={item}>{item} kk</option>)}
                </select>
              </label>
            )}
            <p id={`${id}-next-step`} className="site-field-hint" aria-live="polite">
              {catalog.empty ? "Muuta rajauksia, jotta voit valita ruoan." : sourceNote || nextStep}
            </p>
            {!sourceNote && <Button type="submit" className="min-h-11 w-full" disabled={!food} aria-describedby={`${id}-next-step`}>
              Laske päiväannos
            </Button>}
            {food && stale && !sourceNote && (
              <p role="status" className="food-stale-notice">
                Valinta muuttui. Laske uusi annos.
              </p>
            )}
          </form>
          <div className="mt-4">
            <MissingFoodFeedback stage="puppy" />
          </div>
          {food && (
            <details key={food.id + (sourceNote ? "-source" : "")} open={sourceNote ? true : undefined} className="mt-5 border-t border-stone-300">
              <summary className="min-h-11 cursor-pointer py-3 font-semibold">
                Valitun ruoan ruokintataulukko
              </summary>
              {row ? (
                <table className="mb-3 w-full border-collapse text-left text-sm tabular-nums">
                  <caption className="pb-2 text-left">
                    {sourceNote ? "Valmistajan lähdetaulukko" : "Päiväannokset"}, {food.currentWeight ? "nykyinen paino" : "aikuispaino"} {row.weightKg} kg
                    {mixed && `. Yksi ${food.pouchWeightG} g:n annospussi ja taulukon määrä ${food.dryFoodWithOnePouch} -nappuloita päivässä.`}
                  </caption>
                  <thead>
                    <tr className="border-b border-stone-300">
                      <th scope="col" className="py-2 pr-2">
                        Pennun ikä
                      </th>
                      <th scope="col" className="py-2">
                        {mixed ? "Nappuloita (g/päivä)" : "Ruokaa (g/päivä)"}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {food.ages.map((ageBand, column) => (
                      <tr key={ageBand} className="border-b border-stone-300">
                        <th scope="row" className="py-2 pr-2 font-normal">
                          {ageBand} kk
                        </th>
                        <td className="py-2">
                          {chartGrams?.[column] != null ? portion(chartGrams[column], row.upperGrams?.[column]) : (
                            transition?.age === ageBand
                              ? `Siirry ruokaan ${transition.food}`
                              : "Ei taulukkoannosta"
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p className="mb-3 site-field-hint">
                  Valitse {weightLabel.toLocaleLowerCase("fi")}, niin näet taulukon annokset eri
                  ikäisille.
                </p>
              )}
              <a
                className="journal-text-link"
                href={food.chartUrl ?? food.sourceUrl}
              >
                Katso alkuperäinen ruokintataulukko
              </a>
            </details>
          )}
        </CardContent>
      </Card>

      {food && submitted && (
        <Card
          className="food-result-panel"
          ref={resultRegion}
          tabIndex={-1}
          role="region"
          aria-label="Pennun ruoka-annoksen tulos"
        >
          <CardHeader>
            <h2 className="food-panel-title">
              {nextFood && amount === null ? "Valmistaja ohjaa vaihtamaan ruokaa" :
                amount === null ? "Valmistajan taulukossa ei ole annosta tälle yhdistelmälle" :
                upper ? "Valmistajan annosväli" : "Valmistajan taulukkoannos"}
            </h2>
          </CardHeader>
          <CardContent className="space-y-4">
            {amount === null ? (
              <>
                <p>{food.name}</p>
                <p>
                  {nextFood
                    ? `Valmistajan ilmoittama seuraava ruoka on ${nextFood}. Katso annos sen omasta taulukosta.`
                    : "Tarkista annos pakkauksesta tai kysy valmistajalta."}
                </p>
              </>
            ) : (
              <>
                {mixed ? (
                  <dl className="food-mixed-totals">
                    <div><dt>Märkäruokaa päivässä</dt><dd><strong>1 annospussi</strong> ({food.pouchWeightG} g)</dd></div>
                    <div><dt>Nappuloita päivässä</dt><dd><strong>{grams.format(amount)} g</strong> {food.dryFoodWithOnePouch} -kuivaruokaa</dd></div>
                  </dl>
                ) : (
                  <>
                    <p className="food-result-total"><strong>{portion(amount, upper)} g</strong> päivässä</p>
                    {upper && <p>Taulukon vaihteluväli koskee koko paino- ja ikäluokkaa. Tarkista omalle pennullesi sopiva annos pakkauksesta.</p>}
                    {pouchesPerDay !== undefined && <p>{grams.format(pouchesPerDay)} annospussia päivässä ({food.pouchWeightG} g/pussi), kun pentu syö pelkkää märkäruokaa.</p>}
                  </>
                )}
                {dailyKcal !== null && (
                  <p>
                    Noin {calories.format(dailyKcal)} kcal / päivä ruoan
                    ilmoitetun energiasisällön perusteella.
                  </p>
                )}
                <p>
                  {food.name}. Pennun ikä {age} kk, {weightLabel.toLocaleLowerCase("fi")} {weightKg} kg.
                </p>
              </>
            )}
            {amount !== null && (
              <PackBudget
                shopId={foodOfferAvailable(food.id) ? id + "-shop" : undefined}
                grams={mixed && food.pouchWeightG ? food.pouchWeightG : amount}
                upper={mixed ? null : upper} pouchGrams={food.pouchWeightG} mixed={mixed}
              />
            )}
            {amount !== null && <MealSplit dailyGrams={amount} upperGrams={upper} wetPouchGrams={mixed ? food.pouchWeightG : undefined} />}
            {amount !== null && (
              <FoodWeight />
            )}
            <p>
              <a className="journal-text-link" href={food.sourceUrl}>
                {food.chartUrl && food.currentWeight ? "Valmistajan tuotesivu" : "Valmistajan annosteluohje"}
              </a>
              {food.chartUrl && (
                <>
                  {" "}
                  ·{" "}
                  <a className="journal-text-link" href={food.chartUrl}>
                    {food.currentWeight ? "Valmistajan annostaulukko" : "Pakkauksen annostelutaulukko"}
                  </a>
                </>
              )}
              . {food.sourceLocale}, tarkistettu{" "}
              {checkedDate.format(new Date(food.checkedAt))}. Tarkista ohje oman
              ruokapakkauksesi versiosta.
            </p>
            {amount !== null && remembered !== food.id && (
              <button type="button" className="site-link" onClick={() => remember(food.id)}>Muista tämä ruoka tässä selaimessa</button>
            )}
          </CardContent>
        </Card>
      )}
      {food && submitted && amount !== null && (
        <FoodShopLink id={id + "-shop"}
          foodId={food.id}
          pouchesPerDay={pouchesPerDay}
        />
      )}

      <Card className="food-notes-panel">
        <CardHeader>
          <h2 className="food-panel-title">Ruokintaohjeet</h2>
        </CardHeader>
        <CardContent className="space-y-3">
          <p>
            Laskuri kattaa tarkistetut tuotteet. Katso muun ruoan annos
            pakkauksesta tai valmistajan sivulta.
          </p>
          <Link className="journal-text-link" to="/guides/feeding">
            Lue pennun ruokintaohjeet
          </Link>
          <p>
            <Link className="site-link" to={"/calculator?kortti=pentu" + (food ? "&ruoka=" + encodeURIComponent(food.id) : "")}>
              Tee ruokakortti pentukoteihin
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
