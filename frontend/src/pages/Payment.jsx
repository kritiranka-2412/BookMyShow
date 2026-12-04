import { useEffect, useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { PAYMENTS, BOOKINGS } from '../services/api.js';

export default function Payment() {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [booking, setBooking] = useState(location.state?.booking || null);
  const [method, setMethod] = useState('UPI');
  const [form, setForm] = useState({
    upiVpa: '', cardNumber: '', cardExpiry: '', cardCvv: '', bankName: 'HDFC Bank',
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(null); // confirmed booking
  const [countdown, setCountdown] = useState(null);

  useEffect(() => {
    if (!booking) {
      BOOKINGS.get(bookingId).then((r) => setBooking(r.data))
        .catch((e) => setError(e.response?.data?.message || 'Booking not found'));
    }
  }, [bookingId]);

  useEffect(() => {
    if (booking?.expiresAt && booking.bookingStatus === 'PENDING') {
      const tick = () => {
        const left = Math.floor((new Date(booking.expiresAt) - new Date()) / 1000);
        if (left <= 0) {
          clearInterval(timer);
          setCountdown(null);
          setError('Payment hold expired. Seats were released — please book again.');
        } else setCountdown(left);
      };
      const timer = setInterval(tick, 1000);
      tick();
      return () => clearInterval(timer);
    }
  }, [booking]);

  const pay = async (simulateFail) => {
    setBusy(true); setError('');
    try {
      const payload = {
        bookingId,
        method,
        upiVpa: simulateFail ? 'fail@upi' : form.upiVpa,
        cardNumber: simulateFail ? '4000000000000000' : form.cardNumber,
        cardExpiry: form.cardExpiry || '12/28',
        cardCvv: form.cardCvv || '123',
        bankName: simulateFail ? 'FAILED BANK' : form.bankName,
      };
      if (simulateFail) payload.method = 'UPI';
      const res = await PAYMENTS.process(payload);
      const updated = await BOOKINGS.get(bookingId);
      setSuccess(updated.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Payment failed');
      // seats released: back to booking list option
    } finally { setBusy(false); }
  };

  if (success) {
    return (
      <div className="container mt-5">
        <div className="ticket-card">
          <div className="ticket-top">
            <div className="d-flex justify-content-between align-items-start">
              <div>
                <div className="m-title">{success.movieTitle}</div>
                <div className="text-white-50">{success.theatreName} · Screen {success.screenNumber}</div>
              </div>
              <span className="badge bg-success">CONFIRMED</span>
            </div>
          </div>
          <div className="ticket-body">
            <div className="row">
              <div className="col-sm-8">
                <div className="price-line"><span>Date</span><span className="fw-semibold">{new Date(success.showDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</span></div>
                <div className="price-line"><span>Time</span><span className="fw-semibold">{success.showTime.slice(0, 5)}</span></div>
                <div className="price-line"><span>Seats</span><span className="fw-semibold">{success.seatLabels.join(', ')}</span></div>
                <div className="price-line"><span>Booking ID</span><span className="fw-semibold">{success.bookingId}</span></div>
                <div className="price-total d-flex justify-content-between">
                  <span>Total paid</span><span style={{ color: 'var(--bms-red)' }}>₹{Number(success.totalAmount).toLocaleString('en-IN')}</span>
                </div>
              </div>
              <div className="col-sm-4 text-center">
                <QRCodeSVG value={success.qrCode || success.bookingId} size={130} />
                <div className="text-muted small mt-1">Scan at entry</div>
              </div>
            </div>
            <div className="d-flex gap-2 mt-4">
              <button className="btn btn-bms-red flex-grow-1" onClick={() => navigate('/bookings')}>My Bookings</button>
              <button className="btn btn-outline-secondary" onClick={() => navigate('/')}>Book another</button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!booking) return <div className="page-loading">Loading booking...</div>;

  if (booking.bookingStatus !== 'PENDING') {
    return (
      <div className="empty-state">
        <div className="icon">⏱️</div>
        <p>This booking is {booking.bookingStatus}. Seats can no longer be paid for.</p>
        <button className="btn btn-bms-red" onClick={() => navigate('/')}>Back to home</button>
      </div>
    );
  }

  const methods = [
    { id: 'UPI', label: 'UPI', icon: '📲' },
    { id: 'DEBIT_CARD', label: 'Debit Card', icon: '💳' },
    { id: 'CREDIT_CARD', label: 'Credit Card', icon: '💳' },
    { id: 'NET_BANKING', label: 'Net Banking', icon: '🏦' },
  ];

  return (
    <div className="container mt-4" style={{ maxWidth: 860 }}>
      <h5 className="fw-bold mb-3">Complete your payment</h5>
      {countdown !== null && (
        <div className="alert alert-info py-2">
          Seats held — complete payment in <b>{Math.floor(countdown / 60)}:{String(countdown % 60).padStart(2, '0')}</b>
        </div>
      )}
      {error && <div className="alert alert-danger py-2">{error}
        {error.includes('released') || error.includes('expired') ? (
          <button className="btn btn-sm btn-outline-danger ms-3" onClick={() => navigate('/')}>Book again</button>
        ) : null}
      </div>}

      <div className="row g-4">
        <div className="col-md-7">
          <div className="summary-box">
            {methods.map((m) => (
              <label key={m.id} className={`pay-method ${method === m.id ? 'active' : ''}`}>
                <input type="radio" checked={method === m.id} onChange={() => setMethod(m.id)} />
                <span>{m.icon} {m.label}</span>
              </label>
            ))}

            {method === 'UPI' && (
              <div className="mt-3">
                <label className="form-label small fw-semibold">UPI VPA (e.g. name@okhdfc)</label>
                <input className="form-control" placeholder="yourname@bank"
                  value={form.upiVpa} onChange={(e) => setForm({ ...form, upiVpa: e.target.value })} />
                <div className="text-muted small mt-1">Use <code>fail@upi</code> to simulate a declined payment.</div>
              </div>
            )}

            {(method === 'DEBIT_CARD' || method === 'CREDIT_CARD') && (
              <div className="row g-2 mt-3">
                <div className="col-12">
                  <label className="form-label small fw-semibold">Card number (16 digits, Luhn-checked)</label>
                  <input className="form-control" placeholder="4111 1111 1111 1111" inputMode="numeric"
                    value={form.cardNumber} onChange={(e) => setForm({ ...form, cardNumber: e.target.value })} />
                  <div className="text-muted small mt-1">A card ending 0000 simulates a bank decline. Test: 4111 1111 1111 1111 (valid), 4111 1111 1111 1112 (invalid).</div>
                </div>
                <div className="col-6">
                  <label className="form-label small fw-semibold">Expiry (MM/yy)</label>
                  <input className="form-control" placeholder="12/28"
                    value={form.cardExpiry} onChange={(e) => setForm({ ...form, cardExpiry: e.target.value })} />
                </div>
                <div className="col-6">
                  <label className="form-label small fw-semibold">CVV</label>
                  <input className="form-control" placeholder="123" inputMode="numeric"
                    value={form.cardCvv} onChange={(e) => setForm({ ...form, cardCvv: e.target.value })} />
                </div>
              </div>
            )}

            {method === 'NET_BANKING' && (
              <div className="mt-3">
                <label className="form-label small fw-semibold">Select bank</label>
                <select className="form-select" value={form.bankName}
                  onChange={(e) => setForm({ ...form, bankName: e.target.value })}>
                  {['HDFC Bank', 'ICICI Bank', 'State Bank of India', 'Axis Bank', 'Kotak Bank'].map((b) =>
                    <option key={b}>{b}</option>)}
                </select>
              </div>
            )}

            <button className="btn btn-bms-red w-100 mt-4 py-2 fw-semibold" disabled={busy} onClick={() => pay(false)}>
              {busy ? 'Processing...' : `Pay ₹${Number(booking.totalAmount).toLocaleString('en-IN')}`}
            </button>
            <button className="btn btn-outline-danger w-100 mt-2 py-2" disabled={busy}
              onClick={() => pay(true)} title="Simulates a gateway decline">
              Simulate failed payment
            </button>
            <p className="text-muted small mt-2 mb-0 text-center">Simulated gateway — no real money is processed.</p>
          </div>
        </div>

        <div className="col-md-5">
          <div className="summary-box">
            <h6 className="fw-bold mb-3">Booking summary</h6>
            <div className="price-line"><span>Booking ID</span><span className="fw-semibold small">{booking.bookingId}</span></div>
            <div className="price-line"><span>Movie</span><span className="fw-semibold">{booking.movieTitle}</span></div>
            <div className="price-line"><span>Theatre</span><span>{booking.theatreName} · Screen {booking.screenNumber}</span></div>
            <div className="price-line"><span>Show</span><span>{new Date(booking.showDate).toLocaleDateString('en-IN')} · {booking.showTime.slice(0, 5)}</span></div>
            <div className="price-line"><span>Seats</span><span className="fw-semibold">{booking.seatLabels?.join(', ')}</span></div>
            <div className="price-total d-flex justify-content-between">
              <span>Amount</span><span style={{ color: 'var(--bms-red)' }}>₹{Number(booking.totalAmount).toLocaleString('en-IN')}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
