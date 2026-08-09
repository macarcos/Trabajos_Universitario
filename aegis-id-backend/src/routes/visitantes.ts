import { Router } from 'express';
import {
  crearSolicitudVisitante,
  obtenerSolicitudes,
  aprobarSolicitud,
  rechazarSolicitud,
  corregirDecision,
  eliminarSolicitudes,
  eliminarSolicitudIndividual,
} from '../controllers/visitanteController';
import { authenticateToken, requireAdmin } from '../middleware/auth';

const router = Router();

// Público: formulario de solicitud de visitante
router.post('/solicitar', crearSolicitudVisitante);

// Resto: panel administración (solo Admin + JWT)
router.use(authenticateToken, requireAdmin);
router.get('/', obtenerSolicitudes);
router.put('/:id/aprobar', aprobarSolicitud);
router.put('/:id/rechazar', rechazarSolicitud);
router.put('/:id/corregir', corregirDecision);
router.post('/eliminar', eliminarSolicitudes);
router.delete('/:id', eliminarSolicitudIndividual);

export default router;
