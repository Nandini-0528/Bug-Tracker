import { useEffect } from 'react';
import { Loader2, Trash2, X } from 'lucide-react';

export default function DeleteConfirmModal({ bug, isDeleting, onCancel, onConfirm }) {
  useEffect(() => {
    if (!bug) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !isDeleting) onCancel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [bug, isDeleting, onCancel]);

  if (!bug) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
    >
      <div
        className="fixed inset-0 bg-slate-950/55 backdrop-blur-[2px] animate-fade-in"
        onClick={() => !isDeleting && onCancel()}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl animate-scale-in">
        <div className="p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600 ring-1 ring-rose-100">
              <Trash2 className="h-5 w-5" />
            </div>
            <button
              type="button"
              onClick={onCancel}
              disabled={isDeleting}
              aria-label="Close dialog"
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 disabled:opacity-50"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <h2 id="delete-modal-title" className="mt-4 text-lg font-bold text-slate-900">
            Delete bug report?
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
            You are about to permanently remove{' '}
            <span className="font-mono text-xs font-semibold text-slate-900 bg-slate-100 px-1.5 py-0.5 rounded">
              {bug.bugKey || bug._id}
            </span>{' '}
            from MongoDB. This action cannot be undone.
          </p>

          <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5">
            <p className="truncate text-sm font-medium text-slate-800">{bug.title}</p>
          </div>

          <div className="mt-6 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onCancel}
              disabled={isDeleting}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => onConfirm(bug)}
              disabled={isDeleting}
              className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-rose-600/20 transition hover:bg-rose-700 disabled:opacity-70"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 className="h-4 w-4" />
                  Delete Bug
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
