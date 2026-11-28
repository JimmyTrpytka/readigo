import { type ContentPack, sentencePictureKey, type WordPosition } from "../domain/content/types";
import { asciiKey } from "../domain/util/ascii";

/**
 * Manifest audio klíčů. Veškerý zvuk se volá klíčem (např. `syllable.ko`,
 * `word.kolo`, `instr.build_syllables`). Dnes je za klíčem systémový TTS,
 * později nahrávka (ElevenLabs / profesionální mluvčí) bez změny kódu:
 * stačí přidat soubor `public/audio/<lang>/<key>.mp3` a zapsat ho do
 * `public/audio/<lang>/index.json`.
 */
export interface AudioEntry {
  key: string;
  lang: string;
  /** Text pro TTS a pro mluvčího při nahrávání. */
  text: string;
  /**
   * false = systémový TTS to vysloví chybně (izolované hlásky).
   * Takový klíč se bez nahrávky NEPŘEHRAJE jako správný vzor.
   */
  ttsOk: boolean;
  /** Poznámka pro mluvčího. */
  note?: string;
}

/** Klíč slabiky bez diakritiky v názvu souboru: „ník“ → `syllable.ni_k`. */
export function syllableKey(syllable: string): string {
  return `syllable.${asciiKey(syllable)}`;
}

export function buildAudioManifest(pack: ContentPack): AudioEntry[] {
  const lang = pack.lang;
  const out = new Map<string, AudioEntry>();
  const add = (e: Omit<AudioEntry, "lang">) => {
    if (!out.has(e.key)) out.set(e.key, { ...e, lang });
  };

  for (const [key, text] of Object.entries(pack.instructions)) add({ key, text, ttsOk: true });
  for (const w of pack.words) {
    add({ key: w.audioKey, text: w.text, ttsOk: true });
    for (const s of w.syllables) add({ key: syllableKey(s), text: s, ttsOk: true, note: "slabika, vyslovit plynule" });
  }
  for (const s of pack.sentences) {
    add({ key: s.audioKey, text: s.text, ttsOk: true });
    for (const [pos, text] of Object.entries(s.pictureVariants ?? {}))
      add({ key: sentencePictureKey(s.id, pos as WordPosition), text, ttsOk: true, note: "věta k obrázku" });
  }
  for (const st of pack.stories) {
    // za názvem tečka → mluvčí i TTS udělají pauzu mezi názvem a textem
    add({ key: st.audioKey, text: [`${st.title}.`, ...st.sentences].join(" "), ttsOk: true, note: "název, pauza, pak příběh" });
    for (const q of st.questions) add({ key: q.audioKey, text: q.question, ttsOk: true });
  }
  for (const ch of pack.chapters)
    add({ key: ch.audioKey, text: [`${ch.title}.`, ...ch.sentences].join(" "), ttsOk: true, note: "název, pauza, pak kapitola" });
  for (const l of pack.letters) {
    add({ key: l.audioKeys.name, text: l.name, ttsOk: true, note: "název písmene" });
    add({
      key: l.audioKeys.sound,
      text: l.lower,
      ttsOk: !l.ttsSoundUnreliable,
      note: "izolovaná HLÁSKA (ne název písmene), krátce, bez přidané samohlásky",
    });
    add({
      key: l.audioKeys.anchor,
      text: `${l.lower}, jako ${l.anchorWord}`,
      ttsOk: true,
      note: "na začátku HLÁSKA (ne název písmene), krátká pauza, pak slovo",
    });
  }
  return [...out.values()];
}
