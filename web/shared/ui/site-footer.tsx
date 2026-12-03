import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="shell footer-inner">
        <Link className="brand" href="/">LinguaQuest</Link>
        <nav aria-label="Документы">
          <Link href="/legal/privacy">Политика конфиденциальности</Link>
          <Link href="/legal/offer">Оферта</Link>
        </nav>
      </div>
    </footer>
  );
}
