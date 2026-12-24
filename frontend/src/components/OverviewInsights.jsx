const formatDate = (value) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const getRelativeInterviewLabel = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const diffDays = Math.round((target - today) / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Tomorrow';
  return `In ${diffDays}d`;
};

const formatRelativeTime = (value) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const diffMs = Date.now() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return formatDate(value);
};

const STATUS_BADGE_CLASS = {
  Applied: 'badge badge--status-applied',
  Interview: 'badge badge--status-interview',
  Selected: 'badge badge--status-selected',
  Rejected: 'badge badge--status-rejected',
};

export default function OverviewInsights({
  upcomingInterviews = [],
  recentActivity = [],
  loading = false,
  onSelectJob,
  onViewInterviews,
}) {
  return (
    <section className="insights-grid" aria-label="Upcoming interviews and recent activity">
      <div className="insight-card">
        <div className="insight-card__header">
          <div>
            <h2 className="insight-card__title">Upcoming Interviews</h2>
            <p className="insight-card__subtitle">
              {upcomingInterviews.length > 0
                ? `${upcomingInterviews.length} scheduled ahead`
                : 'Synced from application interview dates'}
            </p>
          </div>
          {upcomingInterviews.length > 0 && (
            <button
              type="button"
              className="insight-link-btn"
              onClick={onViewInterviews}
            >
              View all
            </button>
          )}
        </div>

        {loading ? (
          <div className="insight-loading" aria-hidden="true">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div key={idx} className="insight-skeleton-row stat-card--skeleton">
                <span className="skeleton-line skeleton-line--md" />
                <span className="skeleton-line skeleton-line--sm" />
              </div>
            ))}
          </div>
        ) : upcomingInterviews.length === 0 ? (
          <p className="insight-empty">
            No upcoming interviews scheduled yet. Add an interview date to any application to track it here.
          </p>
        ) : (
          <ul className="insight-list">
            {upcomingInterviews.slice(0, 4).map((job) => (
              <li key={job._id}>
                <button
                  type="button"
                  className="insight-row"
                  onClick={() => onSelectJob(job)}
                >
                  <div className="insight-row__main">
                    <strong>{job.company}</strong>
                    <span>{job.role}</span>
                  </div>
                  <div className="insight-row__meta">
                    <span className="insight-date">{formatDate(job.interviewDate)}</span>
                    <span className="upcoming-pill">
                      {getRelativeInterviewLabel(job.interviewDate)}
                    </span>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="insight-card">
        <div className="insight-card__header">
          <div>
            <h2 className="insight-card__title">Recent Activity</h2>
            <p className="insight-card__subtitle">Latest created or updated applications</p>
          </div>
        </div>

        {loading ? (
          <div className="insight-loading" aria-hidden="true">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div key={idx} className="insight-skeleton-row stat-card--skeleton">
                <span className="skeleton-line skeleton-line--md" />
                <span className="skeleton-line skeleton-line--sm" />
              </div>
            ))}
          </div>
        ) : recentActivity.length === 0 ? (
          <p className="insight-empty">
            No activity yet. Create your first job application to populate your timeline.
          </p>
        ) : (
          <ul className="insight-list">
            {recentActivity.slice(0, 4).map((job) => {
              const timestamp = job.updatedAt || job.createdAt;
              return (
                <li key={job._id}>
                  <button
                    type="button"
                    className="insight-row"
                    onClick={() => onSelectJob(job)}
                  >
                    <div className="insight-row__main">
                      <strong>{job.company}</strong>
                      <span>{job.role}</span>
                    </div>
                    <div className="insight-row__meta">
                      <span className={STATUS_BADGE_CLASS[job.status] || 'badge'}>
                        {job.status}
                      </span>
                      <span className="insight-time">{formatRelativeTime(timestamp)}</span>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
