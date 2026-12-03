import { type ReactNode, useState } from "react";
import { audio } from "../../app/services";
import { syllableKey } from "../../audio/manifest";
import type { LetterItem } from "../../domain/content/types";
import { isOrderAccepted } from "../../domain/mission/generator";
import type {
  BuildTask,
  LetterBySoundTask,
  LetterCaseTask,
  MissingSyllableTask,
  PetMistakeTask,
  PictureToWordTask,
  SentenceGapTask,
  SentenceOrderTask,
  SentencePictureTask,
  StoryQuestionTask,
  Task,
  WordToPictureTask,
  WordHuntTask,
  SentenceTruthTask,
  ReadDoTask,
  RhymeTask,
} from "../../domain/mission/types";
import type { Pet } from "../../domain/profile/types";
import { useT, type UiKey } from "../../i18n";
import { WORD_ART } from "../../art/words";
import { ItemPicture, Picture, ReadText } from "../common";
import { IconBulb, IconSpeaker, IconThumbDown, IconThumbUp, OkBadge, RetryBadge } from "../icons";
import { PetSvg } from "../pet/PetSvg";
import { BuildBoard } from "./BuildBoard";

export interface TaskProps<T extends Task> {
  task: T;
  revealed: boolean;
  locked: boolean;
  separators: boolean;
  pet: Pet;
  letters: LetterItem[];
  onAnswer: (correct: boolean, subItems?: string[]) => void;
  onHint: () => void;
}

const SAME = (a: string, b: string) => a.toLocaleLowerCase("cs-CZ") === b.toLocaleLowerCase("cs-CZ");

/** Tlačítko nápovědy – nápověda se počítá (pro adaptivitu), ale nikdy netrestá. */
function HintButton({ onClick, disabled }: { onClick: () => void; disabled?: boolean }) {
  const t = useT();
  return (
    <button type="button" className="btn btn-quiet hint-btn" onClick={onClick} disabled={disabled} data-testid="hint">
      <IconBulb /> {t("mission.hint")}
    </button>
  );
}

function ListenButton({ onClick, label }: { onClick: () => void; label: string }) {
  if (audio.getVoiceStatus() !== "ready") return null;
  return (
    <button type="button" className="btn btn-icon btn-sun" onClick={onClick} aria-label={label}>
      <IconSpeaker />
    </button>
  );
}

/** Nabídka odpovědí: špatná volba se označí symbolem (ne jen barvou) a zneaktivní. */
function Options({
  options,
  answer,
  render,
  onPick,
  revealed,
  locked,
  eliminated,
  kind = "text",
}: {
  options: string[];
  answer: string;
  render: (o: string) => ReactNode;
  onPick: (o: string, correct: boolean) => void;
  revealed: boolean;
  locked: boolean;
  eliminated: string[];
  kind?: "text" | "picture" | "letter";
}) {
  const [wrong, setWrong] = useState<string[]>([]);
  const [right, setRight] = useState<string | null>(null);
  return (
    <div className={`options options-${kind} options-n${options.length}`}>
      {options.map((o) => {
        const isRight = right === o || (revealed && SAME(o, answer));
        const isWrong = wrong.includes(o);
        const gone = eliminated.includes(o);
        return (
          <button
            type="button"
            key={o}
            className={`option ${isRight ? "option-ok" : ""} ${isWrong ? "option-bad" : ""} ${gone ? "option-gone" : ""}`}
            disabled={locked || revealed || isWrong || gone || right !== null}
            data-option={o}
            onClick={() => {
              const ok = SAME(o, answer);
              if (ok) setRight(o);
              else setWrong((w) => [...w, o]);
              onPick(o, ok);
            }}
          >
            {render(o)}
            {isRight && <OkBadge className="option-mark" />}
            {isWrong && <RetryBadge className="option-mark" />}
          </button>
        );
      })}
    </div>
  );
}

/** Odstraní jednu špatnou možnost (nápověda). */
function useEliminate(options: string[], answer: string) {
  const [eliminated, setEliminated] = useState<string[]>([]);
  const eliminate = () => {
    const wrong = options.filter((o) => !SAME(o, answer) && !eliminated.includes(o));
    if (wrong.length > 1) setEliminated((e) => [...e, wrong[0]!]);
  };
  return { eliminated, eliminate };
}

