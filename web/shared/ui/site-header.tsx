import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="shell header-inner">
        <Link className="brand" href="/">LinguaQuest</Link>
        <nav aria-label="Основная навигация">
          <Link href="/quests">Квесты</Link>
          <Link href="/dictionary">Словарь</Link>
          <Link href="/leagues">Лига</Link>
          <Link href="/duel">Дуэль</Link>
          <Link href="/profile">Профиль</Link>
        </nav>
      </div>
    </header>
  );
}
