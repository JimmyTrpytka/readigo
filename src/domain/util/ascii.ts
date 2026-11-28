const DIACRITICS: Record<string, string> = {
  á: "a_", č: "c_", ď: "d_", é: "e_", ě: "e__", í: "i_", ň: "n_", ó: "o_",
  ř: "r_", š: "s_", ť: "t_", ú: "u_", ů: "u__", ý: "y_", ž: "z_",
};

/** Bezpečný klíč pro názvy souborů (audio): „ník“ → `ni_k`, „ů“ → `u__`. */
export function asciiKey(text: string): string {
  return Array.from(text.toLocaleLowerCase("cs-CZ"))
    .map((c) => DIACRITICS[c] ?? c)
    .join("");
}
