const BADGE_CLASS = {
  Applied: 'badge applied',
  Interview: 'badge interview',
  Selected: 'badge selected',
  Rejected: 'badge rejected',
};

export default function JobList({ jobs, onEdit, onDelete }) {
  if (!jobs.length) {
    return <p className="empty-state">No job applications match your filter.</p>;
  }

  return (
    <div className="job-grid">
      {jobs.map((job) => (
        <article className="job-card" key={job._id}>
          <div className="job-top">
            <div>
              <h3>{job.company}</h3>
              <p className="role">{job.role}</p>
            </div>
            <span className={BADGE_CLASS[job.status] || 'badge'}>{job.status}</span>
          </div>
          {job.location && <p className="meta">Location: {job.location}</p>}
          {job.notes && <p className="notes">{job.notes}</p>}
          <div className="card-actions">
            <button type="button" onClick={() => onEdit(job)}>Edit</button>
            <button type="button" className="danger" onClick={() => onDelete(job._id)}>Delete</button>
          </div>
        </article>
      ))}
    </div>
  );
}