// ---------- word tasks ----------

export function WordToPicture({ task, revealed, locked, separators, onAnswer, onHint }: TaskProps<WordToPictureTask>) {
  const t = useT();
  const { eliminated, eliminate } = useEliminate(task.options, task.answer);
  const [hints, setHints] = useState(0);
  return (
    <div className="task-body">
      <div className="prompt-word">
        <ReadText text={task.text} syllables={task.syllables} separators={separators} />
      </div>
      <Options
        kind="picture"
        options={task.options}
        answer={task.answer}
        render={(o) => <Picture id={o} className="option-pic" />}
        onPick={(_, ok) => onAnswer(ok)}
        revealed={revealed}
        locked={locked}
        eliminated={eliminated}
      />
      <div className="task-tools">
        <HintButton
          onClick={() => {
            onHint();
            // 1. nápověda: poslech slova (při samostatném čtení se nepřehrává sám), 2.: odebere možnost
            if (hints === 0 && audio.getVoiceStatus() === "ready") void audio.say(`word.${task.wordId}`, { fallbackText: task.text });
            else eliminate();
            setHints(hints + 1);
          }}
          disabled={locked || revealed}
        />
        <span className="sr-only">{t("mission.listenWord")}</span>
      </div>
    </div>
  );
}

export function PictureToWord({ task, revealed, locked, onAnswer, onHint }: TaskProps<PictureToWordTask>) {
  const { eliminated, eliminate } = useEliminate(task.options, task.answer);
  const [hints, setHints] = useState(0);
  return (
    <div className="task-body">
      <Picture id={task.image} className="prompt-pic" />
      <Options
        options={task.options}
        answer={task.answer}
        render={(o) => <span className="read option-text">{o}</span>}
        onPick={(_, ok) => onAnswer(ok)}
        revealed={revealed}
        locked={locked}
        eliminated={eliminated}
      />
      <div className="task-tools">
        <HintButton
          onClick={() => {
            onHint();
            if (hints === 0 || audio.getVoiceStatus() !== "ready") eliminate();
            else void audio.say(`word.${task.wordId}`, { fallbackText: task.answer });
            setHints(hints + 1);
          }}
          disabled={locked || revealed}
        />
      </div>
    </div>
  );
}

export function MissingSyllable({ task, revealed, locked, onAnswer, onHint }: TaskProps<MissingSyllableTask>) {
  const { eliminated, eliminate } = useEliminate(task.options, task.answer);
  const [hints, setHints] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  return (
    <div className="task-body">
      {task.image && <Picture id={task.image} className="prompt-pic" />}
      <div className="prompt-word gap-word">
        {task.syllables.map((s, i) => (
          <span key={i} className="read gap-syl">
            {i > 0 && <span className="slot-sep">–</span>}
            {i === task.missingIndex ? (
              <span className={`gap-box ${picked || revealed ? "gap-filled" : ""}`}>{revealed ? task.answer : (picked ?? "?")}</span>
            ) : (
              s
            )}
          </span>
        ))}
      </div>
      <Options
        options={task.options}
        answer={task.answer}
        render={(o) => <span className="read option-text">{o}</span>}
        onPick={(o, ok) => {
          if (ok) setPicked(o);
          onAnswer(ok, [`syllable:${task.answer.toLocaleLowerCase("cs-CZ")}`]);
        }}
        revealed={revealed}
        locked={locked}
        eliminated={eliminated}
      />
      <div className="task-tools">
        <HintButton
          onClick={() => {
            onHint();
            if (hints === 0 && audio.getVoiceStatus() === "ready") void audio.say(`word.${task.wordId}`);
            else eliminate();
            setHints(hints + 1);
          }}
          disabled={locked || revealed}
        />
      </div>
    </div>
  );
}

