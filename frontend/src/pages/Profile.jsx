import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { AUTH } from '../services/api.js';

export default function Profile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const save = async (e) => {
    e.preventDefault();
    setBusy(true); setMsg('');
    try {
      await AUTH.updateMe(form);
      setMsg('Profile updated successfully.');
    } catch (err) {
      setMsg(err.response?.data?.name || err.response?.data?.message || 'Update failed');
    } finally { setBusy(false); }
  };

  return (
    <div className="container mt-4" style={{ maxWidth: 640 }}>
      <h5 className="fw-bold mb-3">My Profile</h5>
      <div className="summary-box">
        <div className="d-flex align-items-center gap-3 mb-4">
          <div className="cast-photo" style={{ width: 64, height: 64, fontSize: '1.2rem' }}>
            {(user?.name || 'U').split(' ').map((w) => w[0]).join('').slice(0, 2)}
          </div>
          <div>
            <div className="fw-bold">{user?.name}</div>
            <div className="text-muted small">{user?.email}</div>
            <span className="badge bg-light text-dark border mt-1">{user?.role}</span>
          </div>
        </div>
        {msg && <div className="alert alert-info py-2">{msg}</div>}
        <form onSubmit={save}>
          <div className="mb-3">
            <label className="form-label small fw-semibold">Full name</label>
            <input className="form-control" required minLength={3}
              value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div className="mb-3">
            <label className="form-label small fw-semibold">Phone</label>
            <input className="form-control" pattern="\d{10}"
              value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>
          <div className="d-flex gap-2">
            <button className="btn btn-bms-red px-4" disabled={busy}>
              {busy ? 'Saving...' : 'Update Profile'}
            </button>
            <button type="button" className="btn btn-outline-danger"
              onClick={() => { logout(); navigate('/'); }}>Logout</button>
          </div>
        </form>
      </div>

      <div className="summary-box mt-3">
        <h6 className="fw-bold mb-2">Quick links</h6>
        <div className="d-flex flex-column gap-2">
          <button className="btn btn-outline-danger" onClick={() => navigate('/bookings')}>My Bookings &amp; Tickets</button>
          {user?.role === 'ADMIN' &&
            <button className="btn btn-outline-secondary" onClick={() => navigate('/admin')}>Admin Dashboard</button>}
        </div>
      </div>
    </div>
  );
}
