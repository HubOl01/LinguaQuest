"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { campaign, campaignEnding, campaignStart, campaignTitle, type CampaignState } from "@/data/campaign";
import { chapterReward, progression } from "@/data/progression";
import { WordReader, WordText } from "@/shared/ui/word-text";
import { saveCampaign, useCampaign } from "@/stores/campaign";
import { useTraveler } from "@/stores/traveler";
import { LanguageCheck, ListenAndAnswer } from "./challenge";

const scenePhase = {
  opening: "opening",
  story: "choice",
  challenge: "choice",
  listening: "choice",
  choice: "reply",
  result: "ending",
  epilogue: "ending",
};

function Passage({ paragraphs }: { paragraphs: string[] }) {
  return paragraphs.map(paragraph => (
    <p key={paragraph} className="campaign-paragraph"><WordText text={paragraph} knownOnly /></p>
  ));
}

export function CampaignPlayer() {
  const router = useRouter();
  const saved = useCampaign();
  const { completed } = useTraveler();
  const [unsaved, setUnsaved] = useState<CampaignState | null>(null);
  const [reward, setReward] = useState("");
  const sceneHeading = useRef<HTMLHeadingElement>(null);
  const current = unsaved ?? saved ?? campaignStart;
  const { chapter: index, step, choices } = current;
  const chapter = campaign[index];
  const previous = campaign[index - 1];
  const echo = previous?.choices.find(choice => choice.id === choices[previous.id])?.echo;
  const result = chapter.choices.find(choice => choice.id === choices[chapter.id]);
  const ending = step === "epilogue" ? campaignEnding(choices) : null;

  function commit(next: CampaignState) {
    const stored = saveCampaign(next);
    setUnsaved(stored ? null : next);
    if (stored && next.step === "result") {
      setReward(chapterReward(progression(completed, stored.before), progression(completed, stored.after)));
    } else {
      setReward("");
    }
    return !!stored;
  }

  function go(next: CampaignState) {
    commit(next);
    sceneHeading.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  function advance(next: CampaignState["step"]) {
    go({ ...current, step: next });
  }

  if (saved === undefined && !unsaved) {
    return <p className="campaign-loading" role="status">Загружаем кампанию…</p>;
  }

  return (
    <WordReader>
      <article className="novel campaign-novel" data-scene={scenePhase[step]} data-quest="moonlake-duel">
        <div className="scene-art" aria-hidden="true">
          <div className="scene-frame" data-active="true" key={chapter.art}
            style={{ backgroundImage: `url(/scenes/${chapter.art})` }} />
        </div>
        <header className="novel-head">
          <button className="campaign-exit" onClick={() => { if (commit(current)) router.push("/campaign"); }}>
            ← Сохранить и выйти
          </button>
          <span>{ending ? "Эпилог" : `Глава ${index + 1} из ${campaign.length}`}</span>
        </header>
        <div className="novel-script">
          <p className="campaign-act">{ending ? campaignTitle : chapter.act}</p>
          <h1 ref={sceneHeading} tabIndex={-1} lang={ending ? undefined : "en"}>{ending?.title ?? chapter.title}</h1>
          <div className="script-card">
            {unsaved && (
              <div className="campaign-warning">
                <p role="status">Браузер не смог сохранить игру. Прогресс пока доступен на этой странице.</p>
                <button onClick={() => commit(current)}>Повторить сохранение</button>
              </div>
            )}
            <div key={`${chapter.id}/${step}`} className="scene-line">
              {step === "opening" && <Passage paragraphs={echo ? [echo, ...chapter.pages[0]] : chapter.pages[0]} />}
              {step === "story" && <Passage paragraphs={chapter.pages[1]} />}
              {step === "challenge" && (
                <LanguageCheck challenge={chapter.challenge} onPass={() => advance(chapter.listening ? "listening" : "choice")} />
              )}
              {step === "listening" && chapter.listening && (
                <ListenAndAnswer challenge={chapter.listening} onPass={() => advance("choice")} />
              )}
              {step === "choice" && (
                <>
                  {chapter.listening ? <>
                    <h2>Где попросишь Бена остановиться?</h2>
                    <Passage paragraphs={[chapter.listening.transcript]} />
                  </> : <h2>Что ты скажешь?</h2>}
                  <div className="responses">
                    {chapter.choices.map(choice => (
                      <button key={choice.id} type="button" className="response choose"
                        onClick={() => go({ ...current, step: "result", choices: { ...choices, [chapter.id]: choice.id } })}>
                        <span lang="en">{choice.label}</span><span aria-hidden="true">→</span>
                      </button>
                    ))}
                  </div>
                </>
              )}
              {step === "result" && result && <Passage paragraphs={[result.result]} />}
              {ending && <Passage paragraphs={ending.paragraphs} />}
            </div>
            {step === "result" && !unsaved && <p className="chapter-seal" role="status">
              <span aria-hidden="true">✦</span>{reward || "Глава пройдена"}
            </p>}
            <footer className="novel-controls">
              {step === "opening" && <button className="next" onClick={() => advance("story")}>Читать дальше →</button>}
              {step === "story" && (
                <>
                  <button onClick={() => advance("opening")}>← Назад</button>
                  <button className="next" onClick={() => advance("challenge")}>К заданию →</button>
                </>
              )}
              {step === "challenge" && <button onClick={() => advance("story")}>← К тексту</button>}
              {step === "listening" && <button onClick={() => advance("challenge")}>← К вопросу</button>}
              {(step === "result" || ending) && !unsaved && <Link href="/dictionary">Повторить слова</Link>}
              {step === "result" && !unsaved && <Link href="/profile">Профиль</Link>}
              {step === "result" && (index + 1 < campaign.length
                ? <button className="next" onClick={() => go({ ...current, chapter: index + 1, step: "opening" })}>Следующая глава →</button>
                : <button className="next" onClick={() => advance("epilogue")}>Читать эпилог →</button>)}
              {ending && (
                <>
                  <Link href="/quests">К каталогу квестов</Link>
                  <button className="next" onClick={() => {
                    if (window.confirm("Начать кампанию заново? Текущее сохранение будет заменено.")) {
                      go({ ...campaignStart, endings: current.endings });
                    }
                  }}>Начать заново</button>
                </>
              )}
            </footer>
          </div>
        </div>
      </article>
    </WordReader>
  );
}