export function Build({ task, revealed, locked, onAnswer, onHint }: TaskProps<BuildTask>) {
  const t = useT();
  const [placeHints, setPlaceHints] = useState(0);
  const [hints, setHints] = useState(0);
  const syllable = task.type === "syllable-build";
  const sub = syllable ? task.pieces.map((p) => `syllable:${p.toLocaleLowerCase("cs-CZ")}`) : undefined;
  const sayPieces = async () => {
    if (syllable) {
      for (const p of task.pieces) {
        await audio.say(syllableKey(p), { fallbackText: p });
        await new Promise((r) => setTimeout(r, 700));
      }
    } else {
      void audio.say(`word.${task.wordId}`, { fallbackText: task.text });
    }
  };
  return (
    <div className="task-body">
      {task.image ? (
        <Picture id={task.image} className="prompt-pic" />
      ) : (
        <ListenButton onClick={() => void audio.say(`word.${task.wordId}`, { fallbackText: task.text })} label={t("mission.listenWord")} />
      )}
      <BuildBoard
        solution={task.pieces}
        options={task.options}
        check={(seq) => seq.join("").toLocaleLowerCase("cs-CZ") === task.pieces.join("").toLocaleLowerCase("cs-CZ")}
        onResult={(ok) => onAnswer(ok, sub)}
        revealed={revealed}
        locked={locked}
        placeHints={placeHints}
        variant={syllable ? "syllable" : "letter"}
        joiner={syllable ? "dash" : "none"}
      />
      <div className="task-tools">
        <HintButton
          onClick={() => {
            onHint();
            if (hints === 0 && audio.getVoiceStatus() === "ready") void sayPieces();
            else setPlaceHints((n) => n + 1);
            setHints(hints + 1);
          }}
          disabled={locked || revealed}
        />
      </div>
    </div>
  );
}

// ---------- letters ----------

export function LetterBySound({ task, revealed, locked, onAnswer, onHint, letters }: TaskProps<LetterBySoundTask>) {
  const t = useT();
  const shape = (id: string) => {
    const l = letters.find((x) => x.id === id);
    return l ? (
      <>
        <span className="case-up">{l.upper}</span> <span className="case-lo">{l.lower}</span>
      </>
    ) : (
      id
    );
  };
  const { eliminated, eliminate } = useEliminate(task.options, task.answer);
  const voice = audio.getVoiceStatus() === "ready";
  const letter = letters.find((l) => l.id === task.letterId);
  // bez hlasu: obrázek opěrného slova a slovo s vynechaným prvním písmenem
  const hidden = letter ? "_" + task.anchorWord.slice(letter.lower.length) : task.anchorWord;
  return (
    <div className="task-body">
      <div className="row center">
        {task.anchorImage && <Picture id={task.anchorImage} className="prompt-pic small" />}
        <ListenButton onClick={() => void audio.say(task.audioKey)} label={t("common.listen")} />
        {!voice && <span className="read prompt-word">{hidden}</span>}
      </div>
      <Options
        kind="letter"
        options={task.options}
        answer={task.answer}
        render={(o) => <span className="read option-letter no-upper">{shape(o)}</span>}
        onPick={(_, ok) => onAnswer(ok)}
        revealed={revealed}
        locked={locked}
        eliminated={eliminated}
      />
      <div className="task-tools">
        <HintButton
          onClick={() => {
            onHint();
            eliminate();
          }}
          disabled={locked || revealed}
        />
      </div>
    </div>
  );
}

export function LetterCase({ task, revealed, locked, onAnswer, onHint }: TaskProps<LetterCaseTask>) {
  const { eliminated, eliminate } = useEliminate(task.options, task.answer);
  return (
    <div className="task-body">
      <div className="prompt-letter read no-upper">{task.prompt}</div>
      <Options
        kind="letter"
        options={task.options}
        answer={task.answer}
        render={(o) => <span className="read option-letter no-upper">{o}</span>}
        onPick={(_, ok) => onAnswer(ok)}
        revealed={revealed}
        locked={locked}
        eliminated={eliminated}
      />
      <div className="task-tools">
        <HintButton
          onClick={() => {
            onHint();
            eliminate();
          }}
          disabled={locked || revealed}
        />
      </div>
    </div>
  );
}

// ---------- sentences ----------

