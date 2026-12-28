import { SITE } from "@/lib/site";

/** The name with its second half highlighted, the way the site marks the good parts of a laptop. */
export function Wordmark({ className = "" }: { className?: string }) {
  const [first = "", ...rest] = SITE.name.split(/(?=[A-Z])/);
  return (
    <span className={`font-bold tracking-[-0.03em] text-ink ${className}`}>
      {first}
      {rest.length > 0 ? <span className="mark-good mark-still ml-[0.02em] px-[0.08em]">{rest.join("")}</span> : null}
    </span>
  );
}
