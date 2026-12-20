import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { bugApi } from './api/bugApi';
import AnalyticsCharts from './components/AnalyticsCharts';
import BugBoard from './components/BugBoard';
import BugDetailDrawer from './components/BugDetailDrawer';
import BugFormModal from './components/BugFormModal';
import BugTable from './components/BugTable';
import ConnectionBanner from './components/ConnectionBanner';
import DeleteConfirmModal from './components/DeleteConfirmModal';
import EmptyState from './components/EmptyState';
import FilterToolbar from './components/FilterToolbar';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import StatCards from './components/StatCards';
import SystemHealthView from './components/SystemHealthView';
import ToastContainer from './components/ToastContainer';
import { useDebounce } from './hooks/useDebounce';
import { exportBugsToCsv } from './utils/formatters';

const DEFAULT_STATS = {
  total: 0,
  open: 0,
  inProgress: 0,
  resolved: 0,
  resolutionRate: 0,
  criticalOpen: 0,
  byStatus: { Open: 0, 'In Progress': 0, Resolved: 0 },
  byPriority: { Critical: 0, High: 0, Medium: 0, Low: 0 },
  byModule: [],
  recentActivity: [],
};

export default function App() {
  // Navigation & layout state
  const [activeNav, setActiveNav] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [viewMode, setViewMode] = useState('table');

  // Data state
  const [bugs, setBugs] = useState([]);
  const [stats, setStats] = useState(DEFAULT_STATS);
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [connectionError, setConnectionError] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  // Filter & search state
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [moduleFilter, setModuleFilter] = useState('All');
  const [sortBy, setSortBy] = useState('newest');
  const debouncedSearch = useDebounce(searchQuery, 260);

  // Modal / drawer state
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingBug, setEditingBug] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedBug, setSelectedBug] = useState(null);
  const [bugToDelete, setBugToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Notifications
  const [toasts, setToasts] = useState([]);
  const searchInputRef = useRef(null);
  const requestIdRef = useRef(0);

  const addToast = useCallback((message, type = 'success', title = '') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, type, title }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3800);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  // Fetch API health + stats + filtered bugs
  const fetchDashboardData = useCallback(
    async ({ silent = false } = {}) => {
      const currentRequestId = ++requestIdRef.current;

      if (!silent) {
        setLoading(true);
      } else {
        setIsRefreshing(true);
      }

      const healthResult = await bugApi.getHealth();
      if (currentRequestId !== requestIdRef.current) return;
      setHealth(healthResult);

      if (!healthResult.reachable || !healthResult.database?.isConnected) {
        setConnectionError(
          healthResult.reachable
            ? 'MongoDB is disconnected. Start MongoDB locally or verify MONGO_URI in backend/.env.'
            : 'Unable to reach the Express API on port 5000. Run "npm run dev" inside the backend folder.'
        );
        setLoading(false);
        setIsRefreshing(false);
        return;
      }

      try {
        const [bugList, statsData] = await Promise.all([
          bugApi.getBugs({
            search: debouncedSearch,
            status: statusFilter,
            priority: priorityFilter,
            module: moduleFilter,
            sort: sortBy,
          }),
          bugApi.getStats(),
        ]);

        if (currentRequestId !== requestIdRef.current) return;

        setBugs(bugList);
        setStats(statsData || DEFAULT_STATS);
        setConnectionError('');

        // Keep open detail drawer synchronized after refreshes
        setSelectedBug((prev) => {
          if (!prev) return null;
          const refreshed = bugList.find((b) => b._id === prev._id);
          return refreshed || prev;
        });
      } catch (err) {
        if (currentRequestId !== requestIdRef.current) return;
        setConnectionError(err.message || 'Failed to load bug data from backend API.');
      } finally {
        if (currentRequestId === requestIdRef.current) {
          setLoading(false);
          setIsRefreshing(false);
        }
      }
    },
    [debouncedSearch, statusFilter, priorityFilter, moduleFilter, sortBy]
  );

  // Load whenever filters/search/sort change
  useEffect(() => {
    fetchDashboardData({ silent: false });
  }, [fetchDashboardData]);

  // Global keyboard shortcuts: '/' focuses search, 'n' opens Report a Bug modal
  useEffect(() => {
    const handleKeyDown = (e) => {
      const target = e.target;
      const isTyping =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement ||
        target?.isContentEditable;

      if (isTyping || formModalOpen || bugToDelete) return;

      if (e.key === '/') {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key.toLowerCase() === 'n' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        setEditingBug(null);
        setFormModalOpen(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [formModalOpen, bugToDelete]);

  const hasActiveFilters = useMemo(
    () =>
      searchQuery.trim() !== '' ||
      statusFilter !== 'All' ||
      priorityFilter !== 'All' ||
      moduleFilter !== 'All' ||
      sortBy !== 'newest',
    [searchQuery, statusFilter, priorityFilter, moduleFilter, sortBy]
  );

  const clearFilters = () => {
    setSearchQuery('');
    setStatusFilter('All');
    setPriorityFilter('All');
    setModuleFilter('All');
    setSortBy('newest');
  };

  // Actions
  const openReportModal = () => {
    setEditingBug(null);
    setFormModalOpen(true);
  };

  const openEditModal = (bug) => {
    setEditingBug(bug);
    setFormModalOpen(true);
  };

  const handleSaveBug = async (payload) => {
    setIsSubmitting(true);
    try {
      if (editingBug) {
        const res = await bugApi.updateBug(editingBug._id, payload);
        addToast(res.message || 'Bug updated successfully.', 'success', 'Changes Saved');
        if (selectedBug?._id === editingBug._id) {
          setSelectedBug(res.data);
        }
      } else {
        const res = await bugApi.createBug(payload);
        addToast(res.message || 'New bug reported successfully.', 'success', 'Bug Reported');
      }

      setFormModalOpen(false);
      setEditingBug(null);
      await fetchDashboardData({ silent: true });
    } catch (err) {
      addToast(err.message || 'Failed to save bug report.', 'error', 'Action Failed');
      throw err;
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleQuickStatusChange = async (bug, newStatus) => {
    if (bug.status === newStatus) return;
    setUpdatingId(bug._id);

    try {
      const res = await bugApi.updateStatus(bug._id, newStatus);
      addToast(res.message || `Status changed to ${newStatus}.`, 'info', 'Status Updated');
      if (selectedBug?._id === bug._id) {
        setSelectedBug(res.data);
      }
      await fetchDashboardData({ silent: true });
    } catch (err) {
      addToast(err.message || 'Could not update bug status.', 'error', 'Update Failed');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleConfirmDelete = async (bug) => {
    setIsDeleting(true);
    try {
      const res = await bugApi.deleteBug(bug._id);
      addToast(res.message || 'Bug deleted permanently.', 'success', 'Bug Deleted');
      if (selectedBug?._id === bug._id) {
        setSelectedBug(null);
      }
      setBugToDelete(null);
      await fetchDashboardData({ silent: true });
    } catch (err) {
      addToast(err.message || 'Failed to delete bug.', 'error', 'Delete Failed');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleSelectBugFromActivity = (bugSummary) => {
    const fullBug = bugs.find((b) => b._id === bugSummary._id);
    if (fullBug) {
      setSelectedBug(fullBug);
    } else {
      setSelectedBug(bugSummary);
    }
  };

  const handleStatCardClick = (filterStatus) => {
    setStatusFilter(filterStatus);
    if (activeNav === 'analytics' || activeNav === 'health') {
      setActiveNav('bugs');
    }
  };

  const handleQuickFilterFromSidebar = (status) => {
    setStatusFilter(status);
    setActiveNav('bugs');
  };

  const handleSearchFromHeader = (value) => {
    setSearchQuery(value);
    if (activeNav === 'analytics' || activeNav === 'health') {
      setActiveNav('bugs');
    }
  };

  const handleCopyKey = async (key) => {
    try {
      await navigator.clipboard.writeText(key);
      addToast(`Copied ${key} to clipboard.`, 'info', 'Copied');
    } catch {
      addToast(`Bug ID: ${key}`, 'info');
    }
  };

  const handleExportCsv = () => {
    if (bugs.length === 0) return;
    exportBugsToCsv(bugs, `bugtrack-bugs-${new Date().toISOString().slice(0, 10)}.csv`);
    addToast(`Exported ${bugs.length} bug(s) to CSV.`, 'success', 'Export Ready');
  };

  const dashboardBugs = bugs.slice(0, 6);

  return (
    <div className="min-h-screen bg-[#f4f6f9] text-slate-900">
      <Sidebar
        activeNav={activeNav}
        onNavigate={setActiveNav}
        stats={stats}
        health={health}
        statusFilter={statusFilter}
        onQuickFilterStatus={handleQuickFilterFromSidebar}
        onOpenReportModal={openReportModal}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-h-screen flex-col lg:pl-[260px]">
        <Header
          activeNav={activeNav}
          searchQuery={searchQuery}
          onSearchChange={handleSearchFromHeader}
          searchInputRef={searchInputRef}
          onOpenReportModal={openReportModal}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onRefresh={() => fetchDashboardData({ silent: true })}
          isRefreshing={isRefreshing}
        />

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 max-w-[1440px] w-full mx-auto space-y-6">
          <ConnectionBanner
            error={connectionError}
            health={health}
            onRetry={() => fetchDashboardData({ silent: false })}
          />

          {/* DASHBOARD VIEW */}
          {activeNav === 'dashboard' && (
            <>
              <StatCards
                stats={stats}
                loading={loading}
                activeFilter={statusFilter}
                onCardClick={handleStatCardClick}
              />

              <AnalyticsCharts stats={stats} fullView={false} />

              <section className="space-y-4">
                <div className="flex flex-wrap items-end justify-between gap-2">
                  <div>
                    <h2 className="text-base font-bold tracking-tight text-slate-900">
                      Recent Bug Reports
                    </h2>
                    <p className="text-xs text-slate-500">
                      Track, filter, update status inline, or open any ticket to inspect details.
                    </p>
                  </div>

                  {bugs.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setActiveNav('bugs')}
                      className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-indigo-600 transition hover:bg-indigo-50"
                    >
                      View all ({stats.total})
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <FilterToolbar
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                  statusFilter={statusFilter}
                  onStatusChange={setStatusFilter}
                  priorityFilter={priorityFilter}
                  onPriorityChange={setPriorityFilter}
                  moduleFilter={moduleFilter}
                  onModuleChange={setModuleFilter}
                  sortBy={sortBy}
                  onSortChange={setSortBy}
                  resultCount={bugs.length}
                  hasActiveFilters={hasActiveFilters}
                  onClearFilters={clearFilters}
                  onExportCsv={handleExportCsv}
                />

                {!loading && bugs.length === 0 ? (
                  <EmptyState
                    hasFilters={hasActiveFilters}
                    onClearFilters={clearFilters}
                    onOpenReportModal={openReportModal}
                  />
                ) : (
                  <BugTable
                    bugs={dashboardBugs}
                    loading={loading}
                    updatingId={updatingId}
                    onSelectBug={setSelectedBug}
                    onEditBug={openEditModal}
                    onDeleteBug={setBugToDelete}
                    onQuickStatusChange={handleQuickStatusChange}
                    compact
                  />
                )}
              </section>
            </>
          )}

          {/* ALL BUGS VIEW */}
          {activeNav === 'bugs' && (
            <>
              <FilterToolbar
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                statusFilter={statusFilter}
                onStatusChange={setStatusFilter}
                priorityFilter={priorityFilter}
                onPriorityChange={setPriorityFilter}
                moduleFilter={moduleFilter}
                onModuleChange={setModuleFilter}
                sortBy={sortBy}
                onSortChange={setSortBy}
                viewMode={viewMode}
                onViewModeChange={setViewMode}
                resultCount={bugs.length}
                hasActiveFilters={hasActiveFilters}
                onClearFilters={clearFilters}
                onExportCsv={handleExportCsv}
              />

              {!loading && bugs.length === 0 ? (
                <EmptyState
                  hasFilters={hasActiveFilters}
                  onClearFilters={clearFilters}
                  onOpenReportModal={openReportModal}
                />
              ) : viewMode === 'board' ? (
                <BugBoard
                  bugs={bugs}
                  loading={loading}
                  updatingId={updatingId}
                  onSelectBug={setSelectedBug}
                  onEditBug={openEditModal}
                  onDeleteBug={setBugToDelete}
                  onQuickStatusChange={handleQuickStatusChange}
                />
              ) : (
                <BugTable
                  bugs={bugs}
                  loading={loading}
                  updatingId={updatingId}
                  onSelectBug={setSelectedBug}
                  onEditBug={openEditModal}
                  onDeleteBug={setBugToDelete}
                  onQuickStatusChange={handleQuickStatusChange}
                />
              )}
            </>
          )}

          {/* ANALYTICS VIEW */}
          {activeNav === 'analytics' && (
            <>
              <StatCards
                stats={stats}
                loading={loading}
                activeFilter={null}
                onCardClick={handleStatCardClick}
              />
              <AnalyticsCharts
                stats={stats}
                fullView
                onSelectBug={handleSelectBugFromActivity}
              />
            </>
          )}

          {/* SYSTEM HEALTH VIEW */}
          {activeNav === 'health' && (
            <SystemHealthView
              health={health}
              onRefresh={() => fetchDashboardData({ silent: true })}
              isRefreshing={isRefreshing}
            />
          )}
        </main>

        <footer className="mt-auto border-t border-slate-200/70 bg-white/60 px-4 py-4 text-center text-xs text-slate-500 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-2 sm:flex-row">
            <p>
              <strong className="font-semibold text-slate-700">BugTrack</strong> — MERN Stack Bug
              Tracking System
            </p>
            <p className="font-mono text-[11px] text-slate-400">
              React · Vite · Express · Node.js · MongoDB
            </p>
          </div>
        </footer>
      </div>

      {/* Report / Edit Bug Modal */}
      <BugFormModal
        isOpen={formModalOpen}
        initialBug={editingBug}
        isSubmitting={isSubmitting}
        onClose={() => {
          setFormModalOpen(false);
          setEditingBug(null);
        }}
        onSubmit={handleSaveBug}
      />

      {/* Bug Detail Slide-Over Drawer */}
      <BugDetailDrawer
        bug={selectedBug}
        updatingId={updatingId}
        onClose={() => setSelectedBug(null)}
        onEdit={(bug) => openEditModal(bug)}
        onDelete={(bug) => setBugToDelete(bug)}
        onQuickStatusChange={handleQuickStatusChange}
        onCopyKey={handleCopyKey}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        bug={bugToDelete}
        isDeleting={isDeleting}
        onCancel={() => setBugToDelete(null)}
        onConfirm={handleConfirmDelete}
      />

      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
