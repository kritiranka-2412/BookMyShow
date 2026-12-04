import { useEffect, useState, useMemo } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { SHOWS, BOOKINGS } from '../services/api.js';

const MAX_SEATS = 10;

export default function SeatSelection() {
  const { showId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [seats, setSeats] = useState([]);
  const [selected, setSelected] = useState([]); // showSeat ids
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    Promise.all([SHOWS.seats(showId)])
      .then(([res]) => {
        setSeats(res.data.seats);
      })
      .catch((e) => setError(e.response?.data?.message || 'Could not load seats'))
      .finally(() => setLoading(false));
  }, [showId]);

  const byRow = useMemo(() => {
    const rows = {};
    for (const s of seats) (rows[s.row] ||= []).push(s);
    return rows;
  }, [seats]);

  const selectedSeats = seats.filter((s) => selected.includes(s.showSeatId));
  const total = selectedSeats.reduce((sum, s) => sum + Number(s.price), 0);

  const toggleSeat = (seat) => {
    if (seat.status !== 'AVAILABLE') return;
    setSelected((prev) =>
      prev.includes(seat.showSeatId)
        ? prev.filter((id) => id !== seat.showSeatId)
        : prev.length >= MAX_SEATS ? prev : [...prev, seat.showSeatId]
    );
  };

  const proceed = async () => {
    if (selected.length === 0) return;
    setSubmitting(true); setError('');
    try {
      const res = await BOOKINGS.create(showId, selected);
      navigate(`/pay/${res.data.bookingId}`, {
        state: { booking: res.data, seats: selectedSeats },
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Could not hold seats. Someone may have taken them; refresh and retry.');
      try {
        const r = await SHOWS.seats(showId);
        setSeats(r.data.seats);
        setSelected([]);
      } catch {}
    } finally { setSubmitting(false); }
  };

  if (loading) return <div className="page-loading">Loading seat map...</div>;

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
        <h5 className="fw-bold mb-0">Select your seats</h5>
        <span className="text-muted small">Screen map · max {MAX_SEATS} tickets</span>
      </div>

      {error && <div className="alert alert-warning py-2">{error}</div>}

      <div className="row g-4">
        <div className="col-lg-8">
          <div className="summary-box">
            <div className="d-flex flex-wrap gap-3 mb-3">
              <span className="legend-item"><span className="legend-swatch" style={{ background: '#b9bec7' }} /> Silver</span>
              <span className="legend-item"><span className="legend-swatch" style={{ background: '#e8b931' }} /> Gold</span>
              <span className="legend-item"><span className="legend-swatch" style={{ background: '#7d8de8' }} /> Platinum</span>
              <span className="legend-item"><span className="legend-swatch" style={{ background: 'var(--bms-red)' }} /> Selected</span>
              <span className="legend-item"><span className="legend-swatch" style={{ background: '#4a4a55' }} /> Booked/Held</span>
            </div>
            <div className="screen-label">SCREEN THIS WAY</div>
            <div className="d-flex flex-column align-items-center overflow-auto">
              {Object.keys(byRow).sort().map((row) => (
                <div className="seat-map-row" key={row}>
                  <span className="row-label">{row}</span>
                  {byRow[row].map((s) => {
                    const isSelected = selected.includes(s.showSeatId);
                    const cls = [
                      'seat', s.category.toLowerCase(),
                      s.status.toLowerCase(), isSelected ? 'selected' : '',
                    ].join(' ');
                    return (
                      <button key={s.showSeatId} className={cls}
                        title={`${row}${s.number} · ${s.category} · ₹${s.price} · ${s.status}`}
                        disabled={s.status !== 'AVAILABLE'}
                        onClick={() => toggleSeat(s)}>
                        {s.number}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="col-lg-4">
          <div className="summary-box sticky-top" style={{ top: 90 }}>
            <h6 className="fw-bold mb-3">Booking summary</h6>
            <div className="price-line"><span>Seats</span>
              <span className="fw-semibold">
                {selectedSeats.length ? selectedSeats.map((s) => `${s.row}${s.number}`).join(', ') : '—'}
              </span>
            </div>
            <div className="price-line"><span>Tickets</span><span className="fw-semibold">{selectedSeats.length}</span></div>
            {['SILVER', 'GOLD', 'PLATINUM'].map((cat) => {
              const n = selectedSeats.filter((s) => s.category === cat).length;
              return n ? (
                <div className="price-line" key={cat}>
                  <span>{cat} × {n}</span>
                  <span>₹{selectedSeats.filter((s) => s.category === cat).reduce((t, s) => t + Number(s.price), 0)}</span>
                </div>
              ) : null;
            })}
            <div className="price-total d-flex justify-content-between">
              <span>Total</span><span style={{ color: 'var(--bms-red)' }}>₹{total.toLocaleString('en-IN')}</span>
            </div>
            <button className="btn btn-bms-red w-100 mt-3 py-2 fw-semibold"
              disabled={selected.length === 0 || submitting} onClick={proceed}>
              {submitting ? 'Holding seats...' : `Pay ₹${total.toLocaleString('en-IN')}`}
            </button>
            <p className="text-muted small mt-2 mb-0">Seats are held for 10 minutes while you pay.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
