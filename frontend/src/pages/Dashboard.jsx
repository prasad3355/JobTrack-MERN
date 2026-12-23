import { useEffect, useState } from 'react';
import StatsBar from '../components/StatsBar';
import JobForm from '../components/JobForm';
import JobList from '../components/JobList';
import { getJobs, createJob, updateJob, deleteJob } from '../services/jobService';

const FILTERS = ['All', 'Applied', 'Interview', 'Selected', 'Rejected'];

export default function Dashboard() {
  const [jobs, setJobs] = useState([]);
  const [allJobs, setAllJobs] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [editingJob, setEditingJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadJobs = async (status = statusFilter, q = search) => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (status !== 'All') params.status = status;
      if (q.trim()) params.search = q.trim();

      const [filteredRes, allRes] = await Promise.all([
        getJobs(params),
        getJobs(),
      ]);
      setJobs(filteredRes.data);
      setAllJobs(allRes.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load jobs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadJobs(statusFilter, search);
  }, [statusFilter, search]);

  const handleSubmit = async (data) => {
    setError('');
    try {
      if (editingJob) {
        await updateJob(editingJob._id, data);
        setEditingJob(null);
      } else {
        await createJob(data);
      }
      await loadJobs();
    } catch (err) {
      setError(err.response?.data?.message || 'Save failed');
    }
  };

  const handleDelete = async (id) => {
    setError('');
    try {
      await deleteJob(id);
      if (editingJob?._id === id) setEditingJob(null);
      await loadJobs();
    } catch (err) {
      setError(err.response?.data?.message || 'Delete failed');
    }
  };

  return (
    <main className="container">
      <header className="header">
        <h1>JobTrack</h1>
        <p>Track applications, interviews, and outcomes in one place.</p>
      </header>

      <StatsBar jobs={allJobs} />

      <section className="controls">
        <input
          type="search"
          placeholder="Search company or role..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="filters">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              className={statusFilter === f ? 'active' : ''}
              onClick={() => setStatusFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>
      </section>

      {error && <p className="error-banner">{error}</p>}

      <section className="layout">
        <JobForm
          editingJob={editingJob}
          onSubmit={handleSubmit}
          onCancel={() => setEditingJob(null)}
        />
        {loading ? (
          <p className="empty-state">Loading applications...</p>
        ) : (
          <JobList
            jobs={jobs}
            onEdit={(job) => setEditingJob(job)}
            onDelete={handleDelete}
          />
        )}
      </section>
    </main>
  );
}
