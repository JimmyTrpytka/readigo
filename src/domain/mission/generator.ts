import { type Schedulable, scheduleItems } from "../adaptive/scheduler";
import type { SkillRecord } from "../adaptive/skills";
import type {
  HuntSet,
  ContentPack,
  Level,
  LetterItem,
  SentenceItem,
  StoryItem,
  StoryQuestion,
  Topic,
  WordItem,
} from "../content/types";
import { sentencePictureKey, WORD_POSITIONS, type WordPosition } from "../content/types";
import { getLanguage } from "../language";
import type { ReadingMethod, TextCase, WorldConfig, WorldId } from "../methods/types";
import { type Rng, pick, shuffle, uniq, weightedSample } from "../util/random";
import type { MissionPlan, Task, TaskType } from "./types";

export const MISSION_SIZE = { normal: 7, big: 10 } as const;

export interface GenContext {
  pack: ContentPack;
  method: ReadingMethod;
  skills: Map<string, SkillRecord>;
  interests: Topic[];
  rng: Rng;
  now: number;
  /** Vlastní slova rodiče/učitele (přidávají se do poolu slov). */
  customWords?: WordItem[];
}

export interface MissionRequest {
  worldId: WorldId;
  nodeIndex: number;
  /** Přepíše počet úloh (rodičovské nastavení délky). */
  taskCount?: number;
  /** Ruční přepsání obtížnosti rodičem (−1, 0, +1). */
  levelShift?: number;
}

type ItemCategory = "word" | "letter" | "sentence" | "story" | "hunt" | "truth" | "do" | "rhyme";

const CATEGORY: Record<TaskType, ItemCategory> = {
  "syllable-build": "word",
  "letter-build": "word",
  "word-to-picture": "word",
  "picture-to-word": "word",
  "missing-syllable": "word",
  "pet-mistake": "word",
  "letter-by-sound": "letter",
  "letter-case": "letter",
  "sentence-picture": "sentence",
  "sentence-gap": "sentence",
  "sentence-order": "sentence",
  "story-question": "story",
  "word-hunt": "hunt",
  "sentence-truth": "truth",
  "read-do": "do",
  rhyme: "rhyme",
};

const INSTRUCTION: Record<TaskType, string> = {
  "syllable-build": "instr.build_syllables",
  "letter-build": "instr.build_letters",
  "word-to-picture": "instr.word_to_picture",
  "picture-to-word": "instr.picture_to_word",
  "missing-syllable": "instr.missing_syllable",
  "pet-mistake": "instr.pet_mistake",
  "letter-by-sound": "instr.letter_by_sound",
  "letter-case": "instr.letter_case",
  "sentence-picture": "instr.sentence_picture",
  "sentence-gap": "instr.sentence_gap",
  "sentence-order": "instr.sentence_order",
  "story-question": "instr.story_question",
  "word-hunt": "instr.word_hunt_topic",
  "sentence-truth": "instr.sentence_truth",
  "read-do": "instr.read_do",
  rhyme: "instr.rhyme",
};

/** Střídání pozice slova v rámci jedné mise (kontext = jedna mise). */
const pictureTurn = new WeakMap<GenContext, number>();
function nextPicturePosition(ctx: GenContext, s: SentenceItem): WordPosition | null {
  const available = WORD_POSITIONS.filter((p) => s.pictureVariants?.[p]);
  if (!available.length) return null;
  const turn = pictureTurn.get(ctx) ?? Math.floor(ctx.rng() * 3);
  pictureTurn.set(ctx, turn + 1);
  // požadovaná pozice podle pořadí; když ji věta nemá, vezmi jinou
  const wanted = WORD_POSITIONS[turn % 3]!;
  return available.includes(wanted) ? wanted : available[turn % available.length]!;
}

export function isBigNode(world: WorldConfig, nodeIndex: number): boolean {
  if (world.noBig) return false;
  return nodeIndex === world.levels.length - 1;
}

export function applyCase(text: string, textCase: TextCase, lang = getLanguage("cs")): string {
  return textCase === "upper" ? lang.upper(text) : text;
}

function clampLevel(n: number): Level {
  return Math.max(1, Math.min(4, Math.round(n))) as Level;
}

// ---------- pools ----------

interface WordEntry extends Schedulable {
  word: WordItem;
}
interface LetterEntry extends Schedulable {
  letter: LetterItem;
}
interface SentenceEntry extends Schedulable {
  sentence: SentenceItem;
}
interface QuestionEntry extends Schedulable {
  story: StoryItem;
  question: StoryQuestion;
}

