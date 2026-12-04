import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError('');
    try {
      const user = await login(form.email, form.password);
      navigate(location.state?.from || (user.role === 'ADMIN' ? '/admin' : '/'), { replace: true });
    } catch (err) {
      setError(err.response?.data?.error === 'Unauthorized'
        ? 'Invalid email or password'
        : (err.response?.data?.message || err.response?.data?.error || 'Login failed'));
    } finally { setBusy(false); }
  };

  return (
    <div className="container" style={{ maxWidth: 440 }}>
      <div className="summary-box mt-5">
        <h3 className="text-center mb-1 fw-bold">Sign in to BookMyShow</h3>
        <p className="text-center text-muted small mb-4">Book tickets, manage bookings and more</p>
        {error && <div className="alert alert-danger py-2 small">{error}</div>}
        <form onSubmit={submit}>
          <div className="mb-3">
            <label className="form-label small fw-semibold">Email</label>
            <input type="email" className="form-control" required
              value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div className="mb-4">
            <label className="form-label small fw-semibold">Password</label>
            <input type="password" className="form-control" required
              value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          </div>
          <button className="btn btn-bms-red w-100 py-2 fw-semibold" disabled={busy}>
            {busy ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
        <p className="text-center small mt-3 mb-0">
          New to BookMyShow? <Link to="/register" className="fw-semibold" style={{ color: 'var(--bms-red)' }}>Create an account</Link>
        </p>
      </div>
      <div className="text-center text-muted small mt-3">
        Demo user: aarav@example.com / user123 · Admin: admin@bookmyshow.com / admin123
      </div>
    </div>
  );
}
