import { PackBudget } from "@/features/food-calculation/PackBudget";
import { FoodWeight } from "@/features/weight-tracking/FoodWeight";
import { useRememberedFood } from "@/components/useRememberedFood";
import { useEffect, useId, useRef, useState } from "react";

import { ADULT_DOG_FOODS, type AdultFeedingBand } from "@/data/adultDogFoods";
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
import {
  ADULT_ACTIVITIES,
  ADULT_ENERGY_SOURCE,
  adultFoodAmount,
  adultFoodWeightError,
  parseAdultWeight,
  type AdultActivity,
} from "@/utils/adultFeeding";

const number = (value: number) =>
  new Intl.NumberFormat("fi-FI", { maximumFractionDigits: 0 }).format(value);
const checkedDate = new Intl.DateTimeFormat("fi-FI", { timeZone: "UTC" });
function FeedingBands({ rows }: { rows: readonly AdultFeedingBand[] }) {
  return (
    <table className="adult-wet-bands">
      <caption>Märkäruoan määrä (g/vrk) ja osuus päivän ruokinnasta</caption>
      <thead><tr>
        <th scope="col">Koiran paino</th>
        <th scope="col">100 %</th>
        <th scope="col">50 %</th>
        <th scope="col">25 %</th>
      </tr></thead>
      <tbody>{rows.map(row => (
        <tr key={row.minKg}>
          <th scope="row">{row.minKg}–{row.maxKg} kg</th>
          {[row.full, row.half, row.quarter].map(([min, max], i) => <td key={i}>{number(min)}–{number(max)}</td>)}
        </tr>
      ))}</tbody>
    </table>
  );
}

