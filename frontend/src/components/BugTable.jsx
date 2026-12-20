import { Eye, Pencil, Trash2 } from 'lucide-react';
import { STATUS_OPTIONS, STATUS_STYLES } from '../constants/bugOptions';
import { formatDateTime, formatRelativeTime, getInitials } from '../utils/formatters';
import { ModuleTag, PriorityBadge } from './StatusBadge';

function TableSkeleton() {
  return (
    <div className="divide-y divide-slate-100">
      {Array.from({ length: 5 }).map((_, idx) => (
        <div key={idx} className="flex items-center justify-between gap-4 px-5 py-4">
          <div className="flex-1 space-y-2">
            <div className="h-4 w-24 animate-pulse rounded bg-slate-200/80" />
            <div className="h-4 w-2/3 animate-pulse rounded bg-slate-200/60" />
          </div>
          <div className="hidden h-6 w-20 animate-pulse rounded-full bg-slate-200/70 sm:block" />
          <div className="hidden h-7 w-28 animate-pulse rounded-lg bg-slate-200/70 md:block" />
          <div className="h-7 w-20 animate-pulse rounded-lg bg-slate-200/70" />
        </div>
      ))}
    </div>
  );
}

export default function BugTable({
  bugs,
  loading,
  updatingId,
  onSelectBug,
  onEditBug,
  onDeleteBug,
  onQuickStatusChange,
  compact = false,
}) {
  if (loading) {
    return (
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
        <TableSkeleton />
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
      {/* Desktop Table */}
      <div className="hidden md:block overflow-x-auto table-scroll">
        <table className="w-full min-w-[780px] border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-200/80 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">
              <th className="py-3.5 pl-5 pr-3 w-[108px]">ID</th>
              <th className="py-3.5 px-3">Bug Summary</th>
              <th className="py-3.5 px-3 w-[112px]">Priority</th>
              <th className="py-3.5 px-3 w-[144px]">Status</th>
              {!compact && <th className="py-3.5 px-3 w-[138px]">Reporter</th>}
              <th className="py-3.5 px-3 w-[105px]">Reported</th>
              <th className="py-3.5 pl-3 pr-5 text-right w-[124px]">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 text-sm">
            {bugs.map((bug) => {
              const statusStyle = STATUS_STYLES[bug.status] || STATUS_STYLES.Open;
              const isUpdating = updatingId === bug._id;

              return (
                <tr
                  key={bug._id}
                  className="group transition-colors hover:bg-slate-50/90"
                >
                  {/* Bug Key */}
                  <td className="py-3.5 pl-5 pr-3 align-middle">
                    <button
                      type="button"
                      onClick={() => onSelectBug(bug)}
                      className="rounded-md bg-slate-100 px-2 py-1 font-mono text-xs font-semibold text-slate-700 transition hover:bg-indigo-100 hover:text-indigo-700"
                    >
                      {bug.bugKey || 'BUG'}
                    </button>
                  </td>

                  {/* Title + Description snippet + Module */}
                  <td className="py-3.5 px-3 align-middle max-w-[360px]">
                    <button
                      type="button"
                      onClick={() => onSelectBug(bug)}
                      className="block w-full text-left focus:outline-none"
                    >
                      <div className="flex items-center gap-2">
                        <span className="truncate font-semibold text-slate-900 group-hover:text-indigo-700 transition-colors">
                          {bug.title}
                        </span>
                      </div>
                      <div className="mt-1 flex items-center gap-2">
                        <ModuleTag module={bug.module} />
                        <span className="truncate text-xs text-slate-500">
                          {bug.description}
                        </span>
                      </div>
                    </button>
                  </td>

                  {/* Priority */}
                  <td className="py-3.5 px-3 align-middle">
                    <PriorityBadge priority={bug.priority} />
                  </td>

                  {/* Inline Status Switcher */}
                  <td className="py-3.5 px-3 align-middle">
                    <select
                      aria-label={`Change status for ${bug.bugKey || bug.title}`}
                      value={bug.status}
                      disabled={isUpdating}
                      onChange={(e) => onQuickStatusChange(bug, e.target.value)}
                      className={`h-8 w-full max-w-[132px] rounded-full border px-2.5 text-xs font-semibold transition focus:outline-none focus:ring-2 disabled:opacity-60 ${statusStyle.select}`}
                    >
                      {STATUS_OPTIONS.map((status) => (
                        <option key={status} value={status} className="bg-white text-slate-900">
                          {status}
                        </option>
                      ))}
                    </select>
                  </td>

                  {/* Reporter */}
                  {!compact && (
                    <td className="py-3.5 px-3 align-middle">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-[10px] font-bold text-indigo-700">
                          {getInitials(bug.reporter)}
                        </span>
                        <span className="truncate text-xs font-medium text-slate-600">
                          {bug.reporter || 'Anonymous'}
                        </span>
                      </div>
                    </td>
                  )}

                  {/* Created time */}
                  <td
                    className="py-3.5 px-3 align-middle text-xs text-slate-500 whitespace-nowrap"
                    title={formatDateTime(bug.createdAt)}
                  >
                    {formatRelativeTime(bug.createdAt)}
                  </td>

                  {/* Actions */}
                  <td className="py-3.5 pl-3 pr-5 align-middle text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onSelectBug(bug)}
                        title="View details"
                        aria-label={`View ${bug.bugKey || bug.title}`}
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-indigo-600"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onEditBug(bug)}
                        title="Edit bug"
                        aria-label={`Edit ${bug.bugKey || bug.title}`}
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-indigo-50 hover:text-indigo-600"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteBug(bug)}
                        title="Delete bug"
                        aria-label={`Delete ${bug.bugKey || bug.title}`}
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Stacked Card Layout */}
      <div className="divide-y divide-slate-100 md:hidden">
        {bugs.map((bug) => {
          const statusStyle = STATUS_STYLES[bug.status] || STATUS_STYLES.Open;
          const isUpdating = updatingId === bug._id;

          return (
            <div key={bug._id} className="p-4 space-y-3 hover:bg-slate-50/70 transition-colors">
              <div className="flex items-start justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onSelectBug(bug)}
                  className="min-w-0 flex-1 text-left"
                >
                  <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-slate-700">
                      {bug.bugKey || 'BUG'}
                    </span>
                    <PriorityBadge priority={bug.priority} />
                    <ModuleTag module={bug.module} />
                  </div>
                  <h3 className="text-sm font-semibold text-slate-900 leading-snug">
                    {bug.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500">
                    {bug.description}
                  </p>
                </button>
              </div>

              <div className="flex items-center justify-between gap-2 pt-1">
                <select
                  aria-label={`Change status for ${bug.bugKey || bug.title}`}
                  value={bug.status}
                  disabled={isUpdating}
                  onChange={(e) => onQuickStatusChange(bug, e.target.value)}
                  className={`h-8 rounded-full border px-2.5 text-xs font-semibold focus:outline-none focus:ring-2 disabled:opacity-60 ${statusStyle.select}`}
                >
                  {STATUS_OPTIONS.map((status) => (
                    <option key={status} value={status} className="bg-white text-slate-900">
                      {status}
                    </option>
                  ))}
                </select>

                <div className="flex items-center gap-1">
                  <span className="mr-1.5 text-[11px] text-slate-400">
                    {formatRelativeTime(bug.createdAt)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onEditBug(bug)}
                    aria-label="Edit bug"
                    className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-indigo-50 hover:text-indigo-600"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteBug(bug)}
                    aria-label="Delete bug"
                    className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
