export default function StatsBar({ jobs }) {
  const total = jobs.length;
  const count = (status) => jobs.filter((j) => j.status === status).length;

  return (
    <div className="stats-grid">
      <div className="stat-card"><span>Total</span><strong>{total}</strong></div>
      <div className="stat-card"><span>Applied</span><strong>{count('Applied')}</strong></div>
      <div className="stat-card"><span>Interview</span><strong>{count('Interview')}</strong></div>
      <div className="stat-card"><span>Selected</span><strong>{count('Selected')}</strong></div>
      <div className="stat-card"><span>Rejected</span><strong>{count('Rejected')}</strong></div>
    </div>
  );
}
