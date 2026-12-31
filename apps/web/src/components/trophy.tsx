/** Gold, silver, bronze: the cup, its shaded side, and the number on it. */
const METAL = [
  { cup: "#f6bd3a", shade: "#dc951c", number: "#6b3f02" },
  { cup: "#d3d9e1", shade: "#a9b3c0", number: "#3c4757" },
  { cup: "#dd9d6b", shade: "#b97645", number: "#54290c" },
] as const;

/** A cup with the place on it. Decoration: the list it belongs to is already in order. */
export function Trophy({ place, className }: { place: number; className?: string }) {
  const metal = METAL[place - 1] ?? METAL[2];
  return (
    <svg viewBox="0 0 96 104" aria-hidden="true" className={className}>
      <g fill="none" stroke={metal.shade} strokeWidth="7" strokeLinejoin="round">
        <path d="M23 18H8c0 19 7 30 22 33" />
        <path d="M73 18h15c0 19-7 30-22 33" />
      </g>
      <path fill={metal.shade} d="M43 60h10l4 22H39z" />
      <path fill={metal.cup} d="M19 6h58v27c0 21-12 33-29 33S19 54 19 33z" />
      <path fill={metal.shade} d="M66 6h11v27c0 21-12 33-29 33 12-4 18-15 18-33z" />
      <path fill={metal.cup} d="M31 80h34v9H31z" />
      <path fill={metal.shade} d="M24 88h48v12H24z" />
      <text x="43" y="45" textAnchor="middle" fontSize="32" fontWeight="800" fill={metal.number}>
        {place}
      </text>
    </svg>
  );
}
