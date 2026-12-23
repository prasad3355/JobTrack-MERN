import { useEffect, useState } from 'react';

const STATUSES = ['Applied', 'Interview', 'Selected', 'Rejected'];
const emptyForm = { company: '', role: '', status: 'Applied', location: '', notes: '' };

export default function JobForm({ editingJob, onSubmit, onCancel }) {
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');

  useEffect(() => {
    if (editingJob) {
      setForm({
        company: editingJob.company || '',
        role: editingJob.role || '',
        status: editingJob.status || 'Applied',
        location: editingJob.location || '',
        notes: editingJob.notes || '',
      });
    } else {
      setForm(emptyForm);
    }
  }, [editingJob]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.company.trim() || !form.role.trim()) {
      setError('Company and role are required.');
      return;
    }
    setError('');
    await onSubmit(form);
    if (!editingJob) setForm(emptyForm);
  };

  return (
    <form className="job-form" onSubmit={handleSubmit}>
      <h3>{editingJob ? 'Edit Application' : 'Add Job Application'}</h3>
      {error && <p className="error-text">{error}</p>}
      <input
        placeholder="Company *"
        value={form.company}
        onChange={(e) => setForm({ ...form, company: e.target.value })}
      />
      <input
        placeholder="Role *"
        value={form.role}
        onChange={(e) => setForm({ ...form, role: e.target.value })}
      />
      <select
        value={form.status}
        onChange={(e) => setForm({ ...form, status: e.target.value })}
      >
        {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
      </select>
      <input
        placeholder="Location"
        value={form.location}
        onChange={(e) => setForm({ ...form, location: e.target.value })}
      />
      <input
        placeholder="Notes"
        value={form.notes}
        onChange={(e) => setForm({ ...form, notes: e.target.value })}
      />
      <div className="form-actions">
        <button type="submit">{editingJob ? 'Update' : 'Add Job'}</button>
        {editingJob && <button type="button" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}
