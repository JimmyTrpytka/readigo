/**
 * Strukturovaný výukový obsah. Vše je editovatelná data s ID, jazykem, obtížností,
 * tématy, grafémy/slabikami, obrázky, audio klíči a řešeními.
 * Doménová vrstva – bez Reactu a bez platformních API.
 */

export type TeachingLang = "cs" | "en";

export const TOPICS = [
  "cars",
  "dinosaurs",
  "football",
  "space",
  "horses",
  "dolls",
  "fashion",
  "animals",
  "fairytales",
  "nature",
  // pomocná (nevybírají se jako zájem, ale označují obsah)
  "body",
  "home",
  "toys",
] as const;
export type Topic = (typeof TOPICS)[number];

/** Zájmy, které může rodič vybrat (neomezené pohlavím, kombinovatelné). */
export const INTEREST_TOPICS = TOPICS.slice(0, 10) as readonly Topic[];

export type Level = 1 | 2 | 3 | 4;

export interface WordItem {
  id: string;
  kind: "word";
  lang: TeachingLang;
  text: string;
  /** Ručně ověřené dělení na slabiky (ne algoritmus). Prázdné pole = jazyk bez slabikování. */
  syllables: string[];
  level: Level;
  topics: Topic[];
  /** ID ilustrace (WORD_ART) nebo undefined → jen text. */
  image?: string;
  audioKey: string;
  /** Podobná slova (i bez obrázku) pro rozlišování. */
  similar: string[];
  /** Vlastní slovo rodiče/učitele. */
  custom?: boolean;
}

export type WordPosition = "start" | "middle" | "end";
export const WORD_POSITIONS: WordPosition[] = ["start", "middle", "end"];

/** Audio klíč varianty věty pro úlohu s obrázkem. */
export function sentencePictureKey(sentenceId: string, pos: WordPosition): string {
  return `sentence.${sentenceId}.pic.${pos}`;
}

export interface SentenceItem {
  id: string;
  kind: "sentence";
  lang: TeachingLang;
  text: string;
  /** Slova v pořadí (bez interpunkce na konci). */
  tokens: string[];
  /** Další přijatelná pořadí tokenů (pro úlohu řazení). */
  altOrders?: string[][];
  level: Level;
  topics: Topic[];
  /** Obrázek, který větu jednoznačně ilustruje (id z WORD_ART). */
  image: string;
  /**
   * Varianty věty pro úlohu „přečti větu a vyber obrázek“: slovo z obrázku
   * (v 1. pádě) je na začátku, uprostřed nebo na konci. Hra je střídá, aby dítě
   * muselo číst celou větu (kontroluje validace).
   */
  pictureVariants?: Partial<Record<WordPosition, string>>;
  /** Obrázky, které k větě NEPATŘÍ (rozlišovače). */
  distractorImages: string[];
  /** Index slova, které se vynechá při doplňování, a nabídka. */
  gap?: { index: number; options: string[] };
  audioKey: string;
}

export interface StoryQuestion {
  id: string;
  question: string;
  answer: string;
  options: string[];
  /** literal = odpověď je přímo v textu, inference = jednoduché odvození */
  type: "literal" | "inference";
  audioKey: string;
}

export interface StoryItem {
  id: string;
  kind: "story";
  lang: TeachingLang;
  title: string;
  sentences: string[];
  level: Level;
  topics: Topic[];
  image?: string;
  questions: StoryQuestion[];
  audioKey: string;
}

export interface LetterItem {
  id: string;
  kind: "letter";
  lang: TeachingLang;
  upper: string;
  lower: string;
  /** Jak se písmeno jmenuje („bé“) – NENÍ to hláska. */
  name: string;
  /** Opěrné slovo pro hlásku („a jako auto“). */
  anchorWord: string;
  /** ID obrázku opěrného slova. */
  anchorImage?: string;
  /** Pořadí zavádění písmen. */
  order: number;
  /**
   * Systémový TTS izolovanou hlásku vyslovuje špatně (vysloví název písmene apod.).
   * Taková hláska se přes TTS nikdy nepřehraje jako „správná výslovnost“ –
   * místo ní zazní opěrné slovo, dokud nebude nahrávka.
   */
  ttsSoundUnreliable: boolean;
  audioKeys: { name: string; sound: string; anchor: string };
}

export interface StoryChapter {
  id: string;
  worldId: string;
  title: string;
  /** Krátký text kapitoly, který si dítě přečte (nebo s rodičem). */
  sentences: string[];
  audioKey: string;
}

export interface ReadAloudText {
  id: string;
  level: Level;
  title: string;
  sentences: string[];
}

/** Sada pro úlohu „Najdi všechna slova“ (téma nebo písmeno). */
export interface HuntSet {
  id: string;
  kind: "topic" | "grapheme";
  /** Co dítě hledá – zobrazí se nahoře (Fotbal, CH…). */
  label: string;
  /** Obrázek tématu (id z WORD_ART nebo ITEM_ART). */
  icon?: string;
  /** U písmen: hledané písmeno/skupiny, oddělené „|“ (např. „di|ti|ni“). */
  grapheme?: string;
  level: Level;
  targets: string[];
  /** U písmen: slova bez hledaného písmena. U témat se berou z ostatních témat. */
  others?: string[];
}

/** „Je to pravda?“ – výrok k obrázku. */
export interface TruthStatement {
  id: string;
  text: string;
  /** O kom/čem věta je (id z WORD_ART). */
  image: string;
  truth: boolean;
  level: Level;
}

/** „Přečti a udělej“ – věci a místa v pokojíku (id z ITEM_ART). */
export interface ReadDoSet {
  verbs: string[];
  objects: { id: string; acc: string }[];
  places: { id: string; phrase: string }[];
}

/** Skupina slov, která se navzájem rýmují (jen skutečná slova). */
export interface RhymeGroup {
  id: string;
  level: Level;
  words: string[];
}

export interface ContentPack {
  id: string;
  lang: TeachingLang;
  version: number;
  letters: LetterItem[];
  words: WordItem[];
  sentences: SentenceItem[];
  stories: StoryItem[];
  chapters: StoryChapter[];
  readAloud: ReadAloudText[];
  hunts: HuntSet[];
  truths: TruthStatement[];
  readDo: ReadDoSet;
  rhymes: RhymeGroup[];
  /** Poznámky zvířátka k tématům (id slova/obrázku → věta). */
  petComments: Record<string, string>;
  /** Spoken instructions keyed by audio key, in the teaching language. */
  instructions: Record<string, string>;
}
