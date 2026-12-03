import type { Metadata } from "next";
import { PageSection } from "@/shared/ui/page-section";

export const metadata: Metadata = { title: "Личный словарь" };

export default function DictionaryPage() {
  return <PageSection title="Личный словарь" description="Здесь будут собранные в квестах слова и карточки для повторения." />;
}
