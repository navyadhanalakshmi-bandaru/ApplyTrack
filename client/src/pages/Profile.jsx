import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import toast from 'react-hot-toast';
import FormField from '../components/FormField';
import { useAuth } from '../context/AuthContext';
import { updateProfile } from '../services/authService';
import { getErrorMessage } from '../services/api';
import { formatDate } from '../utils/format';
import { isEmail } from '../utils/validators';

export default function Profile() {
  const { user, setUser, logout } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: user.name, email: user.email, currentPassword: '', password: '' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const found = {};
    if (!form.name.trim()) found.name = 'Name is required';
    if (!isEmail(form.email)) found.email = 'Enter a valid email address';
    if (form.password && form.password.length < 6) found.password = 'Use at least 6 characters';
    if (form.password && !form.currentPassword) found.currentPassword = 'Enter your current password to set a new one';
    setErrors(found);
    if (Object.keys(found).length) return;

    setBusy(true);
    try {
      const payload = { name: form.name, email: form.email };
      if (form.password) Object.assign(payload, { password: form.password, currentPassword: form.currentPassword });
      setUser(await updateProfile(payload));
      setForm({ ...form, currentPassword: '', password: '' });
      toast.success('Profile updated');
    } catch (err) { toast.error(getErrorMessage(err)); } finally { setBusy(false); }
  };

  return (
    <>
      <div className="page-head"><div><h1>Profile</h1><p className="muted">Member since {formatDate(user.createdAt)}</p></div>
        <button className="btn btn-ghost" onClick={() => { logout(); navigate('/login'); }}><LogOut size={16} /> Log out</button>
      </div>
      <form className="card form-grid" onSubmit={submit} noValidate>
        <FormField label="Full name" error={errors.name}><input name="name" value={form.name} onChange={change} className={errors.name ? 'invalid' : ''} /></FormField>
        <FormField label="Email" error={errors.email}><input name="email" type="email" value={form.email} onChange={change} className={errors.email ? 'invalid' : ''} /></FormField>
        <FormField label="Current password" error={errors.currentPassword} hint="Only needed to change your password">
          <input name="currentPassword" type="password" value={form.currentPassword} onChange={change} autoComplete="current-password" />
        </FormField>
        <FormField label="New password" error={errors.password} hint="Leave blank to keep the current one">
          <input name="password" type="password" value={form.password} onChange={change} autoComplete="new-password" />
        </FormField>
        <div className="form-actions field-full"><button className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save changes'}</button></div>
      </form>
    </>
  );
}
