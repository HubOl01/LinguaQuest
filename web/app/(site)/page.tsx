import Link from "next/link";
import { firstQuest } from "@/data/quests";
import { QuestShowcase } from "./quest-showcase";
import styles from "./landing.module.css";

export default function HomePage() {
  return (
    <div className={styles.landing}>
      <section className={styles.hero}>
        <div className={styles.landscape} style={{ backgroundImage: `url(/scenes/${firstQuest.slug}.webp)` }} />
        <div className={styles.compass} aria-hidden="true">✧</div>
        <div className={styles.intro}>
          <p className={styles.kicker}><span aria-hidden="true">✦</span> Английский через квесты</p>
          <h1>Твой путь<br /><em>в Элдервуд</em></h1>
          <p className={styles.lead}>Учи английский в пути. Знакомься с жителями Элдервуда и выбирай, что сказать дальше.</p>
          <Link className={styles.cta} href="/quests">Посмотреть квесты</Link>
        </div>
      </section>
      <QuestShowcase />
    </div>
  );
}
