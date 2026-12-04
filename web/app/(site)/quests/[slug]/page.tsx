import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { findQuest, quests } from "@/data/quests";
import { chapters } from "@/data/chapters";
import dictionary from "@/content/dictionary.json";
import styles from "./quest.module.css";

const vocabulary: Record<string, (keyof typeof dictionary)[]> = {
  "elderwood-awakening": ["oak", "light", "map"],
  "oak-market": ["market", "apples", "sale"],
  "griffin-inn": ["river", "owl", "door"],
  "city-beyond-mist": ["gate", "guard", "fog"],
  "inventors-tower": ["clock", "tower", "work"],
  "moonlake-duel": ["lake", "shadow", "water"],
};

export function generateStaticParams() {
  return quests.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/quests/[slug]">): Promise<Metadata> {
  const quest = findQuest((await params).slug);
  return quest ? { title: quest.title, description: quest.description } : {};
}

export default async function QuestPage({ params }: PageProps<"/quests/[slug]">) {
  const quest = findQuest((await params).slug);
  if (!quest) notFound();

  const story = chapters[quest.slug];
  return (
    <article className={styles.page}>
      <Link href="/quests" className={styles.back}>Все квесты</Link>
      <header className={styles.hero} style={{backgroundImage: `url(/scenes/${quest.slug}.webp)`}}>
        <div className={styles.intro}>
          <p className={styles.level}>Английский · {quest.level}</p>
          <h1>{quest.title}</h1>
          <p>{quest.description}</p>
          <Link className="button button-amber" href={`/play/${quest.slug}/1`}>Начать первую главу</Link>
        </div>
      </header>
      <section>
        <h2>Главы квеста</h2>
        <ol className={styles.chapters}>{story.map((chapter, i) => (
          <li key={chapter.title}>
            <Link href={`/play/${quest.slug}/${i + 1}`}>
              <div className={styles.cover} style={{backgroundImage: `url(/scenes/${quest.slug}/chapter-${i + 1}.webp)`}} />
              <div className={styles.caption}>
                <small>Глава {i + 1}</small>
                <h3 lang="en">{chapter.title}</h3>
                <p lang="en">{chapter.opening}</p>
              </div>
            </Link>
          </li>
        ))}</ol>
      </section>
      <section className={styles.words}>
        <h2>Слова первой главы</h2>
        <dl>{vocabulary[quest.slug]?.map(word => <div key={word}>
          <dt lang="en">{word}</dt><dd>{dictionary[word].ru}</dd>
        </div>)}</dl>
      </section>
    </article>
  );
}
