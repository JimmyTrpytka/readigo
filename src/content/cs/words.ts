import type { WordItem } from "../../domain/content/types";

/**
 * Seed slovní zásoba (čeština).
 *
 * Dělení na slabiky je zapsané RUČNĚ podle školní praxe (ne algoritmem).
 * level 1 = jednoslabičná slova ze známých hlásek (PES, LES)
 * level 2 = dvě otevřené slabiky (KO-LO)
 * level 3 = tři otevřené slabiky (MA-LI-NA)
 * level 4 = zavřené slabiky a souhláskové skupiny (KOČ-KA, HVĚZ-DA)
 *
 * `similar` = vizuálně/zvukově podobná slova pro úlohy „rozliš podobná slova“.
 * Prototyp: obsah není pedagogicky validovaný.
 */
const w = (
  id: string,
  text: string,
  syllables: string[],
  level: 1 | 2 | 3 | 4,
  topics: WordItem["topics"],
  similar: string[] = [],
): WordItem => ({
  id,
  kind: "word",
  lang: "cs",
  text,
  syllables,
  level,
  topics,
  image: id,
  audioKey: `word.${id}`,
  similar,
});

export const CS_WORDS: WordItem[] = [
  // level 1 – jednoslabičná
  w("pes", "pes", ["pes"], 1, ["animals"], ["les", "nos"]),
  w("les", "les", ["les"], 1, ["nature"], ["pes", "lev"]),
  w("nos", "nos", ["nos"], 1, ["body"], ["kos", "pes"]),
  w("kos", "kos", ["kos"], 1, ["animals", "nature"], ["nos", "koza"]),
  w("dum", "dům", ["dům"], 1, ["home"], ["drak"]),
  w("mic", "míč", ["míč"], 1, ["football", "toys"], ["myš"]),
  w("lev", "lev", ["lev"], 1, ["animals"], ["les"]),
  w("drak", "drak", ["drak"], 1, ["fairytales"], ["dům", "vlak"]),
  // level 2 – dvě otevřené slabiky
  w("kolo", "kolo", ["ko", "lo"], 2, ["cars", "football"], ["koza", "kosa"]),
  w("voda", "voda", ["vo", "da"], 2, ["nature"], ["vosa", "bota"]),
  w("ruka", "ruka", ["ru", "ka"], 2, ["body"], ["ryba"]),
  w("lama", "lama", ["la", "ma"], 2, ["animals"], ["máma"]),
  w("sova", "sova", ["so", "va"], 2, ["animals", "nature"], ["voda", "vosa"]),
  w("koza", "koza", ["ko", "za"], 2, ["animals"], ["kolo", "kosa"]),
  w("ryba", "ryba", ["ry", "ba"], 2, ["animals", "nature"], ["ruka"]),
  w("pila", "pila", ["pi", "la"], 2, ["home"], ["víla"]),
  w("bota", "bota", ["bo", "ta"], 2, ["fashion"], ["voda", "nota"]),
  w("vosa", "vosa", ["vo", "sa"], 2, ["animals", "nature"], ["voda", "sova"]),
  w("hora", "hora", ["ho", "ra"], 2, ["nature"], ["kolo"]),
  w("vila", "víla", ["ví", "la"], 2, ["fairytales"], ["pila"]),
  w("auto", "auto", ["au", "to"], 2, ["cars"], ["bota"]),
  w("saty", "šaty", ["ša", "ty"], 2, ["fashion", "dolls"], ["bota"]),
  // level 3 – tři (i čtyři) otevřené slabiky
  w("malina", "malina", ["ma", "li", "na"], 3, ["nature"], ["lama"]),
  w("koleno", "koleno", ["ko", "le", "no"], 3, ["body"], ["kolo"]),
  w("lopata", "lopata", ["lo", "pa", "ta"], 3, ["home", "nature"], ["bota"]),
  w("koruna", "koruna", ["ko", "ru", "na"], 3, ["fairytales"], ["ruka"]),
  w("raketa", "raketa", ["ra", "ke", "ta"], 3, ["space"], ["lopata"]),
  w("zirafa", "žirafa", ["ži", "ra", "fa"], 3, ["animals"], ["raketa"]),
  w("dinosaurus", "dinosaurus", ["di", "no", "sau", "rus"], 3, ["dinosaurs"], []),
  // level 4 – zavřené slabiky, souhláskové skupiny
  w("kopec", "kopec", ["ko", "pec"], 4, ["nature"], ["kolo"]),
  w("konik", "koník", ["ko", "ník"], 4, ["horses", "animals"], ["kolo"]),
  w("motyl", "motýl", ["mo", "týl"], 4, ["animals", "nature"], ["kopec"]),
  w("banan", "banán", ["ba", "nán"], 4, ["nature"], ["bota"]),
  w("mesic", "měsíc", ["mě", "síc"], 4, ["space"], ["míč"]),
  w("kocka", "kočka", ["koč", "ka"], 4, ["animals"], ["koza"]),
  w("panenka", "panenka", ["pa", "nen", "ka"], 4, ["dolls", "toys"], ["branka"]),
  w("branka", "branka", ["bran", "ka"], 4, ["football"], ["panenka"]),
  w("hvezda", "hvězda", ["hvěz", "da"], 4, ["space"], ["voda"]),
  w("strom", "strom", ["strom"], 4, ["nature"], ["dům"]),
  w("vlak", "vlak", ["vlak"], 4, ["cars"], ["drak"]),
];
