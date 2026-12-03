import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { firstQuest } from "@/data/quests";
import { PageSection } from "@/shared/ui/page-section";

const sceneId = "q1-ch1-sc1";

export const metadata: Metadata = { title: "Поляна пробуждения" };

export function generateStaticParams() {
  return [{ sceneId }];
}

export default async function SharePage({ params }: PageProps<"/share/[sceneId]">) {
  if ((await params).sceneId !== sceneId) notFound();

  return (
    <PageSection title="Поляна пробуждения" description="Загадка для этой мини-сцены готовится.">
      <div className="actions">
        <Link className="button" href={`/quests/${firstQuest.slug}`}>К описанию квеста</Link>
      </div>
    </PageSection>
  );
}
