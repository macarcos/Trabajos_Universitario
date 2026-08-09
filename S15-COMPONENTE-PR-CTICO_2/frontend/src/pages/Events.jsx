import { useState, useEffect } from 'react';
import { eventService } from '../services/eventService.js';
import EventCard from '../components/EventCard.jsx';
import EventForm from '../components/EventForm.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import './Events.css';

// Pantalla principal del CRUD de eventos
const Events = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [search, setSearch] = useState('');

  // Estado del formulario (crear/editar)
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Estado del dialogo de confirmacion de borrado
  const [toDelete, setToDelete] = useState(null);

  // Carga los eventos desde la API
  const loadEvents = async (searchTerm = '') => {
    setLoading(true);
    try {
      const data = await eventService.getAll(searchTerm);
      setEvents(data);
      setError('');
    } catch (err) {
      setError('No se pudieron cargar los eventos');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvents();
  }, []);

  // Muestra un mensaje de exito temporal
  const flash = (msg) => {
    setSuccess(msg);
    setTimeout(() => setSuccess(''), 2500);
  };

  // Busqueda con Enter o boton
  const handleSearch = (e) => {
    e.preventDefault();
    loadEvents(search);
  };

  // Abrir formulario para crear
  const openCreate = () => {
    setEditing(null);
    setShowForm(true);
  };

  // Abrir formulario para editar
  const openEdit = (event) => {
    setEditing(event);
    setShowForm(true);
  };

  // Crear o actualizar segun el caso
  const handleSubmit = async (formData) => {
    setSubmitting(true);
    try {
      if (editing) {
        await eventService.update(editing._id, formData);
        flash('Evento actualizado correctamente');
      } else {
        await eventService.create(formData);
        flash('Evento creado correctamente');
      }
      setShowForm(false);
      setEditing(null);
      loadEvents(search);
    } catch (err) {
      setError(err.response?.data?.message || 'Error al guardar el evento');
    } finally {
      setSubmitting(false);
    }
  };

  // Confirmar y eliminar
  const handleDelete = async () => {
    try {
      await eventService.remove(toDelete._id);
      flash('Evento eliminado correctamente');
      setToDelete(null);
      loadEvents(search);
    } catch (err) {
      setError('Error al eliminar el evento');
      setToDelete(null);
    }
  };

  return (
    <main className="events container">
      <header className="events-head">
        <div>
          <h1>Mis eventos</h1>
          <p>Administra todos tus eventos desde aqui</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>
          + Nuevo evento
        </button>
      </header>

      <form className="events-search" onSubmit={handleSearch}>
        <input
          className="form-control"
          placeholder="Buscar por titulo..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button type="submit" className="btn btn-ghost">
          Buscar
        </button>
      </form>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {loading ? (
        <p className="loading-text">Cargando eventos...</p>
      ) : events.length === 0 ? (
        <div className="empty-state card">
          <h3>Aun no tienes eventos</h3>
          <p>Crea tu primer evento para empezar a organizarte.</p>
          <button className="btn btn-primary" onClick={openCreate}>
            Crear evento
          </button>
        </div>
      ) : (
        <section className="events-grid">
          {events.map((event) => (
            <EventCard
              key={event._id}
              event={event}
              onEdit={openEdit}
              onDelete={setToDelete}
            />
          ))}
        </section>
      )}

      {showForm && (
        <EventForm
          initialData={editing}
          onSubmit={handleSubmit}
          onCancel={() => {
            setShowForm(false);
            setEditing(null);
          }}
          submitting={submitting}
        />
      )}

      {toDelete && (
        <ConfirmDialog
          message={`Seguro que deseas eliminar "${toDelete.title}"? Esta accion no se puede deshacer.`}
          onConfirm={handleDelete}
          onCancel={() => setToDelete(null)}
        />
      )}
    </main>
  );
};

export default Events;