export function SentencePicture({ task, revealed, locked, onAnswer, onHint }: TaskProps<SentencePictureTask>) {
  const { eliminated, eliminate } = useEliminate(task.options, task.answer);
  const [hints, setHints] = useState(0);
  return (
    <div className="task-body">
      <p className="prompt-sentence read">{task.text}</p>
      <Options
        kind="picture"
        options={task.options}
        answer={task.answer}
        render={(o) => <Picture id={o} className="option-pic" />}
        onPick={(_, ok) => onAnswer(ok)}
        revealed={revealed}
        locked={locked}
        eliminated={eliminated}
      />
      <div className="task-tools">
        <HintButton
          onClick={() => {
            onHint();
            if (hints === 0 && audio.getVoiceStatus() === "ready") void audio.say(task.audioKey);
            else eliminate();
            setHints(hints + 1);
          }}
          disabled={locked || revealed}
        />
      </div>
    </div>
  );
}

export function SentenceGap({ task, revealed, locked, onAnswer, onHint }: TaskProps<SentenceGapTask>) {
  const { eliminated, eliminate } = useEliminate(task.options, task.answer);
  const [picked, setPicked] = useState<string | null>(null);
  return (
    <div className="task-body">
      <Picture id={task.image} className="prompt-pic small" />
      <p className="prompt-sentence read">
        {task.tokens.map((tok, i) => (
          <span key={i}>
            {i > 0 && " "}
            {i === task.gapIndex ? (
              <span className={`gap-box ${picked || revealed ? "gap-filled" : ""}`}>{revealed ? task.answer : (picked ?? "?")}</span>
            ) : (
              tok
            )}
          </span>
        ))}
        .
      </p>
      <Options
        options={task.options}
        answer={task.answer}
        render={(o) => <span className="read option-text">{o}</span>}
        onPick={(o, ok) => {
          if (ok) setPicked(o);
          onAnswer(ok);
        }}
        revealed={revealed}
        locked={locked}
        eliminated={eliminated}
      />
      <div className="task-tools">
        <HintButton
          onClick={() => {
            onHint();
            eliminate();
          }}
          disabled={locked || revealed}
        />
      </div>
    </div>
  );
}

export function SentenceOrder({ task, revealed, locked, onAnswer, onHint }: TaskProps<SentenceOrderTask>) {
  const [placeHints, setPlaceHints] = useState(0);
  const solution = task.accepted[0]!;
  // řešení zobrazujeme v podobě zamíchaných tokenů (zachová velikost písmen)
  const display = solution.map((s) => task.shuffled.find((x) => SAME(x, s)) ?? s);
  return (
    <div className="task-body">
      <Picture id={task.image} className="prompt-pic small" />
      <BuildBoard
        solution={display}
        options={task.shuffled}
        check={(seq) => isOrderAccepted(task, seq)}
        onResult={(ok) => onAnswer(ok)}
        revealed={revealed}
        locked={locked}
        placeHints={placeHints}
        variant="word"
        joiner="space"
      />
      <div className="task-tools">
        <HintButton
          onClick={() => {
            onHint();
            setPlaceHints((n) => n + 1);
          }}
          disabled={locked || revealed}
        />
      </div>
    </div>
  );
}

// ---------- stories ----------

export function StoryQuestion({ task, revealed, locked, onAnswer, onHint }: TaskProps<StoryQuestionTask>) {
  const t = useT();
  const { eliminated, eliminate } = useEliminate(task.options, task.answer);
  const [hints, setHints] = useState(0);
  return (
    <div className="task-body story-task">
      <article className="story-card">
        {task.image && <Picture id={task.image} className="story-pic" />}
        <div>
          <h3 className="read">{task.title}</h3>
          {task.sentences.map((s, i) => (
            <p key={i} className="read story-line">
              {s}
            </p>
          ))}
        </div>
      </article>
      <p className="question">
        <span className="q-label">{t("mission.question")}:</span> <span className="read">{task.question}</span>
      </p>
      <Options
        options={task.options}
        answer={task.answer}
        render={(o) => <span className="read option-text">{o}</span>}
        onPick={(_, ok) => onAnswer(ok)}
        revealed={revealed}
        locked={locked}
        eliminated={eliminated}
      />
      <div className="task-tools">
        <HintButton
          onClick={() => {
            onHint();
            if (hints === 0 && audio.getVoiceStatus() === "ready") void audio.say(`story.${task.storyId}`);
            else eliminate();
            setHints(hints + 1);
          }}
          disabled={locked || revealed}
        />
      </div>
    </div>
  );
}

