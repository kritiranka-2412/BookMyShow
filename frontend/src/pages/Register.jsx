import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError('');
    try {
      await register(form);
      navigate('/', { replace: true });
    } catch (err) {
      const data = err.response?.data;
      if (data && typeof data === 'object' && !data.message) {
        setError(Object.values(data).join(' '));
      } else {
        setError(data?.message || 'Registration failed');
      }
    } finally { setBusy(false); }
  };

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <div className="container" style={{ maxWidth: 460 }}>
      <div className="summary-box mt-5">
        <h3 className="text-center mb-1 fw-bold">Create your account</h3>
        <p className="text-center text-muted small mb-4">One account for all your bookings</p>
        {error && <div className="alert alert-danger py-2 small">{error}</div>}
        <form onSubmit={submit}>
          <div className="mb-3">
            <label className="form-label small fw-semibold">Full name</label>
            <input className="form-control" required minLength={3} maxLength={100}
              value={form.name} onChange={set('name')} />
          </div>
          <div className="mb-3">
            <label className="form-label small fw-semibold">Email</label>
            <input type="email" className="form-control" required
              value={form.email} onChange={set('email')} />
          </div>
          <div className="mb-3">
            <label className="form-label small fw-semibold">Phone (10 digits)</label>
            <input className="form-control" pattern="\d{10}" title="Exactly 10 digits"
              value={form.phone} onChange={set('phone')} />
          </div>
          <div className="mb-4">
            <label className="form-label small fw-semibold">Password (min 6 chars)</label>
            <input type="password" className="form-control" required minLength={6}
              value={form.password} onChange={set('password')} />
          </div>
          <button className="btn btn-bms-red w-100 py-2 fw-semibold" disabled={busy}>
            {busy ? 'Creating account...' : 'Create Account'}
          </button>
        </form>
        <p className="text-center small mt-3 mb-0">
          Already registered? <Link to="/login" className="fw-semibold" style={{ color: 'var(--bms-red)' }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}
