"use client";

import Image from "next/image";
import styles from "./profile.module.css";
import Link from "next/link";
import { useState } from "react";
import { quests } from "@/data/quests";
import { avatars, saveTraveler, useTraveler } from "@/stores/traveler";

export function Character() {
  const traveler = useTraveler();
  const [status, setStatus] = useState("");
  return <>
    <div className={styles.identity}>
      <Image src={avatars[traveler.avatar]} alt={traveler.avatar} width={96} height={96} />
      <div><p>{traveler.avatar}</p><h2>{traveler.name}</h2></div>
      <strong>{traveler.completed.length * 25} XP</strong>
    </div>
    <form className={styles.editor} onSubmit={event => {
      event.preventDefault();
      const fields = new FormData(event.currentTarget);
      const name = String(fields.get("name")).trim();
      if (!name) { setStatus("Введи имя персонажа."); return; }
      const avatar = fields.get("avatar") as keyof typeof avatars;
      setStatus(saveTraveler(current => ({ ...current, name, avatar })) ? "Профиль сохранён." : "Браузер не смог сохранить профиль.");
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
      <p aria-live="polite">{status}</p>
    </form>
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
  </>;
}
