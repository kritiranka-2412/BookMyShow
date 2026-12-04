import { useEffect, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { BOOKINGS } from '../services/api.js';

function TicketView({ b, onCancel, busy }) {
  const cancelled = b.bookingStatus === 'CANCELLED';
  const failed = b.bookingStatus === 'FAILED';
  return (
    <div className="ticket-card mb-4" style={{ opacity: cancelled || failed ? 0.65 : 1 }}>
      <div className="ticket-top">
        <div className="d-flex justify-content-between align-items-start">
          <div>
            <div className="m-title">{b.movieTitle}</div>
            <div className="text-white-50">{b.theatreName} · Screen {b.screenNumber}</div>
          </div>
          <span className={`badge ${b.bookingStatus === 'CONFIRMED' ? 'bg-success'
            : cancelled ? 'bg-secondary' : 'bg-danger'}`}>{b.bookingStatus}</span>
        </div>
      </div>
      <div className="ticket-body">
        <div className="row">
          <div className="col-sm-8">
            <div className="price-line"><span>Date &amp; time</span>
              <span className="fw-semibold">{new Date(b.showDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} · {b.showTime.slice(0, 5)}</span></div>
            <div className="price-line"><span>Seats</span><span className="fw-semibold">{b.seatLabels.join(', ')}</span></div>
            <div className="price-line"><span>Booking ID</span><span className="small fw-semibold">{b.bookingId}</span></div>
            <div className="price-line"><span>Payment</span><span>{b.paymentStatus}</span></div>
            <div className="price-total d-flex justify-content-between">
              <span>Total</span><span style={{ color: 'var(--bms-red)' }}>₹{Number(b.totalAmount).toLocaleString('en-IN')}</span>
            </div>
            {b.bookingStatus === 'CONFIRMED' && (
              <button className="btn btn-outline-danger btn-sm mt-3" disabled={busy}
                onClick={() => onCancel(b.bookingId)}>
                {busy ? 'Cancelling...' : 'Cancel booking'}
              </button>
            )}
          </div>
          <div className="col-sm-4 text-center">
            {b.bookingStatus === 'CONFIRMED' ? (
              <>
                <QRCodeSVG value={b.qrCode || b.bookingId} size={110} />
                <div className="text-muted small mt-1">Show at entry</div>
              </>
            ) : <div className="text-muted">—</div>}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function MyBookings() {
  const [bookings, setBookings] = useState(null);
  const [filter, setFilter] = useState('ALL');
  const [message, setMessage] = useState('');
  const [busyId, setBusyId] = useState('');

  const load = () => BOOKINGS.my().then((r) => setBookings(r.data));
  useEffect(() => { load().catch((e) => setMessage(e.response?.data?.message || 'Failed to load bookings')); }, []);

  const cancel = async (id) => {
    if (!window.confirm(`Cancel booking ${id}? Seats will be released.`)) return;
    setBusyId(id); setMessage('');
    try {
      await BOOKINGS.cancel(id);
      setMessage('Booking cancelled and seats released.');
      await load();
    } catch (e) {
      setMessage(e.response?.data?.message || 'Could not cancel booking');
    } finally { setBusyId(''); }
  };

  if (!bookings) return <div className="page-loading">Loading bookings...</div>;

  const filtered = filter === 'ALL' ? bookings : bookings.filter((b) =>
    filter === 'UPCOMING' ? (b.bookingStatus === 'CONFIRMED' && new Date(b.showDate) >= new Date())
    : b.bookingStatus === filter);

  const now = Date.now();
  const upcoming = bookings.filter((b) => b.bookingStatus === 'CONFIRMED' && new Date(b.showDate) >= now);
  const past = bookings.filter((b) => b.bookingStatus !== 'CONFIRMED' || new Date(b.showDate) < now);

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
        <h5 className="fw-bold mb-0">My Bookings</h5>
        <div className="btn-group">
          {[['ALL', 'All'], ['UPCOMING', 'Upcoming Tickets'], ['CANCELLED', 'Cancelled'], ['FAILED', 'Failed']].map(([k, l]) => (
            <button key={k} className={`btn btn-sm ${filter === k ? 'btn-bms-red' : 'btn-outline-secondary'}`}
              onClick={() => setFilter(k)}>{l}</button>
          ))}
        </div>
      </div>
      {message && <div className="alert alert-info mt-3 py-2">{message}</div>}

      {filtered.length === 0 ? (
        <div className="empty-state">
          <div className="icon">🎟️</div>
          <p>No bookings here yet. Browse movies and book your first ticket!</p>
        </div>
      ) : (
        <div className="mt-4">
          {filtered.map((b) => <TicketView key={b.bookingId} b={b} onCancel={cancel} busy={busyId === b.bookingId} />)}
        </div>
      )}
    </div>
  );
}
