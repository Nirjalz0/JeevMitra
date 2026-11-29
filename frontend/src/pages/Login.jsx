import { useState } from 'react';
import './Login.css';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { parseError } from '../api.js';
import { useAuth } from '../AuthContext.jsx';

export default function Login() {
  const { user, login } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({
    username: '',
    password: '',
  });

  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // Success message from registration page
  const notice = location.state?.notice;

  // Redirect user to the previous page or dashboard
  const requestedPath = location.state?.from?.pathname;

  const redirectTo =
    requestedPath &&
    requestedPath !== '/login' &&
    requestedPath !== '/register'
      ? requestedPath
      : '/dashboard';

  // If already logged in, redirect to dashboard
  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  // Handle input changes
  function handleChange(event) {
    const { name, value } = event.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError('');
  }

  // Handle login submission
  async function handleSubmit(event) {
    event.preventDefault();

    setError('');

    // Validate inputs
    if (!form.username.trim() || !form.password) {
      setError('Please enter both username and password.');
      return;
    }

    try {
      setBusy(true);

      // Call login function from AuthContext
      await login(form.username.trim(), form.password);

      // Redirect after successful login
      navigate(redirectTo, { replace: true });

    } catch (err) {
      console.error('Login error:', err);

      if (err.status === 401) {
        setError('Invalid username or password.');
      } else if (err.status === 400) {
        setError('Please check your username and password.');
      } else {
        setError(
          parseError(err).general ||
          'Something went wrong. Please try again.'
        );
      }

    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="page">

      <section className="card">

        <h1 className="brand">Jeev Mitra</h1>

        <p className="subtitle">
          Welcome back! Log in to your account.
        </p>

        {/* Registration success message */}
        {notice && (
          <div className="alert alert-success">
            {notice}
          </div>
        )}

        {/* Login error message */}
        {error && (
          <div className="alert alert-error">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>

          {/* Username */}
          <label htmlFor="username">
            Username
          </label>

          <input
            id="username"
            name="username"
            type="text"
            placeholder="Enter your username"
            autoComplete="username"
            value={form.username}
            onChange={handleChange}
            disabled={busy}
          />

          {/* Password */}
          <label htmlFor="password">
            Password
          </label>

          <input
            id="password"
            name="password"
            type="password"
            placeholder="Enter your password"
            autoComplete="current-password"
            value={form.password}
            onChange={handleChange}
            disabled={busy}
          />

          {/* Login Button */}
          <button
            type="submit"
            disabled={busy}
          >
            {busy ? 'Logging in...' : 'Log in'}
          </button>

        </form>

        {/* Registration link */}
        <p className="switch-text">
          Don't have an account?{' '}
          <Link to="/register">
            Create an account
          </Link>
        </p>

      </section>

    </main>
  );
}