function allWords(ctx: GenContext): WordItem[] {
  return [...ctx.pack.words, ...(ctx.customWords ?? [])];
}

function wordPool(ctx: GenContext): WordEntry[] {
  return allWords(ctx).map((word) => ({ key: `word:${word.id}`, level: word.level, topics: word.topics, word }));
}

/** Písmena: v uzlu n jsou k dispozici první (n+1)*8 písmen. Úroveň = skupina zavádění. */
function letterPool(ctx: GenContext, nodeIndex: number): LetterEntry[] {
  const limit = (nodeIndex + 1) * 8;
  return ctx.pack.letters
    .filter((l) => l.order <= limit)
    .map((letter) => ({
      key: `letter:${letter.id}`,
      // starší písmena = nižší úroveň → opakování; nejnovější skupina = aktuální
      level: clampLevel(Math.ceil(letter.order / 8)),
      topics: [],
      letter,
    }));
}

function sentencePool(ctx: GenContext): SentenceEntry[] {
  return ctx.pack.sentences.map((sentence) => ({
    key: `sentence:${sentence.id}`,
    level: sentence.level,
    topics: sentence.topics,
    sentence,
  }));
}

function questionPool(ctx: GenContext): QuestionEntry[] {
  return ctx.pack.stories.flatMap((story) =>
    story.questions.map((question) => ({
      key: `story:${question.id}`,
      level: story.level,
      topics: story.topics,
      story,
      question,
    })),
  );
}

// ---------- builders ----------

function wordById(ctx: GenContext, id: string): WordItem | undefined {
  return allWords(ctx).find((w) => w.id === id);
}

function wordByText(ctx: GenContext, text: string): WordItem | undefined {
  const t = text.toLocaleLowerCase("cs-CZ");
  return allWords(ctx).find((w) => w.text.toLocaleLowerCase("cs-CZ") === t);
}

/** Obrázkové rozlišovače: nejdřív obrázky podobných slov, pak jiná slova s obrázkem. */
function distractorImages(ctx: GenContext, word: WordItem, n: number): string[] {
  const similar = word.similar
    .map((s) => wordByText(ctx, s))
    .filter((w): w is WordItem => !!w && !!w.image && w.id !== word.id)
    .map((w) => w.image!);
  const others = shuffle(
    allWords(ctx).filter((w) => w.image && w.id !== word.id && w.image !== word.image),
    ctx.rng,
  ).map((w) => w.image!);
  return uniq([...similar, ...others]).slice(0, n);
}

/** Textové rozlišovače: podobná slova (i neexistující v obsahu), pak slova stejné úrovně. */
function distractorWords(ctx: GenContext, word: WordItem, n: number): string[] {
  const lower = (s: string) => s.toLocaleLowerCase("cs-CZ");
  const sameLevel = shuffle(
    allWords(ctx).filter((w) => w.id !== word.id && Math.abs(w.level - word.level) <= 1),
    ctx.rng,
  ).map((w) => w.text);
  return uniq([...shuffle(word.similar, ctx.rng), ...sameLevel])
    .filter((t) => lower(t) !== lower(word.text))
    .slice(0, n);
}

function distractorSyllables(ctx: GenContext, word: WordItem, n: number): string[] {
  const own = new Set(word.syllables);
  const candidates = uniq(
    allWords(ctx)
      .filter((w) => w.id !== word.id)
      .flatMap((w) => w.syllables)
      .filter((s) => !own.has(s) && s.length <= 3),
  );
  // podobné slabiky (stejná souhláska nebo samohláska) mají přednost – učí rozlišovat
  const first = word.syllables[0] ?? "";
  return weightedSample(
    candidates,
    (s) => (s[0] === first[0] || s.slice(-1) === first.slice(-1) ? 3 : 1),
    n,
    ctx.rng,
  );
}

function distractorLetters(ctx: GenContext, exclude: string[], n: number): string[] {
  const pool = ctx.pack.letters
    .map((l) => l.lower)
    .filter((l) => !exclude.includes(l.toLocaleLowerCase("cs-CZ")));
  return shuffle(pool, ctx.rng).slice(0, n);
}

let taskSeq = 0;
const tid = (type: string) => `${type}-${++taskSeq}`;

