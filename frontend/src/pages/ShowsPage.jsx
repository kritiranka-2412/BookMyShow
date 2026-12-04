import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { SHOWS, MOVIES } from '../services/api.js';

export default function ShowsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [movie, setMovie] = useState(null);
  const [shows, setShows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedDate, setSelectedDate] = useState(null);
  const city = localStorage.getItem('bms_city') || 'Mumbai';

  useEffect(() => {
    Promise.all([MOVIES.detail(id), SHOWS.byMovie(id, city)])
      .then(([m, s]) => {
        setMovie(m.data);
        setShows(s.data.shows);
        const dates = [...new Set(s.data.shows.map((sh) => sh.showDate))];
        setSelectedDate(dates[0] || null);
      })
      .catch((e) => setError(e.response?.data?.message || 'Could not load shows'))
      .finally(() => setLoading(false));
  }, [id, city]);

  if (loading) return <div className="page-loading">Loading shows...</div>;
  if (error) return <div className="empty-state"><div className="icon">🎟️</div><p>{error}</p></div>;

  const dates = [...new Set(shows.map((s) => s.showDate))];

  const grouped = {};
  for (const s of shows.filter((s) => s.showDate === selectedDate)) {
    const key = s.theatreName;
    (grouped[key] ||= []).push(s);
  }

  return (
    <div className="container mt-4">
      <div className="d-flex align-items-center gap-3 mb-2">
        <h4 className="fw-bold mb-0">{movie.title}</h4>
        <span className="text-muted small">in {city}</span>
        <Link to={`/movie/${id}`} className="ms-auto btn btn-sm btn-outline-secondary">← Movie details</Link>
      </div>

      <div className="d-flex gap-2 mb-4 mt-3 flex-wrap">
        {dates.map((d) => {
          const dt = new Date(d);
          const active = d === selectedDate;
          return (
            <button key={d} className={`btn rounded-3 px-3 ${active ? 'btn-bms-red' : 'btn-outline-secondary'}`}
              onClick={() => setSelectedDate(d)}>
              <div className="fw-bold">{dt.toLocaleDateString('en-IN', { day: 'numeric' })}</div>
              <div style={{ fontSize: '0.7rem' }}>{dt.toLocaleDateString('en-IN', { month: 'short' })}</div>
            </button>
          );
        })}
      </div>

      {Object.keys(grouped).length === 0 && (
        <div className="empty-state">
          <div className="icon">🎬</div>
          <p>No shows available for this date in {city}. Try another city or date.</p>
        </div>
      )}

      {Object.entries(grouped).map(([theatreName, list]) => (
        <div className="theatre-block" key={theatreName}>
          <div className="d-flex justify-content-between align-items-center mb-3">
            <div>
              <div className="fw-bold">{theatreName}</div>
              <div className="text-muted small">Screens: {[...new Set(list.map((s) => s.screenNumber))].join(', ')}</div>
            </div>
          </div>
          <div className="d-flex flex-wrap gap-2">
            {list.map((s) => (
              <button key={s.id} className="showtime-pill"
                onClick={() => navigate(`/show/${s.id}/seats`)}>
                {s.showTime.slice(0, 5)} <span className="text-muted small">₹{Number(s.ticketPrice)}</span>
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
