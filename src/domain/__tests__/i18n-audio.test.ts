import { describe, expect, it } from "vitest";
import { buildAudioManifest, syllableKey } from "../../audio/manifest";
import { CS_PACK } from "../../content/cs";
import { cs } from "../../i18n/cs";
import { en } from "../../i18n/en";
import { METHODS } from "../methods";

describe("audio manifest", () => {
  const m = buildAudioManifest(CS_PACK);
  it("has unique keys covering words, syllables, instructions", () => {
    expect(new Set(m.map((e) => e.key)).size).toBe(m.length);
    expect(m.find((e) => e.key === "word.kolo")).toBeDefined();
    expect(m.find((e) => e.key === "syllable.ko")).toBeDefined();
    expect(m.find((e) => e.key === "instr.build_syllables")).toBeDefined();
  });
  it("isolated consonant sounds are flagged as unsafe for TTS", () => {
    expect(m.find((e) => e.key === "letter.m.sound")!.ttsOk).toBe(false);
    expect(m.find((e) => e.key === "letter.m.anchor")!.ttsOk).toBe(true);
  });
  it("syllable keys are filename-safe", () => {
    expect(syllableKey("ník")).toBe("syllable.ni_k");
    for (const e of m) expect(e.key).toMatch(/^[a-z0-9._-]+$/);
  });
});

describe("i18n", () => {
  it("method names exist in UI strings", () => {
    for (const method of Object.values(METHODS)) {
      expect(cs).toHaveProperty(method.nameKey);
      expect(cs).toHaveProperty(method.descriptionKey);
    }
  });
  it("english keys are a subset of czech keys", () => {
    for (const k of Object.keys(en)) expect(cs).toHaveProperty(k);
  });
});
