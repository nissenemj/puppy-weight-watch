import { X } from "lucide-react";
import {
  DOG_FOOD_INGREDIENTS,
  FOOD_INGREDIENT_LABELS,
  type FoodIngredient,
} from "@/data/dogFoodIngredients";
import type { FoodCatalog } from "./useFoodCatalog";

type Props = {
  catalog: FoodCatalog;
  removeProtein: () => void;
  removeIngredient: (key: FoodIngredient) => void;
  reset: () => void;
};

export function FoodFilterSummary({
  catalog,
  removeProtein,
  removeIngredient,
  reset,
}: Props) {
  const { available, foods, omitted, protein, excluded, empty } = catalog;
  const present = omitted.filter((item) => item.reason === "present").length;
  const unknown = omitted.filter((item) => item.reason === "unknown").length;
  const otherProtein = omitted.length - present - unknown;
  const chips = [
    ...(protein
      ? [
          {
            id: "protein",
            prefix: "Proteiini",
            label: FOOD_INGREDIENT_LABELS[protein],
            remove: removeProtein,
          },
        ]
      : []),
    ...excluded.map((key) => ({
      id: key,
      prefix: "Pois",
      label: FOOD_INGREDIENT_LABELS[key],
      remove: () => removeIngredient(key),
    })),
  ];

  return (
    <div className="food-filter-summary">
      <div
        className="food-filter-chips"
        role="group"
        aria-label="Valitut rajaukset"
      >
        {chips.map((chip) => (
          <button
            type="button"
            key={chip.id}
            className="food-filter-chip"
            aria-label={`Poista ${chip.id === "protein" ? "proteiinirajaus" : "rajaus"} ${chip.label}`}
            onClick={(event) => {
              const button = event.currentTarget;
              if (chips.length > 1) {
                const next =
                  button.nextElementSibling ?? button.previousElementSibling;
                if (next instanceof HTMLElement) next.focus();
                chip.remove();
              } else {
                reset();
              }
            }}
          >
            <span>
              {chip.prefix} · <strong>{chip.label}</strong>
            </span>
            <X size={16} aria-hidden="true" />
          </button>
        ))}
      </div>
      <button type="button" className="food-catalog-reset" onClick={reset}>
        Tyhjennä suodattimet
      </button>
      <div
        className={`food-filter-count${empty ? " is-empty" : ""}`}
        role="status"
        aria-atomic="true"
      >
        <strong>
          {empty
            ? `Ei varmistettuja osumia (0\u00a0/\u00a0${foods.length})`
            : `Ruokalistassa ${available.length} / ${foods.length} tuotetta.`}
        </strong>
        {empty && <p>Näillä valinnoilla ei löydy laskuriruokaa.</p>}
        {otherProtein > 0 && (
          <p>
            {otherProtein} tuotteessa ei mainita valittua proteiininlähdettä.
          </p>
        )}
        {present > 0 && (
          <p>{present} tuotteessa on vähintään yksi pois rajattu ainesosa.</p>
        )}
        {unknown > 0 && (
          <p>{unknown} tuotteen tiedot eivät riitä rajauksen varmistamiseen.</p>
        )}
      </div>
      {omitted.length > 0 && (
        <details className="food-catalog-details food-filter-reasons">
          <summary>Miksi ruokia jäi pois? ({omitted.length})</summary>
          <ul>
            {omitted.map(({ food, reason, ingredients }) => {
              const recipe = DOG_FOOD_INGREDIENTS[food.id];
              const names = ingredients
                .map((key) =>
                  FOOD_INGREDIENT_LABELS[key].toLocaleLowerCase("fi"),
                )
                .join(", ");
              return (
                <li key={food.id}>
                  <strong>{food.name}</strong>
                  {!recipe ? (
                    <p>Koostumustiedot puuttuvat.</p>
                  ) : reason === "protein" ? (
                    <p>Valittua proteiininlähdettä ei mainita.</p>
                  ) : (
                    <>
                      <p>
                        {reason === "present"
                          ? "Mukana ainesosissa"
                          : "Poissulku vahvistamatta"}{" "}
                        · {names}.
                      </p>
                      {recipe.note && <p>{recipe.note}</p>}
                    </>
                  )}
                </li>
              );
            })}
          </ul>
        </details>
      )}
    </div>
  );
}
