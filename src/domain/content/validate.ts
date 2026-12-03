import type { ContentPack, SentenceItem, WordItem } from "./types";

export interface ContentIssue {
  id: string;
  message: string;
}

const lower = (s: string) => s.toLocaleLowerCase("cs-CZ");

/** Kontrola jednoho slova – používá ji i editor vlastních slov. */
export function validateWord(w: Pick<WordItem, "id" | "text" | "syllables">): ContentIssue[] {
  const issues: ContentIssue[] = [];
  if (!w.text.trim()) issues.push({ id: w.id, message: "empty_text" });
  if (/\s/.test(w.text.trim())) issues.push({ id: w.id, message: "single_word_only" });
  if (w.syllables.length > 0 && w.syllables.join("") !== w.text)
    issues.push({ id: w.id, message: "syllables_mismatch" });
  if (w.syllables.some((s) => !s)) issues.push({ id: w.id, message: "empty_syllable" });
  return issues;
}

function validateSentence(s: SentenceItem, images: Set<string>): ContentIssue[] {
  const issues: ContentIssue[] = [];
  const joined = s.tokens.join(" ");
  if (s.text.replace(/[.!?]$/, "") !== joined) issues.push({ id: s.id, message: "tokens_mismatch" });
  if (!images.has(s.image)) issues.push({ id: s.id, message: `unknown_image:${s.image}` });
  for (const d of s.distractorImages) {
    if (!images.has(d)) issues.push({ id: s.id, message: `unknown_image:${d}` });
    if (d === s.image) issues.push({ id: s.id, message: "distractor_equals_answer" });
  }
  if (s.gap) {
    const answer = s.tokens[s.gap.index];
    if (!answer) issues.push({ id: s.id, message: "gap_out_of_range" });
    else if (!s.gap.options.includes(answer)) issues.push({ id: s.id, message: "gap_answer_missing" });
    if (new Set(s.gap.options.map(lower)).size !== s.gap.options.length)
      issues.push({ id: s.id, message: "gap_duplicate_options" });
  }
  for (const alt of s.altOrders ?? []) {
    const a = [...alt].map(lower).sort().join(" ");
    const b = [...s.tokens].map(lower).sort().join(" ");
    if (a !== b) issues.push({ id: s.id, message: "alt_order_tokens_differ" });
  }
  return issues;
}

/** Validace celého balíčku obsahu (unikátní ID, odkazy na obrázky, řešení v nabídce…). */
export function validatePack(pack: ContentPack, knownImages?: Set<string>): ContentIssue[] {
  const issues: ContentIssue[] = [];
  const images = knownImages ?? new Set(pack.words.map((w) => w.image).filter((x): x is string => !!x));

  const seen = new Set<string>();
  const dup = (id: string) => {
    if (seen.has(id)) issues.push({ id, message: "duplicate_id" });
    seen.add(id);
  };

  for (const w of pack.words) {
    dup(`word:${w.id}`);
    issues.push(...validateWord(w));
    if (w.image && !images.has(w.image)) issues.push({ id: w.id, message: `unknown_image:${w.image}` });
  }
  // slovo k obrázku (pro kontrolu vět k obrázku)
  const imageWord = new Map(pack.words.filter((w) => w.image).map((w) => [w.image!, w.text.toLocaleLowerCase(pack.lang)]));
  for (const s of pack.sentences) {
    dup(`sentence:${s.id}`);
    issues.push(...validateSentence(s, images));
    for (const [pos, text] of Object.entries(s.pictureVariants ?? {})) {
      // slovo z obrázku musí být přesně tam, kde varianta tvrdí – hra pozice střídá
      const words = text.replace(/[.!?]$/, "").toLocaleLowerCase(pack.lang).split(" ");
      const expected = imageWord.get(s.image);
      if (!expected) continue;
      const at = words.indexOf(expected);
      const ok = pos === "start" ? at === 0 : pos === "end" ? at === words.length - 1 : at > 0 && at < words.length - 1;
      if (!ok) issues.push({ id: s.id, message: `picture_variant_${pos}_position:${expected}` });
      for (const d of s.distractorImages)
        if (imageWord.has(d) && words.includes(imageWord.get(d)!)) issues.push({ id: s.id, message: `picture_variant_${pos}_mentions:${d}` });
    }
  }
  // najdi všechna slova: jednoznačné sady
  const topicOwner = new Map<string, string>();
  for (const h of pack.hunts ?? []) {
    dup(`hunt:${h.id}`);
    if (h.targets.length < 5) issues.push({ id: h.id, message: "hunt_needs_5_targets" });
    if (h.kind === "grapheme") {
      const gs = (h.grapheme ?? "").split("|").filter(Boolean);
      const has = (w: string) => gs.some((g) => w.toLocaleLowerCase(pack.lang).includes(g));
      for (const w of h.targets) if (!has(w)) issues.push({ id: h.id, message: `hunt_target_without_grapheme:${w}` });
      for (const w of h.others ?? []) if (has(w)) issues.push({ id: h.id, message: `hunt_other_with_grapheme:${w}` });
      if ((h.others ?? []).length < 5) issues.push({ id: h.id, message: "hunt_needs_5_others" });
    } else {
      for (const w of h.targets) {
        const owner = topicOwner.get(w);
        if (owner && owner !== h.id) issues.push({ id: h.id, message: `hunt_word_in_two_topics:${w}` });
        topicOwner.set(w, h.id);
      }
    }
  }
  // rýmy: každé slovo jen v jedné skupině (jinak by „nerýmující se“ možnost mohla rýmovat)
  const rhymeOwner = new Map<string, string>();
  for (const g of pack.rhymes ?? []) {
    if (g.words.length < 2) issues.push({ id: g.id, message: "rhyme_group_needs_2_words" });
    for (const w of g.words) {
      if (rhymeOwner.has(w)) issues.push({ id: g.id, message: `rhyme_word_in_two_groups:${w}` });
      rhymeOwner.set(w, g.id);
    }
  }
  for (const t of pack.truths ?? []) {
    dup(`truth:${t.id}`);
    if (!images.has(t.image)) issues.push({ id: t.id, message: `unknown_image:${t.image}` });
  }
  for (const st of pack.stories) {
    dup(`story:${st.id}`);
    if (st.sentences.length < 2 || st.sentences.length > 5) issues.push({ id: st.id, message: "story_length_2_5" });
    for (const q of st.questions) {
      dup(`q:${q.id}`);
      if (!q.options.includes(q.answer)) issues.push({ id: q.id, message: "answer_not_in_options" });
      if (new Set(q.options).size !== q.options.length) issues.push({ id: q.id, message: "duplicate_options" });
    }
  }
  for (const l of pack.letters) dup(`letter:${l.id}`);
  for (const c of pack.chapters) dup(`chapter:${c.id}`);
  return issues;
}
