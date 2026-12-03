import { Character } from "./character";
import type { Metadata } from "next";
import { PageSection } from "@/shared/ui/page-section";

export const metadata: Metadata = { title: "Профиль" };

export default function ProfilePage() {
  return <PageSection title="Профиль персонажа"><Character /></PageSection>;
}
