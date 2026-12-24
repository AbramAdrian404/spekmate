/** The size of the database as plain figures. The values are counts passed in; nothing is typed here. */
export function StatTiles({ stats }: { stats: { label: string; value: number }[] }) {
  return (
    <dl className="grid grid-cols-2 gap-x-8 gap-y-6">
      {stats.map(({ label, value }) => (
        <div key={label} className="flex flex-col-reverse border-t border-line-strong pt-3">
          <dt className="text-ink-2">{label}</dt>
          <dd className="font-display text-4xl font-bold tabular text-ink">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