export function buildWordTask(type: TaskType, word: WordItem, ctx: GenContext, world: WorldConfig): Task | null {
  const lang = getLanguage(word.lang);
  const cased = (t: string) => applyCase(t, world.textCase, lang);
  const base = { itemKey: `word:${word.id}`, instructionKey: INSTRUCTION[type] };
  // Úlohy s obrázkem vyžadují obrázek; vlastní slovo bez obrázku jen textově.
  const needsImage = type === "word-to-picture" || type === "picture-to-word";
  if (needsImage && !word.image) {
    return buildWordTask(word.syllables.length > 1 ? "syllable-build" : "letter-build", word, ctx, world);
  }

  switch (type) {
    case "syllable-build": {
      if (word.syllables.length < 2) return buildWordTask("letter-build", word, ctx, world);
      const pieces = word.syllables.map(cased);
      const extra = distractorSyllables(ctx, word, word.syllables.length >= 3 ? 2 : 3).map(cased);
      return {
        ...base,
        id: tid(type),
        type,
        wordId: word.id,
        text: cased(word.text),
        image: word.image,
        pieces,
        options: shuffle([...pieces, ...extra], ctx.rng),
      };
    }
    case "letter-build": {
      const graph = lang.graphemes(word.text).map(cased);
      const extra = distractorLetters(ctx, graph.map((g) => g.toLocaleLowerCase("cs-CZ")), graph.length <= 3 ? 2 : 3).map(
        cased,
      );
      return {
        ...base,
        id: tid(type),
        type: "letter-build",
        instructionKey: INSTRUCTION["letter-build"],
        wordId: word.id,
        text: cased(word.text),
        image: word.image,
        pieces: graph,
        options: shuffle([...graph, ...extra], ctx.rng),
      };
    }
    case "word-to-picture":
      return {
        ...base,
        id: tid(type),
        type,
        wordId: word.id,
        text: cased(word.text),
        syllables: word.syllables.map(cased),
        options: shuffle([word.image!, ...distractorImages(ctx, word, 2)], ctx.rng),
        answer: word.image!,
      };
    case "picture-to-word":
      return {
        ...base,
        id: tid(type),
        type,
        wordId: word.id,
        image: word.image!,
        options: shuffle([word.text, ...distractorWords(ctx, word, 2)], ctx.rng).map(cased),
        answer: cased(word.text),
      };
    case "missing-syllable": {
      if (word.syllables.length < 2) return buildWordTask("picture-to-word", word, ctx, world);
      const missingIndex = Math.floor(ctx.rng() * word.syllables.length);
      const answer = cased(word.syllables[missingIndex]!);
      return {
        ...base,
        id: tid(type),
        type,
        wordId: word.id,
        image: word.image,
        syllables: word.syllables.map(cased),
        missingIndex,
        options: shuffle([answer, ...distractorSyllables(ctx, word, 2).map(cased)], ctx.rng),
        answer,
      };
    }
    case "pet-mistake": {
      const wrongs = distractorWords(ctx, word, 2);
      const petCorrect = ctx.rng() < 0.4 || wrongs.length === 0;
      const petSays = petCorrect ? word.text : wrongs[0]!;
      return {
        ...base,
        id: tid(type),
        type,
        wordId: word.id,
        text: cased(word.text),
        image: undefined, // obrázek by prozradil odpověď – dítě musí číst
        petSays: cased(petSays),
        petCorrect,
        fixOptions: shuffle(uniq([word.text, petSays, ...wrongs]).slice(0, 3), ctx.rng).map(cased),
      };
    }
    default:
      return null;
  }
}

function buildLetterTask(type: TaskType, letter: LetterItem, ctx: GenContext, pool: LetterItem[]): Task | null {
  const others = shuffle(
    pool.filter((l) => l.id !== letter.id),
    ctx.rng,
  ).slice(0, 2);
  const base = { itemKey: `letter:${letter.id}`, instructionKey: INSTRUCTION[type] };
  if (type === "letter-by-sound") {
    return {
      ...base,
      id: tid(type),
      type,
      letterId: letter.id,
      anchorWord: letter.anchorWord,
      anchorImage: letter.anchorImage,
      audioKey: letter.ttsSoundUnreliable ? letter.audioKeys.anchor : letter.audioKeys.sound,
      options: shuffle([letter, ...others], ctx.rng).map((l) => l.id),
      answer: letter.id,
    };
  }
  if (type === "letter-case") {
    return {
      ...base,
      id: tid(type),
      type,
      letterId: letter.id,
      prompt: letter.upper,
      options: shuffle([letter, ...others], ctx.rng).map((l) => l.lower),
      answer: letter.lower,
    };
  }
  return null;
}

