import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { parseError, registerUser } from '../api.js';
import { useAuth } from '../AuthContext.jsx';

const ROLE_OPTIONS = [
  { value: 'public', label: 'Public user (report animals in need)' },
  { value: 'rescuer', label: 'Rescuer (accept and handle cases)' },
  { value: 'shelter', label: 'Shelter (list animals for adoption)' },
];

const EMPTY_FORM = {
  username: '',
  email: '',
  phone: '',
  role: 'public',
  password: '',
  confirmPassword: '',
};

export default function Register() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/dashboard" replace />;

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  // Checks done in the browser before anything is sent to the server
  function validate() {
    const errors = {};
    if (!form.username.trim()) errors.username = 'Username is required.';
    if (!form.email.trim()) errors.email = 'Email is required.';
    else if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) {
      errors.email = 'Enter a valid email address.';
    }
    if (!form.password) errors.password = 'Password is required.';
    else if (form.password.length < 8) {
      errors.password = 'Password must be at least 8 characters.';
    }
    if (form.confirmPassword !== form.password) {
      errors.confirmPassword = 'Passwords do not match.';
    }
    return errors;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    const errors = validate();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setBusy(true);
    try {
      await registerUser({
        username: form.username.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        role: form.role,
        password: form.password,
      });

      const needsApproval = form.role !== 'public';
      navigate('/login', {
        replace: true,
        state: {
          notice: needsApproval
            ? 'Account created. You can log in now, but an admin must verify your account before you can use rescuer or shelter features.'
            : 'Account created. You can log in now.',
        },
      });
    } catch (err) {
      // Show the server's messages (for example "username already exists")
      const parsed = parseError(err);
      setFieldErrors(parsed.fields);
      setError(
        parsed.general ||
          (Object.keys(parsed.fields).length ? 'Please fix the errors below.' : '')
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="page">
      <section className="card">
        <h1 className="brand">Jeev Mitra</h1>
        <p className="subtitle">Create your account</p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <label htmlFor="username">Username</label>
          <input
            id="username"
            name="username"
            type="text"
            autoComplete="username"
            value={form.username}
            onChange={handleChange}
          />
          {fieldErrors.username && <p className="field-error">{fieldErrors.username}</p>}

          <label htmlFor="email">Email</label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={handleChange}
          />
          {fieldErrors.email && <p className="field-error">{fieldErrors.email}</p>}

          <label htmlFor="phone">Phone (optional)</label>
          <input
            id="phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            value={form.phone}
            onChange={handleChange}
          />
          {fieldErrors.phone && <p className="field-error">{fieldErrors.phone}</p>}

          <label htmlFor="role">I am a</label>
          <select id="role" name="role" value={form.role} onChange={handleChange}>
            {ROLE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          {form.role !== 'public' && (
            <p className="hint">This account must be verified by an admin before use.</p>
          )}
          {fieldErrors.role && <p className="field-error">{fieldErrors.role}</p>}

          <label htmlFor="password">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            value={form.password}
            onChange={handleChange}
          />
          {fieldErrors.password && <p className="field-error">{fieldErrors.password}</p>}

          <label htmlFor="confirmPassword">Confirm password</label>
          <input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            value={form.confirmPassword}
            onChange={handleChange}
          />
          {fieldErrors.confirmPassword && (
            <p className="field-error">{fieldErrors.confirmPassword}</p>
          )}

          <button type="submit" disabled={busy}>
            {busy ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        <p className="switch-text">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </section>
    </main>
  );
}
