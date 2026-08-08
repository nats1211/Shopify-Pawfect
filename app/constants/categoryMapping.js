import { CATEGORY_OPTIONS } from "./productOptions";

const SHOPIFY_TO_ENUM_CATEGORY = {
  // dog_food
  "Dog Food": "dog_food",
  "Presscription Dog Food": "dog_food",
  "Non-Prescription Dog Food": "dog_food",

  //cat_food
  "Cat Food": "cat_food",
  "Presscription Cat Food": "cat_food",
  "Non-Prescription Cat Food": "cat_food",

  // toys
  "Dog Toys": "toys",
  Wands: "toys",
  "Balls & Chasers": "toys",
  "Laser Toys": "toys",
  "Catnip Toys": "toys",

  //Grooiming
  Combs: "grooming",
  Brushes: "grooming",
  Shampoo: "grooming",

  // Beds
  Donuts: "beds",
  "Bolster Beds": "beds",
};

/**
 * @param {string | null | undefined} - shopifyCategoryName
 * @returns {string | null} - matching values from categoryEnum or null
 */

export function mapShopifyCategoryToEnum(shopifyCategoryName) {
  if (!shopifyCategoryName) return null;

  const mapped = SHOPIFY_TO_ENUM_CATEGORY[shopifyCategoryName] ?? null;

  const isValid =
    mapped && CATEGORY_OPTIONS.some((opt) => opt.value === mapped);
  return isValid ? mapped : null;
}
