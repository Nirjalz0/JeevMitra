import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getProfile, updateProfile, parseError } from '../api.js';
import '../styles/Profile.css';

export default function Profile() {

  const [form, setForm] = useState({
    username: '',
    email: '',
    phone: '',
  });

  const [role, setRole] = useState('');
  const [verified, setVerified] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    loadProfile();
  }, []);

  async function loadProfile() {
    try {
      const data = await getProfile();

      setForm({
        username: data.username || '',
        email: data.email || '',
        phone: data.phone || '',
      });

      setRole(data.role);
      setVerified(data.is_verified);

    } catch (err) {
      setError(parseError(err).general || 'Unable to load profile.');
    } finally {
      setLoading(false);
    }
  }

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

    if (!form.username.trim() || !form.email.trim()) {
      setError('Username and email are required.');
      return;
    }

    setSaving(true);

    try {
      const updated = await updateProfile(form);

      setForm({
        username: updated.username,
        email: updated.email,
        phone: updated.phone || '',
      });

      setMessage('Profile updated successfully!');

    } catch (err) {
      const parsed = parseError(err);

      setError(
        parsed.fields.username ||
        parsed.fields.email ||
        parsed.general ||
        'Profile update failed.'
      );

    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <div className="profile-loading">Loading profile...</div>;
  }

  return (

    <div className="profile-page">

      <div className="profile-card">

        <div className="profile-icon">👤</div>

        <h1>My Profile</h1>

        <p>Manage your JeevMitra account information.</p>

        {message && (
          <div className="profile-success">{message}</div>
        )}

        {error && (
          <div className="profile-error">{error}</div>
        )}

        <form onSubmit={handleSubmit}>

          <label>Username</label>

          <input
            type="text"
            name="username"
            value={form.username}
            onChange={handleChange}
          />

          <label>Email Address</label>

          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
          />

          <label>Phone Number</label>

          <input
            type="text"
            name="phone"
            value={form.phone}
            onChange={handleChange}
          />

          <label>User Role</label>

          <input
            type="text"
            value={role}
            disabled
          />

          <label>Verification Status</label>

          <input
            type="text"
            value={verified ? 'Verified' : 'Not Verified'}
            disabled
          />

          <button type="submit" disabled={saving}>
            {saving ? 'Saving...' : 'Save Changes'}
          </button>

        </form>

        <Link to="/dashboard">Back to Dashboard</Link>

      </div>

    </div>
  );
}