function normalizeToken(t: string): string {
  return t.toLocaleLowerCase("cs-CZ");
}

/** Vlastní jména, která zůstávají velkým písmenem i při míchání. */
const PROPER = new Set(["Měsíci", "Ája", "Tom", "Max", "Ema", "Lea", "Dino", "Bobík"]);

function displayToken(t: string, i: number): string {
  if (i === 0 && !PROPER.has(t)) return t.charAt(0).toLocaleLowerCase("cs-CZ") + t.slice(1);
  return t;
}

function buildSentenceTask(type: TaskType, s: SentenceItem, ctx: GenContext, world: WorldConfig): Task | null {
  const lang = getLanguage(s.lang);
  const cased = (t: string) => applyCase(t, world.textCase, lang);
  const base = { itemKey: `sentence:${s.id}`, instructionKey: INSTRUCTION[type] };
  switch (type) {
    case "sentence-picture":
      return {
        ...base,
        id: tid(type),
        type,
        sentenceId: s.id,
        // rozhodující slovo jednou na začátku, jindy uprostřed nebo na konci
        ...(() => {
          const pos = nextPicturePosition(ctx, s);
          return pos
            ? { text: cased(s.pictureVariants![pos]!), audioKey: sentencePictureKey(s.id, pos) }
            : { text: cased(s.text), audioKey: s.audioKey };
        })(),
        options: shuffle([s.image, ...s.distractorImages.slice(0, 2)], ctx.rng),
        answer: s.image,
      };
    case "sentence-gap": {
      if (!s.gap) return buildSentenceTask("sentence-picture", s, ctx, world);
      return {
        ...base,
        id: tid(type),
        type,
        sentenceId: s.id,
        tokens: s.tokens.map(cased),
        gapIndex: s.gap.index,
        image: s.image,
        options: shuffle(s.gap.options, ctx.rng).map(cased),
        answer: cased(s.tokens[s.gap.index]!),
      };
    }
    case "sentence-order": {
      const display = s.tokens.map((t, i) => cased(displayToken(t, i)));
      let shuffled = shuffle(display, ctx.rng);
      // nikdy nezačínej už seřazenou větou
      for (let i = 0; i < 5 && shuffled.join(" ") === display.join(" "); i++) shuffled = shuffle(display, ctx.rng);
      const accepted = [s.tokens, ...(s.altOrders ?? [])].map((o) => o.map(normalizeToken));
      return { ...base, id: tid(type), type, sentenceId: s.id, image: s.image, shuffled, accepted, text: cased(s.text) };
    }
    default:
      return null;
  }
}

function buildStoryTask(entry: QuestionEntry, ctx: GenContext, world: WorldConfig): Task {
  const lang = getLanguage(entry.story.lang);
  const cased = (t: string) => applyCase(t, world.textCase, lang);
  return {
    id: tid("story"),
    type: "story-question",
    itemKey: entry.key,
    instructionKey: INSTRUCTION["story-question"],
    storyId: entry.story.id,
    title: cased(entry.story.title),
    image: entry.story.image,
    sentences: entry.story.sentences.map(cased),
    question: cased(entry.question.question),
    options: shuffle(entry.question.options, ctx.rng).map(cased),
    answer: cased(entry.question.answer),
  };
}

// ---------- najdi všechna slova ----------

/** Sady pro úlohy „najdi všechna slova“: v bonusovém uzlu jedna sada, jinde témata do úrovně. */
function huntQueue(ctx: GenContext, world: WorldConfig, nodeIndex: number, level: Level, n: number): HuntSet[] {
  const focus = world.huntFocus?.[nodeIndex];
  let sets = focus
    ? ctx.pack.hunts.filter((h) => h.id === focus)
    : ctx.pack.hunts.filter((h) => h.kind === "topic" && h.level <= Math.max(level, 2));
  if (!sets.length) sets = ctx.pack.hunts.filter((h) => h.kind === "topic");
  const order = shuffle(sets, ctx.rng);
  return Array.from({ length: n }, (_, i) => order[i % order.length]!);
}

