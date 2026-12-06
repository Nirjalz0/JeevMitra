import { useState } from 'react';
import { Link } from 'react-router-dom';
import { changePassword, parseError } from '../api.js';
import '../styles/ChangePassword.css';

export default function ChangePassword() {

  const [form, setForm] = useState({
    old_password: '',
    new_password: '',
    confirm_password: '',
  });

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();

    setMessage('');
    setError('');

    if (
      !form.old_password ||
      !form.new_password ||
      !form.confirm_password
    ) {
      setError('Please fill in all fields.');
      return;
    }

    if (form.new_password !== form.confirm_password) {
      setError('New passwords do not match.');
      return;
    }

    if (form.new_password.length < 8) {
      setError('Password must contain at least 8 characters.');
      return;
    }

    setLoading(true);

    try {
      const response = await changePassword({
        old_password: form.old_password,
        new_password: form.new_password,
      });

      setMessage(response.detail);

      setForm({
        old_password: '',
        new_password: '',
        confirm_password: '',
      });

    } catch (err) {
      const parsed = parseError(err);
      setError(parsed.general || parsed.fields.old_password ||
        parsed.fields.new_password || 'Unable to change password.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="password-page">

      <div className="password-card">

        <h1>🔐 Change Password</h1>

        <p>Keep your JeevMitra account secure.</p>

        {message && (
          <div className="success-message">{message}</div>
        )}

        {error && (
          <div className="error-message">{error}</div>
        )}

        <form onSubmit={handleSubmit}>

          <label>Current Password</label>

          <input
            type="password"
            name="old_password"
            value={form.old_password}
            onChange={handleChange}
            placeholder="Enter current password"
          />

          <label>New Password</label>

          <input
            type="password"
            name="new_password"
            value={form.new_password}
            onChange={handleChange}
            placeholder="Enter new password"
          />

          <label>Confirm New Password</label>

          <input
            type="password"
            name="confirm_password"
            value={form.confirm_password}
            onChange={handleChange}
            placeholder="Confirm new password"
          />

          <button type="submit" disabled={loading}>
            {loading ? 'Updating...' : 'Change Password'}
          </button>

        </form>

        <Link to="/dashboard">Back to Dashboard</Link>

      </div>

    </div>
  );
}