"use client";

import { Search } from "lucide-react";
import Form from "next/form";
import { useRouter } from "next/navigation";
import { useId, useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/cn";
import { formatRupiahCompact } from "@/lib/format";
import { findLaptops, type SearchEntry } from "@/lib/laptop-search";

const SHOWN = 6;

interface Props {
  entries: SearchEntry[];
  inputId?: string;
  placeholder?: string;
  className?: string;
  inputClassName?: string;
  /** Shows a "Cari" button at the end of the field. */
  withButton?: boolean;
  /** The keyboard shortcut to show at the end of the field while it is empty. */
  hint?: string;
  /** Take the laptop instead of opening its page. Enter then takes the first one found. */
  onPick?: (entry: SearchEntry) => void;
}

/**
 * The search box. Typing lists matching laptops; picking one opens its page. Enter without picking opens the catalog
 * with the words typed, which also works without JavaScript because it is a plain GET form.
 */
export function LaptopSearch({ entries, inputId, placeholder = "Cari laptop", className, inputClassName, withButton = false, hint, onPick }: Props) {
  const router = useRouter();
  const base = useId();
  const id = inputId ?? `${base}-input`;
  const listId = `${base}-list`;
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);

  const found = findLaptops(entries, query);
  const items = found.slice(0, SHOWN);
  const typed = query.trim().length > 0;
  const expanded = open && typed && entries.length > 0;

  function visit(entry: SearchEntry) {
    setOpen(false);
    setQuery("");
    if (onPick) return onPick(entry);
    router.push(`/laptop/${encodeURIComponent(entry.id)}`);
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape" && expanded) {
      event.preventDefault();
      event.stopPropagation();
      setOpen(false);
      return;
    }
    const target = items[active] ?? (onPick ? items[0] : undefined);
    if (event.key === "Enter" && ((expanded && target) || onPick)) {
      event.preventDefault();
      if (target) visit(target);
      return;
    }
    if ((event.key === "ArrowDown" || event.key === "ArrowUp") && typed && items.length > 0) {
      event.preventDefault();
      setOpen(true);
      const step = event.key === "ArrowDown" ? 1 : -1;
      setActive((current) => (current < 0 && step < 0 ? items.length - 1 : (current + step + items.length) % items.length));
    }
  }

  return (
    <div
      className="relative"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <Form action="/laptop" role="search" className={cn("search-field", className)} onSubmit={() => setOpen(false)}>
        <Search aria-hidden="true" className="size-4 shrink-0 text-ink-3" />
        <label htmlFor={id} className="sr-only">
          Cari laptop
        </label>
        <input
          id={id}
          name="q"
          type="search"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={expanded}
          aria-controls={listId}
          aria-activedescendant={expanded && items[active] ? `${listId}-${active}` : undefined}
          maxLength={80}
          autoComplete="off"
          enterKeyHint="search"
          placeholder={placeholder}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setActive(-1);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          className={inputClassName}
        />
        {hint && !typed ? (
          <kbd aria-hidden="true" className="search-hint">
            {hint}
          </kbd>
        ) : null}
        {withButton ? (
          <button type="submit" className="btn btn-primary">
            Cari
          </button>
        ) : null}
      </Form>

      <div hidden={!expanded} className="search-results">
        <ul id={listId} role="listbox" aria-label="Laptop yang ditemukan">
          {items.map((entry, index) => (
            <li
              key={entry.id}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={index === active}
              className="search-result"
              onPointerDown={(event) => event.preventDefault()}
              onPointerMove={() => setActive(index)}
              onClick={() => visit(entry)}
            >
              <span className="min-w-0">
                <span className="block font-semibold text-ink">{entry.name}</span>
                {entry.detail ? <span className="block text-sm text-ink-3">{entry.detail}</span> : null}
              </span>
              {entry.price !== null ? <span className="shrink-0 text-sm tabular text-ink-2">mulai {formatRupiahCompact(entry.price)}</span> : null}
            </li>
          ))}
        </ul>
        <p role="status" className={cn("px-3 py-2 text-sm text-ink-3", found.length > 0 && found.length <= SHOWN && "sr-only")}>
          {found.length === 0
            ? "Tidak ada laptop dengan nama atau prosesor itu."
            : found.length > SHOWN
              ? `Ada ${found.length} laptop. ${onPick ? "Ketik lebih lengkap untuk mempersempit." : "Tekan Enter untuk melihat semuanya."}`
              : `${found.length} laptop ditemukan.`}
        </p>
      </div>
    </div>
  );
}
