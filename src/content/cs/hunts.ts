import type { HuntSet } from "../../domain/content/types";

/**
 * Úloha „Najdi všechna slova“: dítě v mřížce slov najde ta, která patří
 * k tématu (fotbal, zvířata…) nebo obsahují určité písmeno (CH, X, Y…).
 * Každá úloha si z cílových slov a rozlišovačů vylosuje jinou sestavu,
 * takže se úlohy neopakují.
 *
 * Pravidla obsahu (hlídá validace):
 * - téma: cílová slova jednoho tématu nesmí být v jiném tématu (rozlišovače
 *   se berou z ostatních témat, takže by mohla být nejednoznačná);
 * - písmeno: cílová slova písmeno obsahují, rozlišovače (`others`) ne.
 */
export const CS_HUNTS: HuntSet[] = [
  // ---------- témata (úroveň 2–4) ----------
  { id: "t-football", kind: "topic", label: "Fotbal", icon: "mic", level: 2, targets: ["míč", "gól", "branka", "dres", "hráč", "kopačky", "hřiště"] },
  { id: "t-animals", kind: "topic", label: "Zvířata", icon: "pes", level: 2, targets: ["pes", "kočka", "koza", "lev", "sova", "ryba", "lama", "kos"] },
  { id: "t-food", kind: "topic", label: "Jídlo", icon: "banan", level: 2, targets: ["banán", "rohlík", "sýr", "mléko", "jablko", "polévka", "malina", "chleba"] },
  { id: "t-clothes", kind: "topic", label: "Oblečení", icon: "saty", level: 2, targets: ["šaty", "bota", "čepice", "tričko", "kabát", "sukně", "ponožky"] },
  { id: "t-transport", kind: "topic", label: "Doprava", icon: "auto", level: 2, targets: ["auto", "vlak", "kolo", "bus", "loď", "letadlo", "tramvaj"] },
  { id: "t-body", kind: "topic", label: "Tělo", icon: "ruka", level: 3, targets: ["ruka", "noha", "nos", "oko", "ucho", "hlava", "koleno", "pusa"] },
  { id: "t-forest", kind: "topic", label: "V lese", icon: "les", level: 3, targets: ["strom", "houba", "šiška", "mech", "liška", "jelen", "veverka"] },
  { id: "t-home", kind: "topic", label: "Doma", icon: "dum", level: 3, targets: ["stůl", "židle", "postel", "okno", "dveře", "lampa", "skříň"] },
  { id: "t-space", kind: "topic", label: "Vesmír", icon: "raketa", level: 4, targets: ["raketa", "hvězda", "měsíc", "planeta", "slunce", "kometa"] },

  // ---------- písmena (bonusové mise) ----------
  {
    id: "g-ch",
    kind: "grapheme",
    label: "CH",
    grapheme: "ch",
    level: 2,
    targets: ["chata", "chleba", "mucha", "ucho", "střecha", "chobot", "hrách", "duch", "chodník", "kuchař"],
    others: ["kos", "lama", "sova", "hora", "koza", "kolo", "pes", "voda", "nos", "lev"],
  },
  {
    id: "g-x",
    kind: "grapheme",
    label: "X",
    grapheme: "x",
    level: 2,
    targets: ["taxi", "box", "xylofon", "saxofon", "mixér", "Max", "Alex", "taxík"],
    others: ["kos", "lama", "sova", "auto", "koza", "vosa", "ruka", "bota", "les", "míč"],
  },
  {
    id: "g-y",
    kind: "grapheme",
    label: "tvrdé Y",
    grapheme: "y|ý",
    level: 3,
    targets: ["ryba", "my", "byt", "mýdlo", "sýr", "pytel", "kytka", "myš", "výr", "dýně"],
    others: ["lipa", "pila", "kino", "liška", "mísa", "víla", "lev", "sova", "kolo", "pes"],
  },
  {
    id: "g-dtn-e",
    kind: "grapheme",
    label: "DĚ TĚ NĚ",
    grapheme: "dě|tě|ně",
    level: 3,
    targets: ["děda", "dělo", "tělo", "těsto", "někdo", "dítě", "kotě", "hnědý"],
    others: ["dub", "tma", "noc", "deka", "teta", "nebe", "doma", "nos"],
  },
  {
    id: "g-dtn-i",
    kind: "grapheme",
    label: "DI TI NI",
    grapheme: "di|ti|ni|dí|tí|ní",
    level: 4,
    targets: ["divadlo", "ticho", "tisk", "nic", "nikdo", "niť", "dívka", "děti"],
    others: ["dým", "tygr", "týden", "dům", "tráva", "noha", "dub", "ryba"],
  },
];
