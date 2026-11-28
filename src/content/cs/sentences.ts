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
  // ---- úroveň 1: jako ve slabikáři – 3 slova, bez diakritiky, slovo z obrázku na konci ----
  s("e01", "To je pes.", 1, ["animals"], "pes", ["kocka", "lev"], { index: 2, options: ["pes", "les", "nos"] }),
  s("e02", "Tady je kolo.", 1, ["cars"], "kolo", ["auto", "vlak"], { index: 2, options: ["kolo", "koza", "kosa"] }),
  s("e03", "To je sova.", 1, ["animals", "nature"], "sova", ["kos", "vosa"], { index: 2, options: ["sova", "voda", "vosa"] }),
  s("e04", "Tam je les.", 1, ["nature"], "les", ["hora", "strom"], { index: 2, options: ["les", "pes", "lev"] }),
  s("e05", "Tady je koza.", 1, ["animals"], "koza", ["lama", "konik"], { index: 2, options: ["koza", "kolo", "kosa"] }),
  s("e06", "To je ryba.", 1, ["animals", "nature"], "ryba", ["kocka", "motyl"], { index: 2, options: ["ryba", "ruka", "rosa"] }),
  s("e07", "Tam je hora.", 1, ["nature"], "hora", ["les", "kopec"], { index: 2, options: ["hora", "nora", "kora"] }),
  s("e08", "To je lama.", 1, ["animals"], "lama", ["koza", "zirafa"], { index: 2, options: ["lama", "lano", "lampa"] }),
  s("e09", "Tady je bota.", 1, ["fashion"], "bota", ["saty", "ruka"], { index: 2, options: ["bota", "nota", "voda"] }),
  s("e10", "To je auto.", 1, ["cars"], "auto", ["kolo", "vlak"], { index: 2, options: ["auto", "vata", "kolo"] }),
  // ---- úroveň 2: krátké věty s „má / vidí / nese“, první čárky a háčky ----
  s("e11", "Máma má kolo.", 2, ["cars", "home"], "kolo", ["auto", "vlak"], { index: 2, options: ["kolo", "koza", "kosa"] }),
  s("e12", "Tom má míč.", 2, ["football"], "mic", ["banan", "koruna"], { index: 2, options: ["míč", "meč", "mák"] }),
  s("e13", "Ema má auto.", 2, ["cars"], "auto", ["kolo", "vlak"], { index: 2, options: ["auto", "kolo", "vata"] }),
  s("e14", "Táta má vlak.", 2, ["cars", "home"], "vlak", ["auto", "kolo"], { index: 2, options: ["vlak", "drak", "mrak"] }),
  s("e15", "Lea má banán.", 2, ["nature"], "banan", ["malina", "mic"], { index: 2, options: ["banán", "balón", "beran"] }),
  s("e16", "Pes má nos.", 2, ["animals", "body"], "nos", ["ruka", "koleno"], { index: 2, options: ["nos", "kos", "les"] }),
  s("e17", "Ota vidí dům.", 2, ["home"], "dum", ["strom", "les"], { index: 2, options: ["dům", "dub", "duch"] }),
  s("e18", "Ema nese šaty.", 2, ["fashion", "dolls"], "saty", ["bota", "panenka"], { index: 2, options: ["šaty", "šály", "šípy"] }),
  s("e19", "Máme velký strom.", 2, ["nature", "home"], "strom", ["les", "hora"], { index: 2, options: ["strom", "stroj", "slon"] }),
  s("e20", "Na nebi je měsíc.", 2, ["space"], "mesic", ["hvezda", "raketa"], { index: 3, options: ["měsíc", "mísa", "mýdlo"] }),
  // ---- úroveň 3–4: delší věty s diakritikou ----
  s("s01", "Pes má míč.", 3, ["animals", "football"], "pes", ["kocka", "konik"], { index: 0, options: ["Pes", "Les", "Nos"] }),
  s("s02", "Kolo jede na kopec.", 3, ["cars"], "kolo", ["auto", "vlak"], { index: 0, options: ["Kolo", "Koza", "Kosa"] }, [["Na", "kopec", "jede", "kolo"]]),
  s("s03", "Sova sedí na stromě.", 4, ["animals", "nature"], "sova", ["kos", "motyl"], { index: 0, options: ["Sova", "Voda", "Vosa"] }, [["Na", "stromě", "sedí", "sova"]]),
  s("s04", "Ryba je ve vodě.", 3, ["animals", "nature"], "ryba", ["zirafa", "kocka"], { index: 0, options: ["Ryba", "Ruka", "Rosa"] }, [["Ve", "vodě", "je", "ryba"]]),
  s("s05", "Koza jí trávu.", 3, ["animals"], "koza", ["lama", "konik"], { index: 0, options: ["Koza", "Kolo", "Kosa"] }),
  s("s06", "Lama má hustou srst.", 4, ["animals"], "lama", ["koza", "pes"], { index: 0, options: ["Lama", "Máma", "Rama"] }),
  s("s07", "Auto jede rychle.", 3, ["cars"], "auto", ["kolo", "vlak"], { index: 0, options: ["Auto", "Bota", "Nota"] }),
  s("s08", "Víla má kouzelnou hůlku.", 4, ["fairytales"], "vila", ["panenka", "drak"], { index: 0, options: ["Víla", "Pila", "Vila"] }),
  s("s09", "Raketa letí k Měsíci.", 4, ["space"], "raketa", ["auto", "vlak"], { index: 0, options: ["Raketa", "Lopata", "Paleta"] }),
  s("s10", "Kočka pije mléko.", 4, ["animals"], "kocka", ["pes", "lev"], { index: 0, options: ["Kočka", "Kočár", "Koza"] }),
  s("s11", "Lev má velkou hřívu.", 4, ["animals"], "lev", ["kocka", "pes"], { index: 0, options: ["Lev", "Les", "Led"] }),
  s("s12", "Drak letí nad lesem.", 4, ["fairytales"], "drak", ["vila", "dinosaurus"], { index: 0, options: ["Drak", "Vlak", "Brak"] }, [["Nad", "lesem", "letí", "drak"]]),
  s("s13", "Na stole leží banán.", 4, ["nature"], "banan", ["malina", "mic"], { index: 3, options: ["banán", "balón", "beran"] }, [["Banán", "leží", "na", "stole"]]),
  s("s14", "Vosa sedí na kytce.", 4, ["animals", "nature"], "vosa", ["motyl", "kos"], { index: 0, options: ["Vosa", "Sova", "Voda"] }, [["Na", "kytce", "sedí", "vosa"]]),
  s("s15", "Motýl má barevná křídla.", 4, ["animals", "nature"], "motyl", ["vosa", "kos"], { index: 0, options: ["Motýl", "Mýdlo", "Motor"] }),
  s("s16", "Vlak jede do města.", 4, ["cars"], "vlak", ["auto", "kolo"], { index: 0, options: ["Vlak", "Drak", "Mrak"] }, [["Do", "města", "jede", "vlak"]]),
  s("s17", "Žirafa má dlouhý krk.", 4, ["animals"], "zirafa", ["lama", "konik"], { index: 0, options: ["Žirafa", "Karafa", "Raketa"] }),
  s("s18", "Koník běží po louce.", 4, ["horses", "animals"], "konik", ["koza", "pes"], { index: 0, options: ["Koník", "Konec", "Kolík"] }, [["Po", "louce", "běží", "koník"]]),
  s("s19", "Panenka má nové šaty.", 4, ["dolls", "fashion"], "panenka", ["koruna", "bota"], { index: 0, options: ["Panenka", "Branka", "Pastelka"] }),
  s("s20", "Míč letí do branky.", 4, ["football"], "mic", ["banan", "koruna"], { index: 0, options: ["Míč", "Meč", "Myš"] }, [["Do", "branky", "letí", "míč"]]),
  s("s21", "Na nebi svítí hvězda.", 4, ["space"], "hvezda", ["mesic", "mic"], { index: 3, options: ["hvězda", "voda", "brázda"] }, [["Hvězda", "svítí", "na", "nebi"]]),
  s("s22", "Dinosaurus je velký.", 4, ["dinosaurs"], "dinosaurus", ["drak", "lev"], { index: 0, options: ["Dinosaurus", "Dinosaury", "Dino"] }),
  s("s23", "Táta má pilu.", 3, ["home"], "pila", ["lopata", "ruka"], { index: 2, options: ["pilu", "vílu", "pivo"] }),
  s("s24", "Na hoře je sníh.", 4, ["nature"], "hora", ["kopec", "les"], { index: 1, options: ["hoře", "kole", "noře"] }, [["Sníh", "je", "na", "hoře"]]),
  s("s25", "Koruna je ze zlata.", 4, ["fairytales"], "koruna", ["bota", "mic"], { index: 0, options: ["Koruna", "Kopuna", "Ruka"] }),
  s("s26", "Bota je na noze.", 3, ["fashion"], "bota", ["saty", "ruka"], { index: 0, options: ["Bota", "Nota", "Voda"] }, [["Na", "noze", "je", "bota"]]),
  s("s27", "Kos zpívá na stromě.", 4, ["animals", "nature"], "kos", ["sova", "motyl"], { index: 0, options: ["Kos", "Nos", "Pes"] }, [["Na", "stromě", "zpívá", "kos"]]),
  s("s28", "Ruka má pět prstů.", 4, ["body"], "ruka", ["nos", "koleno"], { index: 0, options: ["Ruka", "Ryba", "Muka"] }),
  s("s29", "Dům má červenou střechu.", 4, ["home"], "dum", ["strom", "les"], { index: 0, options: ["Dům", "Duch", "Sum"] }),
  s("s30", "Měsíc svítí v noci.", 4, ["space"], "mesic", ["hvezda", "raketa"], { index: 0, options: ["Měsíc", "Město", "Míč"] }, [["V", "noci", "svítí", "měsíc"]]),
];

