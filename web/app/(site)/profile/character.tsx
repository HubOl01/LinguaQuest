"use client";

import Link from "next/link";
import { useState } from "react";
import { quests } from "@/data/quests";
import { avatars, saveTraveler, useTraveler } from "@/stores/traveler";

export function Character() {
  const traveler = useTraveler();
  const [status, setStatus] = useState("");
  return <>
    <form className="story-panel" onSubmit={event => {
      event.preventDefault();
      const fields = new FormData(event.currentTarget);
      const name = String(fields.get("name")).trim();
      if (!name) { setStatus("Введи имя персонажа."); return; }
      const avatar = fields.get("avatar") as keyof typeof avatars;
      setStatus(saveTraveler(current => ({ ...current, name, avatar })) ? "Профиль сохранён." : "Браузер не смог сохранить профиль.");
    }}>
      <div className="portrait" aria-label={traveler.avatar}>{avatars[traveler.avatar]}</div>
      <h2>{traveler.name}</h2>
      <p>{traveler.avatar} · {traveler.completed.length * 25} XP</p>
      <label>Имя персонажа <input key={traveler.name} name="name" defaultValue={traveler.name} required maxLength={40} /></label>
      <label>Аватар <select key={traveler.avatar} name="avatar" defaultValue={traveler.avatar}>
        {Object.keys(avatars).map(kind => <option key={kind}>{kind}</option>)}
      </select></label>
      <button className="button button-amber">Сохранить профиль</button>
      <p aria-live="polite">{status}</p>
    </form>
    <h2 className="trail-title">Мои квесты</h2>
    <ul className="quest-grid">{quests.map(quest => {
      const ids = Array.from({length: quest.chapters}, (_, i) => i + 1);
      const remaining = ids.filter(n => !traveler.completed.includes(quest.slug + "/" + n));
      return <li key={quest.slug}><Link className="quest-card" href={`/play/${quest.slug}/${remaining[0] ?? 1}`}>
        <h2>{quest.title}</h2>
        <p>Пройдено глав · {ids.length - remaining.length} / {ids.length}</p>
        <span>{remaining.length ? "Открыть главу " + remaining[0] : "Пройти ещё раз"} →</span>
      </Link></li>;
    })}</ul>
  </>;
}
