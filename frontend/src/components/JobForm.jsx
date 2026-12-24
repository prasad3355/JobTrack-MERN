import { useEffect, useRef, useState } from 'react';

const STATUSES = ['Applied', 'Interview', 'Selected', 'Rejected'];
const PRIORITIES = ['Low', 'Medium', 'High'];
const MAX_COMPANY_LEN = 100;
const MAX_ROLE_LEN = 120;
const MAX_NOTES_LEN = 500;

const getTodayInputValue = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const toDateInputValue = (value) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().slice(0, 10);
};

const isValidHttpUrl = (value) => {
  if (!value) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

const createEmptyForm = () => ({
  company: '',
  role: '',
  status: 'Applied',
  priority: 'Medium',
  location: '',
  jobUrl: '',
  appliedDate: getTodayInputValue(),
  interviewDate: '',
  notes: '',
});

export default function JobForm({ editingJob, onSubmit, onCancel, isSubmitting = false }) {
  const [form, setForm] = useState(createEmptyForm);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const submitLockRef = useRef(false);

  const busy = isSubmitting || submitting;

  useEffect(() => {
    setFieldErrors({});
    if (editingJob) {
      setForm({
        company: editingJob.company || '',
        role: editingJob.role || '',
        status: editingJob.status || 'Applied',
        priority: editingJob.priority || 'Medium',
        location: editingJob.location || '',
        jobUrl: editingJob.jobUrl || '',
        appliedDate: toDateInputValue(editingJob.appliedDate) || getTodayInputValue(),
        interviewDate: toDateInputValue(editingJob.interviewDate),
        notes: editingJob.notes || '',
      });
    } else {
      setForm(createEmptyForm());
    }
  }, [editingJob]);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const validate = () => {
    const errors = {};
    const company = form.company.trim();
    const role = form.role.trim();
    const jobUrl = form.jobUrl.trim();

    if (!company) {
      errors.company = 'Company name is required.';
    } else if (company.length > MAX_COMPANY_LEN) {
      errors.company = `Company name cannot exceed ${MAX_COMPANY_LEN} characters.`;
    }

    if (!role) {
      errors.role = 'Role title is required.';
    } else if (role.length > MAX_ROLE_LEN) {
      errors.role = `Role title cannot exceed ${MAX_ROLE_LEN} characters.`;
    }

    if (jobUrl && !isValidHttpUrl(jobUrl)) {
      errors.jobUrl = 'Please enter a valid URL starting with http:// or https://';
    }

    if (form.notes.length > MAX_NOTES_LEN) {
      errors.notes = `Notes cannot exceed ${MAX_NOTES_LEN} characters.`;
    }

    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitLockRef.current || busy) return;

    const errors = validate();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    submitLockRef.current = true;
    setFieldErrors({});
    setSubmitting(true);

    const payload = {
      company: form.company.trim(),
      role: form.role.trim(),
      status: form.status,
      priority: form.priority,
      location: form.location.trim(),
      jobUrl: form.jobUrl.trim(),
      appliedDate: form.appliedDate || getTodayInputValue(),
      interviewDate: form.interviewDate || null,
      notes: form.notes.trim(),
    };

    try {
      const result = await onSubmit(payload);
      if (!editingJob && result !== false) {
        setForm(createEmptyForm());
      }
    } finally {
      submitLockRef.current = false;
      setSubmitting(false);
    }
  };

  const notesLength = form.notes.length;
  const notesNearLimit = notesLength >= 450;

  return (
    <form className={`job-form${editingJob ? ' job-form--editing' : ''}`} onSubmit={handleSubmit} noValidate>
      <div className="job-form__header">
        <h3>{editingJob ? 'Edit Application' : 'Add Job Application'}</h3>
        {editingJob && <span className="edit-indicator">Editing</span>}
      </div>

      {editingJob && (
        <p className="job-form__edit-note">
          Updating <strong>{editingJob.company}</strong> — {editingJob.role}
        </p>
      )}

      <div className="form-field">
        <label htmlFor="job-company">Company *</label>
        <input
          id="job-company"
          type="text"
          placeholder="e.g. Frigga Cloud Labs"
          value={form.company}
          maxLength={MAX_COMPANY_LEN}
          onChange={(e) => handleChange('company', e.target.value)}
          aria-invalid={Boolean(fieldErrors.company)}
          disabled={busy}
        />
        {fieldErrors.company && <span className="field-error">{fieldErrors.company}</span>}
      </div>

      <div className="form-field">
        <label htmlFor="job-role">Role *</label>
        <input
          id="job-role"
          type="text"
          placeholder="e.g. Software Developer Intern"
          value={form.role}
          maxLength={MAX_ROLE_LEN}
          onChange={(e) => handleChange('role', e.target.value)}
          aria-invalid={Boolean(fieldErrors.role)}
          disabled={busy}
        />
        {fieldErrors.role && <span className="field-error">{fieldErrors.role}</span>}
      </div>

      <div className="form-row">
        <div className="form-field">
          <label htmlFor="job-status">Status</label>
          <select
            id="job-status"
            value={form.status}
            onChange={(e) => handleChange('status', e.target.value)}
            disabled={busy}
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="job-priority">Priority</label>
          <select
            id="job-priority"
            value={form.priority}
            onChange={(e) => handleChange('priority', e.target.value)}
            disabled={busy}
          >
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="form-field">
        <label htmlFor="job-location">Location</label>
        <input
          id="job-location"
          type="text"
          placeholder="e.g. Remote, Bengaluru"
          value={form.location}
          onChange={(e) => handleChange('location', e.target.value)}
          disabled={busy}
        />
      </div>

      <div className="form-field">
        <label htmlFor="job-url">Job URL</label>
        <input
          id="job-url"
          type="url"
          placeholder="https://company.com/careers/role"
          value={form.jobUrl}
          onChange={(e) => handleChange('jobUrl', e.target.value)}
          aria-invalid={Boolean(fieldErrors.jobUrl)}
          disabled={busy}
        />
        {fieldErrors.jobUrl && <span className="field-error">{fieldErrors.jobUrl}</span>}
      </div>

      <div className="form-row">
        <div className="form-field">
          <label htmlFor="job-applied-date">Applied Date</label>
          <input
            id="job-applied-date"
            type="date"
            value={form.appliedDate}
            onChange={(e) => handleChange('appliedDate', e.target.value)}
            disabled={busy}
          />
        </div>

        <div className="form-field">
          <label htmlFor="job-interview-date">Interview Date</label>
          <input
            id="job-interview-date"
            type="date"
            value={form.interviewDate}
            onChange={(e) => handleChange('interviewDate', e.target.value)}
            disabled={busy}
          />
        </div>
      </div>

      <div className="form-field">
        <div className="form-label-row">
          <label htmlFor="job-notes">Notes</label>
          <span className={`char-count${notesNearLimit ? ' char-count--warn' : ''}`}>
            {notesLength}/{MAX_NOTES_LEN}
          </span>
        </div>
        <textarea
          id="job-notes"
          rows={3}
          placeholder="Referral, key requirements, interview prep notes..."
          value={form.notes}
          maxLength={MAX_NOTES_LEN}
          onChange={(e) => handleChange('notes', e.target.value)}
          aria-invalid={Boolean(fieldErrors.notes)}
          disabled={busy}
        />
        {fieldErrors.notes && <span className="field-error">{fieldErrors.notes}</span>}
      </div>

      <div className="form-actions">
        <button type="submit" disabled={busy}>
          {busy
            ? editingJob
              ? 'Updating...'
              : 'Adding...'
            : editingJob
            ? 'Update Application'
            : 'Add Job'}
        </button>
        {editingJob && (
          <button type="button" onClick={onCancel} disabled={busy}>
            Cancel Edit
          </button>
        )}
      </div>
    </form>
  );
}
