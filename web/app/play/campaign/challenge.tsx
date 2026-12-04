"use client";

import { useEffect, useRef, useState } from "react";
import type {
  AssemblyChallenge, CampaignChallenge, ChoiceChallenge, ListeningChallenge, WrittenChallenge,
} from "@/data/campaign";
import { WordText } from "@/shared/ui/word-text";

type ChallengeProps<T> = { challenge: T; onPass: () => void };

function normalizeAnswer(answer: string) {
  return answer.normalize("NFKC").toLowerCase().trim()
    .replace(/[’‘]/g, "'")
    .replace(/[.!?\s]+$/, "")
    .replace(/\s+/g, " ");
}

function Feedback({ incorrect, hint }: { incorrect: boolean; hint: string }) {
  const details = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    if (incorrect && details.current) details.current.open = true;
  }, [incorrect]);

  return (
    <>
      <p className="campaign-feedback" role="status">{incorrect ? "Попробуй ещё раз." : ""}</p>
      <details className="campaign-hint" ref={details}>
        <summary>Подсказка</summary>
        <p>{hint}</p>
      </details>
    </>
  );
}

function AnswerOptions({ challenge, onPass }: ChallengeProps<ChoiceChallenge>) {
  const [incorrect, setIncorrect] = useState<number | null>(null);

  return (
    <>
      <div className="responses">
        {challenge.answers.map((answer, index) => (
          <button key={answer} type="button" className="response choose"
            data-incorrect={incorrect === index}
            onClick={() => index === challenge.correct ? onPass() : setIncorrect(index)}>
            <span lang="en">{answer}</span>
          </button>
        ))}
      </div>
      <Feedback incorrect={incorrect !== null} hint={challenge.hint} />
    </>
  );
}

function AssembleAnswer({ challenge, onPass }: ChallengeProps<AssemblyChallenge>) {
  const [order, setOrder] = useState<number[]>([]);
  const [incorrect, setIncorrect] = useState(false);
  const phrase = order.map(index => challenge.words[index]).join(" ");

  return (
    <>
      <form className="campaign-answer" onSubmit={event => {
        event.preventDefault();
        if (normalizeAnswer(phrase) === normalizeAnswer(challenge.phrase)) onPass();
        else setIncorrect(true);
      }}>
        <p>Нажимай на части фразы по порядку. Повторное нажатие убирает часть из ответа.</p>
        <p className="campaign-assembled" aria-live="polite">
          {phrase ? <span lang="en">{phrase}</span> : "Здесь появится твоя фраза."}
        </p>
        <div className="campaign-words" role="group" aria-label="Части фразы">
          {challenge.words.map((word, index) => (
            <button type="button" key={index} className="campaign-task-button"
              lang="en" aria-pressed={order.includes(index)} onClick={() => {
                setOrder(current => current.includes(index)
                  ? current.filter(part => part !== index)
                  : [...current, index]);
                setIncorrect(false);
              }}>{word}</button>
          ))}
        </div>
        <div className="campaign-answer-actions">
          <button className="campaign-task-button campaign-check" disabled={!order.length}>Проверить</button>
          <button type="button" className="campaign-task-button" disabled={!order.length}
            onClick={() => { setOrder([]); setIncorrect(false); }}>Очистить</button>
        </div>
      </form>
      <Feedback incorrect={incorrect} hint={challenge.hint} />
    </>
  );
}

function WriteAnswer({ challenge, onPass }: ChallengeProps<WrittenChallenge>) {
  const [answer, setAnswer] = useState("");
  const [incorrect, setIncorrect] = useState(false);

  return (
    <>
      <form className="campaign-answer" onSubmit={event => {
        event.preventDefault();
        const candidate = normalizeAnswer(answer);
        if (challenge.accepted.some(accepted => normalizeAnswer(accepted) === candidate)) onPass();
        else setIncorrect(true);
      }}>
        <p className="campaign-assembled" id="answer-sentence" lang="en">{challenge.sentence}</p>
        <label className="campaign-answer-label">
          Твой ответ по-английски
          <input className="campaign-answer-input" lang="en" name="answer" value={answer}
            aria-describedby="answer-sentence" aria-invalid={incorrect}
            autoComplete="off" autoCapitalize="off" spellCheck={false} enterKeyHint="done"
            onChange={event => { setAnswer(event.currentTarget.value); setIncorrect(false); }} />
        </label>
        <div className="campaign-answer-actions">
          <button className="campaign-task-button campaign-check" disabled={!answer.trim()}>Проверить</button>
        </div>
      </form>
      <Feedback incorrect={incorrect} hint={challenge.hint} />
    </>
  );
}

export function LanguageCheck({ challenge, onPass }: ChallengeProps<CampaignChallenge>) {
  return (
    <>
      <h2>{challenge.prompt}</h2>
      {"words" in challenge ? <AssembleAnswer challenge={challenge} onPass={onPass} />
        : "accepted" in challenge ? <WriteAnswer challenge={challenge} onPass={onPass} />
          : <AnswerOptions challenge={challenge} onPass={onPass} />}
    </>
  );
}

type AudioStatus = "idle" | "playing" | "unavailable";

export function ListenAndAnswer({ challenge, onPass }: ChallengeProps<ListeningChallenge>) {
  const [audio, setAudio] = useState<AudioStatus>("idle");
  const active = useRef<SpeechSynthesisUtterance | null>(null);
  const transcript = useRef<HTMLDetailsElement>(null);

  useEffect(() => () => {
    if (active.current) {
      active.current = null;
      window.speechSynthesis.cancel();
    }
  }, []);

  function showTranscript() {
    setAudio("unavailable");
    if (transcript.current) transcript.current.open = true;
  }

  function playReply() {
    const speech = window.speechSynthesis;
    if (!speech || typeof window.SpeechSynthesisUtterance !== "function") {
      showTranscript();
      return;
    }

    if (active.current) {
      active.current = null;
      speech.cancel();
      setAudio("idle");
      return;
    }

    const utterance = new window.SpeechSynthesisUtterance(challenge.transcript);
    const voice = speech.getVoices().find(item => item.localService && /^en(?:[-_]|$)/i.test(item.lang));
    if (voice) utterance.voice = voice;
    utterance.lang = voice?.lang ?? "en-US";
    utterance.rate = 0.9;
    utterance.onend = () => {
      if (active.current !== utterance) return;
      active.current = null;
      setAudio("idle");
    };
    utterance.onerror = () => {
      if (active.current !== utterance) return;
      active.current = null;
      showTranscript();
    };
    active.current = utterance;
    setAudio("playing");
    try {
      speech.speak(utterance);
    } catch {
      active.current = null;
      showTranscript();
    }
  }

  return (
    <>
      <h2>{challenge.prompt}</h2>
      <div className="campaign-answer-actions campaign-audio">
        <button type="button" className="campaign-task-button campaign-check" onClick={playReply}>
          {audio === "playing" ? "Остановить" : "Прослушать реплику"}
        </button>
        <p className="campaign-feedback" role="status">
          {audio === "unavailable" ? "Звук недоступен. Ответь по тексту реплики." : ""}
        </p>
      </div>
      <details className="campaign-hint campaign-transcript" ref={transcript}>
        <summary>Показать текст реплики</summary>
        <p className="campaign-paragraph"><WordText text={challenge.transcript} knownOnly /></p>
      </details>
      <AnswerOptions challenge={challenge} onPass={onPass} />
    </>
  );
}
