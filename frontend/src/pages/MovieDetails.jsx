import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { MOVIES, REVIEWS, SHOWS } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function MovieDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [movie, setMovie] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [hasShows, setHasShows] = useState(false);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [reviewMsg, setReviewMsg] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setMovie(null); setError('');
    Promise.all([MOVIES.detail(id), REVIEWS.byMovie(id), SHOWS.byMovie(id)])
      .then(([m, r, s]) => {
        setMovie(m.data);
        setReviews(r.data);
        setHasShows(s.data.shows.length > 0);
      })
      .catch((e) => setError(e.response?.data?.message || 'Failed to load movie'));
  }, [id]);

  const submitReview = async (e) => {
    e.preventDefault();
    setReviewMsg('');
    try {
      const r = await REVIEWS.create(id, reviewForm);
      setReviews([r.data, ...reviews]);
      setReviewForm({ rating: 5, comment: '' });
      setReviewMsg('Thanks for your review!');
    } catch (err) {
      setReviewMsg(err.response?.data?.message || 'Could not post review');
    }
  };

  if (error) return <div className="empty-state"><div className="icon">🎭</div><p>{error}</p></div>;
  if (!movie) return <div className="page-loading">Loading movie...</div>;

  const actors = movie.cast.filter((c) => c.role === 'ACTOR');
  const directors = movie.cast.filter((c) => c.role === 'DIRECTOR');

  const bookNow = () => {
    if (!user) { navigate('/login', { state: { from: `/movie/${id}` } }); return; }
    navigate(`/movie/${id}/shows`);
  };

  return (
    <div>
      <div className="movie-hero">
        <div className="container d-flex flex-wrap gap-4 align-items-center justify-content-md-start justify-content-center">
          <img src={movie.posterUrl || 'https://picsum.photos/seed/m/300/450'} alt={movie.title} />
          <div>
            <h1 className="fw-bolder mb-2">{movie.title}</h1>
            <div className="mb-3">
              {movie.genres.map((g) => <span key={g} className="detail-chip">{g}</span>)}
              <span className="detail-chip">{movie.language}</span>
              <span className="detail-chip">{movie.certificate}</span>
              <span className="detail-chip">{Math.floor(movie.duration / 60)}h {movie.duration % 60}m</span>
            </div>
            <div className="d-flex align-items-center gap-3 mb-3">
              {Number(movie.rating) > 0 && (
                <span className="fw-bold" style={{ color: '#7ddc94' }}>★ {Number(movie.rating).toFixed(1)}/10 · {movie.reviewCount} reviews</span>
              )}
              {movie.avgUserRating > 0 && (
                <span className="text-white-50 small">Users: {movie.avgUserRating}/5</span>
              )}
            </div>
            <p className="text-white-50" style={{ maxWidth: 620 }}>{movie.description}</p>
            <div className="d-flex gap-2 flex-wrap mt-3">
              <button className="btn btn-bms-red px-4 fw-semibold" onClick={bookNow} disabled={movie.status !== 'NOW_SHOWING'}>
                {hasShows ? '🎫 Book Tickets' : 'Not screening yet'}
              </button>
              {movie.trailerUrl && (
                <a className="btn btn-outline-light" href={movie.trailerUrl} target="_blank" rel="noreferrer">▶ Watch Trailer</a>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="container mt-4">
        <div className="row g-4">
          <div className="col-lg-8">
            <h5 className="fw-bold mb-3">Cast &amp; Crew</h5>
            <div className="d-flex flex-wrap gap-4 mb-4">
              {movie.cast.length === 0 && <span className="text-muted">Cast not available.</span>}
              {movie.cast.map((c) => (
                <div key={c.id} className="text-center" style={{ width: 100 }}>
                  <div className="cast-photo">{c.personName.split(' ').map((w) => w[0]).join('').slice(0, 2)}</div>
                  <div className="small fw-semibold">{c.personName}</div>
                  <div className="text-muted" style={{ fontSize: '0.72rem' }}>
                    {c.role === 'ACTOR' ? c.characterName || 'Actor' : c.role}
                  </div>
                </div>
              ))}
            </div>

            <h5 className="fw-bold mb-3">Reviews ({reviews.length})</h5>
            {user && (
              <form className="summary-box mb-4" onSubmit={submitReview}>
                <div className="d-flex gap-3 align-items-end">
                  <div>
                    <label className="form-label small fw-semibold mb-1">Your rating</label>
                    <select className="form-select" value={reviewForm.rating}
                      onChange={(e) => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })}>
                      {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{'★'.repeat(n)} ({n})</option>)}
                    </select>
                  </div>
                  <div className="flex-grow-1">
                    <label className="form-label small fw-semibold mb-1">Comment</label>
                    <input className="form-control" maxLength={1000}
                      value={reviewForm.comment}
                      onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })} />
                  </div>
                  <button className="btn btn-bms-red">Post</button>
                </div>
                {reviewMsg && <div className="small text-muted mt-2">{reviewMsg}</div>}
              </form>
            )}
            {reviews.map((r) => (
              <div className="border-bottom py-2" key={r.id}>
                <span className="fw-semibold">{r.userName}</span>
                <span className="text-warning ms-2">{'★'.repeat(r.rating)}</span>
                <div className="text-muted small">{new Date(r.createdAt).toLocaleDateString('en-IN')}</div>
                {r.comment && <div className="small mt-1">{r.comment}</div>}
              </div>
            ))}
            {reviews.length === 0 && <p className="text-muted">No reviews yet. Be the first!</p>}
          </div>
          <div className="col-lg-4">
            <div className="summary-box">
              <h6 className="fw-bold mb-3">Movie Info</h6>
              <div className="price-line"><span>Status</span><span className="fw-semibold">{movie.status.replace('_', ' ')}</span></div>
              <div className="price-line"><span>Release date</span><span>{new Date(movie.releaseDate).toLocaleDateString('en-IN')}</span></div>
              <div className="price-line"><span>Duration</span><span>{Math.floor(movie.duration / 60)}h {movie.duration % 60}m</span></div>
              <div className="price-line"><span>Language</span><span>{movie.language}</span></div>
              <div className="price-line"><span>Certificate</span><span>{movie.certificate}</span></div>
              <div className="price-line"><span>Director</span><span>{directors[0]?.personName || '—'}</span></div>
              <div className="price-line"><span>Starring</span><span>{actors.slice(0, 2).map((a) => a.personName).join(', ') || '—'}</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
