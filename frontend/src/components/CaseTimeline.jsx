import '../styles/CaseTimeline.css';

export default function CaseTimeline({ timeline = [] }) {

  if (!timeline.length) {
    return (
      <div className="timeline-empty">
        No rescue updates yet.
      </div>
    );
  }

  return (
    <div className="case-timeline">

      {timeline.map((item, index) => (

        <div className="timeline-item" key={item.id || index}>

          <div className="timeline-marker"></div>

          <div className="timeline-content">

            <h3>
              {item.status?.replaceAll('_', ' ')}
            </h3>

            <p>{item.description || item.note || 'Status updated.'}</p>

            <span>
              {item.updated_by_username || item.updated_by || 'System'}
            </span>

            <small>
              {item.created_at
                ? new Date(item.created_at).toLocaleString()
                : ''}
            </small>

          </div>

        </div>

      ))}

    </div>
  );
}