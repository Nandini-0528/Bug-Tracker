import { useEffect } from 'react';
import {
  Calendar,
  CheckCircle2,
  Copy,
  Layers,
  Pencil,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { STATUS_OPTIONS, STATUS_STYLES } from '../constants/bugOptions';
import { formatDateTime, formatRelativeTime } from '../utils/formatters';
import { ModuleTag, PriorityBadge } from './StatusBadge';

export default function BugDetailDrawer({
  bug,
  updatingId,
  onClose,
  onEdit,
  onDelete,
  onQuickStatusChange,
  onCopyKey,
}) {
  useEffect(() => {
    if (!bug) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [bug, onClose]);

  if (!bug) return null;

  const isUpdating = updatingId === bug._id;

  return (
    <div
      className="fixed inset-0 z-[60] flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-bug-title"
    >
      <div
        className="fixed inset-0 bg-slate-950/45 backdrop-blur-[2px] animate-fade-in"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className="relative z-10 flex h-full w-full max-w-lg flex-col border-l border-slate-200 bg-white shadow-2xl animate-slide-in-right">
        {/* Top bar */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 bg-slate-50/70">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onCopyKey(bug.bugKey || bug._id)}
              title="Copy bug ID"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-mono text-xs font-semibold text-slate-800 transition hover:border-indigo-300 hover:text-indigo-700"
            >
              {bug.bugKey || 'BUG'}
              <Copy className="h-3 w-3 text-slate-400" />
            </button>
            <PriorityBadge priority={bug.priority} size="md" />
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close detail drawer"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-200/70 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
          <div>
            <h2
              id="drawer-bug-title"
              className="text-xl font-bold leading-snug tracking-tight text-slate-900"
            >
              {bug.title}
            </h2>
            <p className="mt-1.5 text-xs text-slate-500">
              Reported {formatRelativeTime(bug.createdAt)} · Last updated{' '}
              {formatRelativeTime(bug.updatedAt)}
            </p>
          </div>

          {/* Interactive status selector strip */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
            <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500">
              Workflow Status
            </p>
            <div className="grid grid-cols-3 gap-2">
              {STATUS_OPTIONS.map((status) => {
                const isActive = bug.status === status;
                const styles = STATUS_STYLES[status];
                return (
                  <button
                    key={status}
                    type="button"
                    disabled={isUpdating || isActive}
                    onClick={() => onQuickStatusChange(bug, status)}
                    className={`rounded-xl px-2.5 py-2 text-xs font-semibold transition ${
                      isActive
                        ? `${styles.badge} shadow-xs`
                        : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    } disabled:cursor-default`}
                  >
                    {status}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Description */}
          <div>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-[0.1em] text-slate-500">
              Description
            </h3>
            <div className="rounded-2xl border border-slate-200/80 bg-white p-4 text-sm leading-relaxed text-slate-700 whitespace-pre-wrap">
              {bug.description}
            </div>
          </div>

          {/* Metadata grid */}
          <div>
            <h3 className="mb-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-slate-500">
              Ticket Metadata
            </h3>
            <dl className="divide-y divide-slate-100 rounded-2xl border border-slate-200/80 bg-white text-sm">
              <div className="flex items-center justify-between px-4 py-3">
                <dt className="flex items-center gap-2 text-xs font-medium text-slate-500">
                  <Layers className="h-4 w-4 text-slate-400" />
                  Module
                </dt>
                <dd>
                  <ModuleTag module={bug.module} />
                </dd>
              </div>
              <div className="flex items-center justify-between px-4 py-3">
                <dt className="flex items-center gap-2 text-xs font-medium text-slate-500">
                  <User className="h-4 w-4 text-slate-400" />
                  Reporter
                </dt>
                <dd className="text-xs font-semibold text-slate-800">
                  {bug.reporter || 'Anonymous'}
                </dd>
              </div>
              <div className="flex items-center justify-between px-4 py-3">
                <dt className="flex items-center gap-2 text-xs font-medium text-slate-500">
                  <Calendar className="h-4 w-4 text-slate-400" />
                  Created
                </dt>
                <dd className="font-mono text-xs text-slate-700">
                  {formatDateTime(bug.createdAt)}
                </dd>
              </div>
              <div className="flex items-center justify-between px-4 py-3">
                <dt className="flex items-center gap-2 text-xs font-medium text-slate-500">
                  <CheckCircle2 className="h-4 w-4 text-slate-400" />
                  Resolved
                </dt>
                <dd className="font-mono text-xs text-slate-700">
                  {bug.resolvedAt ? formatDateTime(bug.resolvedAt) : 'Pending'}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Sticky footer actions */}
        <div className="flex items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/70 px-6 py-4">
          <button
            type="button"
            onClick={() => onDelete(bug)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3.5 py-2 text-sm font-semibold text-rose-600 transition hover:bg-rose-50"
          >
            <Trash2 className="h-4 w-4" />
            Delete
          </button>

          <button
            type="button"
            onClick={() => onEdit(bug)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 transition hover:bg-indigo-700"
          >
            <Pencil className="h-4 w-4" />
            Edit Bug
          </button>
        </div>
      </aside>
    </div>
  );
}
