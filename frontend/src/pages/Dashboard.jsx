import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';

const ROLE_LABELS = {
  public: 'Public user',
  rescuer: 'Rescuer',
  shelter: 'Shelter',
  admin: 'Admin',
};

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const needsApproval =
    (user.role === 'rescuer' || user.role === 'shelter') &&
    !user.is_verified;

  async function handleLogout() {
    await logout();
    navigate('/login', { replace: true });
  }

  return (
    <main className="page">
      <section className="card">

        <h1 className="brand">Jeev Mitra</h1>

        <p className="subtitle">
          Welcome, {user.username}
        </p>

        <dl className="details">
          <dt>Role</dt>
          <dd>{ROLE_LABELS[user.role] || user.role}</dd>

          <dt>Status</dt>
          <dd>
            {user.is_verified
              ? 'Verified'
              : 'Waiting for verification'}
          </dd>
        </dl>

        {needsApproval && (
          <div className="alert alert-warning">
            Your account is waiting for admin verification.
            Some features stay locked until you are approved.
          </div>
        )}
{/* Rescuer Dashboard */}

{user.role === 'rescuer' && user.is_verified && (
  <Link to="/rescuer" className="action-button">
    🐾 Open Rescuer Dashboard
  </Link>
)}
        {/* Profile and Password Options */}
        <div className="dashboard-actions">

          <Link to="/profile" className="action-button">
            ✏️ View / Edit Profile
          </Link>

          <Link to="/change-password" className="action-button">
            🔐 Change Password
          </Link>

        </div>

        {/* Logout */}
        <button
          type="button"
          onClick={handleLogout}
          className="logout-button"
        >
          Log out
        </button>

      </section>
    </main>
  );
}