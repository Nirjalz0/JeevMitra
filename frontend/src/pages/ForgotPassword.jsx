import { useState } from 'react';
import { Link } from 'react-router-dom';
import { requestPasswordReset, parseError } from '../api.js';

export default function ForgotPassword() {

  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();

    setMessage('');
    setError('');

    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }

    setLoading(true);

    try {
      const response = await requestPasswordReset(email.trim());
      setMessage(response.detail);

    } catch (err) {
      setError(
        parseError(err).general || 'Unable to send reset email.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="page">
      <section className="card">

        <h1 className="brand">Jeev Mitra</h1>

        <p className="subtitle">Forgot your password?</p>

        <p>Enter your registered email address to receive a password reset link.</p>

        {message && (
          <div className="alert alert-success">{message}</div>
        )}

        {error && (
          <div className="alert alert-error">{error}</div>
        )}

        <form onSubmit={handleSubmit}>

          <label>Email Address</label>

          <input
            type="email"
            placeholder="Enter your registered email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? 'Sending...' : 'Send Reset Link'}
          </button>

        </form>

        <p className="switch-text">
          Remember your password? <Link to="/login">Login</Link>
        </p>

      </section>
    </main>
  );
}