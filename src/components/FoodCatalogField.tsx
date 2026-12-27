import { motion, useReducedMotion } from "framer-motion";
import { Search, X } from "lucide-react";
import { getFeedProduct } from "@/features/affiliate/feedProducts";
import { FoodRecallNotice } from "@/components/FoodRecallNotice";
import { FoodFilterSummary } from "./FoodFilterSummary";
import type { FoodCatalog } from "./useFoodCatalog";
import { useEffect, useRef, useState } from "react";
import products from "@/data/reviewedFoodProducts.json";
import { trackGa4EmptyFoodFilter } from "@/utils/ga4";
import {
  DOG_FOOD_INGREDIENTS,
  FOOD_INGREDIENT_LABELS,
  matchesFoodIngredients,
  ingredientState,
  type FoodIngredients,
  type AnimalIngredient,
  type FoodIngredient,
} from "@/data/dogFoodIngredients";

const ingredientOptions = (
  Object.keys(FOOD_INGREDIENT_LABELS) as FoodIngredient[]
)
  .map((key) => ({ key, label: FOOD_INGREDIENT_LABELS[key] }))
  .sort((a, b) => a.label.localeCompare(b.label, "fi"));

const fold = (text: string) => text.toLocaleLowerCase("fi").replace(/[’']/g, "").trim();

const percentage = new Intl.NumberFormat("fi");

// These recipes have composition sources but no unambiguous puppy dose table.
const referenceProfiles: Record<string, FoodIngredients> = {
  MUSH_EVERYDAY_ICEBLUE: {
    proteins: ["beef", "fish"], ingredients: [], crudeProteinPercent: 14.8,
    confirmedAbsent: ["chicken", "egg"],
  },
  "HILLS-WET": {
    proteins: ["beef"], ingredients: ["fish"], crudeProteinPercent: 7, confirmedAbsent: [],
  },
};
const puppyReferences = products.filter(food => referenceProfiles[food.code]).map(food => ({
  id: food.code, name: food.name, sourceUrl: food.sources[0].url, recipe: referenceProfiles[food.code],
  hasDose: false,
}));

interface FoodCatalogFieldProps {
  stage: "puppy" | "adult";
  id: string;
  name?: string;
  label: string;
  placeholder: string;
  catalog: FoodCatalog;
  value: string;
  onChange: (id: string) => void;
  invalid?: boolean;
  describedBy?: string;
}

export function FoodCatalogField({
  id,
  stage,
  name,
  label,
  placeholder,
  catalog,
  value,
  onChange,
  invalid,
  describedBy,
}: FoodCatalogFieldProps) {
  const { foods, available, protein, excluded, setFilters, empty } = catalog;
  const [search, setSearch] = useState("");
  const reduced = useReducedMotion();
  const [nameQuery, setNameQuery] = useState("");
  const [finding, setFinding] = useState(false);
  const nameInput = useRef<HTMLInputElement>(null);
  const findButton = useRef<HTMLButtonElement>(null);
  const words = fold(nameQuery).split(/\s+/);
  const matches = finding && words[0] ? available.filter(food =>
    words.every(word => fold(food.name).includes(word))) : [];
  useEffect(() => {
    if (finding) nameInput.current?.focus();
    else setNameQuery("");
  }, [finding]);
  function pick(foodId: string) {
    onChange(foodId);
    setFinding(false);
    foodSelect.current?.focus();
  }
  const filterPanel = useRef<HTMLDetailsElement>(null);
  const filterToggle = useRef<HTMLElement>(null);
  const foodSelect = useRef<HTMLSelectElement>(null);
  const query = search.trim().toLocaleLowerCase("fi");
  const visibleIngredients = ingredientOptions.filter(({ label }) =>
    label.toLocaleLowerCase("fi").includes(query),
  );
  const proteinOptions = ingredientOptions.filter(({ key }) =>
    foods.some((food) =>
      matchesFoodIngredients(
        DOG_FOOD_INGREDIENTS[food.id],
        key as AnimalIngredient,
        [],
      ),
    ),
  );
  const selected = available.find((food) => food.id === value);
  const recipe = selected && DOG_FOOD_INGREDIENTS[selected.id];
  const filtersActive = Boolean(protein || excluded.length);

  const alternatives = available.length || !filtersActive ? [] : [
    ...foods.map(food => ({ ...food, recipe: DOG_FOOD_INGREDIENTS[food.id], hasDose: true })),
    ...(stage === "puppy" ? puppyReferences : []),
  ].flatMap(food => {
    const { recipe } = food;
    if (!recipe || !matchesFoodIngredients(recipe, protein, []) ||
        excluded.some(key => ingredientState(recipe, key) === "present")) return [];
    const unknown = excluded.filter(key => ingredientState(recipe, key) === "unknown");
    const confirmed = excluded.filter(key => ingredientState(recipe, key) === "absent");
    return [{ ...food, unknown, confirmed }];
  }).sort((a, b) => b.confirmed.length - a.confirmed.length);

  const filterKey = [protein || "all", ...[...excluded].sort()].join(",");
  const reportedFilters = useRef(new Set<string>());
  useEffect(() => {
    if (available.length || !filtersActive || reportedFilters.current.has(filterKey)) return;
    const timeout = window.setTimeout(() => {
      if (trackGa4EmptyFoodFilter(stage, filterKey)) reportedFilters.current.add(filterKey);
    }, 750);
    return () => window.clearTimeout(timeout);
  }, [available.length, filtersActive, filterKey, stage]);

  function updateFilters(
    nextProtein: AnimalIngredient | "",
    nextExcluded: FoodIngredient[],
  ) {
    setFilters({ protein: nextProtein, excluded: nextExcluded });
    if (
      value &&
      !matchesFoodIngredients(
        DOG_FOOD_INGREDIENTS[value],
        nextProtein,
        nextExcluded,
      )
    ) {
      onChange("");
    }
  }

  function resetFilters() {
    filterToggle.current?.focus();
    setSearch("");
    updateFilters("", []);
  }

  return (
    <div className="food-catalog">
      <div className="puppy-food-field">
        <div className="food-choice-label">
          <label htmlFor={id}>{label}</label>
          <button ref={findButton} type="button" aria-expanded={finding}
            aria-controls={`${id}-lookup`} onClick={() => setFinding(!finding)}>
            {finding ? <X size={16} aria-hidden /> : <Search size={16} aria-hidden />}
            {finding ? "Sulje haku" : "Hae nimellä"}
          </button>
        </div>
        <div id={`${id}-lookup`} className="food-lookup" hidden={!finding}
          onChange={event => event.stopPropagation()}
          onKeyDown={event => {
            if (event.key === "Escape") {
              event.preventDefault();
              setFinding(false);
              findButton.current?.focus();
            }
          }}>
          <input ref={nameInput} type="text" autoComplete="off" aria-label="Ruoan nimi tai merkki"
            placeholder="Kirjoita merkki tai tuote" value={nameQuery}
            onChange={event => setNameQuery(event.target.value)}
            onKeyDown={event => {
              if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
              event.preventDefault();
              if (matches.length === 1) pick(matches[0].id);
            }} />
          <p aria-live="polite">
            {!words[0] ? `Haussa mukana ${available.length} tuotetta.` :
              matches.length ? `Osumia ${matches.length}. Valitse oma ruokasi.` :
              "Ei osumia. Tarkista nimi ja ainesosarajaukset."}
          </p>
          {matches.length > 0 && <ul>
            {matches.map(item => (
              <li key={item.id}>
                <button type="button" onClick={() => pick(item.id)}>{item.name}</button>
              </li>
            ))}
          </ul>}
        </div>
        <select
          ref={foodSelect}
          id={id}
          name={name}
          autoComplete="off"
          value={value}
          onChange={(event) => pick(event.target.value)}
          aria-invalid={invalid}
          aria-describedby={describedBy}
          disabled={empty}
          required
        >
          <option value="">{empty ? "Ei osumia" : placeholder}</option>
          {available.map((food) => (
            <option key={food.id} value={food.id}>
              {food.name}
            </option>
          ))}
        </select>
      </div>
      {selected && <FoodRecallNotice foodId={selected.id} productUrl={getFeedProduct(selected.id)?.url} />}
      <details
        ref={filterPanel}
        className="food-catalog-details"
        onToggle={event => {
          if (!event.currentTarget.open) setSearch("");
        }}
        onChange={(event) => event.stopPropagation()}
      >
        <summary ref={filterToggle}>
          Suodata proteiinin ja ainesosien mukaan
        </summary>
        <div className="food-match-summary" aria-hidden="true">
          <span>{available.length} / {foods.length} tuotetta</span>
          <div><motion.div initial={false} animate={{ scaleX: available.length / foods.length }}
            transition={{ duration: reduced ? 0 : 0.18, ease: "easeOut" }} /></div>
        </div>
        <div className="food-catalog-options">
          <div className="puppy-food-field">
            <label htmlFor={`${id}-protein`}>Eläinproteiinin lähde</label>
            <select
              id={`${id}-protein`}
              value={protein}
              onChange={(event) =>
                updateFilters(
                  event.target.value as AnimalIngredient | "",
                  excluded,
                )
              }
            >
              <option value="">Kaikki proteiininlähteet</option>
              {proteinOptions.map(({ key, label }) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <fieldset
            className="food-catalog-exclusions"
            aria-describedby={`${id}-excluded-hint`}
          >
            <legend>Poissuljettavat ainesosat</legend>
            <p id={`${id}-excluded-hint`} className="site-field-hint">
              Valitse yksi tai useampi ainesosa. Rajaus koskee myös rasvoja ja öljyjä.
            </p>
            <input
              className="food-ingredient-search"
              type="search"
              aria-label="Hae ainesosaa"
              autoComplete="off"
              placeholder="Hae ainesosaa"
              value={search}
              onChange={event => setSearch(event.target.value)}
              onKeyDown={event => {
                if (event.key === "Enter") event.preventDefault();
              }}
            />
            {visibleIngredients.length === 0 && (
              <p role="status">Ainesosaa ei löytynyt. Kokeile lyhyempää hakusanaa.</p>
            )}
            <div className="food-catalog-checkboxes">
              {visibleIngredients.map(({ key, label }) => (
                <label key={key}>
                  <input
                    type="checkbox"
                    checked={excluded.includes(key)}
                    onChange={(event) =>
                      updateFilters(
                        protein,
                        event.target.checked
                          ? [...excluded, key]
                          : excluded.filter((item) => item !== key),
                      )
                    }
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </fieldset>
        </div>
        <button
          type="button"
          className="food-filter-done"
          onClick={() => {
            if (filterPanel.current) filterPanel.current.open = false;
            (empty ? filterToggle : foodSelect).current?.focus();
          }}
        >
          Valmis ({available.length} / {foods.length})
        </button>
        <p className="site-field-hint">
          Tarkista ainesosat pakkauksesta mahdollisten reseptimuutosten varalta. Jos
          koirallasi on ruoka-allergia, varmista sopiva ruoka eläinlääkäriltä.
        </p>
      </details>
      {filtersActive && (
        <FoodFilterSummary
          catalog={catalog}
          removeProtein={() => updateFilters("", excluded)}
          removeIngredient={key => updateFilters(protein, excluded.filter(item => item !== key))}
          reset={resetFilters}
        />
      )}
      {alternatives.length > 0 && (
        <details className="food-catalog-details">
          <summary>Tarkista tuotetiedot ({alternatives.length})</summary>
            <p className="site-field-hint">
              Nämä tuotteet eivät ole osumia. Koostumuksesta tai annostuksesta puuttuu tietoja.
            </p>
          <ul className="space-y-3 pb-2 text-sm">
            {alternatives.map(item => (
              <li key={item.id}>
                <a className="site-link" href={item.sourceUrl}>{item.name}</a>
                {item.confirmed.length > 0 && <p>Reseptistä poissuljettu · {item.confirmed.map(key => FOOD_INGREDIENT_LABELS[key].toLocaleLowerCase("fi")).join(", ")}.</p>}
                {item.unknown.length > 0 && <p>Poissulku vahvistamatta · {item.unknown.map(key => FOOD_INGREDIENT_LABELS[key].toLocaleLowerCase("fi")).join(", ")}.</p>}
                {!item.hasDose && <p>Tälle ruoalle ei ole varmistettua annostaulukkoa laskurissa.</p>}
              </li>
            ))}
          </ul>
        </details>
      )}
      {selected && (
        <details
          key={selected.id}
          className="food-catalog-details food-catalog-composition"
        >
          <summary>
            {recipe
              ? `Koostumus · ${percentage.format(recipe.crudeProteinPercent)} % raakavalkuaista`
              : "Koostumus"}
          </summary>
          {recipe ? (
            <>
              <dl className="food-catalog-ingredients">
                <div>
                  <dt>Eläinproteiinin lähteet</dt>
                  <dd>
                    {[
                      ...recipe.proteins.map(
                        (key) => FOOD_INGREDIENT_LABELS[key],
                      ),
                      ...(recipe.unspecifiedAnimal
                        ? ["erittelemätön eläinperäinen ainesosa"]
                        : []),
                    ].join(", ")}
                  </dd>
                </div>
                <div>
                  <dt>Ainesosat, joilla voit rajata ruokia</dt>
                  <dd>
                    {[...new Set([...recipe.proteins, ...recipe.ingredients])]
                      .map((key) => FOOD_INGREDIENT_LABELS[key])
                      .join(", ") || "Yksittäisiä raaka-aineita ei eritellä."}
                  </dd>
                </div>
              </dl>
              {recipe.note && <p className="site-field-hint">{recipe.note}</p>}
              <a
                className="food-catalog-source"
                href={recipe.sourceUrl ?? selected.sourceUrl}
                target="_blank"
                rel="noreferrer"
              >
                Avaa ainesosaluettelo
              </a>
            </>
          ) : (
            <p className="site-field-hint">
              Koostumustietoa ei ole vielä tarkistettu.
            </p>
          )}
        </details>
      )}
    </div>
  );
}
