const STATUS_CONFIG = [
  { key: 'Applied', label: 'Applied', color: '#3b82f6', modifier: 'applied' },
  { key: 'Interview', label: 'Interview', color: '#f59e0b', modifier: 'interview' },
  { key: 'Selected', label: 'Selected', color: '#10b981', modifier: 'selected' },
  { key: 'Rejected', label: 'Rejected', color: '#ef4444', modifier: 'rejected' },
];

const resolveStats = (stats, jobs) => {
  if (stats && typeof stats === 'object') {
    const applied = Number(stats.Applied) || 0;
    const interview = Number(stats.Interview) || 0;
    const selected = Number(stats.Selected) || 0;
    const rejected = Number(stats.Rejected) || 0;
    const total =
      stats.Total !== undefined
        ? Number(stats.Total) || 0
        : applied + interview + selected + rejected;

    return {
      Total: total,
      Applied: applied,
      Interview: interview,
      Selected: selected,
      Rejected: rejected,
    };
  }

  const list = Array.isArray(jobs) ? jobs : [];
  return {
    Total: list.length,
    Applied: list.filter((j) => j.status === 'Applied').length,
    Interview: list.filter((j) => j.status === 'Interview').length,
    Selected: list.filter((j) => j.status === 'Selected').length,
    Rejected: list.filter((j) => j.status === 'Rejected').length,
  };
};

const getPercent = (count, total) => {
  if (!total || count <= 0) return 0;
  return Math.round((count / total) * 1000) / 10;
};

const formatPercent = (value) => (value % 1 === 0 ? `${value}%` : `${value.toFixed(1)}%`);

export default function StatsBar({ stats, jobs = [], loading = false }) {
  if (loading) {
    return (
      <section className="stats-section" aria-label="Application analytics loading">
        <div className="stats-grid">
          {Array.from({ length: 5 }).map((_, idx) => (
            <div key={idx} className="stat-card stat-card--skeleton" aria-hidden="true">
              <div className="skeleton-line skeleton-line--sm" />
              <div className="skeleton-line skeleton-line--lg" />
              <div className="skeleton-line skeleton-line--xs" />
            </div>
          ))}
        </div>
        <div className="stats-breakdown stat-card--skeleton" aria-hidden="true">
          <div className="skeleton-line skeleton-line--md" />
          <div className="stats-progress stats-progress--skeleton" />
        </div>
      </section>
    );
  }

  const counts = resolveStats(stats, jobs);
  const total = counts.Total;

  const segments = STATUS_CONFIG.map((item) => {
    const count = counts[item.key];
    const percent = getPercent(count, total);
    return { ...item, count, percent };
  });

  const progressSummary =
    total > 0
      ? segments.map((s) => `${s.label}: ${s.count} (${formatPercent(s.percent)})`).join(', ')
      : 'No applications tracked yet';

  return (
    <section className="stats-section" aria-label="Application statistics">
      <div className="stats-grid">
        <div className="stat-card stat-card--total">
          <div className="stat-card__top">
            <span className="stat-card__label">Total</span>
          </div>
          <strong className="stat-card__value">{total}</strong>
          <span className="stat-card__meta">
            {total === 1 ? '1 tracked application' : `${total} tracked applications`}
          </span>
        </div>

        {segments.map((item) => (
          <div key={item.key} className={`stat-card stat-card--${item.modifier}`}>
            <div className="stat-card__top">
              <span className="stat-card__label">{item.label}</span>
              <span
                className="stat-card__dot"
                style={{ backgroundColor: item.color }}
                aria-hidden="true"
              />
            </div>
            <strong className="stat-card__value">{item.count}</strong>
            <span className="stat-card__meta">
              {total > 0 ? `${formatPercent(item.percent)} of total` : '0% of total'}
            </span>
          </div>
        ))}
      </div>

      <div className="stats-breakdown">
        <div className="stats-breakdown__header">
          <span className="stats-breakdown__title">Pipeline Breakdown</span>
          <span className="stats-breakdown__subtitle">
            {total > 0 ? progressSummary : 'Add an application to see status distribution'}
          </span>
        </div>

        <div
          className="stats-progress"
          role="img"
          aria-label={`Application status breakdown: ${progressSummary}`}
        >
          {total > 0 &&
            segments.map((seg) =>
              seg.count > 0 ? (
                <div
                  key={seg.key}
                  className="stats-progress__segment"
                  style={{
                    width: `${seg.percent}%`,
                    backgroundColor: seg.color,
                  }}
                  title={`${seg.label}: ${seg.count} (${formatPercent(seg.percent)})`}
                />
              ) : null
            )}
        </div>

        <div className="stats-legend">
          {segments.map((seg) => (
            <div key={seg.key} className="stats-legend__item">
              <span
                className="stats-legend__dot"
                style={{ backgroundColor: seg.color }}
                aria-hidden="true"
              />
              <span className="stats-legend__label">{seg.label}</span>
              <strong className="stats-legend__count">{seg.count}</strong>
              <span className="stats-legend__pct">({formatPercent(seg.percent)})</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
