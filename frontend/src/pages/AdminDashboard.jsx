import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/AdminDashboard.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

export default function AdminDashboard() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('Dashboard');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [data, setData] = useState({
    stats: {},
    recent_reports: [],
    pending_rescuers: [],
    pending_shelters: [],
    adoptions: [],
    users: [],
  });

  const accessToken = localStorage.getItem('jm_access');

  // Check admin authentication
  useEffect(() => {
    const savedUser = localStorage.getItem('jm_user');

    if (!accessToken || !savedUser) {
      navigate('/login');
      return;
    }

    try {
      const user = JSON.parse(savedUser);

      if (user.role !== 'admin') {
        navigate('/dashboard');
        return;
      }
    } catch {
      navigate('/login');
      return;
    }

    fetchDashboard();
  }, []);

  // Fetch dashboard data
  async function fetchDashboard() {
    try {
      setLoading(true);
      setError('');

     const response = await fetch(`${API_URL}/api/admin/dashboard/`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Unable to load dashboard (${response.status}).`);
      }

      const result = await response.json();

      setData({
        stats: result.stats || {},
        recent_reports: result.recent_reports || [],
        pending_rescuers: result.pending_rescuers || [],
        pending_shelters: result.pending_shelters || [],
        adoptions: result.adoptions || [],
        users: result.users || [],
      });

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  // Perform admin actions
  async function performAction(url, method = 'PATCH') {
    try {
      const response = await fetch(`${API_URL}${url}`, {
        method,
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Action failed. Please try again.');
      }

      alert('Action completed successfully!');
      fetchDashboard();

    } catch (err) {
      alert(err.message);
    }
  }

  // Logout
  function handleLogout() {
    localStorage.removeItem('jm_access');
    localStorage.removeItem('jm_refresh');
    localStorage.removeItem('jm_user');

    navigate('/login', { replace: true });
  }

  const menuItems = [
    { name: 'Dashboard', icon: '🏠' },
    { name: 'Manage Users', icon: '👥' },
    { name: 'Rescue Reports', icon: '🚑' },
    { name: 'Verify Rescuers', icon: '🛡️' },
    { name: 'Verify Shelters', icon: '🏡' },
    { name: 'Adoption Listings', icon: '🐾' },
  ];

  const stats = [
    {
      title: 'Total Users',
      value: data.stats.total_users ?? 0,
      icon: '👥',
      color: 'green',
    },
    {
      title: 'Total Rescuers',
      value: data.stats.total_rescuers ?? 0,
      icon: '🛡️',
      color: 'blue',
    },
    {
      title: 'Total Shelters',
      value: data.stats.total_shelters ?? 0,
      icon: '🏠',
      color: 'purple',
    },
    {
      title: 'Pending Verifications',
      value: data.stats.pending_verifications ?? 0,
      icon: '⏳',
      color: 'orange',
    },
    {
      title: 'Rescue Reports',
      value: data.stats.total_reports ?? 0,
      icon: '🚑',
      color: 'mint',
    },
    {
      title: 'Pending Cases',
      value: data.stats.pending_cases ?? 0,
      icon: '📋',
      color: 'pink',
    },
  ];

  function renderTable() {
    switch (activeTab) {

      case 'Manage Users':
        return (
          <section className="admin-panel">
            <h2>👥 Manage Users</h2>

            <table>
              <thead>
                <tr>
                  <th>Username</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {data.users.map((user) => (
                  <tr key={user.id}>
                    <td>{user.username}</td>
                    <td>{user.email}</td>
                    <td>{user.role}</td>
                    <td>{user.is_active ? 'Active' : 'Inactive'}</td>
                    <td>
                      <button
                        className="action-btn"
                        onClick={() =>
                          performAction(
                            `/admin/users/${user.id}/toggle-status/`
                          )
                        }
                      >
                        {user.is_active ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        );

      case 'Rescue Reports':
        return (
          <section className="admin-panel">
            <h2>🚑 Rescue Reports</h2>

            <table>
              <thead>
                <tr>
                  <th>Animal</th>
                  <th>Location</th>
                  <th>Description</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {data.recent_reports.map((report) => (
                  <tr key={report.id}>
                    <td>{report.animal_type}</td>
                    <td>{report.location}</td>
                    <td>{report.description}</td>
                    <td>{report.status}</td>
                    <td>
                      <button
                        className="delete-btn"
                        onClick={() => {
                          if (window.confirm('Delete this report?')) {
                            performAction(
                              `/admin/reports/${report.id}/`,
                              'DELETE'
                            );
                          }
                        }}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        );

      case 'Verify Rescuers':
        return (
          <section className="admin-panel">
            <h2>🛡️ Rescuer Verification Requests</h2>

            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Location</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {data.pending_rescuers.map((rescuer) => (
                  <tr key={rescuer.id}>
                    <td>{rescuer.username}</td>
                    <td>{rescuer.email}</td>
                    <td>{rescuer.location}</td>
                    <td>
                      <button
                        className="approve-btn"
                        onClick={() =>
                          performAction(
                            `/admin/rescuers/${rescuer.id}/approve/`
                          )
                        }
                      >
                        Approve
                      </button>

                      <button
                        className="delete-btn"
                        onClick={() =>
                          performAction(
                            `/admin/rescuers/${rescuer.id}/reject/`
                          )
                        }
                      >
                        Reject
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        );

      case 'Verify Shelters':
        return (
          <section className="admin-panel">
            <h2>🏡 Shelter Verification Requests</h2>

            <table>
              <thead>
                <tr>
                  <th>Shelter Name</th>
                  <th>Email</th>
                  <th>Location</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {data.pending_shelters.map((shelter) => (
                  <tr key={shelter.id}>
                    <td>{shelter.username}</td>
                    <td>{shelter.email}</td>
                    <td>{shelter.location}</td>
                    <td>
                      <button
                        className="approve-btn"
                        onClick={() =>
                          performAction(
                            `/admin/shelters/${shelter.id}/approve/`
                          )
                        }
                      >
                        Approve
                      </button>

                      <button
                        className="delete-btn"
                        onClick={() =>
                          performAction(
                            `/admin/shelters/${shelter.id}/reject/`
                          )
                        }
                      >
                        Reject
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        );

      case 'Adoption Listings':
        return (
          <section className="admin-panel">
            <h2>🐾 Adoption Listings</h2>

            <table>
              <thead>
                <tr>
                  <th>Animal</th>
                  <th>Name</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {data.adoptions.map((animal) => (
                  <tr key={animal.id}>
                    <td>{animal.animal_type}</td>
                    <td>{animal.name}</td>
                    <td>{animal.status}</td>
                    <td>
                      <button
                        className="delete-btn"
                        onClick={() => {
                          if (window.confirm('Remove this listing?')) {
                            performAction(
                              `/admin/adoptions/${animal.id}/`,
                              'DELETE'
                            );
                          }
                        }}
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        );

      default:
        return (
          <>
            <section className="stats-grid">
              {stats.map((item) => (
                <div className={`stat-card ${item.color}`} key={item.title}>
                  <div className="stat-icon">{item.icon}</div>
                  <h2>{item.value}</h2>
                  <p>{item.title}</p>
                </div>
              ))}
            </section>

            <div className="dashboard-grid">

              <section className="admin-panel">
                <h2>🐾 Recent Rescue Reports</h2>

                <table>
                  <thead>
                    <tr>
                      <th>Animal</th>
                      <th>Location</th>
                      <th>Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {data.recent_reports.slice(0, 5).map((report) => (
                      <tr key={report.id}>
                        <td>{report.animal_type}</td>
                        <td>{report.location}</td>
                        <td>
                          <span className="status-badge">
                            {report.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>

              <section className="admin-panel">
                <h2>🛡️ Pending Rescuer Verification</h2>

                {data.pending_rescuers.slice(0, 5).map((rescuer) => (
                  <div className="request-item" key={rescuer.id}>
                    <span>{rescuer.username}</span>

                    <button
                      className="approve-btn"
                      onClick={() =>
                        performAction(
                          `/admin/rescuers/${rescuer.id}/approve/`
                        )
                      }
                    >
                      Approve
                    </button>
                  </div>
                ))}
              </section>

              <section className="admin-panel">
                <h2>🐶 Adoption Listings</h2>

                {data.adoptions.slice(0, 5).map((animal) => (
                  <div className="request-item" key={animal.id}>
                    <span>{animal.name}</span>
                    <span className="status-badge">
                      {animal.status}
                    </span>
                  </div>
                ))}
              </section>

              <section className="admin-panel quick-actions">
                <h2>⚡ Quick Actions</h2>

                <button onClick={() => setActiveTab('Manage Users')}>
                  Manage Users
                </button>

                <button onClick={() => setActiveTab('Rescue Reports')}>
                  View Reports
                </button>

                <button onClick={() => setActiveTab('Verify Rescuers')}>
                  Verify Rescuers
                </button>

                <button onClick={() => setActiveTab('Verify Shelters')}>
                  Verify Shelters
                </button>
              </section>

            </div>
          </>
        );
    }
  }

  if (loading) {
    return <div className="loading-screen">Loading JeevMitra Dashboard...</div>;
  }

  return (
    <div className="admin-layout">

      {/* Sidebar */}
      <aside className="admin-sidebar">

        <div className="sidebar-brand">
          <h1>🐾 Jeev Mitra</h1>
          <p>Rescue • Care • Adopt</p>
        </div>

        <nav>
          {menuItems.map((item) => (
            <button
              key={item.name}
              className={activeTab === item.name ? 'active' : ''}
              onClick={() => setActiveTab(item.name)}
            >
              <span>{item.icon}</span>
              {item.name}
            </button>
          ))}
        </nav>

        <button className="logout-btn" onClick={handleLogout}>
          ↪ Logout
        </button>

      </aside>

      {/* Main Content */}
      <main className="admin-main">

        <header className="admin-header">
          <div>
            <h2>{activeTab}</h2>
            <p>JeevMitra Administration Panel</p>
          </div>

          <div className="admin-profile">
            <span>👤</span>
            <strong>Admin</strong>
          </div>
        </header>

        {error && (
          <div className="dashboard-error">
            {error}
            <button onClick={fetchDashboard}>Retry</button>
          </div>
        )}

        {!error && renderTable()}

        <footer className="admin-footer">
          💚 Together, we can give every animal a better tomorrow.
        </footer>

      </main>
    </div>
  );
}