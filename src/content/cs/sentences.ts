import type { SentenceItem } from "../../domain/content/types";

/**
 * Věty pro Údolí vět. Každá věta má obrázek, který ji jednoznačně ilustruje
 * (hlavní podstatné jméno), a rozlišovací obrázky, které k ní nepatří.
 * Doplňování (gap) vynechává vždy slovo z obrázku → zadání je jednoznačné.
 */
const s = (
  id: string,
  text: string,
  level: SentenceItem["level"],
  topics: SentenceItem["topics"],
  image: string,
  distractorImages: string[],
  gap: { index: number; options: string[] },
  altOrders?: string[][],
): SentenceItem => ({
  id,
  kind: "sentence",
  lang: "cs",
  text,
  tokens: text.replace(/[.!?]$/, "").split(" "),
  altOrders,
  level,
  topics,
  image,
  distractorImages,
  gap,
  audioKey: `sentence.${id}`,
});

const BASE_SENTENCES: SentenceItem[] = [
  s("s01", "Pes má míč.", 2, ["animals", "football"], "pes", ["kocka", "konik"], { index: 0, options: ["Pes", "Les", "Nos"] }),
  s("s02", "Kolo jede na kopec.", 2, ["cars"], "kolo", ["auto", "vlak"], { index: 0, options: ["Kolo", "Koza", "Kosa"] }, [["Na", "kopec", "jede", "kolo"]]),
  s("s03", "Sova sedí na stromě.", 3, ["animals", "nature"], "sova", ["kos", "motyl"], { index: 0, options: ["Sova", "Voda", "Vosa"] }, [["Na", "stromě", "sedí", "sova"]]),
  s("s04", "Ryba je ve vodě.", 2, ["animals", "nature"], "ryba", ["zirafa", "kocka"], { index: 0, options: ["Ryba", "Ruka", "Rosa"] }, [["Ve", "vodě", "je", "ryba"]]),
  s("s05", "Koza jí trávu.", 2, ["animals"], "koza", ["lama", "konik"], { index: 0, options: ["Koza", "Kolo", "Kosa"] }),
  s("s06", "Lama má hustou srst.", 3, ["animals"], "lama", ["koza", "pes"], { index: 0, options: ["Lama", "Máma", "Rama"] }),
  s("s07", "Auto jede rychle.", 2, ["cars"], "auto", ["kolo", "vlak"], { index: 0, options: ["Auto", "Bota", "Nota"] }),
  s("s08", "Víla má kouzelnou hůlku.", 3, ["fairytales"], "vila", ["panenka", "drak"], { index: 0, options: ["Víla", "Pila", "Vila"] }),
  s("s09", "Raketa letí k Měsíci.", 3, ["space"], "raketa", ["auto", "vlak"], { index: 0, options: ["Raketa", "Lopata", "Paleta"] }),
  s("s10", "Kočka pije mléko.", 4, ["animals"], "kocka", ["pes", "lev"], { index: 0, options: ["Kočka", "Kočár", "Koza"] }),
  s("s11", "Lev má velkou hřívu.", 4, ["animals"], "lev", ["kocka", "pes"], { index: 0, options: ["Lev", "Les", "Led"] }),
  s("s12", "Drak letí nad lesem.", 3, ["fairytales"], "drak", ["vila", "dinosaurus"], { index: 0, options: ["Drak", "Vlak", "Brak"] }, [["Nad", "lesem", "letí", "drak"]]),
  s("s13", "Na stole leží banán.", 3, ["nature"], "banan", ["malina", "mic"], { index: 3, options: ["banán", "balón", "beran"] }, [["Banán", "leží", "na", "stole"]]),
  s("s14", "Vosa sedí na kytce.", 3, ["animals", "nature"], "vosa", ["motyl", "kos"], { index: 0, options: ["Vosa", "Sova", "Voda"] }, [["Na", "kytce", "sedí", "vosa"]]),
  s("s15", "Motýl má barevná křídla.", 4, ["animals", "nature"], "motyl", ["vosa", "kos"], { index: 0, options: ["Motýl", "Mýdlo", "Motor"] }),
  s("s16", "Vlak jede do města.", 3, ["cars"], "vlak", ["auto", "kolo"], { index: 0, options: ["Vlak", "Drak", "Mrak"] }, [["Do", "města", "jede", "vlak"]]),
  s("s17", "Žirafa má dlouhý krk.", 4, ["animals"], "zirafa", ["lama", "konik"], { index: 0, options: ["Žirafa", "Karafa", "Raketa"] }),
  s("s18", "Koník běží po louce.", 3, ["horses", "animals"], "konik", ["koza", "pes"], { index: 0, options: ["Koník", "Konec", "Kolík"] }, [["Po", "louce", "běží", "koník"]]),
  s("s19", "Panenka má nové šaty.", 4, ["dolls", "fashion"], "panenka", ["koruna", "bota"], { index: 0, options: ["Panenka", "Branka", "Pastelka"] }),
  s("s20", "Míč letí do branky.", 3, ["football"], "mic", ["banan", "koruna"], { index: 0, options: ["Míč", "Meč", "Myš"] }, [["Do", "branky", "letí", "míč"]]),
  s("s21", "Na nebi svítí hvězda.", 4, ["space"], "hvezda", ["mesic", "mic"], { index: 3, options: ["hvězda", "voda", "brázda"] }, [["Hvězda", "svítí", "na", "nebi"]]),
  s("s22", "Dinosaurus je velký.", 3, ["dinosaurs"], "dinosaurus", ["drak", "lev"], { index: 0, options: ["Dinosaurus", "Dinosaury", "Dino"] }),
  s("s23", "Táta má pilu.", 2, ["home"], "pila", ["lopata", "ruka"], { index: 2, options: ["pilu", "vílu", "pivo"] }),
  s("s24", "Na hoře je sníh.", 3, ["nature"], "hora", ["kopec", "les"], { index: 1, options: ["hoře", "kole", "noře"] }, [["Sníh", "je", "na", "hoře"]]),
  s("s25", "Koruna je ze zlata.", 3, ["fairytales"], "koruna", ["bota", "mic"], { index: 0, options: ["Koruna", "Kopuna", "Ruka"] }),
  s("s26", "Bota je na noze.", 2, ["fashion"], "bota", ["saty", "ruka"], { index: 0, options: ["Bota", "Nota", "Voda"] }, [["Na", "noze", "je", "bota"]]),
  s("s27", "Kos zpívá na stromě.", 4, ["animals", "nature"], "kos", ["sova", "motyl"], { index: 0, options: ["Kos", "Nos", "Pes"] }, [["Na", "stromě", "zpívá", "kos"]]),
  s("s28", "Ruka má pět prstů.", 3, ["body"], "ruka", ["nos", "koleno"], { index: 0, options: ["Ruka", "Ryba", "Muka"] }),
  s("s29", "Dům má červenou střechu.", 4, ["home"], "dum", ["strom", "les"], { index: 0, options: ["Dům", "Duch", "Sum"] }),
  s("s30", "Měsíc svítí v noci.", 4, ["space"], "mesic", ["hvezda", "raketa"], { index: 0, options: ["Měsíc", "Město", "Míč"] }, [["V", "noci", "svítí", "měsíc"]]),
];

