"use client";

import Link from "next/link";
import { campaign, campaignEndings, campaignTitle } from "@/data/campaign";
import { useCampaign } from "@/stores/campaign";
import styles from "./profile.module.css";

export function CampaignProgress() {
  const saved = useCampaign();
  const chapter = saved ? campaign[saved.chapter] : null;
  const finished = saved?.step === "epilogue";
  const cleared = saved ? saved.chapter + (saved.step === "result" || finished ? 1 : 0) : 0;
  const unlocked = campaignEndings.filter(ending => saved?.endings.includes(ending.id));

  return (
    <section className={styles.campaign} aria-labelledby="campaign-title">
      <div>
        <p className={styles.campaignLabel}>Сюжетная кампания</p>
        <h2 id="campaign-title">{campaignTitle}</h2>
      </div>
      {saved === undefined ? <p role="status">Загружаем прогресс…</p> : <>
        <div className={styles.campaignDetails}>
          <div className={styles.chapterSummary}>
            {finished ? <p>Кампания пройдена</p> : saved && chapter
              ? <p>Глава {saved.chapter + 1} из {campaign.length} · <span lang="en">{chapter.title}</span></p>
              : <p>Кампания ещё не начата</p>}
            <p className={styles.chapterCount}>Пройдено глав · {cleared} из {campaign.length}</p>
            <div className={styles.chapterRoute} role="progressbar" aria-label="Пройдено глав"
              aria-valuemin={0} aria-valuemax={campaign.length} aria-valuenow={cleared}
              aria-valuetext={`${cleared} из ${campaign.length}`}>
              {campaign.map((entry, index) => (
                <span key={entry.title} aria-hidden="true"
                  className={index < cleared ? styles.cleared : saved?.chapter === index ? styles.current : undefined} />
              ))}
            </div>
          </div>
          <Link className="button button-amber" href={saved ? "/play/campaign" : "/campaign"}>
            {finished ? "Открыть эпилог" : saved ? "Продолжить" : "Начать кампанию"}
          </Link>
        </div>
        <div className={styles.campaignEndings}>
          <h3>Открытые концовки · {unlocked.length} из {campaignEndings.length}</h3>
          {!!unlocked.length && <ul>{unlocked.map(ending => <li key={ending.id}>{ending.title}</li>)}</ul>}
        </div>
      </>}
    </section>
  );
}
