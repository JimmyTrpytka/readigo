import type { ReadAloudText, StoryChapter, StoryItem, StoryQuestion } from "../../domain/content/types";

const q = (
  storyId: string,
  n: number,
  question: string,
  answer: string,
  others: string[],
  type: StoryQuestion["type"] = "literal",
): StoryQuestion => ({
  id: `${storyId}.q${n}`,
  question,
  answer,
  options: [answer, ...others],
  type,
  audioKey: `story.${storyId}.q${n}`,
});

/** Krátké příběhy (2–5 vět) s otázkami na porozumění. */
export const CS_STORIES: StoryItem[] = [
  // ---- úroveň 1–2: dvě až tři krátké věty jako ve slabikáři ----
  {
    id: "sx1",
    kind: "story",
    lang: "cs",
    title: "Pes",
    sentences: ["To je pes.", "Pes je v lese."],
    level: 1,
    topics: ["animals", "nature"],
    image: "pes",
    questions: [
      q("sx1", 1, "Kde je pes?", "v lese", ["u vody", "na kopci"]),
      q("sx1", 2, "Kdo je v lese?", "pes", ["kos", "lev"]),
    ],
    audioKey: "story.sx1",
  },
  {
    id: "sx2",
    kind: "story",
    lang: "cs",
    title: "Kolo",
    sentences: ["Tady je kolo.", "Ema jede na kole."],
    level: 1,
    topics: ["cars"],
    image: "kolo",
    questions: [
      q("sx2", 1, "Kdo jede na kole?", "Ema", ["Ota", "Tom"]),
      q("sx2", 2, "Na čem jede Ema?", "na kole", ["v autě", "na koni"]),
    ],
    audioKey: "story.sx2",
  },
  {
    id: "sx3",
    kind: "story",
    lang: "cs",
    title: "Vlak",
    sentences: ["Táta má vlak.", "Vlak jede.", "Ema se směje."],
    level: 2,
    topics: ["cars", "home"],
    image: "vlak",
    questions: [
      q("sx3", 1, "Kdo má vlak?", "táta", ["máma", "Ema"]),
      q("sx3", 2, "Co dělá Ema?", "směje se", ["pláče", "spí"]),
    ],
    audioKey: "story.sx3",
  },
  {
    id: "sx4",
    kind: "story",
    lang: "cs",
    title: "Koza",
    sentences: ["Koza je na louce.", "Koza má hlad.", "Jí trávu."],
    level: 2,
    topics: ["animals", "nature"],
    image: "koza",
    questions: [
      q("sx4", 1, "Kde je koza?", "na louce", ["v lese", "doma"]),
      q("sx4", 2, "Co jí koza?", "trávu", ["banán", "míč"]),
    ],
    audioKey: "story.sx4",
  },
  // ---- úroveň 3–4: delší příběhy ----
  {
    id: "st1",
    kind: "story",
    lang: "cs",
    title: "Max a míč",
    sentences: ["Max má míč.", "Jde do parku.", "Tam si hraje."],
    level: 3,
    topics: ["football", "toys"],
    image: "mic",
    questions: [
      q("st1", 1, "Kde si Max hraje?", "v parku", ["doma", "ve škole"]),
      q("st1", 2, "Co má Max?", "míč", ["kolo", "auto"]),
    ],
    audioKey: "story.st1",
  },
  {
    id: "st2",
    kind: "story",
    lang: "cs",
    title: "Sova Ema",
    sentences: ["Sova Ema bydlí v lese.", "Ve dne spí.", "V noci létá a hledá myšky."],
    level: 3,
    topics: ["animals", "nature"],
    image: "sova",
    questions: [
      q("st2", 1, "Kde bydlí sova Ema?", "v lese", ["v moři", "na hoře"]),
      q("st2", 2, "Kdy Ema spí?", "ve dne", ["v noci", "večer"]),
    ],
    audioKey: "story.st2",
  },
  {
    id: "st3",
    kind: "story",
    lang: "cs",
    title: "Modrá raketa",
    sentences: ["Lea staví raketu.", "Raketa je modrá.", "Lea letí k Měsíci.", "Na Měsíci je ticho."],
    level: 4,
    topics: ["space"],
    image: "raketa",
    questions: [
      q("st3", 1, "Jakou barvu má raketa?", "modrou", ["červenou", "žlutou"]),
      q("st3", 2, "Kam letí Lea?", "k Měsíci", ["k moři", "do lesa"]),
    ],
    audioKey: "story.st3",
  },
  {
    id: "st4",
    kind: "story",
    lang: "cs",
    title: "Koník Bobík",
    sentences: ["Koník Bobík má hlad.", "Na louce roste tráva.", "Bobík jde na louku.", "Teď už hlad nemá."],
    level: 4,
    topics: ["horses", "animals"],
    image: "konik",
    questions: [
      q("st4", 1, "Co roste na louce?", "tráva", ["dort", "strom"]),
      q("st4", 2, "Proč šel Bobík na louku?", "měl hlad", ["chtěl spát", "byla mu zima"], "inference"),
    ],
    audioKey: "story.st4",
  },
  {
    id: "st5",
    kind: "story",
    lang: "cs",
    title: "Dino a déšť",
    sentences: [
      "Malý dinosaurus Dino jde ven.",
      "Prší a Dino je mokrý.",
      "Schová se pod velký strom.",
      "Pod stromem je sucho.",
    ],
    level: 4,
    topics: ["dinosaurs", "nature"],
    image: "dinosaurus",
    questions: [
      q("st5", 1, "Kde je sucho?", "pod stromem", ["na louce", "v řece"]),
      q("st5", 2, "Proč se Dino schoval pod strom?", "pršelo", ["svítilo slunce", "měl hlad"], "inference"),
    ],
    audioKey: "story.st5",
  },
  {
    id: "st6",
    kind: "story",
    lang: "cs",
    title: "Gól!",
    sentences: ["Tom a Ája hrají fotbal.", "Ája kopne do míče.", "Míč letí do branky.", "Je to gól!", "Tom tleská."],
    level: 4,
    topics: ["football"],
    image: "branka",
    questions: [
      q("st6", 1, "Co dělá Tom na konci?", "tleská", ["spí", "plave"]),
      q("st6", 2, "Kdo dal gól?", "Ája", ["Tom", "pes"], "inference"),
    ],
    audioKey: "story.st6",
  },
];

