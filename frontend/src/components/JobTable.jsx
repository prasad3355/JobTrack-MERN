import { useState } from 'react';

const STATUS_OPTIONS = ['Applied', 'Interview', 'Selected', 'Rejected'];

const AVATAR_PALETTE = [
  { bg: '#dbeafe', color: '#1d4ed8' },
  { bg: '#e0e7ff', color: '#4338ca' },
  { bg: '#d1fae5', color: '#047857' },
  { bg: '#fef3c7', color: '#b45309' },
  { bg: '#ffe4e6', color: '#be123c' },
  { bg: '#f3e8ff', color: '#7e22ce' },
  { bg: '#cffafe', color: '#0e7490' },
];

const PRIORITY_BADGE_CLASS = {
  Low: 'badge badge--priority-low',
  Medium: 'badge badge--priority-medium',
  High: 'badge badge--priority-high',
};

const getAvatarStyle = (company = '') => {
  let hash = 0;
  for (let i = 0; i < company.length; i += 1) {
    hash = company.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_PALETTE[Math.abs(hash) % AVATAR_PALETTE.length];
};

const getInitials = (company = '') => {
  const words = company.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'JT';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
};

const formatDate = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const getInterviewBadge = (value) => {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const diffDays = Math.round((target - today) / (1000 * 60 * 60 * 24));

  const isUpcoming = diffDays >= 0;
  let relativeLabel = '';
  if (diffDays === 0) relativeLabel = 'Today';
  else if (diffDays === 1) relativeLabel = 'Tomorrow';
  else if (diffDays > 1 && diffDays <= 14) relativeLabel = `In ${diffDays}d`;

  return { formatted: formatDate(value), isUpcoming, relativeLabel };
};

const getSafeHttpUrl = (value) => {
  if (!value) return '';
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
      ? parsed.toString()
      : '';
  } catch {
    return '';
  }
};

const getTimelineState = (status) => {
  switch (status) {
    case 'Applied':
      return { filled: 1, tone: 'active', label: 'Stage 1 of 4: Applied' };
    case 'Interview':
      return { filled: 2, tone: 'active', label: 'Stage 2 of 4: Interview' };
    case 'Selected':
      return { filled: 4, tone: 'success', label: 'Completed: Selected' };
    case 'Rejected':
      return { filled: 4, tone: 'danger', label: 'Closed: Rejected' };
    default:
      return { filled: 1, tone: 'active', label: status };
  }
};

