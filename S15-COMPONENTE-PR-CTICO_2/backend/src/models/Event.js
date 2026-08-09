import mongoose from 'mongoose';

// Entidad principal del CRUD: un evento creado por un usuario
const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'El titulo es obligatorio'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'La descripcion es obligatoria'],
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'La categoria es obligatoria'],
      enum: ['Conferencia', 'Taller', 'Concierto', 'Deportivo', 'Social', 'Otro'],
      default: 'Otro',
    },
    location: {
      type: String,
      required: [true, 'La ubicacion es obligatoria'],
      trim: true,
    },
    date: {
      type: Date,
      required: [true, 'La fecha es obligatoria'],
    },
    capacity: {
      type: Number,
      required: [true, 'El aforo es obligatorio'],
      min: [1, 'El aforo debe ser al menos 1'],
    },
    status: {
      type: String,
      enum: ['Programado', 'En curso', 'Finalizado', 'Cancelado'],
      default: 'Programado',
    },
    // Relacion: cada evento pertenece a un usuario (creador)
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

const Event = mongoose.model('Event', eventSchema);
export default Event;
