import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { findQuest, quests } from "@/data/quests";
import { PageSection } from "@/shared/ui/page-section";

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

  return (
    <PageSection title={quest.title} description={quest.description}>
      <div className="actions">
        <Link className="button button-amber" href={`/play/${quest.slug}/1`}>Глава 1</Link>
        <Link className="button" href="/quests">В каталог</Link>
      </div>
    </PageSection>
  );
}
