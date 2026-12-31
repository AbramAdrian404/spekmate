const TONES = ["blue", "violet", "amber", "mint"];

/** Big numbers. The values are counts from the database, passed in; nothing is typed here. */
export function StatTiles({ stats }: { stats: { label: string; value: number }[] }) {
  return (
    <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {/* Each tile in its own tone, so four plain numbers read as four different things. */}
      {stats.map(({ label, value }, index) => (
        <div key={label} className={`tone-${TONES[index % TONES.length]} stat-tile flex flex-col-reverse gap-1 rounded-3xl p-5`}>
          <dt className="text-sm text-ink-2">{label}</dt>
          <dd className="font-display text-4xl font-semibold tabular text-ink" style={{ letterSpacing: "-0.02em" }}>
            {value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
