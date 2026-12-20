import { Menu, Plus, RefreshCw, Search, X } from 'lucide-react';

const PAGE_META = {
  dashboard: {
    title: 'Dashboard',
    subtitle: 'Real-time overview of reported issues, priorities, and resolution velocity',
  },
  bugs: {
    title: 'All Bugs',
    subtitle: 'Search, filter, prioritize, edit, and manage every reported bug',
  },
  analytics: {
    title: 'Analytics',
    subtitle: 'Visual breakdown by status, severity, and affected application module',
  },
  health: {
    title: 'System Health',
    subtitle: 'Live diagnostics for the Express REST API and MongoDB connection',
  },
};

export default function Header({
  activeNav,
  searchQuery,
  onSearchChange,
  searchInputRef,
  onOpenReportModal,
  onOpenMobileMenu,
  onRefresh,
  isRefreshing,
}) {
  const meta = PAGE_META[activeNav] || PAGE_META.dashboard;

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Left: Mobile menu button + Page Title */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="min-w-0">
            <h1 className="truncate text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
              {meta.title}
            </h1>
            <p className="hidden truncate text-xs text-slate-500 sm:block">{meta.subtitle}</p>
          </div>
        </div>

        {/* Right: Quick search, refresh, primary CTA */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <div className="relative hidden md:block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search bugs or IDs..."
              aria-label="Search bugs"
              className="h-9 w-56 rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-10 text-sm text-slate-800 placeholder:text-slate-400 transition focus:w-72 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/15 xl:w-64 xl:focus:w-80"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:bg-slate-200/70 hover:text-slate-600"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : (
              <kbd className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-[10px] font-medium text-slate-400">
                /
              </kbd>
            )}
          </div>

          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing}
            title="Refresh data from MongoDB"
            aria-label="Refresh data"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 disabled:opacity-60"
          >
            <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin text-indigo-600' : ''}`} />
          </button>

          <button
            type="button"
            onClick={onOpenReportModal}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-indigo-600 px-3 text-sm font-semibold text-white shadow-sm shadow-indigo-600/25 transition hover:bg-indigo-700 active:scale-[0.98] sm:px-4"
          >
            <Plus className="h-4 w-4 shrink-0" strokeWidth={2.5} />
            <span className="whitespace-nowrap">Report a Bug</span>
            <kbd className="ml-1 hidden rounded bg-indigo-500/70 px-1.5 py-0.5 font-mono text-[10px] font-medium text-indigo-50 xl:inline">
              N
            </kbd>
          </button>
        </div>
      </div>
    </header>
  );
}
