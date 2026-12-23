import { useState } from 'react';

const STATUS_BADGE_CLASS = {
  Applied: 'badge badge--status-applied',
  Interview: 'badge badge--status-interview',
  Selected: 'badge badge--status-selected',
  Rejected: 'badge badge--status-rejected',
};

const PRIORITY_BADGE_CLASS = {
  Low: 'badge badge--priority-low',
  Medium: 'badge badge--priority-medium',
  High: 'badge badge--priority-high',
};

const formatDate = (value) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

const getInterviewInfo = (value) => {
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

  return {
    formatted: formatDate(value),
    isUpcoming,
    relativeLabel,
  };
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

export default function JobList({ jobs = [], onEdit, onDelete }) {
  const [confirmingId, setConfirmingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const handleConfirmDelete = async (id) => {
    setDeletingId(id);
    try {
      await onDelete(id);
      setConfirmingId(null);
    } finally {
      setDeletingId(null);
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
        <p>Try adjusting your search or filters, or add a new job application to get started.</p>
      </div>
    );
  }

  return (
    <div className="job-grid">
      {jobs.map((job) => {
        const priority = job.priority || 'Medium';
        const appliedFormatted = formatDate(job.appliedDate || job.createdAt);
        const interview = getInterviewInfo(job.interviewDate);
        const safeUrl = getSafeHttpUrl(job.jobUrl);
        const isConfirming = confirmingId === job._id;
        const isDeleting = deletingId === job._id;

        return (
          <article
            className={`job-card${interview?.isUpcoming ? ' job-card--upcoming' : ''}`}
            key={job._id}
          >
            <div className="job-top">
              <div className="job-heading">
                <h3>{job.company}</h3>
                <p className="role">{job.role}</p>
              </div>
              <div className="badge-group">
                <span className={STATUS_BADGE_CLASS[job.status] || 'badge'}>
                  {job.status}
                </span>
                <span className={PRIORITY_BADGE_CLASS[priority] || 'badge'}>
                  {priority}
                </span>
              </div>
            </div>

            <div className="job-meta-list">
              {job.location && (
                <p className="meta">
                  <span className="meta__label">Location:</span> {job.location}
                </p>
              )}

              {appliedFormatted && (
                <p className="meta">
                  <span className="meta__label">Applied:</span> {appliedFormatted}
                </p>
              )}

              {interview && (
                <p
                  className={`meta meta--interview${
                    interview.isUpcoming ? ' meta--interview-upcoming' : ''
                  }`}
                >
                  <span className="meta__label">Interview:</span> {interview.formatted}
                  {interview.isUpcoming && (
                    <span className="upcoming-pill">
                      {interview.relativeLabel || 'Upcoming'}
                    </span>
                  )}
                </p>
              )}
            </div>

            {job.notes && <p className="notes">{job.notes}</p>}

            {safeUrl && (
              <a
                className="job-link"
                href={safeUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                View Job Posting
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                  <polyline points="15 3 21 3 21 9" />
                  <line x1="10" y1="14" x2="21" y2="3" />
                </svg>
              </a>
            )}

            <div className="card-footer">
              {isConfirming ? (
                <div className="delete-confirm" role="alert">
                  <span>Delete this application?</span>
                  <div className="delete-confirm__actions">
                    <button
                      type="button"
                      className="btn-danger-solid"
                      onClick={() => handleConfirmDelete(job._id)}
                      disabled={isDeleting}
                    >
                      {isDeleting ? 'Deleting...' : 'Confirm'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmingId(null)}
                      disabled={isDeleting}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="card-actions">
                  <button type="button" onClick={() => onEdit(job)}>
                    Edit
                  </button>
                  <button
                    type="button"
                    className="danger"
                    onClick={() => setConfirmingId(job._id)}
                  >
                    Delete
                  </button>
                </div>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}
