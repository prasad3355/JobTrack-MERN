import { useCallback, useEffect, useRef, useState } from 'react';
import Sidebar from '../components/Sidebar';
import TopBar from '../components/TopBar';
import StatsBar from '../components/StatsBar';
import OverviewInsights from '../components/OverviewInsights';
import JobForm from '../components/JobForm';
import JobTable from '../components/JobTable';
import JobList from '../components/JobList';
import ModalDrawer from '../components/ModalDrawer';
import {
  getJobs,
  getStats,
  createJob,
  updateJob,
  deleteJob,
  getApiErrorMessage,
} from '../services/jobService';

const STATUS_TABS = ['All', 'Applied', 'Interview', 'Selected', 'Rejected'];
const PRIORITY_OPTIONS = ['All', 'High', 'Medium', 'Low'];
const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'interview', label: 'Interview Date' },
  { value: 'company', label: 'Company (A–Z)' },
];

const SEARCH_DEBOUNCE_MS = 300;

const escapeCsvValue = (value) => {
  if (value === null || value === undefined) return '';
  const str = String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
};

const formatCsvDate = (value) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().slice(0, 10);
};

const buildJobsCsv = (rows) => {
  const headers = [
    'Company',
    'Role',
    'Status',
    'Priority',
    'Location',
    'Applied Date',
    'Interview Date',
    'Job URL',
    'Notes',
  ];

  const lines = [headers.map(escapeCsvValue).join(',')];

  for (const job of rows) {
    lines.push(
      [
        job.company,
        job.role,
        job.status,
        job.priority || 'Medium',
        job.location || '',
        formatCsvDate(job.appliedDate || job.createdAt),
        formatCsvDate(job.interviewDate),
        job.jobUrl || '',
        job.notes || '',
      ]
        .map(escapeCsvValue)
        .join(',')
    );
  }

  return lines.join('\r\n');
};

const extractUpcomingInterviews = (list = []) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return list
    .filter((job) => {
      if (!job.interviewDate || job.status === 'Rejected') return false;
      const date = new Date(job.interviewDate);
      if (Number.isNaN(date.getTime())) return false;
      const target = new Date(date.getFullYear(), date.getMonth(), date.getDate());
      return target >= today;
    })
    .sort((a, b) => new Date(a.interviewDate) - new Date(b.interviewDate));
};

const extractRecentActivity = (list = []) =>
  [...list].sort((a, b) => {
    const timeA = new Date(a.updatedAt || a.createdAt || 0).getTime();
    const timeB = new Date(b.updatedAt || b.createdAt || 0).getTime();
    return timeB - timeA;
  });

const getTabCount = (tab, stats) => {
  if (!stats) return null;
  if (tab === 'All') return stats.Total ?? 0;
  return stats[tab] ?? 0;
};

const getActiveNavFromFilters = (statusFilter, priorityFilter) => {
  if (statusFilter === 'Interview' && priorityFilter === 'All') return 'interviews';
  if (priorityFilter === 'High' && statusFilter === 'All') return 'priority';
  if (statusFilter === 'All' && priorityFilter === 'All') return 'overview';
  return 'all';
};

