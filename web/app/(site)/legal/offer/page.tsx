import type { Metadata } from "next";
import { PageSection } from "@/shared/ui/page-section";

export const metadata: Metadata = { title: "Оферта" };

export default function OfferPage() {
  return <PageSection title="Оферта" description="Документ готовится к публикации." />;
}