/** Příběhová linka: mazlíček hledá stránky kouzelné knihy. Kapitola i = odměna za velkou misi i-tého světa. */
export const CS_CHAPTERS: StoryChapter[] = [
  {
    id: "ch1",
    worldId: "1",
    title: "Kouzelná kniha",
    sentences: ["Byla jednou kouzelná kniha.", "Vítr ji roztrhal.", "Stránky odletěly do světa.", "Pojď je najít se mnou!"],
    audioKey: "chapter.ch1",
  },
  {
    id: "ch2",
    worldId: "2",
    title: "Stránka v trávě",
    sentences: ["Na louce je tráva.", "V trávě leží stránka.", "Na stránce je les."],
    audioKey: "chapter.ch2",
  },
  {
    id: "ch3",
    worldId: "3",
    title: "Sova a stránka",
    sentences: ["Les je velký.", "Na stromě sedí sova.", "Sova má stránku.", "Dá nám ji."],
    audioKey: "chapter.ch3",
  },
  {
    id: "ch4",
    worldId: "4",
    title: "Truhla na ostrově",
    sentences: ["Plujeme na ostrov.", "Na ostrově je truhla.", "V truhle je další stránka."],
    audioKey: "chapter.ch4",
  },
  {
    id: "ch5",
    worldId: "5",
    title: "Koník v údolí",
    sentences: ["V údolí teče voda.", "U vody stojí koník.", "Koník nese stránku na zádech."],
    audioKey: "chapter.ch5",
  },
  {
    id: "ch6",
    worldId: "6",
    title: "Celá kniha",
    sentences: ["Máme všechny stránky.", "Kniha je zase celá.", "Kniha zazáří.", "Teď v ní můžeme číst příběhy!"],
    audioKey: "chapter.ch6",
  },
];

/** Krátké texty pro „Čtení s rodičem“ (dítě čte nahlas, rodič potvrdí). */
export const CS_READ_ALOUD: ReadAloudText[] = [
  { id: "r1", level: 1, title: "Pes", sentences: ["Pes je v lese.", "Pes má nos."] },
  { id: "r2", level: 2, title: "Kolo", sentences: ["Ema má kolo.", "Kolo je modré.", "Ema jede."] },
  { id: "r3", level: 2, title: "Sova", sentences: ["Sova sedí.", "Sova má oči.", "Sova kouká."] },
  { id: "r4", level: 3, title: "Raketa", sentences: ["Raketa stojí na louce.", "Tři, dva, jedna, start!", "Raketa letí nahoru."] },
  { id: "r5", level: 3, title: "Koza", sentences: ["Koza má hlad.", "Jí trávu.", "Pak spí na slunci."] },
  { id: "r6", level: 4, title: "Hvězda", sentences: ["Večer je tma.", "Na nebi svítí hvězda.", "Kočka se na ni dívá."] },
];
