"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { quests } from "@/data/quests";
import styles from "./landing.module.css";

export function QuestShowcase() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [reduced, setReduced] = useState(false);
  const quest = quests[index];

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(preference.matches);
    sync();
    preference.addEventListener("change", sync);
    return () => preference.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (paused || hovered || reduced) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setIndex(current => (current + 1) % quests.length);
    }, 7000);
    return () => window.clearInterval(timer);
  }, [paused, hovered, reduced, index]);

  function select(next: number) {
    setIndex(next);
    setPaused(true);
  }

  return (
    <section className={styles.showcase} aria-label="Витрина квестов" aria-roledescription="карусель"
      onPointerEnter={event => setHovered(event.pointerType === "mouse")} onPointerLeave={() => setHovered(false)}
      onFocusCapture={event => { if (event.target.matches(":focus-visible")) setPaused(true); }}>
      <div className={styles.toolbar}>
        <h2>Атлас квестов</h2>
        <div className={styles.controls}>
          <span>{index + 1} / {quests.length}</span>
          {!reduced && <button aria-label={paused ? "Включить автопоказ" : "Приостановить автопоказ"} onClick={() => setPaused(!paused)}>{paused ? "▶" : "Ⅱ"}</button>}
          <button aria-label="Предыдущий квест" onClick={() => select((index + quests.length - 1) % quests.length)}>‹</button>
          <button aria-label="Следующий квест" onClick={() => select((index + 1) % quests.length)}>›</button>
        </div>
      </div>
      <div className={styles.spread}>
        <div className={styles.picture} key={quest.slug} style={{ backgroundImage: `url(/scenes/${quest.slug}.webp)` }} />
        <div className={styles.story} key={index} aria-live={paused || reduced ? "polite" : "off"}>
          <p className={styles.meta}><b>{quest.level}</b> {quest.chapters} {quest.chapters === 1 ? "глава" : "главы"}</p>
          <h3><Link href={`/quests/${quest.slug}`}>{quest.title}</Link></h3>
          <p>{quest.description}</p>
          <Link className={styles.open} href={`/quests/${quest.slug}`}>Открыть квест</Link>
        </div>
      </div>
      <div className={styles.strip} aria-label="Выбор квеста">
        {quests.map((item, position) => (
          <button key={item.slug} aria-label={item.title} title={item.title} aria-pressed={position === index}
            onClick={() => select(position)} style={{ backgroundImage: `url(/scenes/${item.slug}.webp)` }} />
        ))}
      </div>
    </section>
  );
}
