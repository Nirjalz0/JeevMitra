import { useEffect, useState } from 'react';

import { useParams, useNavigate } from 'react-router-dom';

import { getCaseDetails } from '../api.js';

import CaseTimeline from '../components/CaseTimeline.jsx';

import { useAuth } from '../AuthContext.jsx';

import '../styles/CaseDetails.css';

export default function CaseDetails() {

  const { id } = useParams();

  const navigate = useNavigate();

  const { user } = useAuth();

  const [caseData, setCaseData] = useState(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState('');

  useEffect(() => {

    async function loadCase() {

      try {

        setLoading(true);

        const result = await getCaseDetails(id);

        setCaseData(result);

      } catch (err) {

        setError(err.message || 'Unable to load case details.');

      } finally {

        setLoading(false);

      }

    }

    loadCase();

  }, [id]);

  if (loading) {
    return <div className="case-loading">Loading case details...</div>;
  }

  if (error) {
    return <div className="case-error">{error}</div>;
  }

  if (!caseData) {
    return <div>Case not found.</div>;
  }

  const photos = caseData.photos || [];

  const timeline = caseData.timeline || caseData.history || [];

  const imageUrl = (photo) =>
    typeof photo === 'string' ? photo : photo.image || photo.photo;

  return (

    <main className="case-details-page">

      <button
        className="back-button"
        onClick={() => navigate(-1)}
      >
        ← Back
      </button>

      <div className="case-details-container">

        <header className="case-header">

          <div>
            <h1>Animal Rescue Case</h1>

            <p>
              Case #{caseData.id}
            </p>
          </div>

          <span className={`case-status ${caseData.status}`}>
            {caseData.status?.replaceAll('_', ' ')}
          </span>

        </header>

        {/* Animal Photos */}

        <section className="case-section">

          <h2>Animal Photographs</h2>

          <div className="case-gallery">

            {photos.length > 0 ? (

              photos.map((photo, index) => (

                <img
                  key={photo.id || index}
                  src={imageUrl(photo)}
                  alt="Reported animal"
                />

              ))

            ) : (

              <p>No photographs uploaded.</p>

            )}

          </div>

        </section>

        {/* Case Information */}

        <section className="case-section">

          <h2>Case Information</h2>

          <div className="case-info-grid">

            <div>
              <strong>Location</strong>
              <p>{caseData.location || 'Not provided'}</p>
            </div>

            <div>
              <strong>Urgency</strong>
              <p>{caseData.urgency || 'Not specified'}</p>
            </div>

            <div>
              <strong>Reported By</strong>
              <p>{caseData.reported_by_username || 'User'}</p>
            </div>

            <div>
              <strong>Assigned Rescuer</strong>
              <p>
                {caseData.rescuer_username || 'Not assigned'}
              </p>
            </div>

          </div>

          <div className="case-description">

            <h3>Description</h3>

            <p>
              {caseData.description}
            </p>

          </div>

        </section>

        {/* Rescue Timeline */}

        <section className="case-section">

          <h2>Rescue Progress</h2>

          <CaseTimeline timeline={timeline} />

        </section>

      </div>

    </main>

  );
}