import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bms-footer">
      <div className="container">
        <div className="row g-4">
          <div className="col-md-4">
            <h6>BookMyShow Clone</h6>
            <p>A full-stack academic project demonstrating Spring Boot, React, MySQL,
              JWT security, transactions, triggers and stored procedures.</p>
          </div>
          <div className="col-md-4">
            <h6>Explore</h6>
            <div className="d-flex flex-column gap-2">
              <Link to="/" className="text-decoration-none">Movies</Link>
              <Link to="/events" className="text-decoration-none">Events &amp; Plays</Link>
              <Link to="/bookings" className="text-decoration-none">My Bookings</Link>
            </div>
          </div>
          <div className="col-md-4">
            <h6>Demo accounts</h6>
            <p className="mb-1">User: aarav@example.com / user123</p>
            <p className="mb-1">Admin: admin@bookmyshow.com / admin123</p>
            <p className="mb-0">Payment is simulated. No real money.</p>
          </div>
        </div>
        <hr className="border-secondary" />
        <p className="text-center mb-0">© 2026 BookMyShow Clone — DBMS Major Project</p>
      </div>
    </footer>
  );
}
