import type { SVGProps } from "react";

/**
 * SpekMate's own icon set: drawn for this site, not taken from a library. Every icon sits on the same 24-unit grid with
 * the same 1.7 line, rounded ends and corners, in the color of the text around it:
 *
 * - `.duo` shapes are a light wash of that color, giving each icon a body instead of a bare wireframe;
 * - `.spark` marks one small detail in the solid color (the battery's charge).
 *
 * They accept the same props as Lucide icons, so call sites keep working.
 */
export type SpekIcon = (props: SVGProps<SVGSVGElement>) => React.JSX.Element;

function icon(name: string, body: React.ReactNode): SpekIcon {
  function Icon({ className, ...rest }: SVGProps<SVGSVGElement>) {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.7}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
        className={`spek-icon ${className ?? ""}`}
        {...rest}
      >
        {body}
      </svg>
    );
  }
  Icon.displayName = name;
  return Icon;
}

/* ---------- Parts ---------- */

export const CpuIcon = icon(
  "CpuIcon",
  <>
    <rect className="duo" x="6" y="6" width="12" height="12" rx="2.6" />
    <rect x="6" y="6" width="12" height="12" rx="2.6" />
    <rect className="spark" x="9.4" y="9.4" width="5.2" height="5.2" rx="1.2" />
    <path d="M9.5 3v3M14.5 3v3M9.5 18v3M14.5 18v3M3 9.5h3M3 14.5h3M18 9.5h3M18 14.5h3" />
  </>,
);

export const RamIcon = icon(
  "RamIcon",
  <>
    <rect className="duo" x="2.5" y="7" width="19" height="8.5" rx="1.6" />
    <rect x="2.5" y="7" width="19" height="8.5" rx="1.6" />
    <rect className="spark" x="5" y="9.4" width="3" height="3.6" rx=".6" />
    <rect className="spark" x="10.5" y="9.4" width="3" height="3.6" rx=".6" />
    <rect className="spark" x="16" y="9.4" width="3" height="3.6" rx=".6" />
    <path d="M5.5 15.5V18M8.5 15.5V18M15.5 15.5V18M18.5 15.5V18M11 15.5v1.5h2v-1.5" />
  </>,
);

export const StorageIcon = icon(
  "StorageIcon",
  <>
    <rect className="duo" x="3" y="5" width="18" height="14" rx="3" />
    <rect x="3" y="5" width="18" height="14" rx="3" />
    <path d="M3 13.5h18" />
    <path d="M7 9h6" />
    <circle className="spark" cx="16.8" cy="16.3" r="1.1" />
    <path d="M6.5 16.3h4" />
  </>,
);

export const GpuIcon = icon(
  "GpuIcon",
  <>
    <rect className="duo" x="2.5" y="6.5" width="19" height="11" rx="2.2" />
    <rect x="2.5" y="6.5" width="19" height="11" rx="2.2" />
    <circle cx="9" cy="12" r="3.2" />
    <path className="spark" d="M9 8.8a3.2 3.2 0 0 1 2.8 1.6L9 12Zm0 6.4a3.2 3.2 0 0 1-2.8-1.6L9 12Z" />
    <path d="M15 10h3.5M15 14h3.5M5 17.5V20" />
  </>,
);

export const BatteryIcon = icon(
  "BatteryIcon",
  <>
    <rect className="duo" x="2.5" y="7" width="17" height="10" rx="2.6" />
    <rect x="2.5" y="7" width="17" height="10" rx="2.6" />
    <path d="M21.5 10.5v3" />
    <path className="spark" d="m11.6 8.8-3.4 4h2.9l-.9 3.4 3.6-4.3h-2.9Z" />
  </>,
);

export const WeightIcon = icon(
  "WeightIcon",
  <>
    <path className="duo" d="M6.2 9h11.6l2.6 10.2a1.5 1.5 0 0 1-1.5 1.8H5.1a1.5 1.5 0 0 1-1.5-1.8Z" />
    <path d="M6.2 9h11.6l2.6 10.2a1.5 1.5 0 0 1-1.5 1.8H5.1a1.5 1.5 0 0 1-1.5-1.8Z" />
    <circle cx="12" cy="5.6" r="2.4" />
    <path className="spark-line" d="M9.5 15.5h5" />
  </>,
);

export const StoreIcon = icon(
  "StoreIcon",
  <>
    <path className="duo" d="M4 9.5h16V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19Z" />
    <path d="M4 9.5V19a1.5 1.5 0 0 0 1.5 1.5h13A1.5 1.5 0 0 0 20 19V9.5" />
    <path d="M3 9.5 4.8 4h14.4L21 9.5a2.4 2.4 0 0 1-4.5 1.1 2.4 2.4 0 0 1-4.5 0 2.4 2.4 0 0 1-4.5 0A2.4 2.4 0 0 1 3 9.5Z" />
    <path className="spark" d="M10 20.5v-4.3a2 2 0 0 1 4 0v4.3Z" />
  </>,
);
