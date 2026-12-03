import type { ReadDoSet, RhymeGroup, TruthStatement } from "../../domain/content/types";

/**
 * „Je to pravda?“ – věta k obrázku, dítě odpoví ano/ne. Obrázek ukazuje,
 * o kom/čem věta je; o pravdě rozhoduje až zbytek věty, takže ji dítě musí
 * přečíst celou. Nesmyslné věty („Pes má křídla.“) děti baví.
 * (Nejlehčí výroky „To je pes.“ se navíc tvoří z vět úrovně 1–2: k větě
 * se ukáže buď její obrázek, nebo jiný.)
 */
const tr = (id: string, text: string, image: string, truth: boolean, level: TruthStatement["level"]): TruthStatement => ({
  id,
  text,
  image,
  truth,
  level,
});

export const CS_TRUTHS: TruthStatement[] = [
  // úroveň 2 – krátké
  tr("p01", "Pes má křídla.", "pes", false, 2),
  tr("p02", "Auto má kola.", "auto", true, 2),
  tr("p03", "Míč je kulatý.", "mic", true, 2),
  tr("p04", "Míč je hranatý.", "mic", false, 2),
  tr("p05", "Banán je žlutý.", "banan", true, 2),
  tr("p06", "Banán je modrý.", "banan", false, 2),
  tr("p07", "Sova má křídla.", "sova", true, 2),
  tr("p08", "Kolo má křídla.", "kolo", false, 2),
  tr("p09", "Koza jí trávu.", "koza", true, 2),
  tr("p10", "Ryba umí létat.", "ryba", false, 2),
  // úroveň 3
  tr("p11", "Ryba plave ve vodě.", "ryba", true, 3),
  tr("p12", "Kočka pije mléko.", "kocka", true, 3),
  tr("p13", "Kočka umí číst knihy.", "kocka", false, 3),
  tr("p14", "Žirafa má dlouhý krk.", "zirafa", true, 3),
  tr("p15", "Žirafa má krátký krk.", "zirafa", false, 3),
  tr("p16", "Bota je na noze.", "bota", true, 3),
  tr("p17", "Bota je na hlavě.", "bota", false, 3),
  tr("p18", "Vlak jede po kolejích.", "vlak", true, 3),
  tr("p19", "Strom chodí do školy.", "strom", false, 3),
  tr("p20", "Lev má velkou hřívu.", "lev", true, 3),
  // úroveň 4
  tr("p21", "Raketa letí do vesmíru.", "raketa", true, 4),
  tr("p22", "Vlak letí k Měsíci.", "vlak", false, 4),
  tr("p23", "Lev bydlí v rybníku.", "lev", false, 4),
  tr("p24", "Měsíc svítí v noci.", "mesic", true, 4),
  tr("p25", "Sova jezdí na kole do lesa.", "sova", false, 4),
  tr("p26", "Strom má zelené listy.", "strom", true, 4),
  tr("p27", "Pes má čtyři nohy.", "pes", true, 4),
  tr("p28", "Auto plave v moři.", "auto", false, 4),
];

/**
 * „Přečti a udělej“ – pokyn („Dej medvídka na postel.“), dítě vybere věc
 * a místo v pokojíku. Věc má tvar ve 4. pádě, místo celou předložkovou vazbu.
 */
export const CS_READ_DO: ReadDoSet = {
  verbs: ["Dej", "Polož"],
  objects: [
    { id: "ball", acc: "míč" },
    { id: "teddy", acc: "medvídka" },
    { id: "carrot", acc: "mrkev" },
    { id: "cake", acc: "dort" },
    { id: "kite", acc: "draka" },
  ],
  places: [
    { id: "bed", phrase: "na postel" },
    { id: "armchair", phrase: "do křesla" },
    { id: "rug", phrase: "na koberec" },
    { id: "bookshelf", phrase: "do knihovny" },
  ],
};

/**
 * Rýmy – jen skutečná, dětem známá slova. Slova v jedné skupině se
 * rýmují navzájem, se slovy jiných skupin ne.
 */
export const CS_RHYMES: RhymeGroup[] = [
  { id: "r-es", level: 2, words: ["pes", "les", "ves"] },
  { id: "r-os", level: 2, words: ["kos", "nos", "los"] },
  { id: "r-ak", level: 2, words: ["drak", "vlak", "mrak", "rak"] },
  { id: "r-oda", level: 2, words: ["voda", "soda", "škoda"] },
  { id: "r-ama", level: 2, words: ["lama", "máma"] },
  { id: "r-ota", level: 2, words: ["bota", "nota"] },
  { id: "r-ora", level: 2, words: ["hora", "nora", "kora"] },
  { id: "r-ub", level: 2, words: ["dub", "zub"] },
  { id: "r-ost", level: 3, words: ["kost", "most", "host"] },
  { id: "r-oc", level: 3, words: ["noc", "moc"] },
  { id: "r-yr", level: 3, words: ["sýr", "výr"] },
  { id: "r-ava", level: 3, words: ["tráva", "kráva"] },
  { id: "r-ouka", level: 3, words: ["mouka", "louka"] },
  { id: "r-ad", level: 3, words: ["had", "sad", "hrad"] },
  { id: "r-ic", level: 3, words: ["míč", "klíč"] },
];
