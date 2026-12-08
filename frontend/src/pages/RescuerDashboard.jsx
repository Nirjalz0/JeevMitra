import { useEffect, useMemo, useState } from 'react';

import {
  getCases,
  acceptCase,
  updateCaseStatus,
  parseError,
} from '../api.js';

import { useAuth } from '../AuthContext.jsx';
import { useNavigate } from 'react-router-dom';

import { Link } from 'react-router-dom';

import '../styles/RescuerDashboard.css';


export default function RescuerDashboard() {
const { user, logout } = useAuth();
const navigate = useNavigate();

async function handleLogout() {
  await logout();
  navigate('/login', { replace: true });
}

  const [cases, setCases] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState('');

  const [search, setSearch] = useState('');

  const [urgency, setUrgency] = useState('all');

  const [activeTab, setActiveTab] = useState('available');

  const [processing, setProcessing] = useState(null);


  // Load rescue cases
  async function loadCases() {

    try {

      setLoading(true);
      setError('');

      const result = await getCases();

      setCases(
        Array.isArray(result)
          ? result
          : result.results || []
      );

    } catch (err) {

      setError(parseError(err).general);

    } finally {

      setLoading(false);

    }

  }


  useEffect(() => {

    loadCases();

  }, []);


  // Case categories
  const availableCases = cases.filter(
    item => item.status === 'pending'
  );

  const myCases = cases.filter(
    item =>
      Number(item.assigned_rescuer) === Number(user.id) ||
      Number(item.assigned_rescuer?.id) === Number(user.id)
  );

  const completedCases = myCases.filter(
    item => item.status === 'resolved'
  );


  // Search and urgency filtering
  const displayedCases = useMemo(() => {

    let result =
      activeTab === 'available'
        ? availableCases
        : activeTab === 'mycases'
          ? myCases
          : completedCases;

    if (search.trim()) {

      const query = search.toLowerCase();

      result = result.filter(item =>

        item.animal_type?.toLowerCase().includes(query) ||

        item.location?.toLowerCase().includes(query) ||

        item.description?.toLowerCase().includes(query)

      );

    }

    if (urgency !== 'all') {

      result = result.filter(
        item => item.urgency === urgency
      );

    }

    return result;

  }, [cases, activeTab, search, urgency]);


  // Accept case
  async function handleAccept(id) {

    if (!window.confirm(
      'Are you sure you want to accept this rescue case?'
    )) return;

    try {

      setProcessing(id);

      await acceptCase(id);

      alert('Rescue case accepted successfully!');

      await loadCases();

    } catch (err) {

      alert(parseError(err).general);

    } finally {

      setProcessing(null);

    }

  }


  // Update status
  async function handleStatusUpdate(id, newStatus) {

    const note = window.prompt(
      'Enter an update note (optional):'
    );

    if (note === null) return;

    try {

      setProcessing(id);

      await updateCaseStatus(id, {
        status: newStatus,
        note,
      });

      alert('Case status updated successfully!');

      await loadCases();

    } catch (err) {

      alert(parseError(err).general);

    } finally {

      setProcessing(null);

    }

  }


  // Urgency styling
  function urgencyClass(value) {

    return `urgency-${value}`;

  }


  if (!user.is_verified) {

    return (

      <main className="rescuer-dashboard">

        <div className="verification-card">

          <h1>🐾 Rescuer Verification Pending</h1>

          <p>
            Hello, {user.username}!
          </p>

          <p>
            Your rescuer account is waiting for
            administrator verification.
          </p>

          <p>
            You will be able to accept rescue cases
            after your account has been verified.
          </p>

        </div>

      </main>

    );

  }


  return (

    <main className="rescuer-dashboard">

      {/* HEADER */}
<header className="rescuer-header">

  <div>
    <h1>🐾 Rescuer Dashboard</h1>
    <p>Welcome back, {user.username}</p>
  </div>

  <div className="rescuer-header-actions">

    <button onClick={loadCases} className="refresh-btn">
      🔄 Refresh
    </button>

    <button onClick={handleLogout} className="rescuer-logout-btn">
      🚪 Logout
    </button>

  </div>

</header>


      {/* ERROR */}

      {error && (

        <div className="rescuer-error">

          {error}

          <button onClick={loadCases}>
            Retry
          </button>

        </div>

      )}


      {/* STATISTICS */}

      <section className="rescuer-stats">

        <div className="rescuer-stat-card">

          <span>📋</span>

          <h2>{cases.length}</h2>

          <p>Total Cases</p>

        </div>


        <div className="rescuer-stat-card">

          <span>🚨</span>

          <h2>{availableCases.length}</h2>

          <p>Available Cases</p>

        </div>


        <div className="rescuer-stat-card">

          <span>🐕</span>

          <h2>{myCases.length}</h2>

          <p>My Rescues</p>

        </div>


        <div className="rescuer-stat-card">

          <span>❤️</span>

          <h2>{completedCases.length}</h2>

          <p>Completed Rescues</p>

        </div>

      </section>


      {/* CASE MANAGEMENT */}

      <section className="rescuer-management">

        <div className="rescuer-section-heading">

          <div>

            <h2>Rescue Management</h2>

            <p>
              Find and manage animal rescue requests.
            </p>

          </div>

        </div>


        {/* TABS */}

        <div className="rescuer-tabs">

          <button
            className={
              activeTab === 'available' ? 'active' : ''
            }
            onClick={() => setActiveTab('available')}
          >
            Available Cases ({availableCases.length})
          </button>


          <button
            className={
              activeTab === 'mycases' ? 'active' : ''
            }
            onClick={() => setActiveTab('mycases')}
          >
            My Rescues ({myCases.length})
          </button>


          <button
            className={
              activeTab === 'completed' ? 'active' : ''
            }
            onClick={() => setActiveTab('completed')}
          >
            Completed ({completedCases.length})
          </button>

        </div>


        {/* SEARCH */}

        <div className="rescuer-filters">

          <input
            type="text"
            placeholder="🔍 Search animal or location..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />


          <select
            value={urgency}
            onChange={e => setUrgency(e.target.value)}
          >

            <option value="all">
              All Urgency Levels
            </option>

            <option value="low">Low</option>

            <option value="medium">Medium</option>

            <option value="high">High</option>

            <option value="emergency">Emergency</option>

          </select>

        </div>


        {/* CASE LIST */}

        {loading ? (

          <div className="rescuer-empty">

            Loading rescue cases...

          </div>

        ) : displayedCases.length === 0 ? (

          <div className="rescuer-empty">

            <span>🐾</span>

            <h3>No Rescue Cases Found</h3>

            <p>
              There are currently no cases matching your search.
            </p>

          </div>

        ) : (

          <div className="rescuer-case-grid">

            {displayedCases.map(item => (

              <article
                className="rescuer-case-card"
                key={item.id}
              >

                {/* IMAGE */}

                <div className="case-image">

                  {item.photo ? (

                    <img
                      src={item.photo}
                      alt={item.animal_type}
                    />

                  ) : (

                    <div className="no-case-image">
                      🐾
                    </div>

                  )}

                  <span className={urgencyClass(item.urgency)}>

                    {item.urgency}

                  </span>

                </div>


                {/* CONTENT */}

                <div className="case-content">

                  <h3>{item.animal_type}</h3>

                  <p className="case-location">
                    📍 {item.location}
                  </p>

                  <p className="case-description">
                    {item.description}
                  </p>


                  <div className="case-information">

                    <span>
                      Status:
                    </span>

                    <strong>
                      {item.status.replace('_', ' ')}
                    </strong>

                  </div>


                  <div className="case-information">

                    <span>
                      Reported:
                    </span>

                    <strong>
                      {new Date(
                        item.created_at
                      ).toLocaleDateString()}
                    </strong>

                  </div>


                  {/* ACTIONS */}

                  <div className="case-actions">

                    <Link
                      to={`/cases/${item.id}`}
                      className="view-case-btn"
                    >
                      View Details
                    </Link>


                    {activeTab === 'available' && (

                      <button
                        className="accept-case-btn"
                        disabled={processing === item.id}
                        onClick={() => handleAccept(item.id)}
                      >

                        {processing === item.id
                          ? 'Processing...'
                          : 'Accept Rescue'}

                      </button>

                    )}


                    {activeTab === 'mycases' &&
                      item.status === 'accepted' && (

                        <button
                          className="progress-case-btn"
                          disabled={processing === item.id}
                          onClick={() =>
                            handleStatusUpdate(
                              item.id,
                              'in_progress'
                            )
                          }
                        >
                          Start Rescue
                        </button>

                      )}


                    {activeTab === 'mycases' &&
                      item.status === 'in_progress' && (

                        <button
                          className="complete-case-btn"
                          disabled={processing === item.id}
                          onClick={() =>
                            handleStatusUpdate(
                              item.id,
                              'resolved'
                            )
                          }
                        >
                          Complete Rescue
                        </button>

                      )}

                  </div>

                </div>

              </article>

            ))}

          </div>

        )}

      </section>

    </main>

  );

}