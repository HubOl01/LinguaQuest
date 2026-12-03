"use client";

import Link from "next/link";
import { useState } from "react";
import { preload } from "react-dom";
import { WordReader, WordText } from "@/shared/ui/word-text";
import type { Chapter, StoryPath } from "@/data/chapters";
import { saveTraveler, useTraveler } from "@/stores/traveler";

type Scene = { kind: "opening" | "choice" }
  | { kind: "reply" | "ending"; path: StoryPath };

export function Player({ story, slug, number, total, previousPaths }: {
  story: Chapter; slug: string; number: number; total: number; previousPaths: StoryPath[];
}) {
  const [scene, setScene] = useState<Scene>({ kind: "opening" });
  const [saved, setSaved] = useState(true);
  const [translateChoices, setTranslateChoices] = useState(false);
  const traveler = useTraveler();
  const previousId = traveler.choices[`${slug}/${number - 1}`];
  const continuation = previousPaths.find(path => path.id === previousId)?.continuation;
  const sceneRoot = `/scenes/${slug}`;
  const replyImage = `${sceneRoot}/chapter-${number}.webp`;
  let backdrop = `${sceneRoot}.webp`;
  if (scene.kind === "choice") preload(replyImage, { as: "image" });
  if (scene.kind === "reply") {
    backdrop = replyImage;
    preload(`${sceneRoot}/${scene.path.id}.webp`, { as: "image" });
  }
  if (scene.kind === "ending") backdrop = `${sceneRoot}/${scene.path.id}.webp`;
  if (scene.kind === "opening" && continuation) backdrop = `${sceneRoot}/${previousId}.webp`;

  const lines = {
    opening: [continuation, story.opening].filter(Boolean).join(" "),
    choice: story.line,
    reply: "path" in scene ? scene.path.reply : "",
    ending: "path" in scene ? scene.path.ending : "",
  };

  function finish(path: StoryPath) {
    const id = `${slug}/${number}`;
    setSaved(saveTraveler(current => ({
      ...current,
      completed: [...new Set([...current.completed, id])],
      choices: { ...current.choices, [id]: path.id },
    })));
    setScene({ kind: "ending", path });
  }

  function back() {
    if (scene.kind === "ending") setScene({ kind: "reply", path: scene.path });
    else setScene({ kind: scene.kind === "reply" ? "choice" : "opening" });
  }

  return <WordReader>
    <article className="novel" style={{ backgroundImage: `url(${backdrop})` }}>
      <header className="novel-head">
        <Link href={`/quests/${slug}`}>← К квесту</Link>
        <span>Глава {number} / {total}</span>
      </header>
      <div className="novel-script">
        <h1><WordText text={story.title} /></h1>
        <div className="script-card">
          <p className="voice">{scene.kind === "choice" || scene.kind === "reply" ? <WordText text={story.speaker} /> : "Рассказчик"}</p>
          <p className="line" aria-live="polite"><WordText text={lines[scene.kind]} /></p>
          {scene.kind === "choice" && <>
            <div className="responses">
              {story.paths.map(path => translateChoices
                ? <div key={path.id} className="response"><WordText text={path.label} /></div>
                : <button key={path.id} className="response choose" onClick={() => setScene({ kind: "reply", path })}>
                    <span lang="en">{path.label}</span><span aria-hidden="true">→</span>
                  </button>)}
            </div>
            <button className="lookup-mode" aria-pressed={translateChoices} onClick={() => setTranslateChoices(!translateChoices)}>
              {translateChoices ? "Вернуться к выбору реплики" : "Перевести слова в репликах"}
            </button>
          </>}
          {scene.kind === "ending" && <p role="status">{saved ? "Глава пройдена" : "Глава пройдена. Сохранить результат не удалось."}</p>}
          <footer className="novel-controls">
            {scene.kind !== "opening" && <button onClick={back}>← Назад</button>}
            {scene.kind === "opening" && <>
              <small>Нажми на слово, чтобы увидеть перевод</small>
              <button className="next" onClick={() => setScene({kind: "choice"})}>Дальше →</button>
            </>}
            {scene.kind === "reply" && <button className="next" onClick={() => finish(scene.path)}>Дальше →</button>}
            {scene.kind === "ending" && <><Link href="/profile">Профиль</Link><Link className="next" href={number < total ? `/play/${slug}/${number + 1}` : "/quests"}>{number < total ? "Следующая глава" : "В каталог"} →</Link></>}
          </footer>
        </div>
      </div>
    </article>
  </WordReader>;
}
