type FeedingRow = { weightKg: string; gramsPerDay: readonly (number | null)[] };

export interface PuppyDogFood {
  id: string;
  name: string;
  energyKcalPerKg?: number;
  sourceUrl: string;
  chartUrl?: string;
  sourceLocale: string;
  checkedAt: string;
  ages: readonly string[];
  rows: readonly FeedingRow[];
}

export const PUPPY_DOG_FOODS: readonly PuppyDogFood[] = [
  {
    id: "hau-hau-puppy",
    name: "Hau-Hau Champion Pennuille ja emoille, kanaa, riisiä ja kauraa",
    energyKcalPerKg: 4120,
    sourceUrl:
      "https://hauhau.fi/products/kanaa-riisia-ja-kauraa-kotimainen-koiranpennun-kuivaruoka",
    chartUrl:
      "https://hauhau.fi/cdn/shop/files/5238-5239-hau-hau-champion-nokian-nappulatehtaan-pennuille-ja-emoille-kanaa-riisia-ja-kauraa-kotimainen-koiranpennun-kuivaruoka-3_1200x.jpg?v=1776427963",
    sourceLocale: "Suomen tuotesivun pakkauskuva",
    checkedAt: "2026-11-15",
    ages: ["1–2", "3–4", "5–6", "7–12"],
    rows: [
      { weightKg: "5", gramsPerDay: [70, 90, 90, 80] },
      { weightKg: "10", gramsPerDay: [100, 140, 140, 130] },
      { weightKg: "15", gramsPerDay: [130, 170, 190, 190] },
      { weightKg: "20", gramsPerDay: [160, 200, 230, 220] },
      { weightKg: "25", gramsPerDay: [160, 240, 270, 260] },
      { weightKg: "30", gramsPerDay: [180, 260, 300, 300] },
      { weightKg: "40", gramsPerDay: [190, 280, 360, 370] },
      { weightKg: "50", gramsPerDay: [220, 290, 400, 430] },
      { weightKg: "60", gramsPerDay: [250, 330, 490, 490] },
    ],
  },
  {
    id: "brit-care-hypoallergenic-puppy",
    name: "Brit Care Dog Hypoallergenic Puppy, lammas ja riisi",
    sourceUrl:
      "https://brit.pet/en/products/brit-care-dog-hypoallergenic-puppy",
    sourceLocale: "Valmistajan englanninkielinen tuotesivu",
    checkedAt: "2026-11-15",
    ages: ["1–3", "3–4", "4–6", "6–12"],
    rows: [
      { weightKg: "5", gramsPerDay: [50, 75, 75, 70] },
      { weightKg: "10", gramsPerDay: [85, 120, 130, 120] },
      { weightKg: "15", gramsPerDay: [115, 160, 175, 170] },
      { weightKg: "20", gramsPerDay: [140, 180, 220, 210] },
      { weightKg: "25", gramsPerDay: [150, null, null, null] },
      { weightKg: "30", gramsPerDay: [170, null, null, null] },
      { weightKg: "40", gramsPerDay: [180, null, null, null] },
      { weightKg: "50", gramsPerDay: [210, null, null, null] },
      { weightKg: "60", gramsPerDay: [240, null, null, null] },
      { weightKg: "70", gramsPerDay: [260, null, null, null] },
      { weightKg: "80", gramsPerDay: [280, null, null, null] },
      { weightKg: "yli 90", gramsPerDay: [310, null, null, null] },
    ],
  },
  {
    id: "royal-canin-labrador-puppy",
    name: "Royal Canin Labrador Retriever Puppy",
    sourceUrl:
      "https://www.royalcanin.com/fi/dogs/products/retail-products/labrador-retriever-puppy-2491",
    sourceLocale: "Valmistajan Suomen tuotesivu",
    checkedAt: "2026-11-15",
    ages: ["2", "3", "4", "6", "8", "10", "12", "14"],
    rows: [
      { weightKg: "26", gramsPerDay: [214, 265, 287, 328, 303, 290, 292, 289] },
      { weightKg: "32", gramsPerDay: [226, 285, 312, 382, 356, 341, 342, 338] },
      { weightKg: "40", gramsPerDay: [241, 313, 344, 452, 425, 417, 407, 400] },
    ],
  },
  {
    id: "royal-canin-mini-puppy-fi",
    name: "Royal Canin Mini Puppy, kuivaruoka",
    energyKcalPerKg: 4072,
    sourceUrl:
      "https://www.royalcanin.com/fi/dogs/products/retail-products/puppy---mini-3000",
    sourceLocale: "Valmistajan Suomen tuotesivu",
    checkedAt: "2026-11-28",
    ages: ["2", "3", "4", "5", "6", "7", "8", "9", "10"],
    rows: [
      { weightKg: "2", gramsPerDay: [49, 54, 56, 55, 48, 40, 40, 39, 39] },
      { weightKg: "2,5", gramsPerDay: [56, 63, 65, 65, 57, 48, 47, 47, 46] },
      { weightKg: "3", gramsPerDay: [64, 72, 75, 75, 68, 61, 54, 54, 53] },
      { weightKg: "3,5", gramsPerDay: [71, 80, 84, 84, 76, 68, 60, 60, 59] },
      { weightKg: "4", gramsPerDay: [78, 88, 92, 93, 84, 76, 67, 66, 66] },
      { weightKg: "5", gramsPerDay: [93, 105, 110, 110, 100, 90, 79, 79, 78] },
      {
        weightKg: "6",
        gramsPerDay: [103, 119, 125, 126, 125, 113, 101, 90, 89],
      },
      {
        weightKg: "7",
        gramsPerDay: [113, 133, 141, 142, 141, 127, 114, 102, 100],
      },
      {
        weightKg: "8",
        gramsPerDay: [124, 146, 155, 157, 156, 141, 126, 112, 111],
      },
      {
        weightKg: "10",
        gramsPerDay: [146, 172, 183, 186, 185, 167, 150, 134, 133],
      },
    ],
  },
  {
    id: "royal-canin-medium-puppy-fi",
    name: "Royal Canin Medium Puppy, kuivaruoka",
    energyKcalPerKg: 4102,
    sourceUrl:
      "https://www.royalcanin.com/fi/dogs/products/retail-products/puppy---medium-3003",
    sourceLocale: "Valmistajan Suomen tuotesivu",
    checkedAt: "2026-11-28",
    ages: ["2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"],
    rows: [
      {
        weightKg: "11",
        gramsPerDay: [155, 182, 194, 198, 197, 178, 159, 142, 141, 140, null],
      },
      {
        weightKg: "12",
        gramsPerDay: [165, 194, 207, 211, 210, 190, 170, 152, 151, 149, null],
      },
      {
        weightKg: "14",
        gramsPerDay: [184, 217, 232, 237, 236, 219, 204, 187, 170, 168, null],
      },
      {
        weightKg: "15",
        gramsPerDay: [194, 228, 245, 250, 249, 232, 215, 197, 179, 177, 177],
      },
      {
        weightKg: "16",
        gramsPerDay: [202, 239, 257, 262, 262, 243, 226, 207, 188, 186, 185],
      },
      {
        weightKg: "18",
        gramsPerDay: [218, 260, 279, 286, 286, 266, 247, 226, 206, 203, 202],
      },
      {
        weightKg: "20",
        gramsPerDay: [233, 281, 302, 310, 310, 289, 269, 246, 223, 221, 219],
      },
      {
        weightKg: "22",
        gramsPerDay: [238, 289, 312, 325, 333, 330, 299, 269, 240, 238, 236],
      },
      {
        weightKg: "24",
        gramsPerDay: [242, 297, 321, 340, 355, 353, 320, 287, 256, 254, 253],
      },
      {
        weightKg: "25",
        gramsPerDay: [244, 301, 326, 348, 367, 365, 331, 297, 265, 263, 261],
      },
    ],
  },
  {
    id: "brit-care-hypoallergenic-junior-large",
    name: "Brit Care Dog Hypoallergenic Junior Large Breed, lammas ja riisi",
    energyKcalPerKg: 3850,
    sourceUrl:
      "https://brit-petfood.es/producto/brit-care-dog-hypoallergenic-junior-large-breed/",
    sourceLocale: "Britin Espanjan tuotesivu",
    checkedAt: "2026-11-28",
    ages: ["3–4", "4–6", "6–12", "12–18", "18–24", "24–30"],
    rows: [
      { weightKg: "25", gramsPerDay: [240, 270, 260, 250, 250, null] },
      { weightKg: "30", gramsPerDay: [260, 300, 310, 300, 290, null] },
      { weightKg: "40", gramsPerDay: [280, 370, 380, 370, 360, null] },
      { weightKg: "50", gramsPerDay: [300, 410, 450, 440, 420, 420] },
      { weightKg: "60", gramsPerDay: [340, 510, 510, 500, 500, 480] },
      { weightKg: "70", gramsPerDay: [350, 550, 580, 570, 570, 540] },
      { weightKg: "80", gramsPerDay: [400, 610, 640, 640, 620, 600] },
      { weightKg: "yli 90", gramsPerDay: [410, 670, 690, 690, 680, 650] },
    ],
  },
];
