import { getFeedProduct } from "@/features/affiliate/feedProducts";
import { FoodRecallNotice } from "@/components/FoodRecallNotice";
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
  foods: readonly { id: string; name: string; sourceUrl: string }[];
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
  foods,
  value,
  onChange,
  invalid,
  describedBy,
}: FoodCatalogFieldProps) {
  const [protein, setProtein] = useState<AnimalIngredient | "">("");
  const [excluded, setExcluded] = useState<FoodIngredient[]>([]);
  const available = foods.filter((food) =>
    matchesFoodIngredients(DOG_FOOD_INGREDIENTS[food.id], protein, excluded),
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
    setProtein(nextProtein);
    setExcluded(nextExcluded);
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

  return (
    <div className="food-catalog">
      <div className="puppy-food-field">
        <label htmlFor={id}>{label}</label>
        <select
          id={id}
          name={name}
          autoComplete="off"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          aria-invalid={invalid}
          aria-describedby={describedBy}
          required
        >
          <option value="">{placeholder}</option>
          {available.map((food) => (
            <option key={food.id} value={food.id}>
              {food.name}
            </option>
          ))}
        </select>
      </div>
      {selected && <FoodRecallNotice foodId={selected.id} productUrl={getFeedProduct(selected.id)?.url} />}
      <details
        className="food-catalog-details"
        onChange={(event) => event.stopPropagation()}
      >
        <summary>
          Suodata proteiinin ja ainesosien mukaan
          {filtersActive && ` (${available.length})`}
        </summary>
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
              Valitse yksi tai useampi ainesosa.
            </p>
            <div className="food-catalog-checkboxes">
              {ingredientOptions.map(({ key, label }) => (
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
        <p role="status" className="site-field-hint">
          {available.length === 0
            ? "Näillä valinnoilla ei löydy laskuriruokaa, jonka koostumus täyttää kaikki rajaukset."
            : `Ruokalistassa ${available.length} / ${foods.length} tuotetta.`}
        </p>
        {alternatives.length > 0 && (
          <details className="food-catalog-details">
            <summary>Tarkista tuotetiedot ({alternatives.length})</summary>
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
        {filtersActive && (
          <button
            type="button"
            className="food-catalog-reset"
            onClick={() => updateFilters("", [])}
          >
            Tyhjennä suodattimet
          </button>
        )}
        <p className="site-field-hint">
          Rajaus koskee julkaistun ainesosaluettelon tietoja, myös rasvoja ja
          öljyjä. Tarkista pakkaus mahdollisten reseptimuutosten varalta. Jos
          koirallasi on ruoka-allergia, varmista sopiva ruoka eläinlääkäriltä.
        </p>
      </details>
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