// ---------- pet mistake ----------

/**
 * Mazlíček zkouší číst a občas se splete. Dítě rozhodne, jestli četl dobře,
 * a když ne, opraví ho. Učí se tím, že učí někoho jiného – a nebojí se chyby.
 */
export function PetMistake({ task, revealed, locked, pet, onAnswer, onHint }: TaskProps<PetMistakeTask>) {
  const t = useT();
  const [phase, setPhase] = useState<"judge" | "fix" | "done">("judge");
  const [bad, setBad] = useState<"up" | "down" | null>(null);
  const [pose, setPose] = useState<"think" | "oops" | "cheer">("think");
  const fix = task.fixOptions;
  const say = () => audio.speak(task.petSays);

  const judge = (kidSaysCorrect: boolean) => {
    if (kidSaysCorrect === task.petCorrect) {
      if (task.petCorrect) {
        setPose("cheer");
        setPhase("done");
        void audio.say("fb.pet_right");
        onAnswer(true);
      } else {
        setPose("oops");
        setPhase("fix");
        void audio.say("instr.pet_fix");
      }
    } else {
      setBad(kidSaysCorrect ? "up" : "down");
      onAnswer(false);
    }
  };

  return (
    <div className="task-body pet-task">
      <div className="pet-reader">
        <PetSvg species={pet.species} color={pet.color} stage={pet.stage} wearing={pet.wearing} pose={pose} className="pet-reader-svg" />
        <div className="bubble" onClick={say}>
          {t("mission.petSays", { word: "" })}
          <b className="read">{task.petSays}</b>
        </div>
      </div>
      <div className="word-card read" data-testid="pet-word">
        {task.text}
      </div>
      {phase === "judge" && !revealed && (
        <div className="options options-text options-n2">
          <button
            type="button"
            className={`option judge ${bad === "up" ? "option-bad" : ""}`}
            disabled={locked || bad === "up"}
            onClick={() => judge(true)}
            data-testid="pet-right"
          >
            <IconThumbUp /> {t("mission.petRight")}
          </button>
          <button
            type="button"
            className={`option judge ${bad === "down" ? "option-bad" : ""}`}
            disabled={locked || bad === "down"}
            onClick={() => judge(false)}
            data-testid="pet-wrong"
          >
            <IconThumbDown /> {t("mission.petWrong")}
          </button>
        </div>
      )}
      {(phase === "fix" || (revealed && !task.petCorrect)) && (
        <>
          <p className="question">{t("mission.whatIsWritten")}</p>
          <Options
            options={fix}
            answer={task.text}
            render={(o) => <span className="read option-text">{o}</span>}
            onPick={(_, ok) => {
              if (ok) {
                setPose("cheer");
                void audio.say("fb.pet_thanks");
              }
              onAnswer(ok);
            }}
            revealed={revealed}
            locked={locked}
            eliminated={[]}
          />
        </>
      )}
      <div className="task-tools">
        <HintButton
          onClick={() => {
            onHint();
            void audio.say(`word.${task.wordId}`, { fallbackText: task.text });
          }}
          disabled={locked || revealed || audio.getVoiceStatus() !== "ready"}
        />
      </div>
    </div>
  );
}

// ---------- je to pravda? ----------

export function SentenceTruth({ task, revealed, locked, onAnswer, onHint }: TaskProps<SentenceTruthTask>) {
  const t = useT();
  return (
    <div className="task-body">
      <Picture id={task.image} className="prompt-pic" />
      <p className="prompt-sentence read">{task.text}</p>
      <Options
        kind="text"
        options={task.options}
        answer={task.answer}
        render={(o) => (
          <span className="truth-option">
            {o === "ano" ? <IconThumbUp /> : <IconThumbDown />}
            {t(o === "ano" ? "truth.yes" : "truth.no")}
          </span>
        )}
        onPick={(_, ok) => onAnswer(ok)}
        revealed={revealed}
        locked={locked}
        eliminated={[]}
      />
      <div className="task-tools">
        <HintButton
          onClick={() => {
            onHint();
            void audio.speak(task.text);
          }}
          disabled={locked || revealed || audio.getVoiceStatus() !== "ready"}
        />
      </div>
    </div>
  );
}

