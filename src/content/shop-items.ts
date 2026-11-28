import type { ShopItem } from "../domain/economy/types";

/** Katalog obchodu. Ceny 5–100 mincí (zvířátka zvlášť, viz domain/pet/collection). Jídlo je spotřební, ostatní se vlastní jednou. */
export const SHOP_ITEMS: ShopItem[] = [
  // jídlo
  { id: "carrot", category: "food", price: 5, nameKey: "item.carrot" },
  { id: "cookie", category: "food", price: 5, nameKey: "item.cookie" },
  { id: "milk", category: "food", price: 6, nameKey: "item.milk" },
  { id: "strawberry", category: "food", price: 8, nameKey: "item.strawberry" },
  { id: "pancake", category: "food", price: 12, nameKey: "item.pancake" },
  { id: "cake", category: "food", price: 20, nameKey: "item.cake" },
  { id: "apple", category: "food", price: 5, nameKey: "item.apple" },
  { id: "watermelon", category: "food", price: 10, nameKey: "item.watermelon" },
  { id: "icecream", category: "food", price: 15, nameKey: "item.icecream" },
  // hračky
  { id: "ball", category: "toys", price: 15, nameKey: "item.ball" },
  { id: "blocks", category: "toys", price: 20, nameKey: "item.blocks" },
  { id: "teddy", category: "toys", price: 25, nameKey: "item.teddy" },
  { id: "kite", category: "toys", price: 30, nameKey: "item.kite" },
  { id: "yarn", category: "toys", price: 18, nameKey: "item.yarn" },
  { id: "drum", category: "toys", price: 28, nameKey: "item.drum" },
  { id: "rocket", category: "toys", price: 40, nameKey: "item.rocket" },
  // dekorace (na zeď)
  { id: "painting", category: "decor", price: 25, nameKey: "item.painting", slot: "wall" },
  { id: "garland", category: "decor", price: 35, nameKey: "item.garland", slot: "wall" },
  { id: "clock", category: "decor", price: 40, nameKey: "item.clock", slot: "wall" },
  // nábytek (na podlahu)
  { id: "plant", category: "furniture", price: 20, nameKey: "item.plant", slot: "floor" },
  { id: "rug", category: "furniture", price: 30, nameKey: "item.rug", slot: "rug" },
  { id: "armchair", category: "furniture", price: 45, nameKey: "item.armchair", slot: "floor" },
  { id: "bed", category: "furniture", price: 50, nameKey: "item.bed", slot: "floor" },
  { id: "bookshelf", category: "furniture", price: 60, nameKey: "item.bookshelf", slot: "floor" },
  // zahrada
  { id: "flowers", category: "garden", price: 25, nameKey: "item.flowers", slot: "garden" },
  { id: "fountain", category: "garden", price: 70, nameKey: "item.fountain", slot: "garden" },
  { id: "swing", category: "garden", price: 80, nameKey: "item.swing", slot: "garden" },
  { id: "treehouse", category: "garden", price: 100, nameKey: "item.treehouse", slot: "garden" },
  // oblečení pro mazlíčka
  { id: "bow", category: "clothes", price: 20, nameKey: "item.bow", wear: "head" },
  { id: "scarf", category: "clothes", price: 25, nameKey: "item.scarf", wear: "neck" },
  { id: "hat", category: "clothes", price: 30, nameKey: "item.hat", wear: "head" },
  { id: "glasses", category: "clothes", price: 35, nameKey: "item.glasses", wear: "face" },
  { id: "bowtie", category: "clothes", price: 22, nameKey: "item.bowtie", wear: "neck" },
  { id: "sunglasses", category: "clothes", price: 30, nameKey: "item.sunglasses", wear: "face" },
  { id: "crown", category: "clothes", price: 50, nameKey: "item.crown", wear: "head" },
  // druhá vlna oblečků (kresby v src/art/wearables.tsx)
  { id: "cap", category: "clothes", price: 25, nameKey: "item.cap", wear: "head" },
  { id: "partyhat", category: "clothes", price: 20, nameKey: "item.partyhat", wear: "head" },
  { id: "flowerband", category: "clothes", price: 30, nameKey: "item.flowerband", wear: "head" },
  { id: "tophat", category: "clothes", price: 45, nameKey: "item.tophat", wear: "head" },
  { id: "mustache", category: "clothes", price: 15, nameKey: "item.mustache", wear: "face" },
  { id: "heartglasses", category: "clothes", price: 30, nameKey: "item.heartglasses", wear: "face" },
  { id: "mask", category: "clothes", price: 35, nameKey: "item.mask", wear: "face" },
  { id: "bandana", category: "clothes", price: 20, nameKey: "item.bandana", wear: "neck" },
  { id: "tie", category: "clothes", price: 25, nameKey: "item.tie", wear: "neck" },
  { id: "pearls", category: "clothes", price: 35, nameKey: "item.pearls", wear: "neck" },
  { id: "medal", category: "clothes", price: 40, nameKey: "item.medal", wear: "neck" },
  { id: "tshirt", category: "clothes", price: 30, nameKey: "item.tshirt", wear: "body" },
  { id: "sweater", category: "clothes", price: 35, nameKey: "item.sweater", wear: "body" },
  { id: "tutu", category: "clothes", price: 35, nameKey: "item.tutu", wear: "body" },
  { id: "backpack", category: "clothes", price: 30, nameKey: "item.backpack", wear: "back" },
  { id: "cape", category: "clothes", price: 45, nameKey: "item.cape", wear: "back" },
  { id: "fairywings", category: "clothes", price: 55, nameKey: "item.fairywings", wear: "back" },
];
