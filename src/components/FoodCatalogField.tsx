import { useState } from "react";
import {
  DOG_FOOD_INGREDIENTS,
  FOOD_INGREDIENT_LABELS,
  matchesFoodIngredients,
  type AnimalIngredient,
  type FoodIngredient,
} from "@/data/dogFoodIngredients";

const ingredientOptions = Object.entries(FOOD_INGREDIENT_LABELS).sort((a, b) =>
  a[1].localeCompare(b[1], "fi"),
);

const percentage = new Intl.NumberFormat("fi");

interface FoodCatalogFieldProps {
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
  const proteinOptions = ingredientOptions.filter(([key]) =>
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
              {proteinOptions.map(([key, text]) => (
                <option key={key} value={key}>
                  {text}
                </option>
              ))}
            </select>
          </div>
          <div className="puppy-food-field">
            <label htmlFor={`${id}-excluded`}>Rajaa pois ainesosa</label>
            <select
              id={`${id}-excluded`}
              value=""
              onChange={(event) => {
                if (event.target.value)
                  updateFilters(protein, [
                    ...excluded,
                    event.target.value as FoodIngredient,
                  ]);
              }}
            >
              <option value="">Valitse ainesosa</option>
              {ingredientOptions
                .filter(([key]) => !excluded.includes(key as FoodIngredient))
                .map(([key, text]) => (
                  <option key={key} value={key}>
                    {text}
                  </option>
                ))}
            </select>
          </div>
        </div>
        {excluded.length > 0 && (
          <ul
            className="food-catalog-exclusions"
            aria-label="Pois rajatut ainesosat"
          >
            {excluded.map((ingredient) => (
              <li key={ingredient}>
                <button
                  type="button"
                  aria-label={`Poista rajaus ${FOOD_INGREDIENT_LABELS[ingredient]}`}
                  onClick={() =>
                    updateFilters(
                      protein,
                      excluded.filter((item) => item !== ingredient),
                    )
                  }
                >
                  {FOOD_INGREDIENT_LABELS[ingredient]}{" "}
                  <span aria-hidden="true">×</span>
                </button>
              </li>
            ))}
          </ul>
        )}
        <p role="status" className="site-field-hint">
          {available.length === 0
            ? "Rajauksilla ei löytynyt ruokia. Muuta tai tyhjennä suodattimet."
            : `Ruokalistassa ${available.length} / ${foods.length} tuotetta.`}
        </p>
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
                      .join(", ")}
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
