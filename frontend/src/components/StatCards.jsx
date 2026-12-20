import { Bug, CheckCircle2, CircleDot, Clock3 } from 'lucide-react';

export default function StatCards({ stats, loading, activeFilter, onCardClick }) {
  const total = stats?.total ?? 0;
  const open = stats?.open ?? 0;
  const inProgress = stats?.inProgress ?? 0;
  const resolved = stats?.resolved ?? 0;
  const criticalOpen = stats?.criticalOpen ?? 0;

  const pct = (value) => (total > 0 ? Math.round((value / total) * 100) : 0);

  const cards = [
    {
      key: 'All',
      label: 'Total Bugs',
      value: total,
      hint: criticalOpen > 0 ? `${criticalOpen} critical active` : 'All tracked issues',
      hintClass: criticalOpen > 0 ? 'text-rose-600 font-medium' : 'text-slate-500',
      icon: Bug,
      iconBg: 'bg-indigo-50 text-indigo-600 ring-1 ring-indigo-100',
      accentBar: 'bg-indigo-600',
      progressWidth: 100,
      percentLabel: total > 0 ? '100%' : '0%',
      activeRing: 'ring-2 ring-indigo-500 border-indigo-300',
    },
    {
      key: 'Open',
      label: 'Open Bugs',
      value: open,
      hint: `${pct(open)}% awaiting triage or fix`,
      hintClass: 'text-slate-500',
      icon: CircleDot,
      iconBg: 'bg-rose-50 text-rose-600 ring-1 ring-rose-100',
      accentBar: 'bg-rose-500',
      progressWidth: pct(open),
      percentLabel: `${pct(open)}%`,
      activeRing: 'ring-2 ring-rose-500 border-rose-300',
    },
    {
      key: 'In Progress',
      label: 'In Progress',
      value: inProgress,
      hint: `${pct(inProgress)}% actively being worked on`,
      hintClass: 'text-slate-500',
      icon: Clock3,
      iconBg: 'bg-amber-50 text-amber-600 ring-1 ring-amber-100',
      accentBar: 'bg-amber-500',
      progressWidth: pct(inProgress),
      percentLabel: `${pct(inProgress)}%`,
      activeRing: 'ring-2 ring-amber-500 border-amber-300',
    },
    {
      key: 'Resolved',
      label: 'Resolved Bugs',
      value: resolved,
      hint: `${pct(resolved)}% overall resolution rate`,
      hintClass: 'text-emerald-600 font-medium',
      icon: CheckCircle2,
      iconBg: 'bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100',
      accentBar: 'bg-emerald-500',
      progressWidth: pct(resolved),
      percentLabel: `${pct(resolved)}%`,
      activeRing: 'ring-2 ring-emerald-500 border-emerald-300',
    },
  ];

  return (
    <section
      aria-label="Bug summary statistics"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {cards.map((card) => {
        const Icon = card.icon;
        const isSelected = activeFilter === card.key;

        return (
          <button
            key={card.key}
            type="button"
            onClick={() => onCardClick(card.key)}
            className={`group relative overflow-hidden rounded-2xl border bg-white p-5 text-left shadow-xs transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md focus:outline-none ${
              isSelected ? card.activeRing : 'border-slate-200/80 hover:border-slate-300'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[13px] font-semibold text-slate-500">{card.label}</p>
                {loading ? (
                  <div className="mt-2 h-9 w-16 animate-pulse rounded-lg bg-slate-200/70" />
                ) : (
                  <p className="mt-1.5 font-mono text-3xl font-bold tracking-tight text-slate-900 tabular-nums">
                    {card.value}
                  </p>
                )}
              </div>

              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-transform duration-150 group-hover:scale-105 ${card.iconBg}`}
              >
                <Icon className="h-5 w-5" strokeWidth={2.2} />
              </div>
            </div>

            <div className="mt-4">
              <div className="flex items-center justify-between text-[11px] mb-1.5">
                <span className={`truncate ${card.hintClass}`}>{card.hint}</span>
                <span className="ml-2 font-mono font-semibold text-slate-400 tabular-nums">
                  {card.percentLabel}
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full transition-all duration-500 ease-out ${card.accentBar}`}
                  style={{ width: `${loading ? 0 : card.progressWidth}%` }}
                />
              </div>
            </div>
          </button>
        );
      })}
    </section>
  );
}
