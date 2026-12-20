const TABS = [
  ['all', 'All'],
  ['active', 'Active'],
  ['completed', 'Completed'],
];

export default function FilterBar({ filter, onChange, counts }) {
  return (
    <nav
      aria-label="Task filters"
      className="inline-flex items-center gap-gutter-xs p-gutter-xs rounded-full bg-surface text-on-surface shadow-float"
    >
      {TABS.map(([key, label]) => {
        const active = filter === key;
        return (
          <button
            key={key}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(key)}
            className={`inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded-full text-label-sm transition duration-[140ms] ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
              active
                ? 'bg-primary text-on-primary shadow-lip active:translate-y-0.5'
                : 'bg-surface text-on-surface hover:bg-surface-muted'
            }`}
          >
            {label}
            <span className={`font-mono text-mono-sm tabular-nums ${active ? 'opacity-90' : 'text-on-surface-muted'}`}>
              {counts[key]}
            </span>
          </button>
        );
      })}
    </nav>
  );
}