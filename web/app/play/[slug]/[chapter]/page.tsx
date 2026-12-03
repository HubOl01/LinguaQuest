import type { Metadata } from "next";
import { Player } from "./player";
import { chapters } from "@/data/chapters";
import { notFound } from "next/navigation";
import { chapterIds, findQuest, quests } from "@/data/quests";
import "./novel.css";

export const metadata: Metadata = { title: "Глава квеста" };

export function generateStaticParams() {
  return quests.flatMap(({ slug, chapters }) =>
    chapterIds(chapters).map((chapter) => ({ slug, chapter })),
  );
}

export default async function PlayPage({ params }: PageProps<"/play/[slug]/[chapter]">) {
  const { slug, chapter } = await params;
  const quest = findQuest(slug);
  if (!quest || !chapterIds(quest.chapters).includes(chapter)) notFound();

  const story = chapters[slug]?.[Number(chapter) - 1];
  if (!story) notFound();

  return <Player key={slug + chapter} story={story} slug={slug} number={Number(chapter)} total={quest.chapters} previousPaths={chapters[slug][Number(chapter) - 2]?.paths ?? []} />;
}
