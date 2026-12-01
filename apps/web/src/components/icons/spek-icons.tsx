import type { SVGProps } from "react";

/**
 * SpekMate's own icon set: drawn for this site, not taken from a library. Every icon sits on the same 24-unit grid with
 * the same 1.7 line, rounded ends and corners, and is two-toned:
 *
 * - the outline is the current text color (set by the tile or the text around it);
 * - `.duo` shapes are a soft wash of the tone color (`--tone`), giving each icon a body instead of a bare wireframe;
 * - `.spark` marks one small detail in the solid tone color, so the eye lands on what the icon is about
 *   (the code brackets' slash, the battery's charge, the gauge's needle).
 *
 * The tone comes from the nearest `.tone-*` class (see globals.css), so the same icon reads blue for study and coral
 * for heavy games without a second drawing. They accept the same props as Lucide icons, so call sites keep working.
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

/* ---------- Needs ---------- */

export const StudyIcon = icon(
  "StudyIcon",
  <>
    <path className="duo" d="M12 4 2.5 8.5 12 13l9.5-4.5Z" />
    <path d="M12 4 2.5 8.5 12 13l9.5-4.5Z" />
    <path d="M6.5 10.6v4.2c0 1.5 2.5 3.2 5.5 3.2s5.5-1.7 5.5-3.2v-4.2" />
    <path d="M21.5 8.5v5" />
    <circle className="spark" cx="21.5" cy="15.4" r="1.4" />
  </>,
);

export const DesignIcon = icon(
  "DesignIcon",
  <>
    <path className="duo" d="M12 3c-5 0-9 3.9-9 8.8C3 16.9 7 21 12 21c1.1 0 1.8-.8 1.8-1.7 0-1.3-1-1.5-1-2.6 0-.9.8-1.6 1.7-1.6h1.8c2.6 0 4.7-2.1 4.7-4.8C21 6.3 17 3 12 3Z" />
    <path d="M12 3c-5 0-9 3.9-9 8.8C3 16.9 7 21 12 21c1.1 0 1.8-.8 1.8-1.7 0-1.3-1-1.5-1-2.6 0-.9.8-1.6 1.7-1.6h1.8c2.6 0 4.7-2.1 4.7-4.8C21 6.3 17 3 12 3Z" />
    <circle className="spark" cx="7.6" cy="11.6" r="1.3" />
    <circle className="spark" cx="10.3" cy="7.6" r="1.3" />
    <circle className="spark" cx="15" cy="7.8" r="1.3" />
  </>,
);

export const CodeIcon = icon(
  "CodeIcon",
  <>
    <rect className="duo" x="3" y="4" width="18" height="4.5" rx="2" />
    <rect x="3" y="4" width="18" height="16" rx="3" />
    <path d="M3 8.5h18" />
    <path d="m9.2 11.6-2.6 2.6 2.6 2.6M14.8 11.6l2.6 2.6-2.6 2.6" />
    <path className="spark-line" d="m12.9 11.2-1.8 6" />
  </>,
);

export const GamepadIcon = icon(
  "GamepadIcon",
  <>
    <path className="duo" d="M7.6 7h8.8a5 5 0 0 1 4.9 4l.9 4.7a2.7 2.7 0 0 1-4.8 2.1L15.9 16H8.1l-1.5 1.8a2.7 2.7 0 0 1-4.8-2.1l.9-4.7A5 5 0 0 1 7.6 7Z" />
    <path d="M7.6 7h8.8a5 5 0 0 1 4.9 4l.9 4.7a2.7 2.7 0 0 1-4.8 2.1L15.9 16H8.1l-1.5 1.8a2.7 2.7 0 0 1-4.8-2.1l.9-4.7A5 5 0 0 1 7.6 7Z" />
    <path d="M8 10v4M6 12h4" />
    <circle className="spark" cx="15.6" cy="10.8" r="1.15" />
    <circle className="spark" cx="17.6" cy="13" r="1.15" />
  </>,
);

