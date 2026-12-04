"use client";

import { useState } from "react";
import { CampaignLink } from "@/shared/ui/campaign-link";
import { reviewDictionaryEntry, usePersonalDictionary } from "@/stores/personal-dictionary";
import styles from "./dictionary.module.css";
import { DictionaryPractice } from "./practice";

export function DictionaryCards() {
  const entries = usePersonalDictionary();
  const [failed, setFailed] = useState(false);

  if (!entries) return <p className="page-description" role="status">Загружаем словарь…</p>;

  if (!entries.length) return (
    <div className="story-panel">
      <p>Открой перевод слова или фразы в сцене и нажми «В мой словарь». Здесь появится карточка с переводом и примером из игры.</p>
      <CampaignLink className="button button-amber" />
    </div>
  );

  const remembered = entries.filter(entry => entry.remembered).length;

  return (
    <>
      <div className={styles.overview}>
        <p role="status">Запомнил: {remembered} из {entries.length} · К повторению: {entries.length - remembered}</p>
        <CampaignLink className="button" />
      </div>
      <DictionaryPractice entries={entries} />
      <h2 className={styles.savedHeading}>Сохранённые слова</h2>
      {failed && <p role="alert">Браузер не смог сохранить отметку. Попробуй ещё раз.</p>}
      <ul className={styles.cards}>
        {entries.map(entry => (
          <li key={entry.term} className={styles.card}>
            <header>
              <h2 lang="en">{entry.term}</h2>
              <span>{entry.remembered ? "Запомнил" : "К повторению"}</span>
            </header>
            <p lang="en">{entry.sentence}</p>
            <details>
              <summary>Показать перевод</summary>
              <p>{entry.translation}</p>
              <div className={styles.actions}>
                <button type="button" className="button button-amber"
                  onClick={() => setFailed(!reviewDictionaryEntry(entry.term, true))}>Помню</button>
                <button type="button" className="button"
                  onClick={() => setFailed(!reviewDictionaryEntry(entry.term, false))}>Повторить</button>
              </div>
            </details>
          </li>
        ))}
      </ul>
    </>
  );
}
