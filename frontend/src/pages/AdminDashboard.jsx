import { useEffect, useMemo, useState } from 'react';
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

 async function handleLogout() {
  await logout();
  navigate('/login', { replace: true });
}  

  const [data, setData] = useState({
    stats: {},
    users: [],
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const [activeTab, setActiveTab] = useState('overview');

  const [editingUser, setEditingUser] = useState(null);
  const [saving, setSaving] = useState(false);

  async function loadDashboard() {

    try {

      setLoading(true);
      setError('');

      const result = await getAdminDashboard();

      if (!result || !result.stats || !Array.isArray(result.users)) {
        throw new Error('Invalid dashboard response.');
      }

      setData(result);

    } catch (err) {

      setError(parseError(err).general || err.message);

    } finally {

      setLoading(false);

    }

  }

  useEffect(() => {
    loadDashboard();
  }, []);

  const stats = data.stats;

  const users = data.users;

  const pendingUsers = users.filter(
    user =>
      ['rescuer', 'shelter'].includes(user.role) &&
      !user.is_verified
  );

  const filteredUsers = useMemo(() => {

    return users.filter(user => {

      const matchesSearch =
        user.username?.toLowerCase().includes(search.toLowerCase()) ||
        user.email?.toLowerCase().includes(search.toLowerCase());

      const matchesRole =
        roleFilter === 'all' || user.role === roleFilter;

      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'active' && user.is_active) ||
        (statusFilter === 'inactive' && !user.is_active);

      const matchesPending =
        activeTab !== 'verification' ||
        (['rescuer', 'shelter'].includes(user.role) && !user.is_verified);

      return matchesSearch &&
        matchesRole &&
        matchesStatus &&
        matchesPending;

    });

  }, [users, search, roleFilter, statusFilter, activeTab]);

  async function handleToggleStatus(user) {

    const action = user.is_active ? 'deactivate' : 'activate';

    if (!window.confirm(
      `Are you sure you want to ${action} ${user.username}?`
    )) return;

    try {

      await toggleAdminUserStatus(user.id);

      await loadDashboard();

    } catch (err) {

      alert(parseError(err).general || 'Unable to update account.');

    }

  }

  async function handleEditSubmit(event) {

    event.preventDefault();

    try {

      setSaving(true);

      await updateAdminUser(editingUser.id, {
        username: editingUser.username,
        email: editingUser.email,
        phone: editingUser.phone,
        role: editingUser.role,
      });

      setEditingUser(null);

      await loadDashboard();

      alert('User updated successfully.');

    } catch (err) {

      alert(parseError(err).general || 'Unable to update user.');

    } finally {

      setSaving(false);

    }

  }

  if (loading) {

    return (
      <div className="admin-loading">
        <div className="admin-spinner"></div>
        <p>Loading Jeev Mitra Admin Panel...</p>
      </div>
    );

  }

  return (

    <div className="admin-layout">

      {/* SIDEBAR */}

      <aside className="admin-sidebar">

        <div className="admin-logo">
          <span>🐾</span>
          <div>
            <h2>Jeev Mitra</h2>
            <small>ADMIN PANEL</small>
          </div>
        </div>

        <p className="sidebar-heading">MAIN MENU</p>

        <button
          className={activeTab === 'overview' ? 'active' : ''}
          onClick={() => setActiveTab('overview')}
        >
          <span>▦</span> Overview
        </button>

        <button
          className={activeTab === 'users' ? 'active' : ''}
          onClick={() => setActiveTab('users')}
        >
          <span>👥</span> All Users
        </button>

        <button
          className={activeTab === 'verification' ? 'active' : ''}
          onClick={() => setActiveTab('verification')}
        >
          <span>✓</span> Verifications
          {pendingUsers.length > 0 && (
            <span className="notification-count">
              {pendingUsers.length}
            </span>
          )}
        </button>

        <div className="sidebar-bottom">

          <button onClick={loadDashboard}>
            ↻ Refresh Data
          </button>

          <div className="admin-profile">
            <div className="admin-avatar">A</div>
            <div>
              <strong>Administrator</strong>
              <small>System Manager</small>
            </div>
          </div>

        </div>

      </aside>

      {/* MAIN CONTENT */}

      <main className="admin-main">

        <header className="admin-topbar">
          <button
  type="button"
  className="admin-logout-btn"
  onClick={handleLogout}
>
  ↪ Logout
</button>

          <div>
            <h1>
              {activeTab === 'overview' && 'Dashboard Overview'}
              {activeTab === 'users' && 'User Management'}
              {activeTab === 'verification' && 'Account Verification'}
            </h1>

            <p>Manage your animal rescue platform.</p>
          </div>

          <button
            className="admin-refresh"
            onClick={loadDashboard}
          >
            ↻ Refresh
          </button>

        </header>

        {error && (
          <div className="admin-error">
            {error}
          </div>
        )}

        {/* OVERVIEW */}

        {activeTab === 'overview' && (

          <>

            <section className="admin-welcome">

              <div>
                <span>WELCOME BACK</span>
                <h2>Making a difference, one rescue at a time. 🐾</h2>
                <p>
                  Monitor users and manage your rescue community.
                </p>
              </div>

              <div className="welcome-icon">🐕</div>

            </section>

            <section className="admin-stats-grid">

              <StatCard
                icon="👥"
                label="Total Users"
                value={stats.total_users}
              />

              <StatCard
                icon="🙋"
                label="Public Users"
                value={stats.total_public_users}
              />

              <StatCard
                icon="🚑"
                label="Rescuers"
                value={stats.total_rescuers}
              />

              <StatCard
                icon="🏠"
                label="Shelters"
                value={stats.total_shelters}
              />

              <StatCard
                icon="⏳"
                label="Pending Approvals"
                value={stats.pending_verifications}
                warning
              />

              <StatCard
                icon="🟢"
                label="Active Users"
                value={stats.active_users}
              />

            </section>

            <section className="admin-overview-grid">

              <div className="admin-panel">

                <div className="panel-heading">
                  <h3>Recent Registered Users</h3>

                  <button onClick={() => setActiveTab('users')}>
                    View All →
                  </button>
                </div>

                {users.slice(0, 5).map(user => (

                  <div className="recent-user" key={user.id}>

                    <div className="user-avatar">
                      {user.username?.charAt(0).toUpperCase()}
                    </div>

                    <div className="recent-user-info">
                      <strong>{user.username}</strong>
                      <small>{user.email}</small>
                    </div>

                    <RoleBadge role={user.role} />

                  </div>

                ))}

                {users.length === 0 && (
                  <p>No users registered yet.</p>
                )}

              </div>

              <div className="admin-panel">

                <div className="panel-heading">
                  <h3>Verification Requests</h3>
                  <span>{pendingUsers.length} Pending</span>
                </div>

                {pendingUsers.slice(0, 5).map(user => (

                  <div className="pending-user" key={user.id}>

                    <div>
                      <strong>{user.username}</strong>
                      <small>{user.role}</small>
                    </div>

                    <span className="pending-label">
                      Pending
                    </span>

                  </div>

                ))}

                {pendingUsers.length === 0 && (
                  <p className="empty-message">
                    All accounts are verified!
                  </p>
                )}

                <button
                  className="view-verification"
                  onClick={() => setActiveTab('verification')}
                >
                  Manage Verifications →
                </button>

              </div>

            </section>

          </>

        )}

        {/* USERS AND VERIFICATION */}

        {(activeTab === 'users' || activeTab === 'verification') && (

          <section className="admin-panel user-management">

            <div className="panel-heading">
              <div>
                <h2>
                  {activeTab === 'users'
                    ? 'Registered Users'
                    : 'Pending Verification Requests'}
                </h2>

                <p>{filteredUsers.length} accounts found</p>
              </div>
            </div>

            <div className="user-filters">

              <input
                type="search"
                placeholder="Search username or email..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />

              {activeTab === 'users' && (

                <>
                  <select
                    value={roleFilter}
                    onChange={e => setRoleFilter(e.target.value)}
                  >
                    <option value="all">All Roles</option>
                    <option value="public">Public</option>
                    <option value="rescuer">Rescuer</option>
                    <option value="shelter">Shelter</option>
                    <option value="admin">Admin</option>
                  </select>

                  <select
                    value={statusFilter}
                    onChange={e => setStatusFilter(e.target.value)}
                  >
                    <option value="all">All Status</option>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </>

              )}

            </div>

            <div className="admin-table-wrapper">

              <table className="admin-table">

                <thead>
                  <tr>
                    <th>User</th>
                    <th>Role</th>
                    <th>Verification</th>
                    <th>Account</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>

                  {filteredUsers.map(user => (

                    <tr key={user.id}>

                      <td>
                        <strong>{user.username}</strong>
                        <small className="table-email">
                          {user.email}
                        </small>
                      </td>

                      <td>
                        <RoleBadge role={user.role} />
                      </td>

                      <td>
                        <span className={
                          user.is_verified
                            ? 'status-verified'
                            : 'status-pending'
                        }>
                          {user.is_verified ? 'Verified' : 'Pending'}
                        </span>
                      </td>

                      <td>
                        <span className={
                          user.is_active
                            ? 'status-verified'
                            : 'status-inactive'
                        }>
                          {user.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>

                      <td className="table-actions">

                        <button
                          className="edit-button"
                          onClick={() => setEditingUser({...user})}
                        >
                          Edit
                        </button>

                        <button
                          className={user.is_active
                            ? 'deactivate-button'
                            : 'activate-button'}
                          onClick={() => handleToggleStatus(user)}
                        >
                          {user.is_active ? 'Deactivate' : 'Activate'}
                        </button>

                      </td>

                    </tr>

                  ))}

                  {filteredUsers.length === 0 && (

                    <tr>
                      <td colSpan="5" className="empty-table">
                        No matching users found.
                      </td>
                    </tr>

                  )}

                </tbody>

              </table>

            </div>

          </section>

        )}

        <footer className="admin-footer">
          © 2026 Jeev Mitra | Animal Rescue Management System
        </footer>

      </main>

      {/* EDIT USER MODAL */}

      {editingUser && (

        <div className="admin-modal-overlay">

          <form
            className="admin-modal"
            onSubmit={handleEditSubmit}
          >

            <h2>Edit User</h2>

            <label>Username</label>

            <input
              required
              value={editingUser.username || ''}
              onChange={e => setEditingUser({
                ...editingUser,
                username: e.target.value
              })}
            />

            <label>Email</label>

            <input
              type="email"
              required
              value={editingUser.email || ''}
              onChange={e => setEditingUser({
                ...editingUser,
                email: e.target.value
              })}
            />

            <label>Phone</label>

            <input
              value={editingUser.phone || ''}
              onChange={e => setEditingUser({
                ...editingUser,
                phone: e.target.value
              })}
            />

            <label>Role</label>

            <select
              value={editingUser.role}
              onChange={e => setEditingUser({
                ...editingUser,
                role: e.target.value
              })}
            >
              <option value="public">Public</option>
              <option value="rescuer">Rescuer</option>
              <option value="shelter">Shelter</option>
              <option value="admin">Admin</option>
            </select>

            <div className="modal-actions">

              <button
                type="button"
                onClick={() => setEditingUser(null)}
              >
                Cancel
              </button>

              <button type="submit" disabled={saving}>
                {saving ? 'Saving...' : 'Save Changes'}
              </button>

            </div>

          </form>

        </div>

      )}

    </div>

  );

}


/* STATISTICS CARD */

function StatCard({ icon, label, value = 0, warning }) {

  return (

    <div className={`admin-stat-card ${warning ? 'warning-card' : ''}`}>

      <div className="stat-icon">{icon}</div>

      <div>
        <p>{label}</p>
        <h2>{value ?? 0}</h2>
      </div>

    </div>

  );

}


/* ROLE BADGE */

function RoleBadge({ role }) {

  return (

    <span className={`role-badge role-${role}`}>
      {role}
    </span>

  );

}