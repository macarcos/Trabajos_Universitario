import Event from '../models/Event.js';

// @desc    Obtener todos los eventos del usuario autenticado
// @route   GET /api/events
// @access  Privado
export const getEvents = async (req, res, next) => {
  try {
    // Filtro opcional por busqueda de texto en el titulo
    const { search } = req.query;
    const filter = { owner: req.user._id };
    if (search) {
      filter.title = { $regex: search, $options: 'i' };
    }

    const events = await Event.find(filter).sort({ date: 1 });
    res.json(events);
  } catch (error) {
    next(error);
  }
};

// @desc    Obtener un evento por id
// @route   GET /api/events/:id
// @access  Privado
export const getEventById = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({ message: 'Evento no encontrado' });
    }

    // Solo el dueno puede verlo
    if (event.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'No autorizado' });
    }

    res.json(event);
  } catch (error) {
    next(error);
  }
};

// @desc    Crear un nuevo evento
// @route   POST /api/events
// @access  Privado
export const createEvent = async (req, res, next) => {
  try {
    const event = await Event.create({
      ...req.body,
      owner: req.user._id,
    });
    res.status(201).json(event);
  } catch (error) {
    next(error);
  }
};

// @desc    Actualizar un evento
// @route   PUT /api/events/:id
// @access  Privado
export const updateEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({ message: 'Evento no encontrado' });
    }

    if (event.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'No autorizado' });
    }

    const updated = await Event.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.json(updated);
  } catch (error) {
    next(error);
  }
};

// @desc    Eliminar un evento
// @route   DELETE /api/events/:id
// @access  Privado
export const deleteEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({ message: 'Evento no encontrado' });
    }

    if (event.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'No autorizado' });
    }

    await event.deleteOne();
    res.json({ message: 'Evento eliminado correctamente' });
  } catch (error) {
    next(error);
  }
};

// @desc    Estadisticas para el dashboard
// @route   GET /api/events/stats
// @access  Privado
export const getStats = async (req, res, next) => {
  try {
    const owner = req.user._id;
    const total = await Event.countDocuments({ owner });
    const programados = await Event.countDocuments({
      owner,
      status: 'Programado',
    });
    const finalizados = await Event.countDocuments({
      owner,
      status: 'Finalizado',
    });

    // Suma de aforo de todos los eventos del usuario
    const aforoAgg = await Event.aggregate([
      { $match: { owner } },
      { $group: { _id: null, total: { $sum: '$capacity' } } },
    ]);
    const aforoTotal = aforoAgg.length > 0 ? aforoAgg[0].total : 0;

    res.json({ total, programados, finalizados, aforoTotal });
  } catch (error) {
    next(error);
  }
};
