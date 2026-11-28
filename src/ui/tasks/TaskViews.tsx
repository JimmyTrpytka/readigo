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
} from "../../domain/mission/types";
import type { Pet } from "../../domain/profile/types";
import { useT } from "../../i18n";
import { Picture, ReadText } from "../common";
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
            if (hints === 0 && audio.getVoiceStatus() === "ready") void audio.say(`sentence.${task.sentenceId}`);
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
  }
}
