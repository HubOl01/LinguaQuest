import SiteLayout from "./(site)/layout";
import Link from "next/link";
import { PageSection } from "@/shared/ui/page-section";

export default function NotFound() {
  return (
    <SiteLayout>
      <PageSection title="Тропа потерялась" description="По этому адресу нет страницы.">
        <div className="actions">
          <Link className="button button-amber" href="/quests">В каталог</Link>
          <Link className="button" href="/">На главную</Link>
        </div>
      </PageSection>
    </SiteLayout>
  );
}