function buildHuntTask(set: HuntSet, ctx: GenContext, world: WorldConfig, level: Level): Task {
  const lang = getLanguage(ctx.pack.lang);
  const cased = (t: string) => applyCase(t, world.textCase, lang);
  // menší děti: 8 slov, najít 3; větší: 10 slov, najít 4–5
  const total = level <= 2 ? 8 : 10;
  const find = level <= 2 ? 3 : level === 3 ? 4 : 5;
  const othersPool =
    set.kind === "grapheme"
      ? (set.others ?? [])
      : ctx.pack.hunts.filter((h) => h.kind === "topic" && h.id !== set.id).flatMap((h) => h.targets);
  const targets = shuffle(set.targets, ctx.rng).slice(0, find);
  const others = shuffle(uniq(othersPool.filter((w) => !set.targets.includes(w))), ctx.rng).slice(0, total - targets.length);
  return {
    id: tid("hunt"),
    type: "word-hunt",
    itemKey: `hunt:${set.id}`,
    instructionKey: set.kind === "grapheme" ? "instr.word_hunt_letters" : "instr.word_hunt_topic",
    huntId: set.id,
    kind: set.kind,
    label: set.label,
    icon: set.icon,
    words: shuffle([...targets, ...others], ctx.rng).map(cased),
    targets: targets.map(cased),
  };
}

// ---------- je to pravda? ----------

interface TruthEntry extends Schedulable {
  text: string;
  image: string;
  truth: boolean;
}

/** Výroky: autorské + nejlehčí „To je pes.“ z vět úrovně 1–2 (obrázek sedí / nesedí). */
function truthPool(ctx: GenContext): TruthEntry[] {
  const authored = ctx.pack.truths.map((t) => ({ key: `truth:${t.id}`, level: t.level, topics: [], text: t.text, image: t.image, truth: t.truth }));
  const derived = ctx.pack.sentences
    .filter((s) => s.level <= 2 && s.pictureVariants?.end && s.distractorImages.length)
    .flatMap((s) => [
      { key: `truth:${s.id}+`, level: s.level, topics: s.topics, text: s.pictureVariants!.end!, image: s.image, truth: true },
      { key: `truth:${s.id}-`, level: s.level, topics: s.topics, text: s.pictureVariants!.end!, image: s.distractorImages[0]!, truth: false },
    ]);
  return [...authored, ...derived];
}

function buildTruthTask(e: TruthEntry, ctx: GenContext, world: WorldConfig): Task {
  const cased = (t: string) => applyCase(t, world.textCase, getLanguage(ctx.pack.lang));
  return {
    id: tid("truth"),
    type: "sentence-truth",
    itemKey: e.key,
    instructionKey: INSTRUCTION["sentence-truth"],
    text: cased(e.text),
    image: e.image,
    options: ["ano", "ne"],
    answer: e.truth ? "ano" : "ne",
  };
}

// ---------- přečti a udělej ----------

function buildReadDoTask(ctx: GenContext, world: WorldConfig): Task {
  const set = ctx.pack.readDo;
  const objects = shuffle(set.objects, ctx.rng).slice(0, 3);
  const places = shuffle(set.places, ctx.rng).slice(0, 3);
  const obj = objects[0]!;
  const place = places[0]!;
  const verb = pick(set.verbs, ctx.rng);
  const cased = (t: string) => applyCase(t, world.textCase, getLanguage(ctx.pack.lang));
  return {
    id: tid("do"),
    type: "read-do",
    itemKey: `do:${obj.id}:${place.id}`,
    instructionKey: INSTRUCTION["read-do"],
    text: cased(`${verb} ${obj.acc} ${place.phrase}.`),
    objects: shuffle(objects.map((o) => o.id), ctx.rng),
    places: shuffle(places.map((p) => p.id), ctx.rng),
    answer: { object: obj.id, place: place.id },
  };
}

// ---------- rýmy ----------

interface RhymeEntry extends Schedulable {
  word: string;
  group: string;
}

function rhymePool(ctx: GenContext): RhymeEntry[] {
  return ctx.pack.rhymes.flatMap((g) => g.words.map((w) => ({ key: `rhyme:${w}`, level: g.level, topics: [], word: w, group: g.id })));
}

