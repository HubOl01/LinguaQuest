"use client";

import Image from "next/image";
import Link from "next/link";
import { avatars, useTraveler } from "@/stores/traveler";

export function HeaderActions() {
  const traveler = useTraveler();
  function toggleTheme() {
    const root = document.documentElement;
    const dark = root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
    const theme = dark ? "light" : "dark";
    root.dataset.theme = theme;
    try { localStorage.setItem("lq:theme", theme); } catch { /* Keep the current tab's choice. */ }
  }
  return <div className="header-actions">
    <button className="theme-switch" onClick={toggleTheme}>
      <svg className="to-dark" aria-label="Включить тёмную тему" role="img" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20.5 14A8.7 8.7 0 0 1 10 3.5 8.7 8.7 0 1 0 20.5 14Z" />
      </svg>
      <svg className="to-light" aria-label="Включить светлую тему" role="img" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
      </svg>
    </button>
    <Link href="/profile" className="avatar-link" aria-label={`Профиль персонажа · ${traveler.name}`} title={traveler.name}>
      <Image src={avatars[traveler.avatar]} alt="" width={40} height={40} />
    </Link>
  </div>;
}
