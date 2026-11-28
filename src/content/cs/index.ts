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
  "instr.pet_mistake": "{pet} zkouší číst. Přečetl to správně?",
  "instr.pet_fix": "Pomoz mu. Co je tam opravdu napsáno?",
  "fb.correct": "Výborně!",
  "fb.correct2": "Skvělé čtení!",
  "fb.correct3": "Paráda!",
  "fb.retry": "Skoro. Zkusíme to ještě jednou.",
  "fb.hint": "Tady je nápověda.",
  "fb.pet_thanks": "Děkuju, že jsi mě opravil!",
  "fb.pet_right": "Jupí, četl jsem dobře!",
  "mission.start": "Jdeme na to!",
  "mission.done": "Mise splněna! Jsi šikovný čtenář.",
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
  instructions: CS_INSTRUCTIONS,
};
