import type { ReactNode } from "react";

export function PageHeader({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="border-b border-line bg-surface-2">
      <div className="container-page py-9 sm:py-12">
        <h1 className="section-title">{title}</h1>
        {children ? <div className="measure mt-3 text-lg text-ink-2">{children}</div> : null}
      </div>
    </div>
  );
}
