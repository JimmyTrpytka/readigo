import { buildAudioManifest } from "../audio/manifest";
import { CS_PACK } from "../content/cs";
import type { ContentPack, TeachingLang } from "../domain/content/types";
import { getLanguage } from "../domain/language";
import { AudioService } from "../platform/audio/audio";
import { ReadigoDB } from "../platform/storage/db";
import { Repository } from "../platform/storage/repository";

/** Jediné místo, kde se skládají platformní služby (snadná výměna pro Capacitor). */
export const db = new ReadigoDB();
export const repo = new Repository(db);

const PACKS: Record<TeachingLang, ContentPack> = { cs: CS_PACK, en: CS_PACK /* EN pack zatím není */ };
export const getPack = (lang: TeachingLang): ContentPack => PACKS[lang];

export const audio = new AudioService("cs", getLanguage("cs").bcp47);
audio.loadManifest(buildAudioManifest(CS_PACK));

let started = false;
export function startServices() {
  if (started) return;
  started = true;
  audio.detectVoice();
  void audio.loadRecordings(import.meta.env.BASE_URL);
}
