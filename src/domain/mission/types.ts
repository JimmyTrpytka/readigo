export type TaskType =
  | "syllable-build"
  | "letter-build"
  | "word-to-picture"
  | "picture-to-word"
  | "missing-syllable"
  | "letter-by-sound"
  | "letter-case"
  | "sentence-picture"
  | "sentence-gap"
  | "sentence-order"
  | "story-question"
  | "pet-mistake"
  | "word-hunt"
  | "sentence-truth"
  | "read-do"
  | "rhyme";

interface TaskBase {
  /** Unikátní v rámci mise. */
  id: string;
  type: TaskType;
  /** Klíč sledované dovednosti/položky, např. `word:kolo`, `sentence:s01`. */
  itemKey: string;
  instructionKey: string;
  /** Vloženo jako opakování po chybě. */
  followUp?: boolean;
}

export interface BuildTask extends TaskBase {
  type: "syllable-build" | "letter-build";
  wordId: string;
  text: string;
  image?: string;
  /** Správné pořadí dílků. */
  pieces: string[];
  /** Nabídka dílků (správné + rozlišovače), zamíchaná. */
  options: string[];
}

export interface WordToPictureTask extends TaskBase {
  type: "word-to-picture";
  wordId: string;
  text: string;
  syllables: string[];
  options: string[]; // id obrázků
  answer: string;
}

export interface PictureToWordTask extends TaskBase {
  type: "picture-to-word";
  wordId: string;
  image: string;
  options: string[]; // texty slov
  answer: string;
}

export interface MissingSyllableTask extends TaskBase {
  type: "missing-syllable";
  wordId: string;
  image?: string;
  syllables: string[];
  missingIndex: number;
  options: string[];
  answer: string;
}

export interface LetterBySoundTask extends TaskBase {
  type: "letter-by-sound";
  letterId: string;
  anchorWord: string;
  anchorImage?: string;
  audioKey: string;
  options: string[]; // id písmen
  answer: string;
}

export interface LetterCaseTask extends TaskBase {
  type: "letter-case";
  letterId: string;
  prompt: string;
  options: string[]; // zobrazené tvary
  answer: string;
}

export interface SentencePictureTask extends TaskBase {
  type: "sentence-picture";
  sentenceId: string;
  text: string;
  /** Audio klíč přesně té věty, která je na obrazovce. */
  audioKey: string;
  options: string[];
  answer: string;
}

export interface SentenceGapTask extends TaskBase {
  type: "sentence-gap";
  sentenceId: string;
  tokens: string[];
  gapIndex: number;
  image: string;
  options: string[];
  answer: string;
}

export interface SentenceOrderTask extends TaskBase {
  type: "sentence-order";
  sentenceId: string;
  image: string;
  /** Zamíchané tokeny (malými písmeny kromě vlastních jmen). */
  shuffled: string[];
  /** Přijatelná pořadí (také normalizovaná). */
  accepted: string[][];
  /** Původní text věty (pro zobrazení výsledku). */
  text: string;
}

export interface StoryQuestionTask extends TaskBase {
  type: "story-question";
  storyId: string;
  title: string;
  image?: string;
  sentences: string[];
  question: string;
  options: string[];
  answer: string;
}

/** Mazlíček přečte slovo (někdy špatně), dítě rozhodne a případně opraví. */
export interface PetMistakeTask extends TaskBase {
  type: "pet-mistake";
  wordId: string;
  text: string;
  image?: string;
  petSays: string;
  petCorrect: boolean;
  /** Když mazlíček chybuje: nabídka slov pro opravu. */
  fixOptions: string[];
}

/** Najdi všechna slova k tématu / s písmenem. Počet hledaných je vidět. */
export interface WordHuntTask extends TaskBase {
  type: "word-hunt";
  huntId: string;
  kind: "topic" | "grapheme";
  label: string;
  icon?: string;
  words: string[];
  targets: string[];
}

/** Je to pravda? Obrázek + věta, odpověď „ano“ / „ne“. */
export interface SentenceTruthTask extends TaskBase {
  type: "sentence-truth";
  text: string;
  image: string;
  options: string[];
  answer: "ano" | "ne";
}

/** Přečti a udělej: vyber věc a místo podle pokynu. */
export interface ReadDoTask extends TaskBase {
  type: "read-do";
  text: string;
  objects: string[];
  places: string[];
  answer: { object: string; place: string };
}

/** Rýmy: které slovo se rýmuje s daným slovem. */
export interface RhymeTask extends TaskBase {
  type: "rhyme";
  word: string;
  image?: string;
  options: string[];
  answer: string;
}

export type Task =
  | BuildTask
  | WordToPictureTask
  | PictureToWordTask
  | MissingSyllableTask
  | LetterBySoundTask
  | LetterCaseTask
  | SentencePictureTask
  | SentenceGapTask
  | SentenceOrderTask
  | StoryQuestionTask
  | PetMistakeTask
  | WordHuntTask
  | SentenceTruthTask
  | ReadDoTask
  | RhymeTask;

export interface TaskResult {
  taskId: string;
  type: TaskType;
  itemKey: string;
  /** Správně napoprvé – hlavní signál pro adaptivitu (ne rychlost). */
  firstTry: boolean;
  attempts: number;
  hints: number;
  /** Úloha dokončena s ukázáním řešení (po opakovaných chybách). */
  revealed: boolean;
  /** Dílčí položky (např. slabiky) – pro jemnější sledování. */
  subItems?: string[];
}

export interface MissionPlan {
  id: string;
  worldId: string;
  nodeIndex: number;
  isBig: boolean;
  tasks: Task[];
}
