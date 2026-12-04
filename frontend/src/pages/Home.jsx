import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { MOVIES, EVENTS, GENRES } from '../services/api.js';
import MovieCard from '../components/MovieCard.jsx';
import EventCard from '../components/EventCard.jsx';

export default function Home() {
  const [params, setParams] = useSearchParams();
  const search = params.get('search') || '';
  const genreFilter = params.get('genre') || '';
  const languageFilter = params.get('language') || '';

  const [trending, setTrending] = useState([]);
  const [nowShowing, setNowShowing] = useState([]);
  const [upcoming, setUpcoming] = useState([]);
  const [searchResults, setSearchResults] = useState(null);
  const [events, setEvents] = useState([]);
  const [genres, setGenres] = useState([]);
  const [languages, setLanguages] = useState([]);
  const [loading, setLoading] = useState(true);
  const city = localStorage.getItem('bms_city') || 'Mumbai';

  useEffect(() => {
    Promise.all([
      MOVIES.trending(), MOVIES.nowShowing(), MOVIES.upcoming(),
      EVENTS.all({ city }), GENRES(),
    ]).then(([tr, ns, up, ev, gn]) => {
      setTrending(tr.data);
      setNowShowing(ns.data);
      setUpcoming(up.data);
      setEvents(ev.data);
      setGenres(gn.data);
      const langs = [...new Set(ns.data.map((m) => m.language).concat(up.data.map((m) => m.language)))].sort();
      setLanguages(langs);
    }).finally(() => setLoading(false));
  }, [city]);

  useEffect(() => {
    if (!search && !genreFilter && !languageFilter) { setSearchResults(null); return; }
    MOVIES.all({ title: search || undefined, genre: genreFilter || undefined,
                 language: languageFilter || undefined })
      .then((r) => setSearchResults(r.data.movies));
  }, [search, genreFilter, languageFilter]);

  const setFilter = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    setParams(next);
  };

  const Section = ({ title, movies }) => movies.length ? (
    <>
      <div className="section-title container d-flex justify-content-between">
        <span>{title}</span>
      </div>
      <div className="container"><div className="movie-scroll">
        {movies.map((m) => <MovieCard key={m.id} movie={m} />)}
      </div></div>
    </>
  ) : null;

  if (loading) return <div className="page-loading">Loading movies...</div>;

  const cityEvents = events;

  return (
    <div>
      <div className="hero-strip">
        <div className="container">
          <h1>It all starts with a ticket!</h1>
          <p className="sub mb-4">Book movies, concerts, plays and sports in {city}.</p>
          <div className="d-flex flex-wrap gap-2 align-items-center bg-white rounded-4 p-2 d-inline-flex">
            <select className="form-select border-0 w-auto" value={genreFilter}
              onChange={(e) => setFilter('genre', e.target.value)}>
              <option value="">All Genres</option>
              {genres.map((g) => <option key={g} value={g}>{g}</option>)}
            </select>
            <select className="form-select border-0 w-auto" value={languageFilter}
              onChange={(e) => setFilter('language', e.target.value)}>
              <option value="">All Languages</option>
              {languages.map((l) => <option key={l} value={l}>{l}</option>)}
            </select>
            {(search || genreFilter || languageFilter) && (
              <button className="btn btn-sm btn-outline-danger" onClick={() => setParams({})}>Clear filters</button>
            )}
          </div>
        </div>
      </div>

      <div className="container mt-4">
        {searchResults ? (
          <>
            <div className="section-title">
              {searchResults.length
                ? `Search results (${searchResults.length})`
                : 'Search results'}
            </div>
            {searchResults.length ? (
              <div className="movie-scroll">
                {searchResults.map((m) => <MovieCard key={m.id} movie={m} />)}
              </div>
            ) : (
              <div className="empty-state">
                <div className="icon">🎬</div>
                <p>No movies matched your search. Try a different title or clear the filters.</p>
              </div>
            )}
          </>
        ) : (
          <>
            <Section title="🔥 Trending this week" movies={trending} />
            <Section title="Recommended for you" movies={nowShowing} />
            <Section title="⏳ Upcoming releases" movies={upcoming} />
            {cityEvents.length > 0 && (
              <>
                <div className="section-title">Best of Live Events in {city}</div>
                <div className="event-grid">
                  {cityEvents.slice(0, 6).map((e) => <EventCard key={e.id} event={e} />)}
                </div>
              </>
            )}

            {nowShowing.length > 0 && (
              <>
                <div className="section-title">Explore by genre</div>
                <div className="d-flex flex-wrap gap-2 mb-4">
                  {genres.map((g) => (
                    <button key={g} className="btn btn-sm btn-outline-danger rounded-pill"
                      onClick={() => { const n = new URLSearchParams(); n.set('genre', g); setParams(n); }}>
                      {g}
                    </button>
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
