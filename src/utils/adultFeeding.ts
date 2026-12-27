import type { AdultDogFood } from "@/data/adultDogFoods";

export const ADULT_ENERGY_SOURCE =
  "https://europeanpetfood.org/wp-content/uploads/2025/09/FEDIAF-Nutritional-Guidelines_2025-ONLINE.pdf#page=55";
export const ADULT_ACTIVITIES = {
  low: {
    coefficient: 95,
    label: "Alle tunti päivässä, esimerkiksi hihnalenkit",
  },
  moderate: {
    coefficient: 110,
    label: "1–3 tuntia päivässä, rauhallista liikkumista",
  },
  energetic: {
    coefficient: 125,
    label: "1–3 tuntia päivässä, reipasta liikkumista",
  },
} as const;
export type AdultActivity = keyof typeof ADULT_ACTIVITIES;

export function parseAdultWeight(value: string): number | null {
  const normalized = value.trim().replace(",", ".");
  if (!/^\d+(?:\.\d+)?$/.test(normalized)) return null;
  const weight = Number(normalized);
  return Number.isFinite(weight) && weight >= 0.1 && weight <= 150
    ? weight
    : null;
}

/** Explain the product's labeled size restriction when the dog is outside it. */
export function adultFoodWeightError(weight: number, food: AdultDogFood) {
  const { minimumWeightKg: min, maximumWeightKg: max } = food;
  if (min && max && (weight < min || weight > max)) {
    return `Valitse koirallesi sopiva ruoka. Tämä tuote on tarkoitettu ${min}–${max} kg painaville koirille.`;
  }
  if (min && weight < min) {
    return `Valitse koirallesi sopiva ruoka. Tämä tuote on tarkoitettu vähintään ${min} kg painaville koirille.`;
  }
  if (max && weight > max) {
    return `Valitse koirallesi sopiva ruoka. Tämä tuote on tarkoitettu enintään ${max} kg painaville koirille.`;
  }
  return null;
}

export function adultFoodAmount(
  weight: number,
  food: AdultDogFood,
  method: "manufacturer" | "energy",
  activity: AdultActivity,
  meals: number,
) {
  if (
    !Number.isFinite(weight) ||
    weight < 0.1 ||
    weight > 150 ||
    ![1, 2, 3, 4].includes(meals)
  )
    throw new Error("Tarkista paino (0,1–150 kg) ja aterioiden määrä.");
  const energy = food.energyKcalPerKg;
  if (energy !== undefined && (!Number.isFinite(energy) || energy <= 0))
    throw new Error("Ruoan ilmoitettu energiasisältö puuttuu.");
  const weightError = adultFoodWeightError(weight, food);
  if (weightError) throw new Error(weightError);
  if (!Object.prototype.hasOwnProperty.call(ADULT_ACTIVITIES, activity))
    throw new Error("Valitse aktiivisuus.");
  if (method === "manufacturer") {
    const row = food.feeding.find((row) => row.weightKg === weight);
    if (!row) return null; // Do not invent or interpolate a manufacturer's recommendation.
    return {
      gramsPerDay: row.gramsPerDay,
      gramsPerMeal: row.gramsPerDay / meals,
      kcalPerDay: energy === undefined ? null : (row.gramsPerDay * energy) / 1000,
      coefficient: null,
    };
  }
  if (!energy) throw new Error("Ruoan ilmoitettu energiasisältö puuttuu.");
  const coefficient = ADULT_ACTIVITIES[activity].coefficient;
  const kcalPerDay = coefficient * weight ** 0.75;
  const gramsPerDay = (kcalPerDay * 1000) / energy;
  return {
    gramsPerDay,
    gramsPerMeal: gramsPerDay / meals,
    kcalPerDay,
    coefficient,
  };
}
