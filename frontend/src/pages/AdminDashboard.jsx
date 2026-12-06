import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { useAuth } from '../AuthContext.jsx';

import {
  getAdminDashboard,
  toggleAdminUserStatus,
  updateAdminUser,
  parseError,
} from '../api.js';

import '../styles/AdminDashboard.css';

export default function AdminDashboard() {

  const { user, logout } = useAuth();

  const navigate = useNavigate();

  const [data, setData] = useState({
    stats: {},
    users: [],
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

async function fetchDashboard() {
  try {
    setLoading(true);
    setError('');

    const result = await getAdminDashboard();

    if (
      !result ||
      !result.stats ||
      !Array.isArray(result.users)
    ) {
      throw new Error('Invalid dashboard response from server.');
    }

    setData(result);

  } catch (err) {
    setError(
      parseError(err).general ||
      err.message ||
      'Unable to load dashboard.'
    );
  } finally {
    setLoading(false);
  }
}

  useEffect(() => {

    fetchDashboard();

  }, []);

  async function handleToggle(id) {

    try {

      await toggleAdminUserStatus(id);

      await fetchDashboard();

    } catch (err) {

      alert(parseError(err).general);

    }
  }

  async function handleEdit(selectedUser) {

    const username = window.prompt(
      'Enter new username:',
      selectedUser.username
    );

    if (username === null) return;

    const email = window.prompt(
      'Enter new email:',
      selectedUser.email
    );

    if (email === null) return;

    const phone = window.prompt(
      'Enter phone number:',
      selectedUser.phone || ''
    );

    if (phone === null) return;

    const role = window.prompt(
      'Enter role: public, rescuer, shelter, admin',
      selectedUser.role
    );

    if (role === null) return;

    try {

      await updateAdminUser(selectedUser.id, {
        username,
        email,
        phone,
        role,
      });

      alert('User updated successfully.');

      await fetchDashboard();

    } catch (err) {

      alert(parseError(err).general);

    }
  }

  async function handleLogout() {

    await logout();

    navigate('/login', { replace: true });

  }

 if (loading) {
  return <h2>Loading Admin Dashboard...</h2>;
}

if (error) {
  return (
    <main className="admin-layout">
      <div className="admin-panel">
        <h2>Unable to load Admin Dashboard</h2>

        <p>{error}</p>

        <button onClick={fetchDashboard}>
          Try Again
        </button>
      </div>
    </main>
  );
}

  const stats = data?.stats || {};

  return (

    <main className="admin-layout">

      <aside className="admin-sidebar">

        <h1>🐾 Jeev Mitra</h1>

        <p>Administration Panel</p>

        <button onClick={fetchDashboard}>
          Dashboard
        </button>

        <button
          onClick={() => navigate('/profile')}
        >
          My Profile
        </button>

        <button
          onClick={() => navigate('/change-password')}
        >
          Change Password
        </button>

        <button onClick={handleLogout}>
          Logout
        </button>

      </aside>


      <section className="admin-main">

        <header>
          <h1>Welcome, {user.username}</h1>
          <p>Admin Dashboard</p>
        </header>

        {error && (
          <div className="alert alert-error">
            {error}
          </div>
        )}

        {/* Statistics */}

        <div className="stats-grid">

          <div className="stat-card">
            <h2>{stats.total_users ?? 0}</h2>
            <p>Total Users</p>
          </div>

          <div className="stat-card">
            <h2>{stats.total_public_users ?? 0}</h2>
            <p>Public Users</p>
          </div>

          <div className="stat-card">
            <h2>{stats.total_rescuers ?? 0}</h2>
            <p>Rescuers</p>
          </div>

          <div className="stat-card">
            <h2>{stats.total_shelters ?? 0}</h2>
            <p>Shelters</p>
          </div>

          <div className="stat-card">
            <h2>{stats.pending_verifications ?? 0}</h2>
            <p>Pending Verifications</p>
          </div>

          <div className="stat-card">
            <h2>{stats.inactive_users ?? 0}</h2>
            <p>Inactive Users</p>
          </div>

        </div>


        {/* Manage Users */}

        <section className="admin-panel">

          <h2>👥 Manage Users</h2>

          <div className="table-container">

            <table>

              <thead>

                <tr>
                  <th>Username</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>

              </thead>

              <tbody>

               {(data?.users || []).map((item) => (

                  <tr key={item.id}>

                    <td>{item.username}</td>

                    <td>{item.email}</td>

                    <td>{item.phone || '-'}</td>

                    <td>{item.role}</td>

                    <td>
                      {item.is_active ? 'Active' : 'Inactive'}
                    </td>

                    <td>

                      {!item.is_superuser && (
                        <>
                          <button
                            onClick={() => handleEdit(item)}
                          >
                            Edit
                          </button>

                          <button
                            onClick={() => handleToggle(item.id)}
                          >
                            {item.is_active
                              ? 'Deactivate'
                              : 'Activate'}
                          </button>
                        </>
                      )}

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        </section>

      </section>

    </main>

  );
}