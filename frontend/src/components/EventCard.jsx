export default function EventCard({ event }) {
  return (
    <div className="event-card">
      <img src={event.imageUrl || 'https://picsum.photos/seed/event/600/400'} alt={event.title} loading="lazy" />
      <div className="p-3">
        <div className="d-flex justify-content-between align-items-center mb-1">
          <span className="cat-chip">{event.category}</span>
          <small className="text-muted">
            {new Date(event.eventDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
          </small>
        </div>
        <div className="fw-bold">{event.title}</div>
        <div className="text-muted small">{event.venue}, {event.city}</div>
        <div className="mt-2 d-flex justify-content-between align-items-center">
          <span className="fw-semibold text-danger">From ₹{Number(event.priceFrom).toLocaleString('en-IN')}</span>
        </div>
      </div>
    </div>
  );
}