/** Věty pro úlohu s obrázkem: rozhodující slovo až na konci (viz SentenceItem.pictureText). */
const PICTURE_TEXT: Record<string, string> = {
  s01: "S míčem si hraje pes.",
  s02: "Na kopec jede kolo.",
  s03: "Na stromě sedí sova.",
  s04: "Ve vodě plave ryba.",
  s05: "Trávu jí koza.",
  s06: "Hustou srst má lama.",
  s07: "Rychle jede auto.",
  s08: "Kouzelnou hůlku má víla.",
  s09: "K Měsíci letí raketa.",
  s10: "Mléko pije kočka.",
  s11: "Velkou hřívu má lev.",
  s12: "Nad lesem letí drak.",
  s13: "Na stole leží banán.",
  s14: "Na kytce sedí vosa.",
  s15: "Barevná křídla má motýl.",
  s16: "Do města jede vlak.",
  s17: "Dlouhý krk má žirafa.",
  s18: "Po louce běží koník.",
  s19: "Nové šaty má panenka.",
  s20: "Do branky letí míč.",
  s21: "Na nebi svítí hvězda.",
  s22: "Dlouhý ocas má dinosaurus.",
  s23: "V dílně visí pila.",
  s24: "Až do mraků sahá hora.",
  s25: "Ze zlata je koruna.",
  s26: "Na noze je bota.",
  s27: "Na stromě zpívá kos.",
  s28: "Pět prstů má ruka.",
  s29: "Červenou střechu má dům.",
  s30: "V noci svítí měsíc.",
};

export const CS_SENTENCES: SentenceItem[] = BASE_SENTENCES.map((x) => ({ ...x, pictureText: PICTURE_TEXT[x.id] }));
