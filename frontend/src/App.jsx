import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import MovieDetails from './pages/MovieDetails.jsx';
import ShowsPage from './pages/ShowsPage.jsx';
import SeatSelection from './pages/SeatSelection.jsx';
import Payment from './pages/Payment.jsx';
import MyBookings from './pages/MyBookings.jsx';
import Profile from './pages/Profile.jsx';
import Admin from './pages/Admin.jsx';
import Events from './pages/Events.jsx';
import { useAuth } from './context/AuthContext.jsx';

function Protected({ children, adminOnly }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="page-loading">Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (adminOnly && user.role !== 'ADMIN') return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  return (
    <>
      <Navbar />
      <main className="app-main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/events" element={<Events />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/movie/:id" element={<MovieDetails />} />
          <Route path="/movie/:id/shows" element={<ShowsPage />} />
          <Route path="/show/:showId/seats" element={
            <Protected><SeatSelection /></Protected>} />
          <Route path="/pay/:bookingId" element={
            <Protected><Payment /></Protected>} />
          <Route path="/bookings" element={
            <Protected><MyBookings /></Protected>} />
          <Route path="/profile" element={
            <Protected><Profile /></Protected>} />
          <Route path="/admin" element={
            <Protected adminOnly><Admin /></Protected>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}
