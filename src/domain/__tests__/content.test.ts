import { describe, expect, it } from "vitest";
import { CS_PACK } from "../../content/cs";
import { validatePack } from "../content/validate";

describe("seed content (cs)", () => {
  it("passes validation", () => {
    expect(validatePack(CS_PACK)).toEqual([]);
  });
  it("has the planned amounts", () => {
    expect(CS_PACK.words).toHaveLength(40);
    expect(CS_PACK.sentences).toHaveLength(30);
    expect(CS_PACK.stories).toHaveLength(6);
  });
  it("syllables always join back to the word", () => {
    for (const w of CS_PACK.words) expect(w.syllables.join("")).toBe(w.text);
  });
});
