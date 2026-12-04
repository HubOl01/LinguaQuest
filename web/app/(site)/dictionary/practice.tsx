"use client";

import { useEffect, useRef, useState } from "react";
import { reviewDictionaryEntry, type DictionaryEntry } from "@/stores/personal-dictionary";
import styles from "./dictionary.module.css";

const modes = {
  cards: { title: "Карточки", description: "Вспомни перевод и проверь себя." },
  quiz: { title: "Выбери перевод", description: "Найди верный перевод среди вариантов." },
};

type Mode = keyof typeof modes;
type Question = { entry: DictionaryEntry; options: string[] };
type Answer = { entry: DictionaryEntry; correct: boolean };
type Round = { mode: Mode; questions: Question[]; answers: Answer[] };

function shuffle<T>(items: readonly T[]) {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[other]] = [shuffled[other], shuffled[index]];
  }
  return shuffled;
}

function translationKey(translation: string) {
  return translation.trim().replace(/\s+/g, " ").toLowerCase();
}

function makeRound(mode: Mode, entries: DictionaryEntry[], terms = entries): Round {
  const translations = new Map<string, string>();
  for (const { translation } of entries) {
    const key = translationKey(translation);
    if (key) translations.set(key, translation);
  }

  const ordered = shuffle(terms).sort((a, b) => Number(a.remembered) - Number(b.remembered));
  const candidates = mode === "quiz" ? ordered.filter(entry => translationKey(entry.translation)) : ordered;
  const questions = candidates.slice(0, 10).map(entry => {
    if (mode === "cards") return { entry, options: [] };
    const distractors = [...translations]
      .filter(([key]) => key !== translationKey(entry.translation))
      .map(([, translation]) => translation);
    return {
      entry,
      options: shuffle([entry.translation, ...shuffle(distractors).slice(0, 3)]),
    };
  });
  return { mode, questions, answers: [] };
}

export function DictionaryPractice({ entries }: { entries: DictionaryEntry[] }) {
  const [round, setRound] = useState<Round>();
  const [revealed, setRevealed] = useState(false);
  const [choice, setChoice] = useState<string>();
  const [failed, setFailed] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const translation = useRef<HTMLParagraphElement>(null);
  const cardsButton = useRef<HTMLButtonElement>(null);
  const quizButton = useRef<HTMLButtonElement>(null);
  const returnTo = useRef<Mode>(null);
  const answerCount = round?.answers.length;

  useEffect(() => {
    if (answerCount !== undefined) heading.current?.focus();
    else if (returnTo.current) {
      const button = returnTo.current === "quiz" ? quizButton.current : cardsButton.current;
      (button?.disabled ? cardsButton.current : button)?.focus();
      returnTo.current = null;
    }
  }, [round?.questions, answerCount]);

  useEffect(() => {
    if (revealed) translation.current?.focus();
  }, [revealed]);

  function resetAnswer() {
    setRevealed(false);
    setChoice(undefined);
    setFailed(false);
  }

  function start(mode: Mode, terms?: DictionaryEntry[]) {
    resetAnswer();
    setRound(makeRound(mode, entries, terms));
  }

  const distinctTranslations = new Set(entries.map(entry => translationKey(entry.translation)));
  distinctTranslations.delete("");
  const quizAvailable = distinctTranslations.size >= 2;

  function exit() {
    returnTo.current = round?.mode ?? null;
    setRound(undefined);
  }

  if (!round) return (
    <section className={styles.practice} aria-labelledby="dictionary-practice">
      <h2 id="dictionary-practice">Тренировки</h2>
      <div className={styles.modes}>
        <div className={styles.mode}>
          <button ref={cardsButton} type="button" className="button button-amber" onClick={() => start("cards")}>
            {modes.cards.title}
          </button>
          <p>{modes.cards.description}</p>
        </div>
        <div className={styles.mode}>
          <button ref={quizButton} type="button" className="button" disabled={!quizAvailable} onClick={() => start("quiz")}>
            {modes.quiz.title}
          </button>
          <p>{quizAvailable ? modes.quiz.description : "Для викторины нужны хотя бы два слова с разными переводами."}</p>
        </div>
      </div>
    </section>
  );

  const index = round.answers.length;
  const question = round.questions[index];
  const missed = round.answers.filter(answer => !answer.correct).map(answer => answer.entry);

  function advance(correct: boolean) {
    if (!question) return;
    if (round?.mode === "cards" && !reviewDictionaryEntry(question.entry.term, correct)) {
      setFailed(true);
      return;
    }
    resetAnswer();
    setRound(current => current?.questions[index] === question && current.answers.length === index ? {
      ...current,
      answers: [...current.answers, { entry: question.entry, correct }],
    } : current);
  }

  return (
    <section className={styles.practice} aria-labelledby="dictionary-practice">
      <header className={styles.practiceHeader}>
        <h2 id="dictionary-practice" ref={heading} tabIndex={-1}>
          {question ? modes[round.mode].title : "Тренировка завершена"}
          {question && <span className={styles.progress}> {index + 1} из {round.questions.length}</span>}
        </h2>
        <button type="button" className="button" onClick={exit}>К тренировкам</button>
      </header>
      {question ? (
        <div className={styles.prompt} key={index}>
          <h3 lang="en">{question.entry.term}</h3>
          <p lang="en">{question.entry.sentence}</p>
          {round.mode === "cards" ? (
            <>
              {revealed ? (
                <>
                  <p ref={translation} className={styles.translation} tabIndex={-1}>{question.entry.translation}</p>
                  <div className={styles.actions}>
                    <button type="button" className="button button-amber" onClick={() => advance(true)}>Помню</button>
                    <button type="button" className="button" onClick={() => advance(false)}>Повторить</button>
                  </div>
                </>
              ) : (
                <button type="button" className="button button-amber" onClick={() => setRevealed(true)}>
                  Показать перевод
                </button>
              )}
              {failed && <p role="alert">Браузер не смог сохранить отметку. Попробуй ещё раз.</p>}
            </>
          ) : (
            <>
              <div className={styles.options} role="group" aria-label="Варианты перевода">
                {question.options.map(option => (
                  <button key={option} type="button" className="button"
                    aria-disabled={choice !== undefined}
                    tabIndex={choice === undefined || option === choice ? undefined : -1}
                    data-answer={choice === undefined ? undefined : option === question.entry.translation ? "correct" : option === choice ? "incorrect" : undefined}
                    onClick={() => { if (choice === undefined) setChoice(option); }}>
                    {option}
                  </button>
                ))}
              </div>
              {choice !== undefined && (
                <>
                  <p className={styles.translation} role="status">
                    {choice === question.entry.translation ? "Верно!" : `Правильный перевод: ${question.entry.translation}`}
                  </p>
                  <button type="button" className="button button-amber"
                    onClick={() => advance(choice === question.entry.translation)}>
                    {index + 1 === round.questions.length ? "Показать результат" : "Следующее слово"}
                  </button>
                </>
              )}
            </>
          )}
        </div>
      ) : (
        <div className={styles.prompt}>
          <p>{round.mode === "cards" ? "Вспомнил" : "Верных ответов"}: {index - missed.length} из {index}</p>
          <div className={styles.actions}>
            {missed.length > 0 && (
              <button type="button" className="button button-amber"
                onClick={() => start(round.mode, missed)}>
                Повторить сложные слова
              </button>
            )}
            <button type="button" className="button" onClick={() => start(round.mode)}>Новый раунд</button>
          </div>
        </div>
      )}
    </section>
  );
}
