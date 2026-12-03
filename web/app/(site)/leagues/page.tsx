import type { Metadata } from "next";
import { PageSection } from "@/shared/ui/page-section";

export const metadata: Metadata = { title: "Лига «Светлячки»" };

export default function LeaguesPage() {
  return <PageSection title="Лига «Светлячки»" description="Здесь появится недельная таблица участников." />;
}
