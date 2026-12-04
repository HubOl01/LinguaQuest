import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "LinguaQuest", template: "%s · LinguaQuest" },
  description: "Изучай английский через сюжетную визуальную новеллу.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `try { const theme = localStorage.getItem("lq:theme"); if (theme === "dark" || theme === "light") document.documentElement.dataset.theme = theme; } catch {}` }} />
      </head>
      {/* Browser tools can add inline styles to body before hydration. */}
      <body suppressHydrationWarning>
        <a className="skip-link" href="#main">К содержанию</a>
        {children}
      </body>
    </html>
  );
}
