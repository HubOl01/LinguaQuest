import type { Metadata } from "next";
import { PageSection } from "@/shared/ui/page-section";
import { Messenger } from "./messenger";

export const metadata: Metadata = { title: "Чаты с ИИ-персонажами" };

export default function ChatsPage() {
  return <PageSection title="Чаты с персонажами"><Messenger /></PageSection>;
}
