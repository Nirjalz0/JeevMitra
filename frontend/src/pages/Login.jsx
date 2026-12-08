import { useState } from 'react';
import '../styles/Login.css';

import {
  Link,
  Navigate,
  useLocation,
  useNavigate
} from 'react-router-dom';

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

  const notice = location.state?.notice;

  if (user) {
    const routes = {
      admin: '/admin',
      public: '/dashboard',
      rescuer: '/rescuer',
      shelter: '/shelter',
    };

    return (
      <Navigate
        to={routes[user.role] || '/dashboard'}
        replace
      />
    );
  }

  function handleChange(event) {
    const { name, value } = event.target;

    setForm(prev => ({
      ...prev,
      [name]: value,
    }));

    setError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError('');

    if (!form.username.trim() || !form.password) {
      setError('Please enter your username and password.');
      return;
    }

    setBusy(true);

    try {

      const loggedInUser = await login(
        form.username.trim(),
        form.password
      );

      const roleRoutes = {
        admin: '/admin',
        public: '/dashboard',
        rescuer: '/rescuer',
        shelter: '/shelter',
      };

      navigate(
        roleRoutes[loggedInUser.role] || '/dashboard',
        { replace: true }
      );

    } catch (err) {

      setError(
        err.status === 401
          ? 'Invalid username or password.'
          : parseError(err).general || 'Login failed.'
      );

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

        {notice && (
          <div className="alert alert-success">
            {notice}
          </div>
        )}

        {error && (
          <div className="alert alert-error">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>

          <label htmlFor="username">
            Username
          </label>

          <input
            id="username"
            name="username"
            type="text"
            placeholder="Enter your username"
            value={form.username}
            onChange={handleChange}
            disabled={busy}
          />

          <label htmlFor="password">
            Password
          </label>

          <input
            id="password"
            name="password"
            type="password"
            placeholder="Enter your password"
            value={form.password}
            onChange={handleChange}
            disabled={busy}
          />

          <button type="submit" disabled={busy}>
            {busy ? 'Logging in...' : 'Log in'}
          </button>

        </form>

        <p className="forgot-password">
          <Link to="/forgot-password">
            Forgot Password?
          </Link>
        </p>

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