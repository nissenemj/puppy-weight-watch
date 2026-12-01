import { catalogCalculatorFood } from "@/data/catalogCalculatorFood";
import type { DogFood } from "@/services/dogFoodService";
import acanaPuppyJunior from "@/assets/peten/acana-puppy-junior.webp";
import essentialLarge from "@/assets/peten/essential-beginning-large.webp";
import essentialSmall from "@/assets/peten/essential-beginning-small.webp";
import royalCaninMiniWet from "@/assets/peten/royal-canin-mini-puppy-wet.webp";
import werratonEmoPentu from "@/assets/peten/werraton-emo-pentu.webp";
import { getFeedProduct, petenFoodPackage } from "./feedProducts";

type CatalogFood = Pick<
  DogFood,
  "product_code" | "name" | "manufacturer" | "food_type" | "nutrition_type"
>;

type CatalogMatch = {
  codes: string[];
  catalogName: string;
  manufacturer: string;
  foodType: CatalogFood["food_type"];
  name: string;
  image: string;
  sku: string;
  productPath: string;
};

// Exact catalogue rows and in-stock Peten feed 2969 variants, checked 2026-12-01.
// A master product number can differ from the selected package's SKU (pid).
const matches: CatalogMatch[] = [
  {
    codes: ["ACANA_PUPPY_DRY", "ACANA_PUPPY"],
    catalogName: "Acana Puppy & Junior",
    manufacturer: "Acana",
    foodType: "Kuiva",
    name: "Acana Dog Puppy Junior, 2 kg",
    image: acanaPuppyJunior,
    sku: "113508",
    productPath: "acana-dog-puppy-junior-P113505",
  },
  {
    codes: ["RC_MINI_PUPPY_WET"],
    catalogName: "Royal Canin Mini Puppy (märkäruoka)",
    manufacturer: "Royal Canin",
    foodType: "Märkä",
    name: "Royal Canin Mini Puppy Wet, 12 × 85 g",
    image: royalCaninMiniWet,
    sku: "139342",
    productPath: "royal-canin-mini-puppy-wet-12-x-85-g-P139342",
  },
  {
    codes: ["WER-EP"],
    catalogName: "Emo & Pentu",
    manufacturer: "Werraton",
    foodType: "Kuiva",
    name: "Werraton Emo ja pentu, 4 kg",
    image: werratonEmoPentu,
    sku: "155927",
    productPath: "werraton-emo-ja-pentu-P155927",
  },
  {
    codes: ["ESS_BEGIN_SMALL"],
    catalogName: "ESSENTIAL the BEGINNING",
    manufacturer: "Essential",
    foodType: "Kuiva",
    name: "Essential the Beginning Small Breed, 2,5 kg",
    image: essentialSmall,
    sku: "214106",
    productPath: "essential-the-beginning-small-breed-P214093",
  },
  {
    codes: ["ESS_BEGIN_LARGE"],
    catalogName: "ESSENTIAL the BEGINNING Large Breed",
    manufacturer: "Essential",
    foodType: "Kuiva",
    name: "Essential the Beginning Large Breed, 10 kg",
    image: essentialLarge,
    sku: "214094",
    productPath: "essential-the-beginning-large-breed-10-kg-P214094",
  },
];

export function getCatalogFeedProduct(food: CatalogFood) {
  const calculatorFood = catalogCalculatorFood(food);
  if (calculatorFood) return getFeedProduct(calculatorFood.id);
  if (food.nutrition_type !== "Täysravinto") return undefined;

  const product = matches.find(
    (item) =>
      item.codes.includes(food.product_code) &&
      item.catalogName === food.name &&
      item.manufacturer === food.manufacturer &&
      item.foodType === food.food_type,
  );
  if (!product) return undefined;
  return petenFoodPackage(product.name, product.image, product.sku, product.productPath);
}
