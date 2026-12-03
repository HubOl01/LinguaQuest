import type { Metadata } from "next";
import Link from "next/link";
import { PageSection } from "@/shared/ui/page-section";

export const metadata: Metadata = { title: "Дуэль у Лунного озера" };

export default function DuelPage() {
  return (
    <PageSection title="Дуэль у Лунного озера" description="У озера тебя ждёт собственная тень. Прими её вызов или выслушай её историю.">
      <div className="actions">
        <Link className="button button-amber" href="/play/moonlake-duel/1">Начать дуэль</Link>
      </div>
    </PageSection>
  );
}