// ---------- přečti a udělej ----------

export function ReadDo({ task, revealed, locked, onAnswer, onHint }: TaskProps<ReadDoTask>) {
  const t = useT();
  const [obj, setObj] = useState<string | null>(null);
  const [placed, setPlaced] = useState<{ object: string; place: string } | null>(null);
  const [wrongs, setWrongs] = useState(0);
  const [hint, setHint] = useState(false);
  const shown = revealed ? task.answer : placed;

  const put = (place: string) => {
    if (!obj || locked || revealed || placed) return;
    const ok = obj === task.answer.object && place === task.answer.place;
    if (ok) {
      audio.effect("pop");
      setPlaced({ object: obj, place });
      onAnswer(true);
    } else {
      setWrongs((w) => w + 1);
      setObj(null);
      onAnswer(false);
    }
  };

  return (
    <div className="task-body read-do">
      <p className="prompt-sentence read">{task.text}</p>
      <p className="hint center">{obj ? t("do.pickPlace") : t("do.pickObject")}</p>
      <div className="do-objects">
        {task.objects.map((o) => (
          <button
            type="button"
            key={o}
            className={`do-object ${obj === o ? "selected" : ""} ${hint && o === task.answer.object && !obj ? "hinted" : ""}`}
            data-id={o}
            aria-pressed={obj === o}
            aria-label={t(`item.${o}` as UiKey)}
            disabled={locked || revealed || !!placed || shown?.object === o}
            onClick={() => {
              audio.effect("tap");
              setObj(o);
            }}
          >
            <ItemPicture id={o} />
          </button>
        ))}
      </div>
      <div className="do-places">
        {task.places.map((p) => (
          <button
            type="button"
            key={p}
            className={`do-place ${shown?.place === p ? "filled" : ""} ${hint && obj && p === task.answer.place ? "hinted" : ""}`}
            data-id={p}
            aria-label={t(`item.${p}` as UiKey)}
            disabled={locked || revealed || !!placed || !obj}
            onClick={() => put(p)}
          >
            <ItemPicture id={p} className="do-place-pic" />
            {shown?.place === p && <ItemPicture id={shown.object} className="do-placed" />}
          </button>
        ))}
      </div>
      {wrongs > 0 && !placed && !revealed && <p className="hint center">{t("do.again")}</p>}
      <div className="task-tools">
        <HintButton
          onClick={() => {
            onHint();
            setHint(true);
          }}
          disabled={locked || revealed || !!placed}
        />
      </div>
    </div>
  );
}

// ---------- rýmy ----------

export function Rhyme({ task, revealed, locked, onAnswer, onHint }: TaskProps<RhymeTask>) {
  const t = useT();
  const { eliminated, eliminate } = useEliminate(task.options, task.answer);
  return (
    <div className="task-body">
      <div className="row center">
        {task.image && <Picture id={task.image} className="prompt-pic small" />}
        <span className="read prompt-word">{task.word}</span>
        <ListenButton onClick={() => void audio.speak(task.word)} label={t("common.listen")} />
      </div>
      <p className="hint center">{t("rhyme.question", { word: task.word })}</p>
      <Options
        kind="text"
        options={task.options}
        answer={task.answer}
        render={(o) => <span className="read option-text">{o}</span>}
        onPick={(o, ok) => {
          void audio.speak(o);
          onAnswer(ok);
        }}
        revealed={revealed}
        locked={locked}
        eliminated={eliminated}
      />
      <div className="task-tools">
        <HintButton
          onClick={() => {
            onHint();
            eliminate();
          }}
          disabled={locked || revealed}
        />
      </div>
    </div>
  );
}

// ---------- najdi všechna slova ----------

/** České tvary: 1 slovo, 2–4 slova, 5+ slov. */
const slov = (n: number) => (n === 1 ? "slovo" : n >= 2 && n <= 4 ? "slova" : "slov");

