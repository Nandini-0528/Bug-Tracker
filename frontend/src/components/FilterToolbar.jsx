import { Download, Kanban, LayoutList, RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import {
  MODULE_OPTIONS,
  PRIORITY_OPTIONS,
  SORT_OPTIONS,
  STATUS_OPTIONS,
} from '../constants/bugOptions';

export default function FilterToolbar({
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusChange,
  priorityFilter,
  onPriorityChange,
  moduleFilter,
  onModuleChange,
  sortBy,
  onSortChange,
  viewMode,
  onViewModeChange,
  resultCount,
  hasActiveFilters,
  onClearFilters,
  onExportCsv,
}) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        {/* Left: Mobile search + status tabs */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:flex-wrap">
          {/* Search input visible on smaller screens and right inside toolbar */}
          <div className="relative w-full sm:w-64 md:hidden">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search bugs..."
              aria-label="Search bugs"
              className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-8 text-sm text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-600"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Segmented status filter pills */}
          <div
            className="inline-flex items-center rounded-xl bg-slate-100 p-1 overflow-x-auto max-w-full"
            role="group"
            aria-label="Filter by status"
          >
            {['All', ...STATUS_OPTIONS].map((status) => {
              const isActive = statusFilter === status;
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => onStatusChange(status)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition ${
                    isActive
                      ? 'bg-white text-slate-900 shadow-xs ring-1 ring-slate-200/80'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {status}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Dropdown filters, sort, export, view toggle */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-400 mr-0.5">
            <SlidersHorizontal className="h-3.5 w-3.5" />
          </div>

          <select
            aria-label="Filter by priority"
            value={priorityFilter}
            onChange={(e) => onPriorityChange(e.target.value)}
            className={`h-9 rounded-xl border px-3 text-xs font-semibold transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15 ${
              priorityFilter !== 'All'
                ? 'border-indigo-300 bg-indigo-50 text-indigo-800'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <option value="All">All Priorities</option>
            {PRIORITY_OPTIONS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by module"
            value={moduleFilter}
            onChange={(e) => onModuleChange(e.target.value)}
            className={`h-9 rounded-xl border px-3 text-xs font-semibold transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15 ${
              moduleFilter !== 'All'
                ? 'border-indigo-300 bg-indigo-50 text-indigo-800'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <option value="All">All Modules</option>
            {MODULE_OPTIONS.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>

          <select
            aria-label="Sort bugs"
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value)}
            className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          {onExportCsv && (
            <button
              type="button"
              onClick={onExportCsv}
              disabled={resultCount === 0}
              title="Export visible bugs to CSV"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">CSV</span>
            </button>
          )}

          {onViewModeChange && (
            <div
              className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50 p-0.5"
              role="group"
              aria-label="View mode"
            >
              <button
                type="button"
                onClick={() => onViewModeChange('table')}
                title="Table view"
                aria-label="Table view"
                className={`rounded-lg p-1.5 transition ${
                  viewMode === 'table'
                    ? 'bg-white text-indigo-600 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <LayoutList className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onViewModeChange('board')}
                title="Kanban board view"
                aria-label="Kanban board view"
                className={`rounded-lg p-1.5 transition ${
                  viewMode === 'board'
                    ? 'bg-white text-indigo-600 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Kanban className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Active filter summary line */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-xs">
        <p className="text-slate-500">
          Showing{' '}
          <span className="font-mono font-semibold text-slate-800 tabular-nums">
            {resultCount}
          </span>{' '}
          {resultCount === 1 ? 'bug' : 'bugs'}
          {searchQuery ? (
            <>
              {' '}
              matching <span className="font-semibold text-slate-800">&ldquo;{searchQuery}&rdquo;</span>
            </>
          ) : null}
        </p>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onClearFilters}
            className="inline-flex items-center gap-1 rounded-lg px-2 py-1 font-semibold text-indigo-600 transition hover:bg-indigo-50"
          >
            <RotateCcw className="h-3 w-3" />
            Reset filters
          </button>
        )}
      </div>
    </div>
  );
}
