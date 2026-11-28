/**
 * Vypíše audio klíče, ke kterým chybí nahrávka v public/audio/<lang>/.
 * Použití: npm run audio:missing  (volitelně --csv pro podklad pro mluvčího,
 * --brief pro český seznam nahrávek do tabulky: docs/nahravky/seznam-nahravek.csv)
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { buildAudioManifest } from "../src/audio/manifest";
import { CS_PACK } from "../src/content/cs";

const csv = process.argv.includes("--csv");
const brief = process.argv.includes("--brief");

const GROUPS: [string, string][] = [
  ["instr.", "1 pokyny"],
  ["fb.", "1 pokyny"],
  ["mission.", "1 pokyny"],
  ["readaloud.", "1 pokyny"],
  ["trip.", "1 pokyny"],
  ["word.", "2 slova"],
  ["syllable.", "3 slabiky"],
  ["sentence.", "4 věty"],
  ["story.", "5 příběhy"],
  ["chapter.", "6 kouzelná kniha"],
];
function group(key: string): string {
  if (key.startsWith("letter.")) {
    if (key.endsWith(".name")) return "7 názvy písmen";
    if (key.endsWith(".sound")) return "8 hlásky";
    return "9 hláska + slovo";
  }
  return GROUPS.find(([p]) => key.startsWith(p))?.[1] ?? "ostatní";
}
const cell = (v: string) => `"${v.replaceAll('"', '""')}"`;
const root = join(import.meta.dirname, "..", "public", "audio");
for (const pack of [CS_PACK]) {
  const dir = join(root, pack.lang);
  const indexFile = join(dir, "index.json");
  const index = new Set<string>(existsSync(indexFile) ? (JSON.parse(readFileSync(indexFile, "utf8")) as string[]) : []);
  const entries = buildAudioManifest(pack);
  const missing = entries.filter((e) => !index.has(e.key) || !existsSync(join(dir, `${e.key}.mp3`)));
  const critical = missing.filter((e) => !e.ttsOk);
  if (brief) {
    // BOM, aby Excel správně ukázal češtinu
    console.log("\uFEFFsoubor;co namluvit;skupina;kdo;poznámka");
    const rows = [...missing].sort((a, b) => group(a.key).localeCompare(group(b.key), "cs") || a.key.localeCompare(b.key));
    for (const e of rows) {
      const who = e.ttsOk ? (e.key.endsWith(".anchor") ? "AI, poslechnout" : "AI") : "člověk";
      console.log([cell(`${e.key}.mp3`), cell(e.text), cell(group(e.key)), cell(who), cell(e.note ?? "")].join(";"));
    }
  } else if (csv) {
    console.log("key;text;tts_ok;note");
    for (const e of missing) console.log(`${e.key};"${e.text.replaceAll('"', '""')}";${e.ttsOk};${e.note ?? ""}`);
  } else {
    console.log(`[${pack.lang}] klíčů celkem: ${entries.length}, bez nahrávky: ${missing.length}`);
    console.log(`  z toho NUTNÉ nahrát (TTS je vysloví špatně – izolované hlásky): ${critical.length}`);
    for (const e of critical) console.log(`   - ${e.key}  (${e.text})  ${e.note ?? ""}`);
    console.log(`  ostatní (zatím zastoupí systémový TTS): ${missing.length - critical.length}`);
  }
}
