import { CS_PET_COMMENTS, CS_READ_DO, CS_RHYMES, CS_TRUTHS } from "./games";
import { CS_HUNTS } from "./hunts";
import type { ContentPack } from "../../domain/content/types";
import { CS_LETTERS } from "./letters";
import { CS_SENTENCES } from "./sentences";
import { CS_CHAPTERS, CS_READ_ALOUD, CS_STORIES } from "./stories";
import { CS_WORDS } from "./words";

/** Mluvené pokyny v jazyce výuky. `{pet}` se nahradí jménem mazlíčka. */
export const CS_INSTRUCTIONS: Record<string, string> = {
  "instr.build_syllables": "Slož slovo ze slabik. Přetáhni je, nebo na ně klepni.",
  "instr.build_letters": "Slož slovo z písmen. Přetáhni je, nebo na ně klepni.",
  "instr.word_to_picture": "Přečti slovo a vyber správný obrázek.",
  "instr.picture_to_word": "Podívej se na obrázek. Které slovo k němu patří?",
  "instr.missing_syllable": "Jedna slabika chybí. Která to je?",
  "instr.letter_by_sound": "Jakým písmenem začíná slovo?",
  "instr.letter_case": "Najdi stejné písmeno.",
  "instr.sentence_picture": "Přečti větu a vyber obrázek, který k ní patří.",
  "instr.sentence_order": "Seřaď slova, aby dala větu.",
  "instr.sentence_gap": "Ve větě chybí slovo. Které to je?",
  "instr.story_question": "Přečti si příběh a odpověz na otázku.",
  "instr.pet_mistake": "Teď čte tvůj mazlíček. Je to správně?",
  "instr.pet_fix": "Pomoz mazlíčkovi. Co je tam opravdu napsáno?",
  // pochvaly po správné odpovědi (střídají se náhodně, ukazují se i v bublině parťáka)
  "fb.correct1": "Dobrá práce!",
  "fb.correct2": "Skvělé!",
  "fb.correct3": "Jde ti to!",
  "fb.correct4": "Výborně!",
  "fb.correct5": "Paráda!",
  "fb.correct6": "Přesně tak!",
  "fb.correct7": "To je ono!",
  "fb.correct8": "Super, jen tak dál!",
  "fb.retry": "Skoro. Zkusíme to ještě jednou.",
  "fb.hint": "Tady je nápověda.",
  "fb.pet_thanks": "Děkuju za pomoc!",
  "fb.pet_right": "Jupí, bylo to dobře!",
  "mission.start": "Jdeme na to!",
  "instr.sentence_truth": "Přečti větu. Je to pravda?",
  "instr.read_do": "Přečti, co máš udělat, a udělej to.",
  "instr.rhyme": "Které slovo se rýmuje?",
  "instr.word_hunt_topic": "Najdi všechna slova, která sem patří.",
  "instr.word_hunt_letters": "Najdi všechna slova s tímhle písmenkem.",
  "mission.done": "Mise splněna! Čteš moc šikovně.",
  "trip.instruction": "Přečti lísteček a dej do batohu správné věci.",
  "readaloud.prompt": "Přečti text nahlas mamince, tatínkovi nebo někomu, kdo je s tebou.",
};

export const CS_PACK: ContentPack = {
  id: "cs-core",
  lang: "cs",
  version: 1,
  letters: CS_LETTERS,
  words: CS_WORDS,
  sentences: CS_SENTENCES,
  stories: CS_STORIES,
  chapters: CS_CHAPTERS,
  readAloud: CS_READ_ALOUD,
  hunts: CS_HUNTS,
  truths: CS_TRUTHS,
  readDo: CS_READ_DO,
  rhymes: CS_RHYMES,
  petComments: CS_PET_COMMENTS,
  instructions: CS_INSTRUCTIONS,
};
