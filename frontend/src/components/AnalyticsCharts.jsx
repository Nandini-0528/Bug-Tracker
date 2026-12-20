import { Clock } from 'lucide-react';
import { PRIORITY_OPTIONS, PRIORITY_STYLES, STATUS_STYLES } from '../constants/bugOptions';
import { formatRelativeTime } from '../utils/formatters';
import { PriorityBadge, StatusBadge } from './StatusBadge';

/**
 * Pure SVG Donut Ring Chart visualizing bug status distribution with zero external dependencies.
 */
function StatusDonutChart({ stats }) {
  const open = stats?.open ?? 0;
  const inProgress = stats?.inProgress ?? 0;
  const resolved = stats?.resolved ?? 0;
  const total = open + inProgress + resolved;

  const size = 168;
  const strokeWidth = 22;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const segments = [
    { label: 'Open', count: open, color: STATUS_STYLES.Open.bar },
    { label: 'In Progress', count: inProgress, color: STATUS_STYLES['In Progress'].bar },
    { label: 'Resolved', count: resolved, color: STATUS_STYLES.Resolved.bar },
  ];

  let cumulativeOffset = 0;

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row sm:justify-between">
      <div className="relative flex shrink-0 items-center justify-center">
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#f1f5f9"
            strokeWidth={strokeWidth}
          />
          {total > 0 &&
            segments.map((seg) => {
              if (seg.count === 0) return null;
              const segLength = (seg.count / total) * circumference;
              const dashArray = `${segLength} ${circumference - segLength}`;
              const dashOffset = -cumulativeOffset;
              cumulativeOffset += segLength;

              return (
                <circle
                  key={seg.label}
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth={strokeWidth}
                  strokeDasharray={dashArray}
                  strokeDashoffset={dashOffset}
                  strokeLinecap="butt"
                  className="transition-all duration-500 ease-out"
                />
              );
            })}
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {stats?.resolutionRate ?? 0}%
          </span>
          <span className="text-[11px] font-medium text-slate-500">Resolved</span>
        </div>
      </div>

      <div className="w-full flex-1 space-y-3">
        {segments.map((seg) => {
          const share = total > 0 ? Math.round((seg.count / total) * 100) : 0;
          return (
            <div key={seg.label} className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className="h-3 w-3 shrink-0 rounded-full"
                  style={{ backgroundColor: seg.color }}
                />
                <span className="text-sm font-medium text-slate-700 truncate">{seg.label}</span>
              </div>
              <div className="flex items-center gap-2.5 shrink-0">
                <span className="font-mono text-xs font-bold text-slate-900 tabular-nums">
                  {seg.count}
                </span>
                <span className="w-10 text-right font-mono text-[11px] text-slate-400 tabular-nums">
                  {share}%
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Horizontal priority breakdown bar chart.
 */
function PriorityBreakdown({ stats }) {
  const byPriority = stats?.byPriority || {};
  const total = stats?.total || 0;

  return (
    <div className="space-y-4">
      {PRIORITY_OPTIONS.map((priority) => {
        const count = byPriority[priority] || 0;
        const pct = total > 0 ? Math.round((count / total) * 100) : 0;
        const color = PRIORITY_STYLES[priority].bar;

        return (
          <div key={priority}>
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700">{priority}</span>
              <span className="font-mono text-slate-500 tabular-nums">
                <strong className="text-slate-900">{count}</strong> ({pct}%)
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full transition-all duration-500 ease-out"
                style={{ width: `${pct}%`, backgroundColor: color }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function AnalyticsCharts({ stats, fullView = false, onSelectBug }) {
  const modules = stats?.byModule || [];
  const maxModuleCount = Math.max(...modules.map((m) => m.count), 1);
  const recent = stats?.recentActivity || [];

  return (
    <div className="space-y-5">
      {/* Row 1: Donut + Priority */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="mb-5">
            <h3 className="text-sm font-bold text-slate-900">Status Distribution</h3>
            <p className="text-xs text-slate-500">Current ratio of open, active, and resolved bugs</p>
          </div>
          <StatusDonutChart stats={stats} />
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="mb-5">
            <h3 className="text-sm font-bold text-slate-900">Bugs by Priority</h3>
            <p className="text-xs text-slate-500">Severity breakdown across all tracked tickets</p>
          </div>
          <PriorityBreakdown stats={stats} />
        </div>
      </div>

      {/* Row 2: Full Analytics view adds Module Breakdown + Recent Activity */}
      {fullView && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <div className="mb-5">
              <h3 className="text-sm font-bold text-slate-900">Affected Modules</h3>
              <p className="text-xs text-slate-500">Components generating the most bug reports</p>
            </div>

            {modules.length === 0 ? (
              <p className="py-10 text-center text-xs text-slate-400">
                Report bugs to see module insights.
              </p>
            ) : (
              <div className="space-y-3.5">
                {modules.map((mod) => {
                  const widthPct = Math.round((mod.count / maxModuleCount) * 100);
                  return (
                    <div key={mod.name}>
                      <div className="mb-1 flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-700">{mod.name}</span>
                        <span className="font-mono font-semibold text-slate-900 tabular-nums">
                          {mod.count}
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-500"
                          style={{ width: `${widthPct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <div className="mb-4">
              <h3 className="text-sm font-bold text-slate-900">Recent Activity</h3>
              <p className="text-xs text-slate-500">Latest created or updated tickets</p>
            </div>

            {recent.length === 0 ? (
              <p className="py-10 text-center text-xs text-slate-400">No recent activity yet.</p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {recent.map((item) => (
                  <li key={item._id}>
                    <button
                      type="button"
                      onClick={() => onSelectBug(item)}
                      className="flex w-full items-start justify-between gap-3 py-3 text-left transition hover:bg-slate-50/80 rounded-lg px-2 -mx-2"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-mono text-[11px] font-semibold text-indigo-600">
                            {item.bugKey}
                          </span>
                          <PriorityBadge priority={item.priority} />
                        </div>
                        <p className="truncate text-xs font-semibold text-slate-800">
                          {item.title}
                        </p>
                      </div>
                      <div className="flex flex-col items-end gap-1 shrink-0">
                        <StatusBadge status={item.status} />
                        <span className="inline-flex items-center gap-1 text-[10px] text-slate-400">
                          <Clock className="h-3 w-3" />
                          {formatRelativeTime(item.updatedAt)}
                        </span>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
