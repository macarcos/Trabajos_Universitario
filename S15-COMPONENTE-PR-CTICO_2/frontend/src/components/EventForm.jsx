import { useState, useEffect } from 'react';
import './EventForm.css';

const CATEGORIES = ['Conferencia', 'Taller', 'Concierto', 'Deportivo', 'Social', 'Otro'];
const STATUSES = ['Programado', 'En curso', 'Finalizado', 'Cancelado'];

const emptyForm = {
  title: '',
  description: '',
  category: 'Conferencia',
  location: '',
  date: '',
  capacity: '',
  status: 'Programado',
};

// Formulario controlado reutilizable para crear y editar eventos
const EventForm = ({ initialData, onSubmit, onCancel, submitting }) => {
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});

  // Si recibe datos iniciales (edicion), rellena el formulario
  useEffect(() => {
    if (initialData) {
      setForm({
        title: initialData.title || '',
        description: initialData.description || '',
        category: initialData.category || 'Conferencia',
        location: initialData.location || '',
        date: initialData.date ? initialData.date.substring(0, 10) : '',
        capacity: initialData.capacity || '',
        status: initialData.status || 'Programado',
      });
    }
  }, [initialData]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Validacion en el cliente antes de enviar
  const validate = () => {
    const err = {};
    if (!form.title.trim()) err.title = 'El titulo es obligatorio';
    if (!form.description.trim()) err.description = 'La descripcion es obligatoria';
    if (!form.location.trim()) err.location = 'La ubicacion es obligatoria';
    if (!form.date) err.date = 'La fecha es obligatoria';
    if (!form.capacity || Number(form.capacity) < 1)
      err.capacity = 'El aforo debe ser mayor a 0';
    setErrors(err);
    return Object.keys(err).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({ ...form, capacity: Number(form.capacity) });
  };

  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal card" onClick={(e) => e.stopPropagation()}>
        <h3>{initialData ? 'Editar evento' : 'Nuevo evento'}</h3>
        <form onSubmit={handleSubmit} className="event-form">
          <div className="form-group">
            <label>Titulo</label>
            <input
              className="form-control"
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="Ej. Congreso de Tecnologia 2026"
            />
            {errors.title && <p className="field-error">{errors.title}</p>}
          </div>

          <div className="form-group">
            <label>Descripcion</label>
            <textarea
              className="form-control"
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Describe brevemente el evento"
            />
            {errors.description && (
              <p className="field-error">{errors.description}</p>
            )}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Categoria</label>
              <select
                className="form-control"
                name="category"
                value={form.category}
                onChange={handleChange}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Estado</label>
              <select
                className="form-control"
                name="status"
                value={form.status}
                onChange={handleChange}
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Ubicacion</label>
            <input
              className="form-control"
              name="location"
              value={form.location}
              onChange={handleChange}
              placeholder="Ej. Auditorio Central, Milagro"
            />
            {errors.location && <p className="field-error">{errors.location}</p>}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Fecha</label>
              <input
                type="date"
                className="form-control"
                name="date"
                value={form.date}
                onChange={handleChange}
              />
              {errors.date && <p className="field-error">{errors.date}</p>}
            </div>

            <div className="form-group">
              <label>Aforo</label>
              <input
                type="number"
                className="form-control"
                name="capacity"
                value={form.capacity}
                onChange={handleChange}
                placeholder="Ej. 150"
                min="1"
              />
              {errors.capacity && (
                <p className="field-error">{errors.capacity}</p>
              )}
            </div>
          </div>

          <div className="modal-actions">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={onCancel}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
            >
              {submitting ? 'Guardando...' : 'Guardar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EventForm;