export const FlameIcon = icon(
  "FlameIcon",
  <>
    <path className="duo" d="M12 21.2c-3.9 0-6.6-2.7-6.6-6.3 0-3.6 3-5.6 3.7-8.9 2 1.2 3 3 3.2 4.7.9-.8 1.5-2.1 1.6-3.7 2.7 2 4.7 4.8 4.7 7.9 0 3.6-2.7 6.3-6.6 6.3Z" />
    <path d="M12 21.2c-3.9 0-6.6-2.7-6.6-6.3 0-3.6 3-5.6 3.7-8.9 2 1.2 3 3 3.2 4.7.9-.8 1.5-2.1 1.6-3.7 2.7 2 4.7 4.8 4.7 7.9 0 3.6-2.7 6.3-6.6 6.3Z" />
    <path className="spark" d="M12 21.2c-1.6 0-2.8-1.1-2.8-2.7 0-1.6 1.4-2.5 2.8-4 1.4 1.5 2.8 2.4 2.8 4 0 1.6-1.2 2.7-2.8 2.7Z" />
  </>,
);

export const LaptopIcon = icon(
  "LaptopIcon",
  <>
    <rect className="duo" x="4.5" y="5" width="15" height="10.5" rx="2" />
    <rect x="4.5" y="5" width="15" height="10.5" rx="2" />
    <path d="M2.5 18.5h19a1.5 1.5 0 0 1-1.5 1.5H4a1.5 1.5 0 0 1-1.5-1.5Z" />
    <path className="spark-line" d="M7.5 12.5 10 10l2 1.8 3.5-3.3" />
  </>,
);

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

