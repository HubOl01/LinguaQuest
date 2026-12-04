import type { Metadata } from "next";
import { campaign, campaignDuration, campaignTitle } from "@/data/campaign";
import { CampaignStart } from "./start";
import styles from "./campaign.module.css";

export const metadata: Metadata = {
  title: campaignTitle,
  description: "Сюжетная кампания на английском с развилками, заданиями и автосохранением.",
};

export default function CampaignPage() {
  return (
    <article className={styles.hero}>
      <div className={styles.intro}>
        <p className={styles.meta}>Английский A2–B1 · {campaign.length} глав · {campaignDuration}</p>
        <h1>{campaignTitle}</h1>
        <p>Ночью над Элдервудом прозвучали шесть ударов вместо семи. К утру дорога через Лунное озеро начала исчезать. У тебя есть письмо, написанное твоей рукой, и одна ночь, чтобы найти смотрительницу маяка.</p>
        <p>Читай историю на английском, выполняй задания и выбирай, кому доверить дорогу. Нажми на подчёркнутое слово, чтобы увидеть перевод.</p>
        <p>Игра автоматически сохраняет сцену и решения в этом браузере.</p>
        <CampaignStart />
      </div>
    </article>
  );
}
