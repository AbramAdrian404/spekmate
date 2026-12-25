import type { ReactNode } from "react";

export function PageHeader({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div>
      <div className="container-page pt-9 sm:pt-12">
        <h1 className="section-title">{title}</h1>
        {children ? <div className="measure mt-3 text-lg text-ink-2">{children}</div> : null}
      </div>
    </div>
  );
}
