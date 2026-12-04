"use client";

import Link from "next/link";
import { useState } from "react";
import { WordReader, WordText } from "@/shared/ui/word-text";
import type { Chapter, StoryPath } from "@/data/chapters";
import { chapterXP, progression } from "@/data/progression";
import { saveTraveler, useTraveler } from "@/stores/traveler";

type Scene = { kind: "opening" | "choice" }
  | { kind: "reply" | "ending"; path: StoryPath };

export function Player({ story, slug, number, total, previousPaths }: {
  story: Chapter; slug: string; number: number; total: number; previousPaths: StoryPath[];
}) {
  const [scene, setScene] = useState<Scene>({ kind: "opening" });
  const [reward, setReward] = useState("");
  const [translateChoices, setTranslateChoices] = useState(false);
  const traveler = useTraveler();
  const previousId = traveler.choices[`${slug}/${number - 1}`];
  const continuation = previousPaths.find(path => path.id === previousId)?.continuation;
  const sceneRoot = `/scenes/${slug}`;
  const replyImage = `${sceneRoot}/chapter-${number}.webp`;
  let backdrop = `${sceneRoot}.webp`;
  if (scene.kind === "reply") backdrop = replyImage;
  if (scene.kind === "ending") backdrop = `${sceneRoot}/${scene.path.id}.webp`;
  if (scene.kind === "opening" && continuation) backdrop = `${sceneRoot}/${previousId}.webp`;
  const backgrounds = new Set([
    `${sceneRoot}.webp`, replyImage, ...story.paths.map(path => `${sceneRoot}/${path.id}.webp`),
    ...(continuation ? [`${sceneRoot}/${previousId}.webp`] : []),
  ]);

  const lines = {
    opening: [continuation, story.opening].filter(Boolean).join(" "),
    choice: story.line,
    reply: "path" in scene ? scene.path.reply : "",
    ending: "path" in scene ? scene.path.ending : "",
  };

  function finish(path: StoryPath) {
    const id = `${slug}/${number}`;
    let message = "Глава пройдена";
    const saved = saveTraveler(current => {
      const completed = [...new Set([...current.completed, id])];
      if (!current.completed.includes(id)) {
        const before = progression(current.completed);
        const after = progression(completed);
        const rewards = [`+${chapterXP} XP`];
        if (after.level > before.level) rewards.push(`Уровень ${after.level} · ${after.rank.title}`);
        for (const achievement of after.achievements) {
          if (achievement.unlocked && !before.achievements.some(a => a.title === achievement.title && a.unlocked)) {
            rewards.push(`Достижение «${achievement.title}»`);
          }
        }
        message += " · " + rewards.join(" · ");
      }
      return { ...current, completed, choices: { ...current.choices, [id]: path.id } };
    });
    setReward(saved ? message : "Глава пройдена. Сохранить результат не удалось.");
    setScene({ kind: "ending", path });
  }

  function back() {
    if (scene.kind === "ending") setScene({ kind: "reply", path: scene.path });
    else setScene({ kind: scene.kind === "reply" ? "choice" : "opening" });
  }

  return <WordReader>
    <article className="novel" data-scene={scene.kind} data-quest={slug}>
      <div className="scene-art" aria-hidden="true">
        {Array.from(backgrounds, src => <div key={src} className="scene-frame"
          data-active={src === backdrop} style={{ backgroundImage: `url(${src})` }} />)}
        <div className="scene-motes"><i /><i /><i /><i /><i /></div>
      </div>
      <header className="novel-head">
        <Link href={`/quests/${slug}`}>← К квесту</Link>
        <span>Глава {number} / {total}</span>
      </header>
      <div className="novel-script">
        <h1><WordText text={story.title} /></h1>
        <div className="script-card">
          <p className="voice">{scene.kind === "choice" || scene.kind === "reply" ? <WordText text={story.speaker} /> : "Рассказчик"}</p>
          <p className="line" aria-live="polite"><span key={scene.kind} className="scene-line"><WordText text={lines[scene.kind]} /></span></p>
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
          {scene.kind === "ending" && <p className="chapter-seal" role="status"><span aria-hidden="true">✦</span>{reward}</p>}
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
