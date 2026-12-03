import type { Metadata } from "next";
import { PageSection } from "@/shared/ui/page-section";

export const metadata: Metadata = { title: "Политика конфиденциальности" };

export default function PrivacyPage() {
  return <PageSection title="Политика конфиденциальности" description="Документ готовится к публикации." />;
}
