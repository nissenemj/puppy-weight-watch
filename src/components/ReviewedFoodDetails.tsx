import { nutrientLabels, type ReviewedFood } from "@/data/reviewedFoods";

const fi = new Intl.NumberFormat("fi-FI", { maximumFractionDigits: 2 });
const dateFormat = new Intl.DateTimeFormat("fi-FI", { timeZone: "UTC" });
const rawGuide =
  "https://www.ruokavirasto.fi/elaimet/rehut/tietoa-rehuista/lemmikkielainten-ruoka/koirien-ja-kissojen-ruoka/raakaruoka/";

export function ReviewedNutrients({ recipe }: { recipe: ReviewedFood }) {
  if (!Object.keys(recipe.analysis).length)
    return (
      <p className="text-sm">Pitoisuudet vaihtelevat pakkausversioittain.</p>
    );
  return (
    <div>
      <p className="mb-2 text-sm">
        Pitoisuudet prosentteina tuotteen painosta sellaisenaan.
      </p>
      <dl className="grid grid-cols-2 gap-x-5 gap-y-1">
        {(Object.keys(nutrientLabels) as (keyof typeof nutrientLabels)[]).map(
          (key) => {
            const value = recipe.analysis[key];
            if (value === undefined) return null;
            return (
              <div
                key={key}
                className="flex flex-wrap justify-between gap-x-2 border-b py-1 text-sm"
              >
                <dt>{nutrientLabels[key]}</dt>
                <dd className="font-medium tabular-nums">
                  {fi.format(value)} %
                </dd>
              </div>
            );
          },
        )}
      </dl>
      {recipe.kcalPer100g != null && (
        <p className="mt-2 text-sm">
          <strong>Energia</strong> {fi.format(recipe.kcalPer100g)} kcal / 100 g
        </p>
      )}
    </div>
  );
}

export function ReviewedFoodDetails({ recipe }: { recipe: ReviewedFood }) {
  return (
    <section
      aria-label="Tarkistetut tuotetiedot"
      className="space-y-4 border-t pt-4 text-sm"
    >
      <div>
        <h3 className="font-semibold">Koostumus</h3>
        <p className="mt-1">{recipe.composition}</p>
      </div>
      <p>
        <strong>Nimetyt eläinproteiinin lähteet</strong>{" "}
        {recipe.proteins.length
          ? recipe.proteins.join(", ")
          : "Eläinlajeja ei ole yksilöity."}
      </p>
      <div>
        <h3 className="font-semibold">Ravintoarvot</h3>
        <ReviewedNutrients recipe={recipe} />
      </div>
      <p>
        <strong>Pakkauskoot</strong> {recipe.packs.join(" · ")}
      </p>
      {recipe.note && <p>{recipe.note}</p>}
      {recipe.foodType === "Raaka" && (
        <p>
          Sulata raakaruoka erillään ihmisten ruoasta ja pese kädet sekä
          välineet käsittelyn jälkeen.{" "}
          <a className="site-link" href={rawGuide}>
            Ruokaviraston käsittelyohje
          </a>
        </p>
      )}
      <div>
        <h3 className="font-semibold">Tuotetietojen lähteet</h3>
        <ul className="my-1 space-y-1">
          {recipe.sources.map((source) => (
            <li key={source.url}>
              <a href={source.url} className="site-link">
                {source.label}
              </a>
            </li>
          ))}
        </ul>
        <p className="text-muted-foreground">
          Tarkistettu{" "}
          <time dateTime={recipe.checked}>
            {dateFormat.format(new Date(recipe.checked))}
          </time>
        </p>
      </div>
    </section>
  );
}
