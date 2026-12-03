import Link from "next/link";
import { PageSection } from "@/shared/ui/page-section";

export default function HomePage() {
  return (
    <PageSection
      title="Английский — это история, в которой ты главный герой"
      description="Отправляйся в Элдервуд, знакомься с его жителями и учи английский через сюжетные квесты."
    >
      <div className="actions">
        <Link className="button button-amber" href="/quests">Посмотреть квесты</Link>
      </div>
    </PageSection>
  );
}