function buildRhymeTask(e: RhymeEntry, ctx: GenContext, world: WorldConfig): Task {
  const cased = (t: string) => applyCase(t, world.textCase, getLanguage(ctx.pack.lang));
  const group = ctx.pack.rhymes.find((g) => g.id === e.group)!;
  const answer = pick(group.words.filter((w) => w !== e.word), ctx.rng);
  // špatné možnosti z různých skupin, ať se nerýmují ani mezi sebou
  const others = shuffle(
    ctx.pack.rhymes.filter((g) => g.id !== e.group),
    ctx.rng,
  )
    .slice(0, 2)
    .map((g) => pick(g.words, ctx.rng));
  const image = ctx.pack.words.find((w) => w.text === e.word)?.image;
  return {
    id: tid("rhyme"),
    type: "rhyme",
    itemKey: e.key,
    instructionKey: INSTRUCTION.rhyme,
    word: cased(e.word),
    image,
    options: shuffle([answer, ...others], ctx.rng).map(cased),
    answer: cased(answer),
  };
}

// ---------- plan ----------

/** Vybere typy úloh pro sloty – vážený výběr bez tří stejných za sebou. */
function planTypes(world: WorldConfig, count: number, rng: Rng): TaskType[] {
  const out: TaskType[] = [];
  const total = world.tasks.reduce((s, t) => s + t.weight, 0);
  for (let i = 0; i < count; i++) {
    let type: TaskType = world.tasks[0]!.type;
    for (let tries = 0; tries < 6; tries++) {
      let r = rng() * total;
      for (const t of world.tasks) {
        r -= t.weight;
        if (r <= 0) {
          type = t.type;
          break;
        }
      }
      const twoSame = out.length >= 2 && out[out.length - 1] === type && out[out.length - 2] === type;
      if (!twoSame || world.tasks.length === 1) break;
    }
    out.push(type);
  }
  return out;
}

export function generateMission(req: MissionRequest, ctx: GenContext): MissionPlan {
  const world = [...ctx.method.worlds, ...(ctx.method.bonusWorlds ?? [])].find((w) => w.id === req.worldId);
  if (!world) throw new Error(`Unknown world ${req.worldId} for method ${ctx.method.id}`);
  const nodeIndex = Math.max(0, Math.min(req.nodeIndex, world.levels.length - 1));
  const isBig = isBigNode(world, nodeIndex);
  const level = clampLevel((world.levels[nodeIndex] ?? 1) + (req.levelShift ?? 0));
  const count = world.taskCount ?? req.taskCount ?? (isBig ? MISSION_SIZE.big : MISSION_SIZE.normal);

  const types = planTypes(world, count, ctx.rng);
  // Mazlíček, který dělá chyby: jedna úloha v běžné misi slovního světa, dvě ve velké.
  const wordWorld = world.tasks.some((t) => CATEGORY[t.type] === "word");
  if (wordWorld && count >= 4) {
    const petSlots = isBig ? 2 : 1;
    for (let k = 0; k < petSlots; k++) types[Math.min(types.length - 1, 2 + k * 4)] = "pet-mistake";
  }

  const byCategory = new Map<ItemCategory, number>();
  for (const t of types) byCategory.set(CATEGORY[t], (byCategory.get(CATEGORY[t]) ?? 0) + 1);

  const sched = <T extends Schedulable>(pool: T[], n: number) =>
    scheduleItems({
      pool,
      targetLevel: level,
      count: n,
      skills: ctx.skills,
      interests: ctx.interests,
      rng: ctx.rng,
      now: ctx.now,
    }).map((s) => s.item);

  const queues = {
    word: sched(wordPool(ctx), byCategory.get("word") ?? 0),
    letter: sched(letterPool(ctx, nodeIndex), byCategory.get("letter") ?? 0),
    sentence: sched(sentencePool(ctx), byCategory.get("sentence") ?? 0),
    story: sched(questionPool(ctx), byCategory.get("story") ?? 0),
    hunt: huntQueue(ctx, world, nodeIndex, level, byCategory.get("hunt") ?? 0),
    truth: sched(truthPool(ctx), byCategory.get("truth") ?? 0),
    rhyme: sched(rhymePool(ctx), byCategory.get("rhyme") ?? 0),
  };
  const lettersAvailable = letterPool(ctx, nodeIndex).map((e) => e.letter);

  const tasks: Task[] = [];
  for (const type of types) {
    const cat = CATEGORY[type];
    let task: Task | null = null;
    if (cat === "word") {
      const e = queues.word.shift();
      if (e) task = buildWordTask(type, e.word, ctx, world);
    } else if (cat === "letter") {
      const e = queues.letter.shift();
      if (e) task = buildLetterTask(type, e.letter, ctx, lettersAvailable);
    } else if (cat === "sentence") {
      const e = queues.sentence.shift();
      if (e) task = buildSentenceTask(type, e.sentence, ctx, world);
    } else if (cat === "truth") {
      const e = queues.truth.shift();
      if (e) task = buildTruthTask(e, ctx, world);
    } else if (cat === "rhyme") {
      const e = queues.rhyme.shift();
      if (e) task = buildRhymeTask(e, ctx, world);
    } else if (cat === "do") {
      task = buildReadDoTask(ctx, world);
    } else if (cat === "hunt") {
      const h = queues.hunt.shift();
      if (h) task = buildHuntTask(h, ctx, world, level);
    } else {
      const e = queues.story.shift();
      if (e) task = buildStoryTask(e, ctx, world);
    }
    if (task) tasks.push(task);
  }

  return {
    id: `m-${req.worldId}-${nodeIndex}-${ctx.now}`,
    worldId: req.worldId,
    nodeIndex,
    isBig,
    tasks,
  };
}

