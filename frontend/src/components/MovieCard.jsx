import { useNavigate } from 'react-router-dom';

export default function MovieCard({ movie }) {
  const navigate = useNavigate();
  const isNowShowing = movie.status === 'NOW_SHOWING';
  return (
    <div className="movie-card" onClick={() => navigate(`/movie/${movie.id}`)}>
      <img
        src={movie.posterUrl || 'https://picsum.photos/seed/movie/300/450'}
        alt={movie.title} loading="lazy"
      />
      <div className="card-body">
        <div className="title" title={movie.title}>{movie.title}</div>
        <div className="meta">{movie.genres?.slice(0, 2).join(' • ') || '—'}</div>
        <div className="meta">{movie.language} • {movie.duration} min</div>
        {Number(movie.rating) > 0 ? (
          <span className="rating-chip mt-1 d-inline-block">★ {Number(movie.rating).toFixed(1)}/10</span>
        ) : (
          <span className="meta mt-1 d-inline-block">Releasing {new Date(movie.releaseDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>
        )}
        <button
          className={`btn ${isNowShowing ? 'btn-bms-red' : 'btn-outline-secondary'} book-btn`}
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/movie/${movie.id}`);
          }}
        >
          {isNowShowing ? 'Book Tickets' : 'Notify Me'}
        </button>
      </div>
    </div>
  );
}
