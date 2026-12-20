import { CheckCircle2, CircleDot, Clock3, Pencil, Trash2 } from 'lucide-react';
import { STATUS_OPTIONS, STATUS_STYLES } from '../constants/bugOptions';
import { formatRelativeTime, getInitials } from '../utils/formatters';
import { ModuleTag, PriorityBadge } from './StatusBadge';

export default function BugBoard({
  bugs,
  loading,
  updatingId,
  onSelectBug,
  onEditBug,
  onDeleteBug,
  onQuickStatusChange,
}) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {STATUS_OPTIONS.map((status) => (
          <div
            key={status}
            className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-slate-100/70"
          />
        ))}
      </div>
    );
  }

  const getColumnIcon = (status) => {
    if (status === 'Resolved') return <CheckCircle2 className="h-4 w-4 text-emerald-600" />;
    if (status === 'In Progress') return <Clock3 className="h-4 w-4 text-amber-600" />;
    return <CircleDot className="h-4 w-4 text-rose-600" />;
  };

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 items-start">
      {STATUS_OPTIONS.map((status) => {
        const columnBugs = bugs.filter((bug) => bug.status === status);
        const styles = STATUS_STYLES[status];

        return (
          <section
            key={status}
            className={`rounded-2xl border border-slate-200/80 border-t-[3px] ${styles.borderTop} bg-slate-50/70 p-3.5`}
          >
            <div className="mb-3 flex items-center justify-between px-1">
              <div className="flex items-center gap-2">
                {getColumnIcon(status)}
                <h3 className="text-sm font-bold text-slate-800">{status}</h3>
              </div>
              <span className="rounded-md bg-white px-2 py-0.5 font-mono text-xs font-semibold text-slate-600 ring-1 ring-slate-200 tabular-nums">
                {columnBugs.length}
              </span>
            </div>

            {columnBugs.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 bg-white/50 py-10 text-center text-xs font-medium text-slate-400">
                No {status.toLowerCase()} bugs
              </div>
            ) : (
              <div className="space-y-3">
                {columnBugs.map((bug) => {
                  const isUpdating = updatingId === bug._id;
                  return (
                    <article
                      key={bug._id}
                      className="group rounded-xl border border-slate-200/90 bg-white p-3.5 shadow-xs transition hover:border-indigo-300 hover:shadow-sm"
                    >
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <button
                          type="button"
                          onClick={() => onSelectBug(bug)}
                          className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-slate-700 hover:bg-indigo-100 hover:text-indigo-700"
                        >
                          {bug.bugKey || 'BUG'}
                        </button>
                        <PriorityBadge priority={bug.priority} />
                      </div>

                      <button
                        type="button"
                        onClick={() => onSelectBug(bug)}
                        className="block w-full text-left"
                      >
                        <h4 className="text-sm font-semibold leading-snug text-slate-900 group-hover:text-indigo-700">
                          {bug.title}
                        </h4>
                        <p className="mt-1 line-clamp-2 text-xs text-slate-500 leading-relaxed">
                          {bug.description}
                        </p>
                      </button>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                        <ModuleTag module={bug.module} />
                        <span className="text-[11px] text-slate-400">
                          {formatRelativeTime(bug.createdAt)}
                        </span>
                      </div>

                      <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-[9px] font-bold text-indigo-700">
                            {getInitials(bug.reporter)}
                          </span>
                          <select
                            aria-label={`Move ${bug.bugKey || bug.title} to status`}
                            value={bug.status}
                            disabled={isUpdating}
                            onChange={(e) => onQuickStatusChange(bug, e.target.value)}
                            className="h-6 rounded-md border border-slate-200 bg-slate-50 px-1.5 text-[11px] font-medium text-slate-600 focus:border-indigo-500 focus:outline-none disabled:opacity-60"
                          >
                            {STATUS_OPTIONS.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="flex items-center gap-0.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => onEditBug(bug)}
                            title="Edit bug"
                            aria-label="Edit bug"
                            className="rounded-md p-1 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteBug(bug)}
                            title="Delete bug"
                            aria-label="Delete bug"
                            className="rounded-md p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
