import { checkedAt, newPuppyTables } from "./feedingTables";
type FeedingRow = {
  weightKg: string;
  gramsPerDay: readonly (number | null)[];
  upperGrams?: readonly (number | null)[];
  dryGramsWithOnePouch?: readonly (number | null)[];
  sourceNote?: string;
};

export interface PuppyDogFood {
  id: string;
  name: string;
  energyKcalPerKg?: number;
  sourceUrl: string;
  currentWeight?: boolean;
  tableNote?: string;
  chartUrl?: string;
  pouchWeightG?: number;
  dryFoodWithOnePouch?: string;
  sourceLocale: string;
  checkedAt: string;
  ages: readonly string[];
  transition?: { age: string; food: string };
  rows: readonly FeedingRow[];
}

const miniPouchGrams = 85;
const miniWeightNote =
  "Royal Caninin annostaulukossa on tämä paino, mutta tuotekuvauksessa aikuispainoksi ilmoitetaan 4–10 kg. Tarkista ruoan sopivuus omasta pakkauksesta tai valmistajalta.";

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
    id: "royal-canin-mini-puppy-gravy",
    name: "Royal Canin Mini Puppy Gravy, märkäruoka (85 g)",
    sourceUrl: "https://www.royalcanin.com/fi/dogs/products/retail-products/puppy---mini---chunks-in-gravy-1099",
    sourceLocale: "Valmistajan Suomen tuotesivu",
    checkedAt: "2026-12-05",
    pouchWeightG: miniPouchGrams,
    dryFoodWithOnePouch: "Royal Canin Mini Puppy",
    ages: ["2", "3", "4", "5", "6", "7", "8", "9", "10"],
    rows: [
      { weightKg: "2", sourceNote: miniWeightNote, pouches: [2.5, 2.5, 2.5, 2.5, 2.5, 2, 2, 2, 2], dryGramsWithOnePouch: [28, 34, 35, 35, 27, 19, 19, 18, 18] },
      { weightKg: "2,5", sourceNote: miniWeightNote, pouches: [3, 3, 3, 3, 3, 2.5, 2.5, 2.5, 2.5], dryGramsWithOnePouch: [36, 42, 44, 45, 36, 27, 26, 25, 25] },
      { weightKg: "3", sourceNote: miniWeightNote, pouches: [3, 3.5, 3.5, 3.5, 3.5, 3, 2.5, 2.5, 2.5], dryGramsWithOnePouch: [43, 51, 54, 54, 47, 40, 33, 33, 32] },
      { weightKg: "3,5", sourceNote: miniWeightNote, pouches: [3.5, 4, 4, 4, 3.5, 3.5, 3, 3, 3], dryGramsWithOnePouch: [50, 59, 63, 63, 55, 48, 40, 39, 39] },
      { weightKg: "4", pouches: [4, 4.5, 4.5, 4.5, 4, 3.5, 3.5, 3.5, 3], dryGramsWithOnePouch: [58, 68, 72, 72, 63, 55, 46, 46, 45] },
      { weightKg: "5", pouches: [4.5, 5, 5.5, 5.5, 5, 4.5, 4, 4, 4], dryGramsWithOnePouch: [72, 84, 89, 90, 79, 69, 59, 58, 57] },
      { weightKg: "6", pouches: [5, 6, 6, 6, 6, 5.5, 5, 4.5, 4.5], dryGramsWithOnePouch: [82, 98, 104, 106, 104, 92, 80, 69, 68] },
      { weightKg: "7", pouches: [5.5, 6.5, 7, 7, 7, 6, 5.5, 5, 5], dryGramsWithOnePouch: [92, 112, 120, 121, 120, 107, 93, 81, 80] },
      { weightKg: "8", pouches: [6, 7, 7.5, 7.5, 7.5, 7, 6, 5.5, 5.5], dryGramsWithOnePouch: [103, 125, 134, 136, 135, 120, 105, 91, 90] },
      { weightKg: "10", pouches: [7, 8.5, 9, 9, 9, 8, 7.5, 6.5, 6.5], dryGramsWithOnePouch: [126, 151, 162, 165, 164, 147, 129, 113, 112] },
    ].map(({ weightKg, pouches, sourceNote, dryGramsWithOnePouch }) => ({
      weightKg,
      sourceNote,
      dryGramsWithOnePouch,
      gramsPerDay: pouches.map(count => count * miniPouchGrams),
    })),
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
  {
    id: "royal-canin-x-small-puppy-fi",
    name: "Royal Canin X-Small Puppy, kuivaruoka",
    energyKcalPerKg: 4054,
    sourceUrl: "https://www.royalcanin.com/fi/dogs/products/retail-products/puppy---x-small-1002",
    sourceLocale: "Valmistajan Suomen tuotesivu",
    checkedAt: "2026-11-30",
    ages: ["2","3","4","5","6","7","8","9","10","11"],
    transition: { age: "11", food: "X-Small Adult" },
    rows: [
      { weightKg: "1", gramsPerDay: [29,32,33,33,29,24,24,23,23,null] },
      { weightKg: "1,5", gramsPerDay: [39,44,45,44,38,32,32,31,31,null] },
      { weightKg: "2", gramsPerDay: [49,55,56,56,48,40,40,39,39,null] },
      { weightKg: "2,5", gramsPerDay: [57,63,66,66,57,48,47,47,46,null] },
      { weightKg: "3", gramsPerDay: [64,72,75,76,69,62,54,54,53,null] },
      { weightKg: "3,5", gramsPerDay: [71,80,84,84,77,69,61,60,60,null] },
      { weightKg: "4", gramsPerDay: [79,89,93,93,85,76,67,67,66,null] },
    ],
  },
  {
    id: "royal-canin-giant-puppy-fi",
    name: "Royal Canin Giant Puppy, kuivaruoka",
    energyKcalPerKg: 3812,
    sourceUrl: "https://www.royalcanin.com/fi/dogs/products/retail-products/puppy---giant-3030",
    sourceLocale: "Valmistajan Suomen tuotesivu",
    checkedAt: "2026-11-30",
    ages: ["2","3","4","5","6","7","8","9"],
    transition: { age: "9", food: "Giant Junior" },
    rows: [
      { weightKg: "45", gramsPerDay: [311,409,452,537,611,613,609,null] },
      { weightKg: "50", gramsPerDay: [365,454,495,584,662,664,662,null] },
      { weightKg: "55", gramsPerDay: [382,482,528,623,709,713,712,null] },
      { weightKg: "60", gramsPerDay: [397,508,560,662,754,761,760,null] },
      { weightKg: "65", gramsPerDay: [410,539,594,703,800,808,807,null] },
      { weightKg: "70", gramsPerDay: [420,555,619,737,840,852,854,null] },
      { weightKg: "75", gramsPerDay: [442,584,651,776,885,898,900,null] },
      { weightKg: "80", gramsPerDay: [449,604,672,810,923,940,944,null] },
      { weightKg: "85", gramsPerDay: [470,632,703,848,966,984,988,null] },
      { weightKg: "90", gramsPerDay: [491,660,734,885,1008,1027,1031,null] },
      { weightKg: "95", gramsPerDay: [511,688,765,922,1050,1069,1074,null] },
      { weightKg: "100", gramsPerDay: [531,714,795,958,1091,1111,1116,null] },
    ],
  },
  {
    id: "royal-canin-maxi-puppy-fi",
    name: "Royal Canin Maxi Puppy, kuivaruoka",
    sourceUrl: "https://www.royalcanin.com/fi/dogs/products/retail-products/puppy---maxi-3006",
    sourceLocale: "Valmistajan Suomen tuotesivu",
    checkedAt: "2026-11-30",
    ages: ["2","3","4","5","6","7","8","9","10","11","12","13","15","16"],
    transition: { age: "16", food: "Maxi Adult" },
    rows: [
      { weightKg: "26", gramsPerDay: [268,331,359,386,410,408,379,353,323,294,292,290,289,null] },
      { weightKg: "28", gramsPerDay: [273,339,369,402,433,432,402,374,341,310,308,307,306,null] },
      { weightKg: "30", gramsPerDay: [277,348,379,419,455,456,424,396,360,327,325,324,322,null] },
      // The 12-month value is pending manufacturer confirmation.
      { weightKg: "32", gramsPerDay: [282,357,389,435,478,478,445,415,379,344,null,340,338,null] },
      { weightKg: "34", gramsPerDay: [287,365,400,452,500,501,466,435,397,361,359,356,354,null] },
      { weightKg: "35", gramsPerDay: [289,370,405,460,511,512,477,445,407,370,367,365,362,null] },
      { weightKg: "36", gramsPerDay: [292,374,410,468,522,523,490,459,427,400,375,373,369,null] },
      { weightKg: "38", gramsPerDay: [297,383,420,484,543,544,511,478,445,418,391,389,385,null] },
      { weightKg: "40", gramsPerDay: [302,391,430,501,564,566,531,497,463,435,407,404,400,null] },
      { weightKg: "42", gramsPerDay: [306,400,441,517,585,587,582,543,507,464,423,420,416,null] },
      { weightKg: "44", gramsPerDay: [311,408,451,534,606,608,604,563,526,481,439,436,431,null] },
    ],
  },
  ...newPuppyTables.map((table) => ({ ...table, checkedAt })),
];