export default function JobTable({
  jobs = [],
  onEdit,
  onDelete,
  onStatusChange,
  onAddNew,
}) {
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [confirmingId, setConfirmingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [updatingStatusId, setUpdatingStatusId] = useState(null);

  const totalRows = jobs.length;
  const totalPages = Math.max(1, Math.ceil(totalRows / rowsPerPage));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * rowsPerPage;
  const endIdx = Math.min(startIdx + rowsPerPage, totalRows);
  const visibleJobs = jobs.slice(startIdx, endIdx);

  const handleConfirmDelete = async (id) => {
    setDeletingId(id);
    try {
      await onDelete(id);
      setConfirmingId(null);
    } finally {
      setDeletingId(null);
    }
  };

  const handleInlineStatus = async (job, nextStatus) => {
    if (nextStatus === job.status) return;
    setUpdatingStatusId(job._id);
    try {
      await onStatusChange(job._id, nextStatus);
    } finally {
      setUpdatingStatusId(null);
    }
  };

  if (!jobs.length) {
    return (
      <div className="empty-state-card" role="status">
        <div className="empty-state-card__icon" aria-hidden="true">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
            <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
            <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
            <line x1="8" y1="12" x2="16" y2="12" />
          </svg>
        </div>
        <h3>No applications found</h3>
        <p>Adjust your search or filters, or add a new application to start tracking your pipeline.</p>
        {onAddNew && (
          <button type="button" className="btn-primary" onClick={onAddNew}>
            + Add Application
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="job-table-shell">
      <div className="job-table-scroll">
        <table className="job-table">
          <thead>
            <tr>
              <th>Position &amp; Company</th>
              <th>Status</th>
              <th>Priority</th>
              <th>Applied Date</th>
              <th>Interview</th>
              <th>Timeline</th>
              <th className="job-table__th-actions">Actions</th>
            </tr>
          </thead>
          <tbody>
            {visibleJobs.map((job) => {
              const avatar = getAvatarStyle(job.company);
              const priority = job.priority || 'Medium';
              const safeUrl = getSafeHttpUrl(job.jobUrl);
              const interview = getInterviewBadge(job.interviewDate);
              const timeline = getTimelineState(job.status);
              const isConfirming = confirmingId === job._id;
              const isDeleting = deletingId === job._id;
              const isUpdating = updatingStatusId === job._id;

              return (
                <tr key={job._id} className="job-table__row">
                  <td>
                    <div className="table-company">
                      <span
                        className="company-avatar"
                        style={{ backgroundColor: avatar.bg, color: avatar.color }}
                        aria-hidden="true"
                      >
                        {getInitials(job.company)}
                      </span>
                      <div className="table-company__text">
                        <span className="table-company__role">{job.role}</span>
                        <div className="table-company__sub">
                          {safeUrl ? (
                            <a
                              href={safeUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="table-company__link"
                              title="Open job posting"
                            >
                              {job.company}
                              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                                <polyline points="15 3 21 3 21 9" />
                                <line x1="10" y1="14" x2="21" y2="3" />
                              </svg>
                            </a>
                          ) : (
                            <span className="table-company__name">{job.company}</span>
                          )}
                          {job.location && (
                            <span className="table-company__location">· {job.location}</span>
                          )}
                        </div>
                        {job.notes && (
                          <span className="table-company__note" title={job.notes}>
                            {job.notes}
                          </span>
                        )}
                      </div>
                    </div>
                  </td>

                  <td>
                    <select
                      className={`status-select status-select--${job.status.toLowerCase()}`}
                      value={job.status}
                      aria-label={`Change status for ${job.company} ${job.role}`}
                      disabled={isUpdating}
                      onChange={(e) => handleInlineStatus(job, e.target.value)}
                    >
                      {STATUS_OPTIONS.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </td>

                  <td>
                    <span className={PRIORITY_BADGE_CLASS[priority] || 'badge'}>
                      {priority}
                    </span>
                  </td>

                  <td className="table-date">
                    {formatDate(job.appliedDate || job.createdAt)}
                  </td>

                  <td className="table-date">
                    {interview ? (
                      <div className="table-interview">
                        <span>{interview.formatted}</span>
                        {interview.isUpcoming && (
                          <span className="upcoming-pill">
                            {interview.relativeLabel || 'Upcoming'}
                          </span>
                        )}
                      </div>
                    ) : (
                      <span className="table-muted">—</span>
                    )}
                  </td>

                  <td>
                    <div
                      className={`timeline-stepper timeline-stepper--${timeline.tone}`}
                      role="img"
                      aria-label={timeline.label}
                      title={timeline.label}
                    >
                      {Array.from({ length: 4 }).map((_, idx) => (
                        <span
                          key={idx}
                          className={`timeline-stepper__bar${
                            idx < timeline.filled ? ' is-filled' : ''
                          }`}
                        />
                      ))}
                    </div>
                  </td>

                  <td className="job-table__td-actions">
                    {isConfirming ? (
                      <div className="table-confirm" role="alert">
                        <button
                          type="button"
                          className="btn-danger-solid btn-xs"
                          onClick={() => handleConfirmDelete(job._id)}
                          disabled={isDeleting}
                        >
                          {isDeleting ? '...' : 'Confirm'}
                        </button>
                        <button
                          type="button"
                          className="btn-xs"
                          onClick={() => setConfirmingId(null)}
                          disabled={isDeleting}
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <div className="table-actions">
                        <button
                          type="button"
                          className="row-icon-btn"
                          onClick={() => onEdit(job)}
                          aria-label={`Edit ${job.company} ${job.role}`}
                          title="Edit application"
                        >
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                          </svg>
                        </button>
                        <button
                          type="button"
                          className="row-icon-btn row-icon-btn--danger"
                          onClick={() => setConfirmingId(job._id)}
                          aria-label={`Delete ${job.company} ${job.role}`}
                          title="Delete application"
                        >
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <polyline points="3 6 5 6 21 6" />
                            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                            <path d="M10 11v6" />
                            <path d="M14 11v6" />
                            <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                          </svg>
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="table-pagination">
        <div className="table-pagination__size">
          <label htmlFor="rows-per-page">Rows per page:</label>
          <select
            id="rows-per-page"
            value={rowsPerPage}
            onChange={(e) => {
              setRowsPerPage(Number(e.target.value));
              setPage(1);
            }}
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={25}>25</option>
          </select>
        </div>

        <div className="table-pagination__nav">
          <span className="table-pagination__range">
            {startIdx + 1}–{endIdx} of {totalRows}
          </span>
          <button
            type="button"
            className="page-btn"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            aria-label="Previous page"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>
          <button
            type="button"
            className="page-btn"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            aria-label="Next page"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
