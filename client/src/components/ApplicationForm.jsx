import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import FormField from './FormField';
import { JOB_TYPES, STATUSES } from '../utils/constants';
import { toInputDate } from '../utils/format';
import { validateApplication } from '../utils/validators';

const EMPTY = {
  companyName: '', jobRole: '', jobDescription: '', jobType: 'Full-time', location: '', salary: '',
  applicationDate: toInputDate(new Date()), status: 'Applied', jobUrl: '', notes: '',
};

// Shared by the Add and Edit pages. "initial" pre-fills the form when editing.
export default function ApplicationForm({ initial, onSubmit, submitLabel }) {
  const navigate = useNavigate();
  const [form, setForm] = useState(() => ({ ...EMPTY, ...initial, applicationDate: toInputDate(initial?.applicationDate) || EMPTY.applicationDate }));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const found = validateApplication(form);
    setErrors(found);
    if (Object.keys(found).length) return;
    setSaving(true);
    try { await onSubmit(form); } finally { setSaving(false); }
  };

  const input = (name, props = {}) => (
    <input name={name} value={form[name] ?? ''} onChange={change} className={errors[name] ? 'invalid' : ''} {...props} />
  );

  return (
    <form className="card form-grid" onSubmit={submit} noValidate>
      <FormField label="Company name *" error={errors.companyName}>{input('companyName', { placeholder: 'e.g. Frigga Cloud Labs' })}</FormField>
      <FormField label="Job role *" error={errors.jobRole}>{input('jobRole', { placeholder: 'e.g. Software Developer Intern' })}</FormField>
      <FormField label="Job type">
        <select name="jobType" value={form.jobType} onChange={change}>{JOB_TYPES.map((t) => <option key={t}>{t}</option>)}</select>
      </FormField>
      <FormField label="Status">
        <select name="status" value={form.status} onChange={change}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
      </FormField>
      <FormField label="Location">{input('location', { placeholder: 'City or Remote' })}</FormField>
      <FormField label="Salary">{input('salary', { placeholder: 'e.g. ₹25,000 / month' })}</FormField>
      <FormField label="Application date">{input('applicationDate', { type: 'date' })}</FormField>
      <FormField label="Job posting URL" error={errors.jobUrl}>{input('jobUrl', { type: 'url', placeholder: 'https://…' })}</FormField>
      <FormField label="Job description" full>
        <textarea name="jobDescription" rows={4} value={form.jobDescription ?? ''} onChange={change} placeholder="Paste the key responsibilities and requirements" />
      </FormField>
      <FormField label="Notes" full>
        <textarea name="notes" rows={3} value={form.notes ?? ''} onChange={change} placeholder="Referral, recruiter name, follow-up dates…" />
      </FormField>
      <div className="form-actions field-full">
        <button type="button" className="btn btn-ghost" onClick={() => navigate(-1)}>Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : submitLabel}</button>
      </div>
    </form>
  );
}
