import type { LetterItem } from "../../domain/content/types";
import { asciiKey } from "../../domain/util/ascii";

/**
 * Česká písmena v pořadí zavádění (orientačně podle slabikářů: nejdřív samohlásky
 * a „zpívavé“ souhlásky M, L, S…). Rozlišujeme NÁZEV písmene („em“) a HLÁSKU („m“).
 *
 * ttsSoundUnreliable: systémové TTS izolovanou souhlásku obvykle přečte jako název
 * písmene („em“, „bé“) – to je pro výuku hlásek chybně. U těchto písmen aplikace
 * místo „hlásky“ přes TTS přehraje opěrné slovo („m jako malina“), dokud nebude nahrávka.
 */
const L = (
  order: number,
  upper: string,
  lower: string,
  name: string,
  anchorWord: string,
  anchorImage: string | undefined,
  ttsSoundUnreliable: boolean,
): LetterItem => {
  const id = asciiKey(lower);
  return {
    id,
    kind: "letter",
    lang: "cs",
    upper,
    lower,
    name,
    anchorWord,
    anchorImage,
    order,
    ttsSoundUnreliable,
    audioKeys: { name: `letter.${id}.name`, sound: `letter.${id}.sound`, anchor: `letter.${id}.anchor` },
  };
};

export const CS_LETTERS: LetterItem[] = [
  L(1, "A", "a", "á", "auto", "auto", false),
  L(2, "M", "m", "em", "malina", "malina", true),
  L(3, "E", "e", "é", "Ema", undefined, false),
  L(4, "L", "l", "el", "lev", "lev", true),
  L(5, "O", "o", "ó", "oko", undefined, false),
  L(6, "S", "s", "es", "sova", "sova", true),
  L(7, "P", "p", "pé", "pes", "pes", true),
  L(8, "U", "u", "ú", "ucho", undefined, false),
  L(9, "I", "i", "í", "iglú", undefined, false),
  L(10, "T", "t", "té", "táta", undefined, true),
  L(11, "V", "v", "vé", "voda", "voda", true),
  L(12, "K", "k", "ká", "kolo", "kolo", true),
  L(13, "D", "d", "dé", "dům", "dum", true),
  L(14, "N", "n", "en", "nos", "nos", true),
  L(15, "R", "r", "er", "ruka", "ruka", true),
  L(16, "B", "b", "bé", "bota", "bota", true),
  L(17, "Y", "y", "ypsilon", "ryba", "ryba", false),
  L(18, "J", "j", "jé", "jablko", undefined, true),
  L(19, "Z", "z", "zet", "zebra", undefined, true),
  L(20, "H", "h", "há", "hora", "hora", true),
  L(21, "C", "c", "cé", "cibule", undefined, true),
  L(22, "Č", "č", "čé", "čepice", undefined, true),
  L(23, "Š", "š", "eš", "šaty", "saty", true),
  L(24, "Ž", "ž", "žet", "žirafa", "zirafa", true),
  L(25, "Ř", "ř", "eř", "řeka", undefined, true),
  L(26, "CH", "ch", "chá", "chleba", undefined, true),
  L(27, "F", "f", "ef", "fotbal", undefined, true),
  L(28, "G", "g", "gé", "guma", undefined, true),
  L(29, "Ě", "ě", "ije", "měsíc", "mesic", true),
  L(30, "Ů", "ů", "ů s kroužkem", "dům", "dum", false),
];
