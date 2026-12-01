import { catalogDiet, dietLabels, type CatalogDiet } from "@/data/catalogDiet";
import type { DogFood } from "@/services/dogFoodService";

export function CatalogDietSummary({ food }: { food: DogFood }) {
  const claims = catalogDiet(food);
  return (
    <dl className="grid grid-cols-3 gap-2 text-center">
      {(Object.keys(dietLabels) as CatalogDiet[]).map(key => (
        <div key={key}>
          <dt className="text-sm font-medium">{dietLabels[key]}</dt>
          <dd className={claims[key] ? "text-sm text-green-700" : "text-xs text-muted-foreground"}>
            {claims[key] ? "Kyllä" : food.review?.[key] === false ? "Ei" : "Ei vahvistettu"}
          </dd>
        </div>
      ))}
    </dl>
  );
}
