import { Bug, Plus, RotateCcw, SearchX } from 'lucide-react';

export default function EmptyState({
  hasFilters,
  onClearFilters,
  onOpenReportModal,
  title,
  description,
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white/80 px-6 py-14 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-500 ring-1 ring-slate-200/80">
        {hasFilters ? (
          <SearchX className="h-7 w-7 text-slate-400" strokeWidth={1.8} />
        ) : (
          <Bug className="h-7 w-7 text-indigo-500" strokeWidth={1.8} />
        )}
      </div>

      <h3 className="text-base font-bold text-slate-900">
        {title || (hasFilters ? 'No matching bugs found' : 'No bugs reported yet')}
      </h3>

      <p className="mt-1.5 max-w-md text-sm text-slate-500">
        {description ||
          (hasFilters
            ? 'Try adjusting your search query, status, priority, or module filters to find what you are looking for.'
            : 'Everything looks spotless! When you spot an issue, report it here to track, prioritize, and resolve it with your team.')}
      </p>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        {hasFilters && (
          <button
            type="button"
            onClick={onClearFilters}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <RotateCcw className="h-4 w-4" />
            Clear Filters
          </button>
        )}

        <button
          type="button"
          onClick={onOpenReportModal}
          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 transition hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" strokeWidth={2.5} />
          Report a Bug
        </button>
      </div>
    </div>
  );
}