/**
 * Varianty vět pro úlohu „přečti větu a vyber obrázek“. Rozhodující slovo
 * (slovo z obrázku, v 1. pádě) je jednou na začátku, jindy uprostřed nebo na
 * konci – hra je střídá, aby dítě nemohlo číst jen první nebo poslední slovo.
 */
const V: Record<string, [start: string, middle: string | null, end: string]> = {
  // úroveň 1–2 (krátké věty)
  e01: ["Pes je tady.", "Ten pes je tady.", "To je pes."],
  e02: ["Kolo je tady.", "To kolo je tady.", "Tady je kolo."],
  e03: ["Sova je tady.", "Ta sova je tam.", "To je sova."],
  e04: ["Les je tam.", "Ten les je tam.", "Tam je les."],
  e05: ["Koza je tady.", "Ta koza je tady.", "Tady je koza."],
  e06: ["Ryba je tam.", "Ta ryba je tam.", "To je ryba."],
  e07: ["Hora je tam.", "Ta hora je tam.", "Tam je hora."],
  e08: ["Lama je tady.", "Ta lama je tady.", "To je lama."],
  e09: ["Bota je tady.", "Ta bota je tady.", "Tady je bota."],
  e10: ["Auto je tady.", "To auto je tady.", "To je auto."],
  e11: ["Kolo má máma.", null, "Máma má kolo."],
  e12: ["Míč má Tom.", null, "Tom má míč."],
  e13: ["Auto má Ema.", null, "Ema má auto."],
  e14: ["Vlak má táta.", null, "Táta má vlak."],
  e15: ["Banán má Lea.", null, "Lea má banán."],
  e16: ["Nos má pes.", null, "Pes má nos."],
  e17: ["Dům vidí Ota.", null, "Ota vidí dům."],
  e18: ["Šaty nese Ema.", null, "Ema nese šaty."],
  e19: ["Strom máme velký.", null, "Máme velký strom."],
  e20: ["Měsíc je na nebi.", null, "Na nebi je měsíc."],
  // úroveň 3–4
  s01: ["Pes má míč.", "Malý pes má míč.", "S míčem si hraje pes."],
  s02: ["Kolo jede na kopec.", "Modré kolo jede na kopec.", "Na kopec jede kolo."],
  s03: ["Sova sedí na stromě.", "Malá sova sedí na stromě.", "Na stromě sedí sova."],
  s04: ["Ryba je ve vodě.", "Malá ryba je ve vodě.", "Ve vodě plave ryba."],
  s05: ["Koza jí trávu.", "Bílá koza jí trávu.", "Trávu jí koza."],
  s06: ["Lama má hustou srst.", "Ta lama má hustou srst.", "Hustou srst má lama."],
  s07: ["Auto jede rychle.", "Červené auto jede rychle.", "Rychle jede auto."],
  s08: ["Víla má kouzelnou hůlku.", "Hodná víla má kouzelnou hůlku.", "Kouzelnou hůlku má víla."],
  s09: ["Raketa letí k Měsíci.", "Velká raketa letí k Měsíci.", "K Měsíci letí raketa."],
  s10: ["Kočka pije mléko.", "Malá kočka pije mléko.", "Mléko pije kočka."],
  s11: ["Lev má velkou hřívu.", "Velký lev má hřívu.", "Velkou hřívu má lev."],
  s12: ["Drak letí nad lesem.", "Zelený drak letí nad lesem.", "Nad lesem letí drak."],
  s13: ["Banán leží na stole.", "Žlutý banán leží na stole.", "Na stole leží banán."],
  s14: ["Vosa sedí na kytce.", "Malá vosa sedí na kytce.", "Na kytce sedí vosa."],
  s15: ["Motýl má barevná křídla.", "Pestrý motýl má křídla.", "Barevná křídla má motýl."],
  s16: ["Vlak jede do města.", "Dlouhý vlak jede do města.", "Do města jede vlak."],
  s17: ["Žirafa má dlouhý krk.", "Vysoká žirafa má dlouhý krk.", "Dlouhý krk má žirafa."],
  s18: ["Koník běží po louce.", "Hnědý koník běží po louce.", "Po louce běží koník."],
  s19: ["Panenka má nové šaty.", "Nová panenka má šaty.", "Nové šaty má panenka."],
  s20: ["Míč letí do branky.", "Kulatý míč letí do branky.", "Do branky letí míč."],
  s21: ["Hvězda svítí na nebi.", "Malá hvězda svítí na nebi.", "Na nebi svítí hvězda."],
  s22: ["Dinosaurus je velký.", "Velký dinosaurus má dlouhý ocas.", "Dlouhý ocas má dinosaurus."],
  s23: ["Pila visí v dílně.", "Ostrá pila visí v dílně.", "V dílně visí pila."],
  s24: ["Hora sahá až do mraků.", "Vysoká hora sahá do mraků.", "Až do mraků sahá hora."],
  s25: ["Koruna je ze zlata.", "Ta koruna je ze zlata.", "Ze zlata je koruna."],
  s26: ["Bota je na noze.", "Nová bota je na noze.", "Na noze je bota."],
  s27: ["Kos zpívá na stromě.", "Černý kos zpívá na stromě.", "Na stromě zpívá kos."],
  s28: ["Ruka má pět prstů.", "Moje ruka má pět prstů.", "Pět prstů má ruka."],
  s29: ["Dům má červenou střechu.", "Malý dům má červenou střechu.", "Červenou střechu má dům."],
  s30: ["Měsíc svítí v noci.", "Bílý měsíc svítí v noci.", "V noci svítí měsíc."],
};

export const CS_SENTENCES: SentenceItem[] = BASE_SENTENCES.map((x) => {
  const v = V[x.id];
  return v ? { ...x, pictureVariants: { start: v[0], ...(v[1] ? { middle: v[1] } : {}), end: v[2] } } : x;
});
