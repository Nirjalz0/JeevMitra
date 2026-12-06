import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  getCases,
  acceptCase,
  updateCaseStatus,
  parseError,
} from '../api.js';

import { useAuth } from '../AuthContext.jsx';

import '../styles/RescuerDashboard.css';

export default function RescuerDashboard() {

  const { user } = useAuth();

  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');


  async function handleStatusUpdate(id, status) {

  const note = window.prompt(
    'Enter rescue progress update:'
  );

  if (note === null) return;

  try {

    await updateCaseStatus(id, {
      status,
      note,
    });

    alert('Rescue status updated successfully!');

    await loadCases();

  } catch (err) {

    alert(parseError(err).general);

  }
}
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

  async function handleAccept(id) {

    try {

      await acceptCase(id);

      alert('Rescue case accepted successfully!');

      loadCases();

    } catch (err) {

      alert(parseError(err).general);

    }

  }

  const availableCases = cases.filter(
    item => item.status === 'reported' ||
            item.status === 'pending'
  );
  const navigate = useNavigate();

  const myCases = cases.filter(
  item => Number(item.assigned_rescuer) === Number(user.id)
);
<section className="rescuer-section">

  <h2>My Assigned Rescues</h2>

  {myCases.length === 0 ? (

    <p>You haven't accepted any rescue cases yet.</p>

  ) : (

    <div className="rescuer-grid">

      {myCases.map(item => (

        <article className="rescue-card" key={item.id}>

          <h3>{item.animal_type}</h3>

          <p>Location: {item.location}</p>

          <p>Status: {item.status}</p>

          {item.status === 'accepted' && (

            <button
              onClick={() =>
                handleStatusUpdate(item.id, 'in_progress')
              }
            >
              Start Rescue
            </button>

          )}

          {item.status === 'in_progress' && (

            <button
              onClick={() =>
                handleStatusUpdate(item.id, 'resolved')
              }
            >
              Mark as Resolved
            </button>

          )}

          <button
            onClick={() => navigate(`/cases/${item.id}`)}
          >
            View Details
          </button>

        </article>

      ))}

    </div>

  )}

</section>

  if (loading) {
    return <h2>Loading Rescuer Dashboard...</h2>;
  }

  return (

    <main className="rescuer-dashboard">

      <header className="rescuer-header">

        <div>
          <h1>🐾 Rescuer Dashboard</h1>

          <p>
            Welcome back, {user.username}
          </p>
        </div>

        <button onClick={loadCases}>
          Refresh
        </button>

      </header>

      {error && (
        <div className="rescuer-error">
          {error}
        </div>
      )}

      <section className="rescuer-stats">

        <div className="rescuer-stat">
          <h2>{cases.length}</h2>
          <p>Total Cases</p>
        </div>

        <div className="rescuer-stat">
          <h2>{availableCases.length}</h2>
          <p>Available Cases</p>
        </div>

        <div className="rescuer-stat">
          <h2>{myCases.length}</h2>
          <p>My Rescues</p>
        </div>

      </section>

      <section className="rescuer-section">

        <h2>Available Rescue Cases</h2>

        {availableCases.length === 0 ? (

          <p>No available rescue cases.</p>

        ) : (

          <div className="rescuer-grid">

            {availableCases.map(item => (

              <article
                className="rescue-card"
                key={item.id}
              >

                {item.photo && (

                  <img
                    src={item.photo}
                    alt="Animal needing rescue"
                  />

                )}

                <div className="rescue-card-content">

                  <h3>{item.animal_type}</h3>

                  <p>
                    <strong>Location:</strong>
                    {' '}{item.location}
                  </p>

                  <p>
                    <strong>Urgency:</strong>
                    {' '}{item.urgency}
                  </p>

                  <p>
                    {item.description}
                  </p>

                  <span className="case-status">
                    {item.status}
                  </span>

                  <button
                    onClick={() => handleAccept(item.id)}
                  >
                    Accept Rescue
                  </button>

                </div>

              </article>

            ))}

          </div>

        )}

      </section>

    </main>

  );

}