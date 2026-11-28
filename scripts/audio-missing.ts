/**
 * Vypíše audio klíče, ke kterým chybí nahrávka v public/audio/<lang>/.
 * Použití: npm run audio:missing  (volitelně --csv pro podklad pro mluvčího)
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { buildAudioManifest } from "../src/audio/manifest";
import { CS_PACK } from "../src/content/cs";

const csv = process.argv.includes("--csv");
const root = join(import.meta.dirname, "..", "public", "audio");
for (const pack of [CS_PACK]) {
  const dir = join(root, pack.lang);
  const indexFile = join(dir, "index.json");
  const index = new Set<string>(existsSync(indexFile) ? (JSON.parse(readFileSync(indexFile, "utf8")) as string[]) : []);
  const entries = buildAudioManifest(pack);
  const missing = entries.filter((e) => !index.has(e.key) || !existsSync(join(dir, `${e.key}.mp3`)));
  const critical = missing.filter((e) => !e.ttsOk);
  if (csv) {
    console.log("key;text;tts_ok;note");
    for (const e of missing) console.log(`${e.key};"${e.text.replaceAll('"', '""')}";${e.ttsOk};${e.note ?? ""}`);
  } else {
    console.log(`[${pack.lang}] klíčů celkem: ${entries.length}, bez nahrávky: ${missing.length}`);
    console.log(`  z toho NUTNÉ nahrát (TTS je vysloví špatně – izolované hlásky): ${critical.length}`);
    for (const e of critical) console.log(`   - ${e.key}  (${e.text})  ${e.note ?? ""}`);
    console.log(`  ostatní (zatím zastoupí systémový TTS): ${missing.length - critical.length}`);
  }
}
