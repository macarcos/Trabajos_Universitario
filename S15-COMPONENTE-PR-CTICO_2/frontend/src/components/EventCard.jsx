import './EventCard.css';

// Formatea la fecha ISO a un formato legible en espanol
const formatDate = (iso) => {
  const date = new Date(iso);
  return date.toLocaleDateString('es-ES', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
};

// Tarjeta que muestra un evento en el listado
const EventCard = ({ event, onEdit, onDelete }) => {
  return (
    <article className="event-card card">
      <div className="event-card-head">
        <span className={`badge badge-${event.status.replace(' ', '.')}`}>
          {event.status}
        </span>
        <span className="event-category">{event.category}</span>
      </div>

      <h3 className="event-title">{event.title}</h3>
      <p className="event-desc">{event.description}</p>

      <div className="event-meta">
        <span>📍 {event.location}</span>
        <span>📅 {formatDate(event.date)}</span>
        <span>👥 {event.capacity} personas</span>
      </div>

      <div className="event-card-actions">
        <button className="btn btn-ghost" onClick={() => onEdit(event)}>
          Editar
        </button>
        <button className="btn btn-danger" onClick={() => onDelete(event)}>
          Eliminar
        </button>
      </div>
    </article>
  );
};

export default EventCard;
