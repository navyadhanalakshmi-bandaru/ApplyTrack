import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import AuthLayout from './AuthLayout';
import FormField from '../components/FormField';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../services/api';
import { validateRegister } from '../utils/validators';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const found = validateRegister(form);
    setErrors(found);
    if (Object.keys(found).length) return;
    setBusy(true);
    try {
      const { name, email, password } = form; // confirmPassword is only checked on the client
      await register({ name, email, password });
      toast.success('Account created');
      navigate('/dashboard');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally { setBusy(false); }
  };

  const field = (name, label, type = 'text', auto) => (
    <FormField label={label} error={errors[name]}>
      <input type={type} name={name} value={form[name]} onChange={change} autoComplete={auto} className={errors[name] ? 'invalid' : ''} />
    </FormField>
  );

  return (
    <AuthLayout title="Create your account" subtitle="It takes less than a minute."
      footer={<>Already registered? <Link to="/login">Log in</Link></>}>
      <form onSubmit={submit} className="stack" noValidate>
        {field('name', 'Full name', 'text', 'name')}
        {field('email', 'Email', 'email', 'email')}
        {field('password', 'Password', 'password', 'new-password')}
        {field('confirmPassword', 'Confirm password', 'password', 'new-password')}
        <button className="btn btn-primary btn-block" disabled={busy}>{busy ? 'Creating account…' : 'Create account'}</button>
      </form>
    </AuthLayout>
  );
}
