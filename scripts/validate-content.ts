/** Kontrola výukového obsahu (ID, řešení v nabídce, obrázky, slabiky). */
import { WORD_ART } from "../src/art/words";
import { CS_PACK } from "../src/content/cs";
import { validatePack } from "../src/domain/content/validate";

const issues = validatePack(CS_PACK, new Set(Object.keys(WORD_ART)));
if (issues.length) {
  for (const i of issues) console.error(`✗ ${i.id}: ${i.message}`);
  process.exit(1);
}
console.log(`✓ obsah ${CS_PACK.id} v${CS_PACK.version}: ${CS_PACK.words.length} slov, ${CS_PACK.sentences.length} vět, ${CS_PACK.stories.length} příběhů – bez chyb`);
