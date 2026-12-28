import type { ReactNode } from "react";

export function PageHeader({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="container-page pb-4 pt-10 sm:pt-14">
      <h1 className="page-title">{title}</h1>
      {children ? <div className="measure mt-3 text-lg text-ink-2">{children}</div> : null}
    </div>
  );
}
