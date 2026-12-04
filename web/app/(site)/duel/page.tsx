import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageSection } from "@/shared/ui/page-section";
import styles from "./duel.module.css";

export const metadata: Metadata = { title: "Дуэль у Лунного озера" };

const participants = [
  { name: "Лунная Лиса", score: 980, portrait: "fox" },
  { name: "Мира Сова", score: 910, portrait: "owl" },
  { name: "Северный Ворон", score: 845, portrait: "ranger" },
  { name: "Эхо Сумерек", score: 770 },
  { name: "Рунный Странник", score: 695 },
  { name: "Тихий Ветер", score: 620 },
].sort((a, b) => b.score - a.score);

export default function DuelPage() {
  return (
    <PageSection title="Дуэль у Лунного озера">
      <div className={styles.layout}>
        <div>
          <p className="page-description">У озера тебя ждёт собственная тень. Прими её вызов или выслушай её историю.</p>
          <div className="actions">
            <Link className="button button-amber" href="/play/moonlake-duel/1">Начать дуэль</Link>
          </div>
          <section className={styles.warmup}>
            <div className={styles.lake}>
              <h2>Разминка у озера</h2>
            </div>
            <div className={styles.phrase}>
              <p>Как переведёшь фразу из дуэли?</p>
              <blockquote lang="en">A shadow moves on the water.</blockquote>
              <details>
                <summary>Проверить перевод</summary>
                <p>По воде движется тень.</p>
              </details>
            </div>
          </section>
        </div>
        <section className={styles.leaderboard} aria-labelledby="duel-leaderboard">
          <h2 id="duel-leaderboard">Таблица лидеров</h2>
          <ol className={styles.podium} aria-label="Тройка лидеров">
            {participants.slice(0, 3).map(({ name, score, portrait }, index) => (
              <li key={name}>
                <div className={styles.medallion}>
                  <Image src={`/portraits/${portrait}.webp`} alt="" width={72} height={72} />
                  <span aria-label={`Место ${index + 1}`}>{index + 1}</span>
                </div>
                <strong>{name}</strong>
                <small>{score} очков</small>
              </li>
            ))}
          </ol>
          <table aria-labelledby="duel-leaderboard" aria-describedby="duel-leaderboard-note">
            <thead>
              <tr>
                <th scope="col">Место</th>
                <th scope="col">Участник</th>
                <th scope="col">Очки</th>
              </tr>
            </thead>
            <tbody>
              {participants.slice(3).map(({ name, score }, index) => (
                <tr key={name}>
                  <td>{index + 4}</td>
                  <th scope="row">{name}</th>
                  <td>{score}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </PageSection>
  );
}