export const DisplayIcon = icon(
  "DisplayIcon",
  <>
    <rect className="duo" x="3" y="4" width="18" height="12.5" rx="2.4" />
    <rect x="3" y="4" width="18" height="12.5" rx="2.4" />
    <path d="M9 20.5h6M12 16.5v4" />
    <path className="spark-line" d="M7 12.5c1.6-3.2 3.4-4.8 5-4.8s3.4 1.6 5 4.8" />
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

export const SystemIcon = icon(
  "SystemIcon",
  <>
    <rect className="duo" x="3" y="4" width="18" height="16" rx="3" />
    <rect x="3" y="4" width="18" height="16" rx="3" />
    <path d="M3 8.5h18" />
    <circle className="spark" cx="6.3" cy="6.3" r=".9" />
    <circle className="spark" cx="9" cy="6.3" r=".9" />
    <path d="M7 12.5h5M7 15.5h8" />
  </>,
);

/* ---------- Principles and facts ---------- */

export const UpgradeIcon = icon(
  "UpgradeIcon",
  <>
    <path className="duo" d="M14.6 3.6a5 5 0 0 0-6 6.4L3.7 15a2.3 2.3 0 0 0 3.3 3.3l4.9-4.9a5 5 0 0 0 6.4-6l-3.1 3.1-2.6-.7-.7-2.6Z" />
    <path d="M14.6 3.6a5 5 0 0 0-6 6.4L3.7 15a2.3 2.3 0 0 0 3.3 3.3l4.9-4.9a5 5 0 0 0 6.4-6l-3.1 3.1-2.6-.7-.7-2.6Z" />
    <path className="spark-line" d="M18 15.5v5M15.5 18h5" />
  </>,
);

export const ChatIcon = icon(
  "ChatIcon",
  <>
    <path className="duo" d="M9 4h10a2.5 2.5 0 0 1 2.5 2.5v5A2.5 2.5 0 0 1 19 14h-1v3l-3.5-3H9a2.5 2.5 0 0 1-2.5-2.5v-5A2.5 2.5 0 0 1 9 4Z" />
    <path d="M9 4h10a2.5 2.5 0 0 1 2.5 2.5v5A2.5 2.5 0 0 1 19 14h-1v3l-3.5-3H9a2.5 2.5 0 0 1-2.5-2.5v-5A2.5 2.5 0 0 1 9 4Z" />
    <path d="M6.5 8.5H5A2.5 2.5 0 0 0 2.5 11v5A2.5 2.5 0 0 0 5 18.5h1v2.5l3-2.5h4.5a2.5 2.5 0 0 0 2.4-1.8" />
    <path className="spark-line" d="M10 9h8" />
  </>,
);

export const ChecklistIcon = icon(
  "ChecklistIcon",
  <>
    <rect className="duo" x="3" y="3" width="18" height="18" rx="3.5" />
    <rect x="3" y="3" width="18" height="18" rx="3.5" />
    <path className="spark-line" d="m6.5 8.5 1.6 1.6 2.9-3M6.5 15l1.6 1.6 2.9-3" />
    <path d="M13.5 9h4M13.5 15.5h4" />
  </>,
);

export const CalendarIcon = icon(
  "CalendarIcon",
  <>
    <path className="duo" d="M3.5 9h17V7a2.5 2.5 0 0 0-2.5-2.5H6A2.5 2.5 0 0 0 3.5 7Z" />
    <rect x="3.5" y="4.5" width="17" height="16" rx="2.5" />
    <path d="M3.5 9h17M8 2.8v3.4M16 2.8v3.4" />
    <path className="spark-line" d="m8.7 14.6 2.2 2.2 4.4-4.4" />
  </>,
);

export const InspectIcon = icon(
  "InspectIcon",
  <>
    <circle className="duo" cx="11" cy="11" r="5.5" />
    <circle cx="11" cy="11" r="5.5" />
    <path d="m15 15 4.5 4.5" />
    <path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M3 17v2a2 2 0 0 0 2 2h2" />
    <circle className="spark" cx="11" cy="11" r="1.6" />
  </>,
);

export const TagIcon = icon(
  "TagIcon",
  <>
    <path className="duo" d="M3.5 11.6V4.8c0-.7.6-1.3 1.3-1.3h6.8c.4 0 .7.1 1 .4l8 8a1.4 1.4 0 0 1 0 2l-6.6 6.6a1.4 1.4 0 0 1-2 0l-8-8a1.4 1.4 0 0 1-.5-.9Z" />
    <path d="M3.5 11.6V4.8c0-.7.6-1.3 1.3-1.3h6.8c.4 0 .7.1 1 .4l8 8a1.4 1.4 0 0 1 0 2l-6.6 6.6a1.4 1.4 0 0 1-2 0l-8-8a1.4 1.4 0 0 1-.5-.9Z" />
    <circle className="spark" cx="8" cy="8" r="1.6" />
  </>,
);

export const BrandsIcon = icon(
  "BrandsIcon",
  <>
    <rect className="duo" x="3" y="3" width="8" height="8" rx="2.2" />
    <rect className="duo" x="13" y="13" width="8" height="8" rx="2.2" />
    <rect x="3" y="3" width="8" height="8" rx="2.2" />
    <rect x="13" y="3" width="8" height="8" rx="2.2" />
    <rect x="3" y="13" width="8" height="8" rx="2.2" />
    <rect x="13" y="13" width="8" height="8" rx="2.2" />
    <circle className="spark" cx="17" cy="7" r="1.6" />
  </>,
);

/* ---------- How the scoring runs ---------- */

export const DataIcon = icon(
  "DataIcon",
  <>
    <path className="duo" d="M4.5 6c0-1.7 3.4-3 7.5-3s7.5 1.3 7.5 3v12c0 1.7-3.4 3-7.5 3s-7.5-1.3-7.5-3Z" />
    <ellipse cx="12" cy="6" rx="7.5" ry="3" />
    <path d="M4.5 6v12c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3V6" />
    <path className="spark-line" d="M4.5 12c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3" />
  </>,
);

export const RulerIcon = icon(
  "RulerIcon",
  <>
    <path className="duo" d="m15.5 2.8 5.7 5.7a1.5 1.5 0 0 1 0 2.1L10.6 21.2a1.5 1.5 0 0 1-2.1 0l-5.7-5.7a1.5 1.5 0 0 1 0-2.1L13.4 2.8a1.5 1.5 0 0 1 2.1 0Z" />
    <path d="m15.5 2.8 5.7 5.7a1.5 1.5 0 0 1 0 2.1L10.6 21.2a1.5 1.5 0 0 1-2.1 0l-5.7-5.7a1.5 1.5 0 0 1 0-2.1L13.4 2.8a1.5 1.5 0 0 1 2.1 0Z" />
    <path d="m7.5 11.5 2 2M10.5 8.5l2 2M13.5 5.5l2 2" />
    <path className="spark-line" d="m9 10 3 3" />
  </>,
);

export const GaugeIcon = icon(
  "GaugeIcon",
  <>
    <path className="duo" d="M3 16a9 9 0 0 1 18 0Z" />
    <path d="M3 16a9 9 0 0 1 18 0" />
    <path d="M3 16h18M6.2 10.2l1.1 1.1M12 7v1.5M17.8 10.2l-1.1 1.1" />
    <path className="spark-line" d="m12 16 3.6-4.6" />
    <circle className="spark" cx="12" cy="16" r="1.5" />
  </>,
);

export const ScaleIcon = icon(
  "ScaleIcon",
  <>
    <path className="duo" d="M2.5 13.5 5.5 7l3 6.5a3 3 0 0 1-6 0ZM15.5 13.5 18.5 7l3 6.5a3 3 0 0 1-6 0Z" />
    <path d="M12 3.5V21M7.5 21h9M5.5 7h13" />
    <path d="M2.5 13.5 5.5 7l3 6.5a3 3 0 0 1-6 0ZM15.5 13.5 18.5 7l3 6.5a3 3 0 0 1-6 0Z" />
    <circle className="spark" cx="12" cy="5" r="1.6" />
  </>,
);

export const PodiumIcon = icon(
  "PodiumIcon",
  <>
    <path className="duo" d="M9 9h6v12H9Z" />
    <path d="M9 9h6v12H9ZM3 13h6v8H3ZM15 15h6v6h-6Z" />
    <path className="spark" d="m12 2.6.9 1.9 2 .3-1.5 1.4.4 2-1.8-1-1.8 1 .4-2-1.5-1.4 2-.3Z" />
  </>,
);

/* ---------- Consultation steps ---------- */

export const TargetIcon = icon(
  "TargetIcon",
  <>
    <circle className="duo" cx="12" cy="12" r="9" />
    <circle cx="12" cy="12" r="9" />
    <circle cx="12" cy="12" r="5" />
    <circle className="spark" cx="12" cy="12" r="1.8" />
  </>,
);

export const WalletIcon = icon(
  "WalletIcon",
  <>
    <path className="duo" d="M3.5 7.5A2.5 2.5 0 0 1 6 5h12.5v3.5H21V19H6a2.5 2.5 0 0 1-2.5-2.5Z" />
    <path d="M18.5 8.5V5H6a2.5 2.5 0 0 0 0 5h15v9H6a2.5 2.5 0 0 1-2.5-2.5v-9" />
    <circle className="spark" cx="16.5" cy="14.5" r="1.4" />
  </>,
);

export const SlidersIcon = icon(
  "SlidersIcon",
  <>
    <path d="M4 7h9M17 7h3M4 17h3M11 17h9" />
    <circle className="duo" cx="15" cy="7" r="2.4" />
    <circle cx="15" cy="7" r="2.4" />
    <circle className="spark" cx="9" cy="17" r="2.4" />
  </>,
);

export const SearchIcon = icon(
  "SearchIcon",
  <>
    <circle className="duo" cx="10.5" cy="10.5" r="6.5" />
    <circle cx="10.5" cy="10.5" r="6.5" />
    <path className="spark-line" d="m15.5 15.5 5 5" />
  </>,
);

export const PortIcon = icon(
  "PortIcon",
  <>
    <path className="duo" d="M7 3.5h10v6a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2Z" />
    <path d="M7 3.5h10v6a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2Z" />
    <path className="spark-line" d="M10 6.5v2M14 6.5v2" />
    <path d="M12 11.5v4a3 3 0 0 1-3 3H6.5M6.5 16v5" />
  </>,
);

export const ShieldIcon = icon(
  "ShieldIcon",
  <>
    <path className="duo" d="M12 3 4.5 6v5.5c0 4.6 3.2 8.3 7.5 9.5 4.3-1.2 7.5-4.9 7.5-9.5V6Z" />
    <path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.3 7.5 9.5 4.3-1.2 7.5-4.9 7.5-9.5V6Z" />
    <path className="spark-line" d="m8.8 12 2.2 2.2 4.4-4.4" />
  </>,
);

export const NoteIcon = icon(
  "NoteIcon",
  <>
    <path className="duo" d="M6.5 3h8l4 4v12.5A1.5 1.5 0 0 1 17 21H6.5A1.5 1.5 0 0 1 5 19.5v-15A1.5 1.5 0 0 1 6.5 3Z" />
    <path d="M6.5 3h8l4 4v12.5A1.5 1.5 0 0 1 17 21H6.5A1.5 1.5 0 0 1 5 19.5v-15A1.5 1.5 0 0 1 6.5 3Z" />
    <path d="M14.5 3v4h4M8.5 12h7M8.5 15.5h5" />
    <circle className="spark" cx="9" cy="8.2" r="1.2" />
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