export function WordHunt({ task, revealed, locked, onAnswer, onHint }: TaskProps<WordHuntTask>) {
  const t = useT();
  const [found, setFound] = useState<string[]>([]);
  const [wrong, setWrong] = useState<string[]>([]);
  const [hinted, setHinted] = useState<string | null>(null);
  const need = task.targets.length;
  const done = revealed ? task.targets : found;
  const left = need - done.length;

  const tap = (w: string) => {
    if (locked || revealed || found.includes(w) || wrong.includes(w)) return;
    if (task.targets.includes(w)) {
      audio.effect("pop");
      void audio.speak(w);
      const next = [...found, w];
      setFound(next);
      setHinted(null);
      if (next.length === need) onAnswer(true);
    } else {
      audio.effect("retry");
      setWrong((x) => [...x, w]);
      // jen první omyl se počítá jako chyba (parťák povzbudí); další už úlohu neukončí
      if (wrong.length === 0) onAnswer(false);
    }
  };

  return (
    <div className="task-body hunt">
      <div className="hunt-head">
        {task.kind === "grapheme" ? (
          <span className="hunt-grapheme read no-upper" aria-label={task.label}>
            {task.label}
          </span>
        ) : (
          <>
            {task.icon && <AnyPicture id={task.icon} className="hunt-icon" />}
            <span className="hunt-label">{task.label}</span>
          </>
        )}
      </div>
      <div className="hunt-counter" aria-live="polite" data-testid="hunt-counter">
        <span>
          {t("hunt.find", { n: need, slov: slov(need) })}
          {" · "}
          <b>{left > 0 ? t("hunt.left", { n: left }) : t("hunt.allFound")}</b>
        </span>
        <span className="hunt-dots" aria-hidden>
          {task.targets.map((_, i) => (
            <i key={i} className={i < done.length ? "on" : ""} />
          ))}
        </span>
      </div>
      <div className="hunt-grid">
        {task.words.map((w) => {
          const isFound = done.includes(w);
          const isWrong = wrong.includes(w);
          return (
            <button
              type="button"
              key={w}
              className={`hunt-word read ${isFound ? "found" : ""} ${isWrong ? "nope" : ""} ${hinted === w ? "hinted" : ""}`}
              data-word={w}
              disabled={locked || isFound || isWrong}
              onClick={() => tap(w)}
            >
              {w}
              {isFound && <OkBadge className="option-mark" />}
              {isWrong && <RetryBadge className="option-mark" />}
            </button>
          );
        })}
      </div>
      <div className="task-tools">
        <HintButton
          onClick={() => {
            onHint();
            setHinted(task.targets.find((x) => !found.includes(x)) ?? null);
          }}
          disabled={locked || revealed || left === 0}
        />
      </div>
    </div>
  );
}

/** Obrázek slova nebo předmětu podle id. */
function AnyPicture({ id, className }: { id: string; className?: string }) {
  return WORD_ART[id] ? <Picture id={id} className={className} /> : <ItemPicture id={id} className={className} />;
}

export function TaskView(props: TaskProps<Task>) {
  const { task } = props;
  switch (task.type) {
    case "syllable-build":
    case "letter-build":
      return <Build {...props} task={task} />;
    case "word-to-picture":
      return <WordToPicture {...props} task={task} />;
    case "picture-to-word":
      return <PictureToWord {...props} task={task} />;
    case "missing-syllable":
      return <MissingSyllable {...props} task={task} />;
    case "letter-by-sound":
      return <LetterBySound {...props} task={task} />;
    case "letter-case":
      return <LetterCase {...props} task={task} />;
    case "sentence-picture":
      return <SentencePicture {...props} task={task} />;
    case "sentence-gap":
      return <SentenceGap {...props} task={task} />;
    case "sentence-order":
      return <SentenceOrder {...props} task={task} />;
    case "story-question":
      return <StoryQuestion {...props} task={task} />;
    case "pet-mistake":
      return <PetMistake {...props} task={task} />;
    case "word-hunt":
      return <WordHunt {...props} task={task} />;
    case "sentence-truth":
      return <SentenceTruth {...props} task={task} />;
    case "read-do":
      return <ReadDo {...props} task={task} />;
    case "rhyme":
      return <Rhyme {...props} task={task} />;
  }
}