/** Vlastní tréninková mise ze slovníčku rodiče (problémová slova častěji). */
export function generateCustomMission(ctx: GenContext, words: WordItem[], count = 6): MissionPlan {
  const world: WorldConfig = {
    id: "words",
    tasks: [],
    levels: [4],
    syllableSeparators: "fading",
    textCase: ctx.method.worlds[0]?.textCase ?? "sentence",
  };
  const pool = words.map((word) => ({ key: `word:${word.id}`, level: 4 as Level, topics: word.topics, word }));
  const chosen = scheduleItems({
    pool,
    targetLevel: 4,
    count,
    skills: ctx.skills,
    interests: ctx.interests,
    rng: ctx.rng,
    now: ctx.now,
    mix: { current: 0.5, weak: 0.4, review: 0.1 },
  });
  const types: TaskType[] = ["syllable-build", "picture-to-word", "word-to-picture", "pet-mistake", "missing-syllable"];
  const tasks = chosen
    .map((c, i) => buildWordTask(types[i % types.length]!, c.item.word, { ...ctx, customWords: words }, world))
    .filter((t): t is Task => !!t);
  return { id: `m-custom-${ctx.now}`, worldId: "custom", nodeIndex: 0, isBig: false, tasks };
}

/**
 * Po chybě: podobná úloha později v JINÉ podobě (stejná položka, jiný typ úlohy).
 */
export function createFollowUp(task: Task, ctx: GenContext): Task | null {
  const world: WorldConfig =
    ctx.method.worlds.find((w) => w.tasks.some((t) => t.type === task.type)) ?? ctx.method.worlds[0]!;
  const alt: Partial<Record<TaskType, TaskType[]>> = {
    "syllable-build": ["word-to-picture", "missing-syllable"],
    "letter-build": ["word-to-picture", "picture-to-word"],
    "word-to-picture": ["picture-to-word", "syllable-build"],
    "picture-to-word": ["word-to-picture", "missing-syllable"],
    "missing-syllable": ["syllable-build", "picture-to-word"],
    "pet-mistake": ["picture-to-word", "word-to-picture"],
    "letter-by-sound": ["letter-case"],
    "letter-case": ["letter-by-sound"],
    "sentence-picture": ["sentence-gap", "sentence-order"],
    "sentence-gap": ["sentence-picture", "sentence-order"],
    "sentence-order": ["sentence-picture", "sentence-gap"],
  };
  const options = alt[task.type];
  if (!options) return null;
  const nextType = pick(options, ctx.rng);
  let t: Task | null = null;
  if ("wordId" in task) {
    const w = wordById(ctx, task.wordId);
    if (w) t = buildWordTask(nextType, w, ctx, world);
  } else if ("letterId" in task) {
    const l = ctx.pack.letters.find((x) => x.id === task.letterId);
    if (l) t = buildLetterTask(nextType, l, ctx, ctx.pack.letters.slice(0, 12));
  } else if ("sentenceId" in task) {
    const s = ctx.pack.sentences.find((x) => x.id === task.sentenceId);
    if (s) t = buildSentenceTask(nextType, s, ctx, world);
  }
  return t ? { ...t, followUp: true } : null;
}

export function isOrderAccepted(task: Extract<Task, { type: "sentence-order" }>, order: string[]): boolean {
  const norm = order.map(normalizeToken).join(" ");
  return task.accepted.some((a) => a.join(" ") === norm);
}
