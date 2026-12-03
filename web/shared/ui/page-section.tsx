import type { ReactNode } from "react";

export function PageSection({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children?: ReactNode;
}) {
  return (
    <section className="page-section">
      <h1>{title}</h1>
      {description && <p className="page-description">{description}</p>}
      {children}
    </section>
  );
}