export default function AdultFoodCalculator({
  currentWeight,
  requestedFood = null,
}: {
  requestedFood?: string | null;
  currentWeight?: number;
}) {
  const id = useId();
  const catalog = useFoodCatalog(ADULT_DOG_FOODS);
  const { remembered, remember, notice } = useRememberedFood("adult", ADULT_DOG_FOODS);
  const [foodId, setFoodId] = useState(() =>
    requestedFood === null ? remembered : ADULT_DOG_FOODS.find((item) => item.id === requestedFood)?.id ?? "",
  );
  const [weight, setWeight] = useState(() =>
    ADULT_DOG_FOODS.find(item => item.id === foodId)?.idealWeight ? "" : currentWeight?.toString() ?? "",
  );
  const [preferredMethod, setMethod] = useState<"manufacturer" | "energy">(
    "manufacturer",
  );
  const [activity, setActivity] = useState<AdultActivity>("low");
  const [meals, setMeals] = useState(2);
  const [confirmed, setConfirmed] = useState(false);
  const [result, setResult] = useState<
    ReturnType<typeof adultFoodAmount> | undefined
  >();
  const [error, setError] = useState("");
  const [calculatedFor, setCalculatedFor] = useState("");
  const output = useRef<HTMLDivElement>(null);
  const food = ADULT_DOG_FOODS.find((item) => item.id === foodId);
  const tableOnly = Boolean(food && !food.energyKcalPerKg);
  const method = tableOnly ? "manufacturer" : preferredMethod;
  const currentKg = parseAdultWeight(weight);
  const usesBands = Boolean(food?.feedingBands && method === "manufacturer");
  const bands = usesBands && currentKg !== null ? food?.feedingBands?.filter(row => currentKg >= row.minKg && currentKg <= row.maxKg) ?? [] : [];
  const hasPortion = Boolean(result || bands.length);
  const nextStep = [
    [currentKg !== null, "Syötä koiran paino."],
    [Boolean(food), "Valitse käytössä oleva aikuisen koiran ruoka."],
    [confirmed, "Vahvista, että laskuri sopii koirallesi."],
  ].find(([ready]) => !ready)?.[1];
  const signature = JSON.stringify([
    weight,
    foodId,
    method,
    activity,
    meals,
    confirmed,
  ]);
  const stale = calculatedFor !== signature;
  const visibleError = stale || catalog.empty ? "" : error;
  useEffect(() => {
    if (calculatedFor && !stale && !error) {
      output.current?.focus({ preventScroll: true });
      output.current?.scrollIntoView?.({ block: "start" });
    }
  }, [calculatedFor, stale, error, result]);
  return (
    <section className="adult-food-panel" aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`}>Aikuisen koiran ruoka-annos</h2>
      <p>
        Terveen, täysikasvuisen koiran ylläpitoruokintaan valmistajan painotaulukon mukaan. Kasvavan pennun, tiineen tai imettävän koiran, laihdutuksen ja
        sairauden ruokinta arvioidaan erikseen.
      </p>
      <MissingFoodFeedback stage="adult" />
      <form
        noValidate
        onChange={() => {
          if (foodId && remembered === foodId) trackGa4FoodStart("adult");
        }}
        onSubmit={(event) => {
          event.preventDefault();
          if (catalog.empty) return;
          const kg = currentKg;
          if (kg === null) {
            setError(
              "Syötä paino välillä 0,1–150 kg. Voit käyttää pilkkua tai pistettä.",
            );
            setCalculatedFor(signature);
            document.getElementById(`${id}-weight`)?.focus();
            return;
          }
          if (!food) {
            setError(
              "Valitse käytössä oleva ruoka. Tarkista tuotteen tarkka nimi pakkauksesta.",
            );
            setCalculatedFor(signature);
            document.getElementById(`${id}-food`)?.focus();
            return;
          }
          if (!confirmed) {
            setError(
              "Vahvista, että kyse on sopivassa painossa olevan aikuisen koiran ylläpitoruokinnasta.",
            );
            setCalculatedFor(signature);
            document.getElementById(`${id}-confirm`)?.focus();
            return;
          }
          const weightError = adultFoodWeightError(kg, food);
          if (weightError) {
            setError(weightError);
            setCalculatedFor(signature);
            document.getElementById(`${id}-food`)?.focus();
            return;
          }
          setError("");
          const portion = adultFoodAmount(kg, food, method, activity, meals);
          setResult(portion);
          setCalculatedFor(signature);
          if (portion || bands.length) {
            trackGa4FoodResult(
              "adult",
              method === "manufacturer" ? "table" : "energy",
              foodId,
            );
          } else if (method === "manufacturer") {
            trackGa4FoodIssue("adult", "table_row");
          }
        }}
      >
        <div className="adult-food-fields">
          <div>
            <label htmlFor={`${id}-weight`}>{food?.idealWeight ? "Ihannepaino (kg) *" : "Nykyinen paino (kg) *"}</label>
            <input
              id={`${id}-weight`}
              name="adult-weight"
              type="text"
              inputMode="decimal"
              autoComplete="off"
              value={weight}
              onChange={(event) => setWeight(event.target.value)}
              aria-invalid={visibleError.startsWith("Syötä paino")}
              aria-describedby={`${id}-weight-help${visibleError ? ` ${id}-error` : ""}`}
              required
            />
            <p id={`${id}-weight-help`}>
              {tableOnly ? `Taulukon painot (kg) · ${food?.feeding.map(row => String(row.weightKg).replace(".", ",")).join(" / ")}.`
                : "Esimerkiksi 12,5. Tulevaa aikuispainoa tai ikää kuukausina ei tarvita."}
            </p>
          </div>
          <div>
            <FoodCatalogField
              id={`${id}-food`}
              name="adult-food"
              stage="adult"
              catalog={catalog}
              label="Aikuisen koiran ruoka *"
              placeholder="Valitse käytössä oleva ruoka"
              invalid={visibleError.startsWith("Valitse")}
              describedBy={visibleError ? `${id}-error` : undefined}
              value={foodId}
              onChange={(nextFoodId) => {
                if (nextFoodId) trackGa4FoodStart("adult");
                const nextFood = ADULT_DOG_FOODS.find((item) => item.id === nextFoodId);
                if (Boolean(nextFood?.idealWeight) !== Boolean(food?.idealWeight)) {
                  setWeight("");
                  setConfirmed(false);
                }
                if (!nextFood?.energyKcalPerKg) setMethod("manufacturer");
                if (!nextFoodId) {
                  setResult(undefined);
                  setCalculatedFor("");
                  setError("");
                }
                setFoodId(nextFoodId);
              }}
            />
            {remembered && <div className="space-y-1">
              <p>{remembered === foodId ? "Selain muisti tämän ruoan. Tarkista taulukossa käytettävä paino ennen laskemista." : "Selaimen muistissa on aiemmin valittu ruoka."}</p>
              <button type="button" className="site-link" onClick={() => remember("")}>Unohda tallennettu ruoka</button>
            </div>}
            <span className="sr-only" aria-live="polite">{notice}</span>
            {notice.startsWith("Ruokavalintaa ei") && <p role="alert">{notice}</p>}
            <p>Tarkista, että tuotteen nimi vastaa omaa pakkaustasi.</p>
          </div>
        </div>
        {food?.idealWeight && <p className="food-weight-note">Valmistajan taulukko perustuu koiran ihannepainoon. Anna se yllä olevaan painokenttään.</p>}
        {food?.tableNote && <p>{food.tableNote}</p>}
        {tableOnly ? <p>Vain valmistajan annostaulukko. Tuotteen energiasisältöä ei ole vahvistettu.</p> : <fieldset>
          <legend>Laskentatapa</legend>
          <label>
            <input
              type="radio"
              name={`${id}-method`}
              checked={method === "manufacturer"}
              onChange={() => setMethod("manufacturer")}
            />{" "}
            Valmistajan taulukko
          </label>
          <label>
            <input
              type="radio"
              name={`${id}-method`}
              checked={method === "energy"}
              onChange={() => setMethod("energy")}
            />{" "}
            Yleinen energia-arvio
          </label>
        </fieldset>}
        {method === "energy" && (
          <div>
            <label htmlFor={`${id}-activity`}>Päivittäinen aktiivisuus</label>
            <select
              id={`${id}-activity`}
              name="adult-activity"
              value={activity}
              onChange={(event) =>
                setActivity(event.target.value as AdultActivity)
              }
            >
              {Object.entries(ADULT_ACTIVITIES).map(([key, value]) => (
                <option key={key} value={key}>
                  {value.label}
                </option>
              ))}
            </select>
            <p>
              Energia-arvio on lähtökohta, ei valmistajan tuotekohtainen annos.
              Herkut ja muu ruoka kuuluvat samaan päiväenergiaan.
            </p>
          </div>
        )}
        {!usesBands && <div>
          <label htmlFor={`${id}-meals`}>Aterioita päivässä</label>
          <select
            id={`${id}-meals`}
            name="adult-meals"
            value={meals}
            onChange={(event) => setMeals(Number(event.target.value))}
          >
            {[1, 2, 3, 4].map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </div>}
        <label className="adult-food-confirm">
          <input
            id={`${id}-confirm`}
            name="adult-maintenance"
            type="checkbox"
            checked={confirmed}
            aria-describedby={visibleError ? `${id}-error` : undefined}
            onChange={(event) => setConfirmed(event.target.checked)}
          />{" "}
          Koira on täysikasvuinen, terve ja sopivassa painossa. Tarkistan, että
          pakkauksen tuote vastaa valintaani.
        </label>
        {visibleError && (
          <p id={`${id}-error`} role="alert">
            {visibleError}
          </p>
        )}
        <p id={`${id}-next-step`} className="site-field-hint" aria-live="polite">
          {catalog.empty ? "Muuta rajauksia, jotta voit valita ruoan." : nextStep}
        </p>
        <button type="submit" className="journal-button" disabled={catalog.empty} aria-describedby={`${id}-next-step`}>
          Laske aikuisen ruoka-annos
        </button>
      </form>
      {calculatedFor && stale && !catalog.empty && (
        <p role="status">Tiedot muuttuivat. Laske uusi annos.</p>
      )}
      {!stale && !error && result !== undefined && food && (
        <div
          ref={output}
          tabIndex={-1}
          className="adult-food-result"
          role="region"
          aria-label="Aikuisen ruoka-annoksen tulos"
        >
          {bands.length > 0 ? (
            <>
              <h3>Valmistajan annosväli</h3>
              <p>Valitse sarake sen mukaan, onko märkäruoka ainoa ruoka vai osa päivän annosta.</p>
              {bands.length > 1 && <p>Antamasi paino on kahden painoluokan rajalla. Valmistajan taulukossa paino kuuluu molempiin luokkiin.</p>}
              <FeedingBands rows={bands} />
            </>
          ) : result ? (
            <>
              <h3>
                {method === "manufacturer"
                  ? "Valmistajan taulukon päiväannos"
                  : "Suuntaa antava energia-arvio"}
              </h3>
              <p className="adult-food-amount">
                {number(result.gramsPerDay)} g / päivä
              </p>
              {method === "manufacturer" && food.tableNote && <p>{food.tableNote}</p>}
              <p>
                {number(result.gramsPerMeal)} g / ateria, {meals} ateriaa.{" "}
                {result.kcalPerDay !== null && <>{number(result.kcalPerDay)} kcal / päivä.</>}
              </p>
              {result.coefficient && (
                <p>
                  Energia: {result.coefficient} × ({weight} kg)<sup>0,75</sup>{" "}
                  kcal/päivä. Annos grammoina: energia ÷ {food.energyKcalPerKg}{" "}
                  kcal/kg × 1 000 g/kg.{" "}
                  <a
                    href={ADULT_ENERGY_SOURCE}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    FEDIAF 2025, taulukko VII-7 (avautuu uuteen välilehteen)
                  </a>
                  .
                </p>
              )}
            </>
          ) : (
            <>
              <h3>Valmistajan taulukossa ei ole tätä painoa.</h3>
              <p>
                Emme päättele puuttuvaa annosta. Voit tarkistaa taulukon alta{tableOnly ? "." : " tai valita yleisen energia-arvion ja laskea uudelleen."}
              </p>
            </>
          )}
          {result && !bands.length && <PackBudget shopId={foodOfferAvailable(food.id) ? id + "-shop" : undefined} key={food.id} grams={Math.round(result.gramsPerDay)} />}
          <p>
            <a href={food.sourceUrl} target="_blank" rel="noopener noreferrer">
              Valmistajan annosteluohje <span className="sr-only">(avautuu uuteen välilehteen)</span>
            </a>
            . {food.sourceLocale}, tarkistettu{" "}
            {checkedDate.format(new Date(food.checkedAt))}. Tarkista
            ajantasainen annos omasta pakkauksesta.
          </p>
          <p>
            Seuraa painoa ja kehon kuntoa. Tarvittava annos vaihtelee
            koirittain. Muuta annosta havaintojen ja tarvittaessa eläinlääkärin
            ohjeen perusteella.
          </p>
          {hasPortion && (
            <FoodWeight adult />
          )}
          {hasPortion && remembered !== food.id && (
              <button type="button" className="site-link" onClick={() => remember(food.id)}>Muista tämä ruoka tässä selaimessa</button>
            )}
        </div>
      )}
      {food && !stale && !error && hasPortion && <FoodShopLink id={id + "-shop"} foodId={food.id} />}
      {food && (
        <details>
          <summary>Valitun ruoan tiedot ja annostelutaulukko</summary>
          <p>
            {food.name}. Aikuisen koiran täysravinto. {food.energyKcalPerKg && <>{food.energyKcalPerKg} kcal/kg. </>}Taulukon annoksia ei korjata yleisillä rotu- tai
            aktiivisuuskertoimilla.
          </p>
          {food.feedingBands ? <FeedingBands rows={food.feedingBands} /> : <table>
            <caption>Valmistajan päiväannokset{food.tableNote && ` · ${food.tableNote}`}</caption>
            <thead>
              <tr>
                <th scope="col">{food.idealWeight ? "Ihannepaino" : "Paino"} (kg)</th>
                <th scope="col">Ruokaa (g/päivä)</th>
              </tr>
            </thead>
            <tbody>
              {food.feeding.map((row) => (
                <tr key={row.weightKg}>
                  <td>{String(row.weightKg).replace(".", ",")}</td>
                  <td>{row.gramsPerDay}</td>
                </tr>
              ))}
            </tbody>
          </table>}
        </details>
      )}
    </section>
  );
}
