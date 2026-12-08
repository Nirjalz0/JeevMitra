import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  getCases,
  createCase,
  parseError
} from '../api.js';

import { useAuth } from '../AuthContext.jsx';
import '../styles/PublicDashboard.css';

export default function PublicDashboard() {

  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    animal_type: '',
    location: '',
    description: '',
    urgency: 'medium',
    photo: null
  });

  async function loadCases() {
    try {
      setLoading(true);
      setError('');

      const result = await getCases();

      const data = Array.isArray(result)
        ? result
        : result.results || [];

      setCases(data.filter(
        item => item.reported_by === user.id ||
        item.reported_by?.id === user.id
      ));

    } catch (err) {
      setError(parseError(err).general);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCases();
  }, []);

  function handleChange(e) {
    const { name, value, files } = e.target;

    setForm(prev => ({
      ...prev,
      [name]: files ? files[0] : value
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();

    setError('');
    setSuccess('');

    if (
      !form.animal_type.trim() ||
      !form.location.trim() ||
      !form.description.trim()
    ) {
      setError('Please complete all required fields.');
      return;
    }

    const data = new FormData();

    data.append('animal_type', form.animal_type);
    data.append('location', form.location);
    data.append('description', form.description);
    data.append('urgency', form.urgency);

    if (form.photo) {
      data.append('photo', form.photo);
    }

    try {
      setSubmitting(true);

      await createCase(data);

      setSuccess('Rescue case reported successfully!');

      setForm({
        animal_type: '',
        location: '',
        description: '',
        urgency: 'medium',
        photo: null
      });

      e.target.reset();

      await loadCases();

    } catch (err) {
      setError(parseError(err).general);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleLogout() {
    await logout();
    navigate('/login', { replace: true });
  }

  const activeCases = cases.filter(
    item => !['resolved', 'rejected'].includes(item.status)
  );

  const resolvedCases = cases.filter(
    item => item.status === 'resolved'
  );

  return (
    <main className="public-dashboard">

      {/* HEADER */}

      <header className="public-header">

        <div>
          <h1>🐾 Jeev Mitra</h1>
          <p>Welcome back, {user.username}!</p>
        </div>

        <nav>
          <Link to="/profile">My Profile</Link>
          <Link to="/change-password">Change Password</Link>

          <button onClick={handleLogout}>
            Logout
          </button>
        </nav>

      </header>

      {/* INTRODUCTION */}

      <section className="public-welcome">

        <h2>Every Animal Deserves Care ❤️</h2>

        <p>
          Report animals in need of help and make a difference
          in their lives. Our rescue team is here to help.
        </p>

      </section>

      {/* STATISTICS */}

      <section className="public-stats">

        <div className="public-stat-card">
          <h2>{cases.length}</h2>
          <p>Total Reports</p>
        </div>

        <div className="public-stat-card">
          <h2>{activeCases.length}</h2>
          <p>Active Reports</p>
        </div>

        <div className="public-stat-card">
          <h2>{resolvedCases.length}</h2>
          <p>Resolved Cases</p>
        </div>

      </section>

      {/* REPORT FORM */}

      <section className="report-section">

        <h2>🐶 Report an Animal in Need</h2>

        <p>
          Provide details about the animal so rescuers
          can reach the location and provide assistance.
        </p>

        {error && (
          <div className="public-error">{error}</div>
        )}

        {success && (
          <div className="public-success">{success}</div>
        )}

        <form onSubmit={handleSubmit}>

          <label>Animal Type *</label>

          <input
            type="text"
            name="animal_type"
            placeholder="e.g. Dog, Cat, Cow"
            value={form.animal_type}
            onChange={handleChange}
            required
          />

          <label>Location *</label>

          <input
            type="text"
            name="location"
            placeholder="Enter animal location"
            value={form.location}
            onChange={handleChange}
            required
          />

          <label>Description *</label>

          <textarea
            name="description"
            placeholder="Describe the animal's condition..."
            value={form.description}
            onChange={handleChange}
            required
          />

          <label>Urgency Level</label>

          <select
            name="urgency"
            value={form.urgency}
            onChange={handleChange}
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="emergency">Emergency</option>
          </select>

          <label>Upload Animal Photo</label>

          <input
            type="file"
            name="photo"
            accept="image/*"
            onChange={handleChange}
          />

          <button
            type="submit"
            disabled={submitting}
          >
            {submitting
              ? 'Submitting Report...'
              : 'Submit Rescue Report'}
          </button>

        </form>

      </section>

      {/* MY REPORTED CASES */}

      <section className="my-reports">

        <div className="reports-heading">
          <div>
            <h2>My Reported Cases</h2>
            <p>Track the progress of your reported animals.</p>
          </div>

          <button onClick={loadCases}>
            Refresh
          </button>
        </div>

        {loading ? (

          <p>Loading your reports...</p>

        ) : cases.length === 0 ? (

          <div className="empty-reports">
            <h3>No Reports Yet 🐾</h3>
            <p>
              Your reported rescue cases will appear here.
            </p>
          </div>

        ) : (

          <div className="public-case-grid">

            {cases.map(item => (

              <article
                className="public-case-card"
                key={item.id}
              >

                {item.photo && (
                  <img
                    src={item.photo}
                    alt={item.animal_type}
                  />
                )}

                <div className="case-content">

                  <h3>{item.animal_type}</h3>

                  <p>
                    <strong>Location:</strong> {item.location}
                  </p>

                  <p>
                    <strong>Urgency:</strong> {item.urgency}
                  </p>

                  <p>
                    <strong>Status:</strong>
                    <span className={`status ${item.status}`}>
                      {item.status.replace('_', ' ')}
                    </span>
                  </p>

                  <p className="case-description">
                    {item.description}
                  </p>

                  <Link
                    to={`/cases/${item.id}`}
                    className="view-case-button"
                  >
                    View Case Details
                  </Link>

                </div>

              </article>

            ))}

          </div>

        )}

      </section>

      {/* FOOTER */}

      <footer className="public-footer">
        <p>
          © 2026 Jeev Mitra | Together for Animal Welfare 🐾
        </p>
      </footer>

    </main>
  );
}