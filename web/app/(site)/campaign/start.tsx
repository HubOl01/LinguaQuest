"use client";

import Link from "next/link";
import { campaign } from "@/data/campaign";
import { useCampaign } from "@/stores/campaign";
import styles from "./campaign.module.css";

export function CampaignStart() {
  const saved = useCampaign();
  const completed = saved?.step === "epilogue";

  return (
    <div className={styles.actions}>
      <Link className="button button-amber" href="/play/campaign">
        {completed ? "Открыть эпилог" : saved ? "Продолжить игру" : "Начать игру"}
      </Link>
      {saved && <small>{completed ? "Кампания пройдена" : `Сохранение · глава ${saved.chapter + 1} из ${campaign.length}`}</small>}
    </div>
  );
}
