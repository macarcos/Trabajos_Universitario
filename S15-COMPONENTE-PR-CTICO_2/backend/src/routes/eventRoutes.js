import express from 'express';
import {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
  getStats,
} from '../controllers/eventController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validate.js';
import { eventRules } from '../validators/eventValidator.js';

const router = express.Router();

// Todas las rutas de eventos requieren autenticacion
router.use(protect);

router.get('/stats', getStats);
router.route('/').get(getEvents).post(eventRules, validate, createEvent);
router
  .route('/:id')
  .get(getEventById)
  .put(eventRules, validate, updateEvent)
  .delete(deleteEvent);

export default router;
