import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import AuthLayout from './AuthLayout';
import FormField from '../components/FormField';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../services/api';
import { validateLogin } from '../utils/validators';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const found = validateLogin(form);
    setErrors(found);
    if (Object.keys(found).length) return;
    setBusy(true);
    try {
      await login(form);
      toast.success('Logged in');
      navigate('/dashboard');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally { setBusy(false); }
  };

  return (
    <AuthLayout title="Log in" subtitle="Welcome back. Pick up where you left off."
      footer={<>New to ApplyTrack? <Link to="/register">Create an account</Link></>}>
      <form onSubmit={submit} className="stack" noValidate>
        <FormField label="Email" error={errors.email}>
          <input type="email" name="email" value={form.email} onChange={change} autoComplete="email" className={errors.email ? 'invalid' : ''} />
        </FormField>
        <FormField label="Password" error={errors.password}>
          <input type="password" name="password" value={form.password} onChange={change} autoComplete="current-password" className={errors.password ? 'invalid' : ''} />
        </FormField>
        <button className="btn btn-primary btn-block" disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</button>
      </form>
    </AuthLayout>
  );
}
