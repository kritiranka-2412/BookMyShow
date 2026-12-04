import { useEffect, useState } from 'react';
import { EVENTS } from '../services/api.js';
import EventCard from '../components/EventCard.jsx';

export default function Events() {
  const [events, setEvents] = useState(null);
  const [category, setCategory] = useState('');
  const city = localStorage.getItem('bms_city') || 'Mumbai';

  useEffect(() => {
    setEvents(null);
    EVENTS.all({ city, category: category || undefined })
      .then((r) => setEvents(r.data))
      .catch(() => setEvents([]));
  }, [city, category]);

  const categories = ['CONCERT', 'PLAY', 'SPORT', 'STANDUP', 'FESTIVAL'];

  return (
    <div className="container mt-4">
      <h5 className="fw-bold mb-3">Live Events in {city}</h5>
      <div className="d-flex gap-2 mb-4 flex-wrap">
        <button className={`btn btn-sm rounded-pill ${!category ? 'btn-bms-red' : 'btn-outline-danger'}`}
          onClick={() => setCategory('')}>All</button>
        {categories.map((c) => (
          <button key={c} className={`btn btn-sm rounded-pill ${category === c ? 'btn-bms-red' : 'btn-outline-danger'}`}
            onClick={() => setCategory(c)}>{c}</button>
        ))}
      </div>

      {!events ? <div className="page-loading">Loading events...</div>
        : events.length === 0 ? (
          <div className="empty-state"><div className="icon">🎪</div>
            <p>No events found{category ? ` in ${category}` : ''}. Try another city.</p></div>
        ) : (
          <div className="event-grid">
            {events.map((e) => <EventCard key={e.id} event={e} />)}
          </div>
        )}
    </div>
  );
}
