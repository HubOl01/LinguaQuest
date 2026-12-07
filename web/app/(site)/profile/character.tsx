"use client";

import Image from "next/image";
import styles from "./profile.module.css";
import Link from "next/link";
import { useRef, useState } from "react";
import { chapterXP, progression } from "@/data/progression";
import { quests } from "@/data/quests";
import { useCampaign } from "@/stores/campaign";
import { avatars, saveTraveler, useTraveler } from "@/stores/traveler";
import { CampaignProgress } from "./campaign-progress";

export function Character() {
  const traveler = useTraveler();
  const campaign = useCampaign();
  const { xp, level, rank, next, achievements } = progression(traveler.completed, campaign?.completedChapters ?? 0);
  const [status, setStatus] = useState("");
  const [editing, setEditing] = useState(false);
  const editButton = useRef<HTMLButtonElement>(null);
  const editLabel = editing ? "Закрыть редактирование" : "Редактировать профиль";
  return <section className="page-section">
    <div className={styles.profileHeading}>
      <h1>Профиль персонажа</h1>
      <button ref={editButton} type="button" className={styles.editButton}
        aria-label={editLabel} title={editLabel} aria-expanded={editing}
        aria-controls={editing ? "profile-editor" : undefined}
        onClick={() => { setEditing(!editing); setStatus(""); }}>
        <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <path d="m15 5 4 4M4 20l4.8-1.1L20 7.7a2.8 2.8 0 0 0-4-4L4.9 15.1 4 20Z" />
        </svg>
      </button>
    </div>
    {editing && <form id="profile-editor" className={styles.editor} onSubmit={event => {
      event.preventDefault();
      const fields = new FormData(event.currentTarget);
      const name = String(fields.get("name")).trim();
      if (!name) { setStatus("Введи имя персонажа."); return; }
      const avatar = fields.get("avatar") as keyof typeof avatars;
      if (saveTraveler(current => ({ ...current, name, avatar }))) {
        setEditing(false);
        editButton.current?.focus();
        setStatus("Профиль сохранён.");
      } else {
        setStatus("Браузер не смог сохранить профиль.");
      }
    }}>
      <label className={styles.name}>Имя персонажа
        <input key={traveler.name} name="name" defaultValue={traveler.name} required maxLength={40} />
      </label>
      <fieldset key={traveler.avatar}>
        <legend>Портрет персонажа</legend>
        <div className={styles.options}>
          {Object.entries(avatars).map(([kind, src]) => <label key={kind}>
            <input type="radio" name="avatar" value={kind} defaultChecked={kind === traveler.avatar} />
            <Image src={src} alt="" width={52} height={52} />
            <span>{kind}</span>
          </label>)}
        </div>
      </fieldset>
      <button className="button button-amber">Сохранить профиль</button>
    </form>}
    <p role="status">{status}</p>
    <div className={styles.identity}>
      <Image src={avatars[traveler.avatar]} alt={traveler.avatar} width={96} height={96} />
      <div><p>{traveler.avatar}</p><h2>{traveler.name}</h2></div>
      <div className={styles.rank}>
        <strong>Уровень {level} · {rank.title}</strong>
        <div className={styles.xpTrack} aria-hidden="true"><i style={{ width: next
          ? `${100 * (xp / chapterXP - rank.chapters) / (next.chapters - rank.chapters)}%` : "100%" }} /></div>
        <small>{xp} XP · {next ? `ещё ${next.chapters * chapterXP - xp} XP до звания «${next.title}»` : "Высший уровень"}</small>
      </div>
    </div>
    <section className={styles.trophies} aria-labelledby="achievements-title">
      <h2 id="achievements-title">Достижения <small>{achievements.filter(a => a.unlocked).length} / {achievements.length}</small></h2>
      <ul>{achievements.map(a => <li key={a.title} data-unlocked={a.unlocked}>
        <span className={styles.medal} aria-hidden="true">{a.mark}</span>
        <div><h3>{a.title}</h3><p>{a.goal}</p><small>{a.unlocked ? "✓ Получено" : `${a.value} из ${a.target}`}</small></div>
      </li>)}</ul>
    </section>
    <CampaignProgress saved={campaign} />
    <h2 className="trail-title">Мои квесты</h2>
    <ul className="quest-grid">{quests.map(quest => {
      const ids = Array.from({length: quest.chapters}, (_, i) => i + 1);
      const remaining = ids.filter(n => !traveler.completed.includes(quest.slug + "/" + n));
      return <li key={quest.slug}><Link className="quest-card" href={`/play/${quest.slug}/${remaining[0] ?? 1}`}>
        <div className="catalog-cover" style={{backgroundImage: `url(/scenes/${quest.slug}.webp)`}} />
        <h3>{quest.title}</h3>
        <p>Пройдено глав · {ids.length - remaining.length} / {ids.length}</p>
        <span>{remaining.length ? "Открыть главу " + remaining[0] : "Пройти ещё раз"} →</span>
      </Link></li>;
    })}</ul>
  </section>;
}
