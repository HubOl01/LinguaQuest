import type { ReactNode } from "react";
import { SiteFooter } from "@/shared/ui/site-footer";
import { SiteHeader } from "@/shared/ui/site-header";

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main className="shell" id="main" tabIndex={-1}>{children}</main>
      <SiteFooter />
    </>
  );
}
