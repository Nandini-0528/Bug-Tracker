import {
  Activity,
  BarChart3,
  Bug,
  CheckCircle2,
  CircleDot,
  Clock3,
  LayoutDashboard,
  ListChecks,
  Plus,
  X,
} from 'lucide-react';
import InstallAppButton from './InstallAppButton';

function BrandMark() {
  return (
    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-950/50 ring-1 ring-white/20">
      <Bug className="h-5 w-5" strokeWidth={2.3} />
    </div>
  );
}

export default function Sidebar({
  activeNav,
  onNavigate,
  stats,
  health,
  statusFilter,
  onQuickFilterStatus,
  onOpenReportModal,
  mobileOpen,
  onCloseMobile,
}) {
  const navItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
      count: null,
    },
    {
      id: 'bugs',
      label: 'All Bugs',
      icon: ListChecks,
      count: stats?.total ?? 0,
    },
    {
      id: 'analytics',
      label: 'Analytics',
      icon: BarChart3,
      count: null,
    },
    {
      id: 'health',
      label: 'System Health',
      icon: Activity,
      count: null,
    },
  ];

  const quickFilters = [
    {
      status: 'Open',
      label: 'Open Issues',
      count: stats?.open ?? 0,
      icon: CircleDot,
      dotClass: 'text-rose-400',
    },
    {
      status: 'In Progress',
      label: 'In Progress',
      count: stats?.inProgress ?? 0,
      icon: Clock3,
      dotClass: 'text-amber-400',
    },
    {
      status: 'Resolved',
      label: 'Resolved',
      count: stats?.resolved ?? 0,
      icon: CheckCircle2,
      dotClass: 'text-emerald-400',
    },
  ];

  const isHealthy = health?.reachable && health?.database?.isConnected;
  const isApiOnly = health?.reachable && !health?.database?.isConnected;

  const sidebarContent = (
    <div className="flex h-full w-[260px] flex-col bg-[#0f172a] text-slate-300 border-r border-slate-800/80 select-none">
      {/* Brand header */}
      <div className="flex h-16 items-center justify-between px-5 border-b border-slate-800/80">
        <button
          type="button"
          onClick={() => {
            onNavigate('dashboard');
            onCloseMobile();
          }}
          className="flex items-center gap-3 text-left group focus:outline-none"
        >
          <BrandMark />
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-[15px] font-bold tracking-tight text-white">BugTrack</span>
              <span className="rounded bg-indigo-500/20 px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider text-indigo-300 ring-1 ring-inset ring-indigo-400/25">
                v1.0
              </span>
            </div>
            <p className="text-[11px] font-medium text-slate-400">Issue Control Center</p>
          </div>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Primary Sidebar CTA */}
      <div className="px-4 pt-5 pb-3">
        <button
          type="button"
          onClick={() => {
            onCloseMobile();
            onOpenReportModal();
          }}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-3.5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-950/60 transition hover:bg-indigo-500 active:scale-[0.98]"
        >
          <Plus className="h-4 w-4" strokeWidth={2.5} />
          Report a Bug
        </button>
      </div>

      {/* Nav links */}
      <div className="flex-1 overflow-y-auto sidebar-scroll px-3 py-2 space-y-6">
        <div>
          <p className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
            Workspace
          </p>
          <nav className="space-y-1" aria-label="Main navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onNavigate(item.id);
                    onCloseMobile();
                  }}
                  className={`relative flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-slate-800/90 text-white shadow-sm ring-1 ring-white/10'
                      : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-100'
                  }`}
                >
                  {isActive && (
                    <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-indigo-500" />
                  )}
                  <span className="flex items-center gap-3">
                    <Icon
                      className={`h-[18px] w-[18px] ${
                        isActive ? 'text-indigo-400' : 'text-slate-500'
                      }`}
                      strokeWidth={2}
                    />
                    {item.label}
                  </span>
                  {item.count !== null && (
                    <span
                      className={`rounded-md px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums ${
                        isActive
                          ? 'bg-indigo-500/20 text-indigo-200'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Status Quick Filters */}
        <div>
          <p className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
            Quick Filters
          </p>
          <div className="space-y-1">
            {quickFilters.map((qf) => {
              const Icon = qf.icon;
              const isSelected = activeNav === 'bugs' && statusFilter === qf.status;
              return (
                <button
                  key={qf.status}
                  type="button"
                  onClick={() => {
                    onQuickFilterStatus(qf.status);
                    onCloseMobile();
                  }}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-[13px] font-medium transition ${
                    isSelected
                      ? 'bg-slate-800/80 text-white ring-1 ring-white/10'
                      : 'text-slate-400 hover:bg-slate-800/40 hover:text-slate-200'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className={`h-4 w-4 ${qf.dotClass}`} strokeWidth={2.1} />
                    {qf.label}
                  </span>
                  <span className="font-mono text-[11px] font-medium text-slate-400 tabular-nums">
                    {qf.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Live System Status Footer */}
      <div className="p-4 border-t border-slate-800/80 bg-slate-950/40">
        <InstallAppButton />
        <button
          type="button"
          onClick={() => {
            onNavigate('health');
            onCloseMobile();
          }}
          className="flex w-full items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/90 p-3 text-left transition hover:border-slate-700 hover:bg-slate-800/90"
        >
          <span className="relative flex h-2.5 w-2.5 shrink-0">
            {isHealthy && (
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
            )}
            <span
              className={`relative inline-flex h-2.5 w-2.5 rounded-full ${
                isHealthy ? 'bg-emerald-500' : isApiOnly ? 'bg-amber-400' : 'bg-rose-500'
              }`}
            />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-slate-200 truncate">
              {isHealthy
                ? 'MongoDB Connected'
                : isApiOnly
                  ? 'DB Disconnected'
                  : 'Backend Offline'}
            </p>
            <p className="text-[11px] text-slate-400 truncate font-mono">
              {isHealthy
                ? health?.database?.database || 'bugtrack'
                : isApiOnly
                  ? 'Check MONGO_URI'
                  : 'Port 5000 unreachable'}
            </p>
          </div>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent rail */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:flex-col">
        {sidebarContent}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-[2px] animate-fade-in"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 flex h-full animate-slide-in-right shadow-2xl">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
