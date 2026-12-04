import { useEffect, useState } from 'react';
import {
  ADMIN, MOVIES, THEATRES, SHOWS, GENRES,
} from '../services/api.js';

const today = () => new Date().toISOString().slice(0, 10);

export default function Admin() {
  const [tab, setTab] = useState('dashboard');

  return (
    <div className="container mt-4">
      <h4 className="fw-bold mb-3">⚙️ Admin Dashboard</h4>
      <ul className="nav admin-tabs mb-0">
        {['dashboard', 'movies', 'theatres', 'shows', 'bookings'].map((t) => (
          <li className="nav-item" key={t}>
            <button className={`nav-link ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          </li>
        ))}
      </ul>
      <div className="table-wrap p-3 p-md-4">
        {tab === 'dashboard' && <Dashboard />}
        {tab === 'movies' && <Movies />}
        {tab === 'theatres' && <Theatres />}
        {tab === 'shows' && <Shows />}
        {tab === 'bookings' && <Bookings />}
      </div>
    </div>
  );
}

/* ---------------- Dashboard ---------------- */
function Dashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    ADMIN.dashboard().then((r) => setStats(r.data))
      .catch((e) => setError(e.response?.data?.message || 'Failed to load stats'));
  }, []);
  if (error) return <div className="alert alert-danger">{error}</div>;
  if (!stats) return <div className="page-loading">Loading statistics...</div>;

  const cards = [
    ['Total Users', stats.totalUsers], ['Total Movies', stats.totalMovies],
    ['Total Theatres', stats.totalTheatres], ['Active Shows', stats.totalShows],
    ['Total Bookings', stats.totalBookings], ['Confirmed', stats.confirmedBookings],
    ['Revenue', `₹${Number(stats.totalRevenue).toLocaleString('en-IN')}`],
    ['Seat Occupancy', `${stats.occupancyRate}%`],
  ];

  return (
    <div>
      <div className="row g-3">
        {cards.map(([label, value]) => (
          <div className="col-6 col-md-3" key={label}>
            <div className="stat-card"><div className="stat-value">{value}</div>
              <div className="stat-label">{label}</div></div>
          </div>
        ))}
      </div>
      {stats.topMovies?.length > 0 && (
        <>
          <h6 className="fw-bold mt-4 mb-2">Top movies by revenue</h6>
          <div className="table-responsive">
            <table className="table table-hover align-middle">
              <thead><tr><th>Movie</th><th>Confirmed bookings</th><th>Revenue</th></tr></thead>
              <tbody>
                {stats.topMovies.map((m) => (
                  <tr key={m.movieId}><td>{m.title}</td><td>{m.bookings}</td>
                    <td className="fw-semibold">₹{Number(m.revenue).toLocaleString('en-IN')}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

/* ---------------- Movies ---------------- */
function Movies() {
  const [movies, setMovies] = useState(null);
  const [genres, setGenres] = useState([]);
  const [editing, setEditing] = useState(null);
  const [msg, setMsg] = useState('');
  const empty = {
    title: '', description: '', duration: 120, releaseDate: today(),
    certificate: 'UA', rating: 8.0, posterUrl: `https://picsum.photos/seed/new${Date.now()}/300/450`,
    trailerUrl: '', language: 'Hindi', status: 'NOW_SHOWING', genreIds: [], cast: [],
  };
  const [form, setForm] = useState(empty);

  const load = async () => {
    const [m, g] = await Promise.all([MOVIES.all(), GENRES()]);
    setMovies(m.data.movies);
    setGenres(g.data);
  };
  useEffect(() => { load().catch(() => setMovies([])); }, []);

  const save = async (e) => {
    e.preventDefault();
    setMsg('');
    try {
      if (editing) await MOVIES.update(editing, form);
      else await MOVIES.create(form);
      setForm(empty); setEditing(null);
      await load();
      setMsg(editing ? 'Movie updated.' : 'Movie added.');
    } catch (err) { setMsg(Object.values(err.response?.data || {}).join(' ') || 'Save failed'); }
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this movie? All its shows and seats will be removed.')) return;
    try { await MOVIES.remove(id); await load(); setMsg('Movie deleted.'); }
    catch (e) { setMsg(e.response?.data?.message || 'Delete failed (movie may have bookings).'); }
  };

  if (!movies) return <div className="page-loading">Loading movies...</div>;

  return (
    <div>
      <h6 className="fw-bold mb-3">{editing ? 'Edit movie' : 'Add movie'}</h6>
      {msg && <div className="alert alert-info py-2">{msg}</div>}
      <form onSubmit={save} className="row g-2">
        <div className="col-md-6"><input className="form-control" placeholder="Title" required
          value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
        <div className="col-md-3"><input className="form-control" type="number" min={30} max={300} placeholder="Duration (min)" required
          value={form.duration} onChange={(e) => setForm({ ...form, duration: +e.target.value })} /></div>
        <div className="col-md-3"><input className="form-control" type="date" required
          value={form.releaseDate} onChange={(e) => setForm({ ...form, releaseDate: e.target.value })} /></div>
        <div className="col-12"><textarea className="form-control" placeholder="Description" required rows={2}
          value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
        <div className="col-md-3"><select className="form-select" value={form.certificate}
          onChange={(e) => setForm({ ...form, certificate: e.target.value })}>
          {['U', 'UA', 'A'].map((c) => <option key={c}>{c}</option>)}</select></div>
        <div className="col-md-3"><input className="form-control" type="number" step="0.1" min="0" max="10"
          value={form.rating} onChange={(e) => setForm({ ...form, rating: +e.target.value })} placeholder="Rating /10" /></div>
        <div className="col-md-3"><input className="form-control" placeholder="Language" required
          value={form.language} onChange={(e) => setForm({ ...form, language: e.target.value })} /></div>
        <div className="col-md-3"><select className="form-select" value={form.status}
          onChange={(e) => setForm({ ...form, status: e.target.value })}>
          <option value="NOW_SHOWING">NOW_SHOWING</option><option value="UPCOMING">UPCOMING</option><option value="ARCHIVED">ARCHIVED</option>
        </select></div>
        <div className="col-12"><input className="form-control" placeholder="Poster URL"
          value={form.posterUrl} onChange={(e) => setForm({ ...form, posterUrl: e.target.value })} /></div>
        <div className="col-12 d-flex flex-wrap gap-2">
          {genres.map((g) => {
            const id = genres.indexOf(g) + 1;
            const active = form.genreIds.includes(id);
            return (
              <button type="button" key={g} className={`btn btn-sm rounded-pill ${active ? 'btn-bms-red' : 'btn-outline-secondary'}`}
                onClick={() => setForm({ ...form, genreIds: active ? form.genreIds.filter((x) => x !== id) : [...form.genreIds, id] })}>
                {g}
              </button>
            );
          })}
        </div>
        <div className="col-12 d-flex gap-2 mt-2">
          <button className="btn btn-bms-red px-4">{editing ? 'Update Movie' : 'Add Movie'}</button>
          {editing && <button type="button" className="btn btn-outline-secondary"
            onClick={() => { setEditing(null); setForm(empty); }}>Cancel edit</button>}
        </div>
      </form>

      <div className="table-responsive mt-4">
        <table className="table table-hover align-middle">
          <thead><tr><th>Title</th><th>Language</th><th>Status</th><th>Rating</th><th>Actions</th></tr></thead>
          <tbody>
            {movies.map((m) => (
              <tr key={m.id}>
                <td className="fw-semibold">{m.title}</td><td>{m.language}</td><td>{m.status}</td>
                <td>★ {m.rating}</td>
                <td>
                  <button className="btn btn-sm btn-outline-primary me-2" onClick={() => {
                    setEditing(m.id);
                    setForm({
                      ...empty, ...m, releaseDate: m.releaseDate, genreIds: [],
                      rating: Number(m.rating),
                    });
                  }}>Edit</button>
                  <button className="btn btn-sm btn-outline-danger" onClick={() => remove(m.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ---------------- Theatres ---------------- */
function Theatres() {
  const [theatres, setTheatres] = useState(null);
  const [screens, setScreens] = useState({});
  const [msg, setMsg] = useState('');
  const empty = { name: '', address: '', city: '', state: '', totalScreens: 2 };
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);

  const load = async () => {
    const r = await THEATRES.all();
    setTheatres(r.data);
    const sc = {};
    for (const t of r.data) {
      try { sc[t.id] = (await THEATRES.screens(t.id)).data; } catch { sc[t.id] = []; }
    }
    setScreens(sc);
  };
  useEffect(() => { load().catch(() => setTheatres([])); }, []);

  const save = async (e) => {
    e.preventDefault(); setMsg('');
    try {
      const payload = { ...form, totalScreens: Number(form.totalScreens) };
      if (editing) await ADMIN.updateTheatre(editing, payload);
      else await ADMIN.createTheatre(payload);
      setForm(empty); setEditing(null); await load();
      setMsg(editing ? 'Theatre updated.' : 'Theatre added with screens and seats.');
    } catch (err) { setMsg(err.response?.data?.message || 'Save failed'); }
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this theatre? Its screens, shows and seats will cascade.')) return;
    try { await ADMIN.deleteTheatre(id); await load(); setMsg('Theatre deleted.'); }
    catch (e) { setMsg(e.response?.data?.message || 'Delete failed.'); }
  };

  if (!theatres) return <div className="page-loading">Loading theatres...</div>;

  return (
    <div>
      <h6 className="fw-bold mb-3">{editing ? 'Edit theatre' : 'Add theatre'}</h6>
      {msg && <div className="alert alert-info py-2">{msg}</div>}
      <form onSubmit={save} className="row g-2">
        <div className="col-md-4"><input className="form-control" placeholder="Name" required
          value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
        <div className="col-md-4"><input className="form-control" placeholder="Address" required
          value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></div>
        <div className="col-md-2"><input className="form-control" placeholder="City" required
          value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} /></div>
        <div className="col-md-2"><input className="form-control" placeholder="State" required
          value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} /></div>
        <div className="col-md-2"><input className="form-control" type="number" min={1} max={8} placeholder="Screens"
          value={form.totalScreens} onChange={(e) => setForm({ ...form, totalScreens: e.target.value })} /></div>
        <div className="col-12 d-flex gap-2">
          <button className="btn btn-bms-red px-4">{editing ? 'Update Theatre' : 'Add Theatre'}</button>
          {editing && <button type="button" className="btn btn-outline-secondary"
            onClick={() => { setEditing(null); setForm(empty); }}>Cancel</button>}
        </div>
      </form>

      <div className="table-responsive mt-4">
        <table className="table table-hover align-middle">
          <thead><tr><th>Theatre</th><th>City</th><th>Screens</th><th>Actions</th></tr></thead>
          <tbody>
            {theatres.map((t) => (
              <tr key={t.id}>
                <td><div className="fw-semibold">{t.name}</div>
                  <div className="text-muted small">{t.address}</div></td>
                <td>{t.city}</td>
                <td>{(screens[t.id] || []).map((s) => `Scr ${s.screenNumber} (${s.totalSeats})`).join(', ')}</td>
                <td>
                  <button className="btn btn-sm btn-outline-primary me-2"
                    onClick={() => { setEditing(t.id); setForm({ name: t.name, address: t.address, city: t.city, state: t.state, totalScreens: t.totalScreens }); }}>
                    Edit</button>
                  <button className="btn btn-sm btn-outline-danger" onClick={() => remove(t.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ---------------- Shows ---------------- */
function Shows() {
  const [shows, setShows] = useState(null);
  const [movies, setMovies] = useState([]);
  const [theatres, setTheatres] = useState([]);
  const [screens, setScreens] = useState({});
  const [msg, setMsg] = useState('');
  const [form, setForm] = useState({
    movieId: '', theatreId: '', screenId: '', showDate: today(),
    showTime: '18:00', ticketPrice: 250,
  });

  const load = async () => {
    const [s, m, t] = await Promise.all([ADMIN.shows(), MOVIES.all(), THEATRES.all()]);
    setShows(s.data);
    setMovies(m.data.movies);
    setTheatres(t.data);
  };
  useEffect(() => { load().catch(() => setShows([])); }, []);

  useEffect(() => {
    if (form.theatreId) {
      THEATRES.screens(form.theatreId).then((r) => {
        setScreens(r.data);
        setForm((f) => ({ ...f, screenId: r.data[0]?.id || '' }));
      });
    } else setScreens({});
  }, [form.theatreId]);

  const create = async (e) => {
    e.preventDefault(); setMsg('');
    try {
      await ADMIN.createShow({
        movieId: Number(form.movieId), theatreId: Number(form.theatreId),
        screenId: Number(form.screenId), showDate: form.showDate,
        showTime: form.showTime + ':00', ticketPrice: Number(form.ticketPrice),
      });
      await load();
      setMsg('Show scheduled. Seat map generated with category pricing.');
    } catch (err) { setMsg(err.response?.data?.message || 'Could not schedule show'); }
  };

  const updatePrice = async (id) => {
    const price = window.prompt('New base ticket price (₹):', '250');
    if (!price) return;
    try {
      await ADMIN.updateShow(id, { ticketPrice: Number(price) });
      await load(); setMsg('Price updated. Available seats repriced.');
    } catch (e) { setMsg(e.response?.data?.message || 'Update failed'); }
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this show and its seat map?')) return;
    try { await ADMIN.deleteShow(id); await load(); setMsg('Show deleted.'); }
    catch (e) { setMsg(e.response?.data?.message || 'Delete failed (show may have bookings).'); }
  };

  if (!shows) return <div className="page-loading">Loading shows...</div>;

  return (
    <div>
      <h6 className="fw-bold mb-3">Schedule a show</h6>
      {msg && <div className="alert alert-info py-2">{msg}</div>}
      <form onSubmit={create} className="row g-2">
        <div className="col-md-3"><select className="form-select" required value={form.movieId}
          onChange={(e) => setForm({ ...form, movieId: e.target.value })}>
          <option value="">Select movie</option>
          {movies.map((m) => <option key={m.id} value={m.id}>{m.title}</option>)}
        </select></div>
        <div className="col-md-3"><select className="form-select" required value={form.theatreId}
          onChange={(e) => setForm({ ...form, theatreId: e.target.value })}>
          <option value="">Select theatre</option>
          {theatres.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select></div>
        <div className="col-md-2"><select className="form-select" required value={form.screenId}
          onChange={(e) => setForm({ ...form, screenId: e.target.value })}>
          <option value="">Screen</option>
          {(screens[form.theatreId] || []).map((s) => <option key={s.id} value={s.id}>#{s.screenNumber}</option>)}
        </select></div>
        <div className="col-md-2"><input className="form-control" type="date" required
          value={form.showDate} onChange={(e) => setForm({ ...form, showDate: e.target.value })} /></div>
        <div className="col-md-1"><input className="form-control" type="time" required
          value={form.showTime} onChange={(e) => setForm({ ...form, showTime: e.target.value })} /></div>
        <div className="col-md-1"><input className="form-control" type="number" min="1" step="10" required
          value={form.ticketPrice} onChange={(e) => setForm({ ...form, ticketPrice: e.target.value })} /></div>
        <div className="col-12"><button className="btn btn-bms-red px-4">Schedule Show</button></div>
      </form>

      <div className="table-responsive mt-4">
        <table className="table table-hover align-middle">
          <thead><tr><th>Movie</th><th>Theatre</th><th>Screen</th><th>Date</th><th>Time</th><th>Price</th><th>Actions</th></tr></thead>
          <tbody>
            {shows.map((s) => (
              <tr key={s.id}>
                <td className="fw-semibold">{s.movieTitle}</td>
                <td>{s.theatreName}</td><td>#{s.screenNumber}</td>
                <td>{new Date(s.showDate).toLocaleDateString('en-IN')}</td>
                <td>{s.showTime.slice(0, 5)}</td>
                <td>₹{Number(s.ticketPrice)}</td>
                <td>
                  <button className="btn btn-sm btn-outline-primary me-2" onClick={() => updatePrice(s.id)}>Price</button>
                  <button className="btn btn-sm btn-outline-danger" onClick={() => remove(s.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ---------------- Bookings ---------------- */
function Bookings() {
  const [bookings, setBookings] = useState(null);
  const [msg, setMsg] = useState('');
  const [busyId, setBusyId] = useState('');

  useEffect(() => {
    ADMIN.bookings().then((r) => setBookings(r.data))
      .catch((e) => { setMsg(e.response?.data?.message || 'Failed to load bookings'); setBookings([]); });
  }, []);

  const cancel = async (id) => {
    if (!window.confirm(`Admin-cancel booking ${id}?`)) return;
    setBusyId(id);
    try {
      await ADMIN.cancelBooking(id);
      const r = await ADMIN.bookings();
      setBookings(r.data);
      setMsg('Booking cancelled, seats released.');
    } catch (e) { setMsg(e.response?.data?.message || 'Cancel failed'); }
    finally { setBusyId(''); }
  };

  if (!bookings) return <div className="page-loading">Loading bookings...</div>;

  return (
    <div>
      {msg && <div className="alert alert-info py-2">{msg}</div>}
      <div className="table-responsive">
        <table className="table table-hover align-middle">
          <thead><tr><th>Booking ID</th><th>Movie</th><th>Theatre</th><th>Show</th>
            <th>Seats</th><th>Amount</th><th>Status</th><th>Payment</th><th></th></tr></thead>
          <tbody>
            {bookings.map((b) => (
              <tr key={b.bookingId}>
                <td className="small">{b.bookingId}</td>
                <td className="fw-semibold">{b.movieTitle}</td>
                <td>{b.theatreName}</td>
                <td className="small">{new Date(b.showDate).toLocaleDateString('en-IN')} {b.showTime.slice(0, 5)}</td>
                <td>{b.seatLabels.join(', ')}</td>
                <td>₹{Number(b.totalAmount).toLocaleString('en-IN')}</td>
                <td><span className={`badge ${b.bookingStatus === 'CONFIRMED' ? 'bg-success' : 'bg-secondary'}`}>{b.bookingStatus}</span></td>
                <td>{b.paymentStatus}</td>
                <td>{b.bookingStatus === 'CONFIRMED' && (
                  <button className="btn btn-sm btn-outline-danger" disabled={busyId === b.bookingId}
                    onClick={() => cancel(b.bookingId)}>Cancel</button>)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
