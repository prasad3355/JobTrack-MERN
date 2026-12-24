const STATUS_CONFIG = [
  { key: 'Applied', label: 'Applied', color: '#3b82f6' },
  { key: 'Interview', label: 'Interview', color: '#f59e0b' },
  { key: 'Selected', label: 'Selected', color: '#10b981' },
  { key: 'Rejected', label: 'Rejected', color: '#ef4444' },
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
        <div className="kpi-grid">
          {Array.from({ length: 5 }).map((_, idx) => (
            <div key={idx} className="kpi-card stat-card--skeleton" aria-hidden="true">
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

  const kpiCards = [
    {
      id: 'total',
      title: 'Total Applications',
      value: total,
      meta: total === 1 ? '1 tracked role' : `${total} tracked roles`,
      iconBg: '#f1f5f9',
      iconColor: '#0f172a',
      accent: '#0f172a',
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
          <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
        </svg>
      ),
    },
    {
      id: 'applied',
      title: 'Applied',
      value: counts.Applied,
      meta: total > 0 ? `${formatPercent(getPercent(counts.Applied, total))} of total` : '0% of total',
      iconBg: '#eff6ff',
      iconColor: '#2563eb',
      accent: '#3b82f6',
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <line x1="22" y1="2" x2="11" y2="13" />
          <polygon points="22 2 15 22 11 13 2 9 22 2" />
        </svg>
      ),
    },
    {
      id: 'interviews',
      title: 'Interviews',
      value: counts.Interview,
      meta: total > 0 ? `${formatPercent(getPercent(counts.Interview, total))} of total` : '0% of total',
      iconBg: '#fffbeb',
      iconColor: '#d97706',
      accent: '#f59e0b',
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
      ),
    },
    {
      id: 'selected',
      title: 'Selected',
      value: counts.Selected,
      meta: total > 0 ? `${formatPercent(getPercent(counts.Selected, total))} of total` : '0% of total',
      iconBg: '#ecfdf5',
      iconColor: '#059669',
      accent: '#10b981',
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
          <polyline points="22 4 12 14.01 9 11.01" />
        </svg>
      ),
    },
    {
      id: 'rejected',
      title: 'Rejected',
      value: counts.Rejected,
      meta: total > 0 ? `${formatPercent(getPercent(counts.Rejected, total))} of total` : '0% of total',
      iconBg: '#fef2f2',
      iconColor: '#dc2626',
      accent: '#ef4444',
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="10" />
          <line x1="15" y1="9" x2="9" y2="15" />
          <line x1="9" y1="9" x2="15" y2="15" />
        </svg>
      ),
    },
  ];

  return (
    <section className="stats-section" aria-label="Application statistics">
      <div className="kpi-grid">
        {kpiCards.map((card) => (
          <article key={card.id} className="kpi-card">
            <div className="kpi-card__top">
              <span className="kpi-card__title">{card.title}</span>
              <span
                className="kpi-card__icon"
                style={{ backgroundColor: card.iconBg, color: card.iconColor }}
              >
                {card.icon}
              </span>
            </div>
            <strong className="kpi-card__value">{card.value}</strong>
            <div className="kpi-card__footer">
              <span
                className="kpi-card__bar"
                style={{ backgroundColor: card.accent }}
                aria-hidden="true"
              />
              <span className="kpi-card__meta">{card.meta}</span>
            </div>
          </article>
        ))}
      </div>

      <div className="stats-breakdown">
        <div className="stats-breakdown__header">
          <span className="stats-breakdown__title">Pipeline Breakdown</span>
          <span className="stats-breakdown__subtitle">
            {total > 0 ? `${total} tracked · live MongoDB totals` : 'Add an application to see distribution'}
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
