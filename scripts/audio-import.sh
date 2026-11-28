#!/usr/bin/env bash
# Zapojí nahrávky do hry: ořízne ticho na začátku/konci, srovná hlasitost
# (−16 LUFS), uloží jako public/audio/<jazyk>/<klíč>.mp3 a zapíše klíč do index.json.
#
# Použití: scripts/audio-import.sh cs instr.word_to_picture=/cesta/k/souboru.mp3 [další klíč=soubor …]
set -euo pipefail
lang="$1"; shift
dir="$(dirname "$0")/../public/audio/$lang"
mkdir -p "$dir"
keys=()
for pair in "$@"; do
  key="${pair%%=*}"; src="${pair#*=}"
  [[ "$key" =~ ^[a-z0-9_.]+$ ]] || { echo "Neplatný klíč: $key" >&2; exit 1; }
  ffmpeg -hide_banner -loglevel error -y -i "$src" \
    -af "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.12,areverse,loudnorm=I=-16:TP=-1.5:LRA=11" \
    -ar 44100 -ac 1 -b:a 128k "$dir/$key.mp3"
  keys+=("$key")
  echo "✓ $key"
done
node -e '
const fs = require("fs"); const f = process.argv[1];
const cur = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : [];
const all = [...new Set([...cur, ...process.argv.slice(2)])].sort();
fs.writeFileSync(f, JSON.stringify(all, null, 2) + "\n");
console.log(`index.json: ${all.length} nahrávek`);
' "$dir/index.json" "${keys[@]}"
