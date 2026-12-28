import { SITE } from "@/lib/site";

/** The site's name, set in type. That is the whole logo; the favicon (app/icon.svg) is its first letter. */
export function Wordmark({ className }: { className?: string }) {
  return <span className={className}>{SITE.name}</span>;
}
