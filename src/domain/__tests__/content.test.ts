import { describe, expect, it } from "vitest";
import { CS_PACK } from "../../content/cs";
import { validatePack } from "../content/validate";

describe("seed content (cs)", () => {
  it("passes validation", () => {
    expect(validatePack(CS_PACK)).toEqual([]);
  });
  it("has the planned amounts", () => {
    expect(CS_PACK.words).toHaveLength(40);
    expect(CS_PACK.sentences).toHaveLength(50);
    expect(CS_PACK.stories).toHaveLength(10);
  });
  it("syllables always join back to the word", () => {
    for (const w of CS_PACK.words) expect(w.syllables.join("")).toBe(w.text);
  });
});

describe("věty k obrázku", () => {
  it("rozhodující slovo je až na konci a začátek věty obrázek neprozradí", () => {
    const wordOf = new Map(CS_PACK.words.filter((w) => w.image).map((w) => [w.image!, w.text.toLocaleLowerCase("cs")]));
    for (const s of CS_PACK.sentences) {
      expect(s.pictureText, s.id).toBeTruthy();
      const words = s.pictureText!.replace(/[.!?]$/, "").toLocaleLowerCase("cs").split(" ");
      expect(words.at(-1), s.id).toBe(wordOf.get(s.image));
      // žádný z obrázků (správný ani rozlišovací) není zmíněn dřív než na konci
      for (const img of [s.image, ...s.distractorImages]) {
        expect(words.slice(0, -1), `${s.id}:${img}`).not.toContain(wordOf.get(img));
      }
    }
  });
});
