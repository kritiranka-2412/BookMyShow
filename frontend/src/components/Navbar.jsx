import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { THEATRES } from '../services/api.js';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [cities, setCities] = useState([]);
  const [city, setCity] = useState(localStorage.getItem('bms_city') || 'Mumbai');
  const [query, setQuery] = useState('');
  const [dropdown, setDropdown] = useState(false);
  const dropRef = useRef(null);

  useEffect(() => {
    THEATRES.cities().then((r) => setCities(r.data)).catch(() => {});
  }, []);

  useEffect(() => {
    const close = (e) => {
      if (dropRef.current && !dropRef.current.contains(e.target)) setDropdown(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const changeCity = (c) => {
    setCity(c);
    localStorage.setItem('bms_city', c);
    window.dispatchEvent(new Event('bms:city-changed'));
  };

  const search = (e) => {
    e.preventDefault();
    if (query.trim()) navigate(`/?search=${encodeURIComponent(query.trim())}`);
  };

  return (
    <nav className="bms-navbar">
      <Link to="/" className="bms-logo">
        <span className="logo-box">B</span>my<span className="show-part">show</span>
      </Link>
      <form className="d-flex flex-grow-1" onSubmit={search}>
        <input
          className="bms-search" type="search" placeholder="Search for Movies, Events, Plays, Sports..."
          value={query} onChange={(e) => setQuery(e.target.value)}
        />
      </form>
      <select className="city-select" value={city} onChange={(e) => changeCity(e.target.value)}>
        {cities.length ? cities.map((c) => <option key={c} value={c}>{c}</option>)
          : <option value={city}>{city}</option>}
      </select>
      {user ? (
        <div className="position-relative" ref={dropRef}>
          <button className="btn-bms-red btn btn-sm rounded-pill px-3" onClick={() => setDropdown(!dropdown)}>
            Hi, {user.name.split(' ')[0]} ▾
          </button>
          {dropdown && (
            <div className="position-absolute end-0 mt-1 bg-white shadow rounded-3 p-2" style={{ minWidth: 190, zIndex: 1050 }}>
              <Link to="/bookings" className="dropdown-item rounded-2" onClick={() => setDropdown(false)}>My Bookings</Link>
              <Link to="/profile" className="dropdown-item rounded-2" onClick={() => setDropdown(false)}>My Profile</Link>
              {user.role === 'ADMIN' && (
                <Link to="/admin" className="dropdown-item rounded-2" onClick={() => setDropdown(false)}>Admin Dashboard</Link>
              )}
              <hr className="my-1" />
              <button className="dropdown-item text-danger rounded-2" onClick={() => { logout(); navigate('/'); }}>
                Sign Out
              </button>
            </div>
          )}
        </div>
      ) : (
        <Link to="/login" className="btn-bms-red btn btn-sm rounded-pill px-3">Sign In</Link>
      )}
    </nav>
  );
}
