import type { Metadata } from "next";
import { PageSection } from "@/shared/ui/page-section";
import { DictionaryCards } from "./cards";

export const metadata: Metadata = { title: "Личный словарь" };

export default function DictionaryPage() {
  return <PageSection title="Личный словарь"><DictionaryCards /></PageSection>;
}
