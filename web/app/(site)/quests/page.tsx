import type { Metadata } from "next";
import Link from "next/link";
import { quests } from "@/data/quests";
import { campaignDuration, campaignTitle } from "@/data/campaign";
import { PageSection } from "@/shared/ui/page-section";

export const metadata: Metadata = { title: "Каталог квестов" };

export default function QuestsPage() {
  return (
    <PageSection title="Выбери свою тропу">
      <ul className="quest-grid">
        <li>
          <Link className="quest-card" href="/campaign">
            <div className="catalog-cover" style={{ backgroundImage: "url(/scenes/moonlake-duel.webp)" }} />
            <p className="quest-level">Кампания · A2–B1 · {campaignDuration}</p>
            <h2>{campaignTitle}</h2>
            <p>Отыщи смотрительницу маяка и реши, кто будет отвечать за дорогу через Лунное озеро.</p>
          </Link>
        </li>
        {quests.map((quest) => (
          <li key={quest.slug}>
            <Link className="quest-card" href={`/quests/${quest.slug}`}>
              <div className="catalog-cover" style={{ backgroundImage: `url(/scenes/${quest.slug}.webp)` }} />
              <p className="quest-level">{quest.level}</p>
              <h2>{quest.title}</h2>
              <p>{quest.description}</p>
            </Link>
          </li>
        ))}
      </ul>
    </PageSection>
  );
}