export default function Dashboard() {
  const [jobs, setJobs] = useState([]);
  const [upcomingInterviews, setUpcomingInterviews] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);
  const [stats, setStats] = useState(null);
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [sortBy, setSortBy] = useState('newest');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [viewMode, setViewMode] = useState('table');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const requestIdRef = useRef(0);
  const toastTimerRef = useRef(null);

  const showToast = useCallback((message) => {
    setToast(message);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToast('');
    }, 3000);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [search]);

  const loadDashboard = useCallback(async () => {
    const requestId = ++requestIdRef.current;
    setLoading(true);
    setError('');

    const isUnfiltered =
      statusFilter === 'All' && priorityFilter === 'All' && !debouncedSearch;

    const params = { sort: sortBy };
    if (statusFilter !== 'All') params.status = statusFilter;
    if (priorityFilter !== 'All') params.priority = priorityFilter;
    if (debouncedSearch) params.search = debouncedSearch;

    try {
      const [jobsRes, statsRes] = await Promise.all([
        getJobs(params),
        getStats(),
      ]);

      if (requestId !== requestIdRef.current) return;

      const list = jobsRes.data;
      setJobs(list);
      setStats(statsRes.data);

      if (isUnfiltered) {
        setUpcomingInterviews(extractUpcomingInterviews(list));
        setRecentActivity(extractRecentActivity(list));
      }
    } catch (err) {
      if (requestId !== requestIdRef.current) return;
      setError(err.userMessage || getApiErrorMessage(err, 'Failed to load jobs'));
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
        setStatsLoading(false);
      }
    }
  }, [statusFilter, priorityFilter, sortBy, debouncedSearch]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleOpenAddDrawer = () => {
    setEditingJob(null);
    setDrawerOpen(true);
  };

  const handleOpenEditDrawer = (job) => {
    setEditingJob(job);
    setDrawerOpen(true);
  };

  const handleCloseDrawer = () => {
    setDrawerOpen(false);
    setEditingJob(null);
  };

  const handleSelectNav = (navId) => {
    if (navId === 'overview' || navId === 'all') {
      setStatusFilter('All');
      setPriorityFilter('All');
      setSearch('');
      setDebouncedSearch('');
    } else if (navId === 'interviews') {
      setStatusFilter('Interview');
      setPriorityFilter('All');
    } else if (navId === 'priority') {
      setStatusFilter('All');
      setPriorityFilter('High');
    }
  };

  const syncInsightsWithJob = useCallback((savedJob) => {
    if (!savedJob?._id) return;
    setUpcomingInterviews((prev) => {
      const without = prev.filter((item) => item._id !== savedJob._id);
      return extractUpcomingInterviews([...without, savedJob]);
    });
    setRecentActivity((prev) => {
      const without = prev.filter((item) => item._id !== savedJob._id);
      return extractRecentActivity([savedJob, ...without]);
    });
  }, []);

  const handleSubmit = async (data) => {
    setError('');
    try {
      let res;
      if (editingJob) {
        res = await updateJob(editingJob._id, data);
        showToast('Application updated successfully.');
      } else {
        res = await createJob(data);
        showToast('Application added successfully.');
      }
      syncInsightsWithJob(res?.data);
      setDrawerOpen(false);
      setEditingJob(null);
      await loadDashboard();
      return true;
    } catch (err) {
      setError(err.userMessage || getApiErrorMessage(err, 'Save failed'));
      return false;
    }
  };

  const handleInlineStatusChange = async (id, nextStatus) => {
    setError('');
    try {
      const res = await updateJob(id, { status: nextStatus });
      syncInsightsWithJob(res?.data);
      showToast(`Status updated to ${nextStatus}.`);
      await loadDashboard();
    } catch (err) {
      setError(err.userMessage || getApiErrorMessage(err, 'Failed to update status'));
    }
  };

  const handleDelete = async (id) => {
    setError('');
    try {
      await deleteJob(id);
      if (editingJob?._id === id) {
        setEditingJob(null);
        setDrawerOpen(false);
      }
      setUpcomingInterviews((prev) => prev.filter((item) => item._id !== id));
      setRecentActivity((prev) => prev.filter((item) => item._id !== id));
      showToast('Application deleted.');
      await loadDashboard();
    } catch (err) {
      setError(err.userMessage || getApiErrorMessage(err, 'Delete failed'));
    }
  };

  const handleExportCsv = () => {
    if (!jobs.length) return;
    const csvContent = `\uFEFF${buildJobsCsv(jobs)}`;
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'jobtrack-applications.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(`Exported ${jobs.length} application${jobs.length === 1 ? '' : 's'} to CSV.`);
  };

  const activeNav = getActiveNavFromFilters(statusFilter, priorityFilter);
  const pageTitle =
    activeNav === 'interviews'
      ? 'Interviews'
      : activeNav === 'priority'
      ? 'High Priority'
      : 'Job Tracker';

  return (
    <div className={`app-shell${sidebarCollapsed ? ' app-shell--collapsed' : ''}`}>
      <Sidebar
        activeNav={activeNav}
        onSelectNav={handleSelectNav}
        onAddNew={handleOpenAddDrawer}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        stats={stats}
      />

      <div className="workspace">
        <TopBar
          title={pageTitle}
          search={search}
          onSearchChange={setSearch}
          onAddNew={handleOpenAddDrawer}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          upcomingInterviews={upcomingInterviews}
          onSelectInterview={handleOpenEditDrawer}
        />

        <main className="workspace__content">
          {error && (
            <div className="error-banner" role="alert">
              <span>{error}</span>
              <button
                type="button"
                className="banner-close"
                onClick={() => setError('')}
                aria-label="Dismiss error"
              >
                ×
              </button>
            </div>
          )}

          <StatsBar stats={stats} loading={statsLoading} />

          <OverviewInsights
            upcomingInterviews={upcomingInterviews}
            recentActivity={recentActivity}
            loading={statsLoading}
            onSelectJob={handleOpenEditDrawer}
            onViewInterviews={() => handleSelectNav('interviews')}
          />

          <section className="panel" aria-label="Job applications">
            <div className="panel__header">
              <div className="tab-strip" role="tablist" aria-label="Filter by status">
                {STATUS_TABS.map((tab) => {
                  const count = getTabCount(tab, stats);
                  const isActive = statusFilter === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      className={`tab-btn${isActive ? ' tab-btn--active' : ''}`}
                      onClick={() => setStatusFilter(tab)}
                    >
                      <span>{tab === 'All' ? 'All Jobs' : tab}</span>
                      {count !== null && (
                        <span className="tab-btn__count">{count}</span>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="toolbar-controls">
                <select
                  className="toolbar-select"
                  aria-label="Filter by priority"
                  value={priorityFilter}
                  onChange={(e) => setPriorityFilter(e.target.value)}
                >
                  {PRIORITY_OPTIONS.map((p) => (
                    <option key={p} value={p}>
                      {p === 'All' ? 'All Priorities' : `Priority: ${p}`}
                    </option>
                  ))}
                </select>

                <select
                  className="toolbar-select"
                  aria-label="Sort applications"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  {SORT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>

                <div className="view-toggle" role="group" aria-label="View mode">
                  <button
                    type="button"
                    className={`view-toggle__btn${viewMode === 'table' ? ' is-active' : ''}`}
                    onClick={() => setViewMode('table')}
                    aria-label="Table view"
                    title="Table view"
                  >
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <line x1="3" y1="6" x2="21" y2="6" />
                      <line x1="3" y1="12" x2="21" y2="12" />
                      <line x1="3" y1="18" x2="21" y2="18" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    className={`view-toggle__btn${viewMode === 'cards' ? ' is-active' : ''}`}
                    onClick={() => setViewMode('cards')}
                    aria-label="Card view"
                    title="Card view"
                  >
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <rect x="3" y="3" width="7" height="7" rx="1" />
                      <rect x="14" y="3" width="7" height="7" rx="1" />
                      <rect x="3" y="14" width="7" height="7" rx="1" />
                      <rect x="14" y="14" width="7" height="7" rx="1" />
                    </svg>
                  </button>
                </div>

                <button
                  type="button"
                  className="export-btn"
                  onClick={handleExportCsv}
                  disabled={loading || jobs.length === 0}
                  title="Export currently filtered applications to CSV"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="7 10 12 15 17 10" />
                    <line x1="12" y1="15" x2="12" y2="3" />
                  </svg>
                  <span>Export CSV</span>
                </button>
              </div>
            </div>

            {loading ? (
              <div className="panel-loading" role="status">
                {Array.from({ length: 4 }).map((_, idx) => (
                  <div key={idx} className="table-skeleton-row" aria-hidden="true">
                    <span className="skeleton-circle" />
                    <span className="skeleton-line skeleton-line--md" />
                    <span className="skeleton-line skeleton-line--sm" />
                    <span className="skeleton-line skeleton-line--xs" />
                  </div>
                ))}
              </div>
            ) : (
              <>
                <div className={`view-desktop${viewMode === 'table' ? '' : ' is-hidden'}`}>
                  <JobTable
                    jobs={jobs}
                    onEdit={handleOpenEditDrawer}
                    onDelete={handleDelete}
                    onStatusChange={handleInlineStatusChange}
                    onAddNew={handleOpenAddDrawer}
                  />
                </div>
                <div className={`view-cards${viewMode === 'cards' ? ' is-forced' : ''}`}>
                  <JobList
                    jobs={jobs}
                    onEdit={handleOpenEditDrawer}
                    onDelete={handleDelete}
                  />
                </div>
              </>
            )}
          </section>
        </main>
      </div>

      <ModalDrawer
        open={drawerOpen}
        title={editingJob ? 'Edit Application' : 'New Application'}
        onClose={handleCloseDrawer}
      >
        <JobForm
          editingJob={editingJob}
          onSubmit={handleSubmit}
          onCancel={handleCloseDrawer}
        />
      </ModalDrawer>

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <polyline points="20 6 9 17 4 12" />
          </svg>
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
