import type { ShopItem } from "../domain/economy/types";

/** Katalog obchodu. Ceny 5–100 mincí. Jídlo je spotřební, ostatní se vlastní jednou. */
export const SHOP_ITEMS: ShopItem[] = [
  // jídlo
  { id: "carrot", category: "food", price: 5, nameKey: "item.carrot" },
  { id: "cookie", category: "food", price: 5, nameKey: "item.cookie" },
  { id: "milk", category: "food", price: 6, nameKey: "item.milk" },
  { id: "strawberry", category: "food", price: 8, nameKey: "item.strawberry" },
  { id: "pancake", category: "food", price: 12, nameKey: "item.pancake" },
  { id: "cake", category: "food", price: 20, nameKey: "item.cake" },
  // hračky
  { id: "ball", category: "toys", price: 15, nameKey: "item.ball" },
  { id: "blocks", category: "toys", price: 20, nameKey: "item.blocks" },
  { id: "teddy", category: "toys", price: 25, nameKey: "item.teddy" },
  { id: "kite", category: "toys", price: 30, nameKey: "item.kite" },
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
];
