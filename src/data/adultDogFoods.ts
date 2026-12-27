import { checkedAt, newAdultTables } from "./feedingTables";
export interface AdultFeedingBand {
  minKg: number;
  maxKg: number;
  full: readonly [number, number];
  half: readonly [number, number];
  quarter: readonly [number, number];
}

export interface AdultDogFood {
  id: string;
  name: string;
  lifeStage: "adult";
  nutritionType: "complete";
  energyKcalPerKg?: number;
  idealWeight?: boolean;
  sourceUrl: string;
  sourceLocale: string;
  checkedAt: string;
  minimumWeightKg?: number;
  maximumWeightKg?: number;
  tableNote?: string;
  feedingBands?: readonly AdultFeedingBand[];
  feeding: ReadonlyArray<{ weightKg: number; gramsPerDay: number }>;
}

// Source and check date are recorded separately for each recipe.
export const ADULT_DOG_FOODS: readonly AdultDogFood[] = [
  {
    id: "hauhau-kana-riisi-kaura-adult-fi",
    name: "Hau-Hau Champion Kanaa, riisiä & kauraa, aikuisille",
    lifeStage: "adult",
    nutritionType: "complete",
    energyKcalPerKg: 3800,
    sourceUrl:
      "https://hauhau.fi/products/kanaa-riisia-ja-kauraa-kotimainen-koiran-kuivaruoka",
    sourceLocale: "Suomi",
    checkedAt: "2026-11-15",
    feeding: [
      [5, 100],
      [10, 150],
      [15, 190],
      [20, 230],
      [25, 270],
      [30, 310],
      [40, 380],
      [50, 440],
      [60, 510],
      [70, 570],
      [80, 620],
    ].map(([weightKg, gramsPerDay]) => ({ weightKg, gramsPerDay })),
  },
  {
    id: "hauhau-kana-riisi-kaura-large-fi",
    name: "Hau-Hau Champion Kanaa, riisiä & kauraa, suurille koirille",
    lifeStage: "adult",
    nutritionType: "complete",
    energyKcalPerKg: 3820,
    sourceUrl:
      "https://hauhau.fi/products/kanaa-riisia-ja-kauraa-kotimainen-kuivaruoka-suurille-koirille",
    sourceLocale: "Suomi",
    checkedAt: "2026-11-15",
    feeding: [
      [30, 320],
      [40, 390],
      [50, 450],
      [60, 520],
      [70, 580],
      [80, 640],
      [90, 690],
    ].map(([weightKg, gramsPerDay]) => ({ weightKg, gramsPerDay })),
  },
  {
    id: "brit-care-hypoallergenic-adult-large-en",
    minimumWeightKg: 25,
    name: "Brit Care Dog Hypoallergenic Adult Large Breed",
    lifeStage: "adult",
    nutritionType: "complete",
    energyKcalPerKg: 3690,
    sourceUrl:
      "https://brit.pet/en/products/brit-care-dog-hypoallergenic-adult-large-breed",
    sourceLocale: "Valmistajan englanninkielinen tuotesivu",
    checkedAt: "2026-11-15",
    feeding: [
      [25, 260],
      [30, 300],
      [40, 370],
      [50, 430],
      [60, 500],
      [70, 560],
      [80, 620],
      [90, 680],
    ].map(([weightKg, gramsPerDay]) => ({ weightKg, gramsPerDay })),
  },
  {
    id: "hauhau-kana-riisi-kaura-small-fi",
    name: "Hau-Hau Champion Kanaa, riisiä ja kauraa, pienille koirille",
    lifeStage: "adult",
    nutritionType: "complete",
    energyKcalPerKg: 3890,
    maximumWeightKg: 10,
    sourceUrl:
      "https://hauhau.fi/products/kanaa-riisia-ja-kauraa-kotimainen-kuivaruoka-pienille-koirille",
    sourceLocale: "Valmistajan Suomen tuotesivu",
    checkedAt: "2026-11-28",
    feeding: [
      [2, 30],
      [4, 60],
      [6, 90],
      [8, 110],
      [10, 140],
    ].map(([weightKg, gramsPerDay]) => ({ weightKg, gramsPerDay })),
  },
  {
    id: "hauhau-lammas-riisi-kaura-adult-fi",
    name: "Hau-Hau Champion Lammasta, riisiä ja kauraa, aikuisille",
    lifeStage: "adult",
    nutritionType: "complete",
    energyKcalPerKg: 3500,
    sourceUrl:
      "https://hauhau.fi/products/lammasta-riisia-ja-kauraa-kotimainen-koiran-kuivaruoka",
    sourceLocale: "Valmistajan Suomen tuotesivu",
    checkedAt: "2026-11-28",
    feeding: [
      [5, 100],
      [10, 150],
      [15, 200],
      [20, 240],
      [25, 280],
      [30, 320],
      [40, 390],
      [50, 460],
      [60, 520],
      [70, 590],
      [80, 640],
    ].map(([weightKg, gramsPerDay]) => ({ weightKg, gramsPerDay })),
  },
  {
    id: "brit-premium-by-nature-adult-s-en",
    name: "Brit Premium by Nature Adult S, kana",
    lifeStage: "adult",
    nutritionType: "complete",
    energyKcalPerKg: 3820,
    maximumWeightKg: 10,
    sourceUrl: "https://brit.pet/en/products/brit-premium-by-nature-adult-s",
    sourceLocale: "Valmistajan englanninkielinen tuotesivu",
    checkedAt: "2026-11-28",
    feeding: [
      [1, 20],
      [3, 45],
      [5, 70],
      [7, 85],
      [10, 120],
    ].map(([weightKg, gramsPerDay]) => ({ weightKg, gramsPerDay })),
  },
  {
    id: "royal-canin-mini-adult-fi",
    name: "Royal Canin Mini Adult, kuivaruoka",
    lifeStage: "adult",
    nutritionType: "complete",
    energyKcalPerKg: 3890,
    maximumWeightKg: 10,
    tableNote: "Valmistajan kohtalaisen aktiivisuuden sarake, pelkkä kuivaruoka.",
    sourceUrl: "https://www.royalcanin.com/fi/dogs/products/retail-products/mini-adult-3001",
    sourceLocale: "Valmistajan Suomen tuotesivu",
    checkedAt: "2026-11-30",
    feeding: [[2,48],[4,80],[6,108],[8,135],[10,159]].map(([weightKg, gramsPerDay]) => ({ weightKg, gramsPerDay })),
  },
  {
    id: "primadog-adult-fi",
    name: "PrimaDog Adult Kana & Peruna, kuivaruoka",
    lifeStage: "adult",
    nutritionType: "complete",
    energyKcalPerKg: 3750,
    sourceUrl: "https://primadog.fi/products/vehnaton-kana-peruna-kuivaruoka-aikuisille-koirille",
    sourceLocale: "Valmistajan Suomen tuotesivu",
    checkedAt: "2026-11-30",
    feeding: [[5,80],[10,125],[15,170],[20,210],[25,250],[30,290],[40,350],[50,420],[60,480],[70,540],[80,600]].map(([weightKg, gramsPerDay]) => ({ weightKg, gramsPerDay })),
  },
  {
    id: "brit-premium-beef-with-tripe",
    name: "Brit Premium by Nature Beef with Tripe, 400 g",
    lifeStage: "adult",
    nutritionType: "complete",
    energyKcalPerKg: 1065,
    sourceUrl: "https://brit-petfood.com/en/products/dogs/330398-brit-premium-by-nature-beef-with-tripe",
    sourceLocale: "Valmistajan englanninkielinen tuotesivu",
    checkedAt: "2026-12-02",
    feeding: [],
    feedingBands: [
      { minKg: 1, maxKg: 10, full: [100, 500], half: [50, 250], quarter: [25, 125] },
      { minKg: 10, maxKg: 25, full: [500, 1000], half: [250, 500], quarter: [125, 250] },
      { minKg: 25, maxKg: 50, full: [1000, 1650], half: [500, 825], quarter: [250, 415] },
      { minKg: 50, maxKg: 70, full: [1650, 2100], half: [825, 1050], quarter: [415, 525] },
    ],
  },
  ...newAdultTables.map((table): AdultDogFood => ({
    ...table,
    lifeStage: "adult",
    nutritionType: "complete",
    checkedAt,
    feeding: table.feeding.map(([weightKg, gramsPerDay]) => ({ weightKg, gramsPerDay })),
  })),
];
