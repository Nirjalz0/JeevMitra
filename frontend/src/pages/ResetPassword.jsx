
import { useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { confirmPasswordReset, parseError } from '../api.js';

export default function ResetPassword() {

  const { uid, token } = useParams();
  const navigate = useNavigate();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();

    setError('');
    setMessage('');

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (password.length < 8) {
      setError('Password must contain at least 8 characters.');
      return;
    }

    setLoading(true);

    try {
      const response = await confirmPasswordReset({
        uid,
        token,
        new_password: password,
      });

      setMessage(response.detail);

      setTimeout(() => {
        navigate('/login');
      }, 2000);

    } catch (err) {
      const parsed = parseError(err);

      setError(
        parsed.general ||
        parsed.fields.new_password ||
        'Invalid or expired reset link.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="page">

      <section className="card">

        <h1 className="brand">Jeev Mitra</h1>

        <p className="subtitle">Reset Your Password</p>

        {message && (
          <div className="alert alert-success">{message}</div>
        )}

        {error && (
          <div className="alert alert-error">{error}</div>
        )}

        <form onSubmit={handleSubmit}>

          <label>New Password</label>

          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter new password"
            required
          />

          <label>Confirm New Password</label>

          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Confirm new password"
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? 'Resetting...' : 'Reset Password'}
          </button>

        </form>

        <p className="switch-text">
          <Link to="/login">Back to Login</Link>
        </p>

      </section>

    </main>
  );
}