import { Router } from 'express';
import {
  login,
  registrar,
  obtenerPersonas,
  eliminarPersona,
  actualizarPersona,
  cambiarPassword,
  obtenerVectoresFaciales,
  buscarPorRFID,
  obtenerNotificaciones,
  marcarNotificacionesLeidas,
  solicitarRecuperacion,            
  verificarCodigoRecuperacion,      
  resetearPasswordOlvidada          
} from '../controllers/userController';

import {
  registrarAcceso,
  obtenerUltimosAccesos,
  obtenerHistorialCompleto,
  borrarHistorial,
  verificarAccesoPorRFID,
  validarRFID,
  obtenerEstadisticas,
  obtenerGraficos,
} from '../controllers/accesoController';

import {
  authenticateToken,
  requireAdmin,
  requireSelfOrAdmin,
  requireCambiarPassBody,
  requireNotifOwner,
} from '../middleware/auth';

import visitantesRoutes from './visitantes';
import matriculasRoutes from './matriculas';

const router = Router();

// --- Público ---
router.post('/login', login);

// 🔥 NUEVAS RUTAS PÚBLICAS PARA RECUPERAR CONTRASEÑA
router.post('/recuperar-solicitar', solicitarRecuperacion);
router.post('/recuperar-verificar', verificarCodigoRecuperacion);
router.post('/recuperar-reset', resetearPasswordOlvidada);

// --- Visitantes: la solicitud pública se define en visitantes.ts ---
router.use('/visitantes', visitantesRoutes);

// --- Hardware / flujos sin sesión web (mantener accesibles para lectores) ---
router.post('/acceso/validar-rfid', validarRFID);
router.post('/acceso/rfid', verificarAccesoPorRFID);
router.get('/rfid/:rfid_code', buscarPorRFID);

// --- Requiere sesión (cualquier rol autenticado) ---
router.get(
  '/personas',
  authenticateToken,
  obtenerPersonas
);
router.put(
  '/personas/:id',
  authenticateToken,
  requireSelfOrAdmin('id'),
  actualizarPersona
);
router.post(
  '/cambiar-pass',
  authenticateToken,
  requireCambiarPassBody,
  cambiarPassword
);
router.get(
  '/notificaciones/:id',
  authenticateToken,
  requireNotifOwner,
  obtenerNotificaciones
);
router.put(
  '/notificaciones/leer/:id',
  authenticateToken,
  requireNotifOwner,
  marcarNotificacionesLeidas
);

router.use('/matriculas', authenticateToken, matriculasRoutes);

// --- Solo Admin ---
router.post(
  '/registrar',
  authenticateToken,
  requireAdmin,
  registrar
);
router.delete(
  '/personas/:id',
  authenticateToken,
  requireAdmin,
  eliminarPersona
);

router.get(
  '/vectores-faciales',
  authenticateToken,
  requireAdmin,
  obtenerVectoresFaciales
);

router.get(
  '/acceso/ultimos',
  authenticateToken,
  requireAdmin,
  obtenerUltimosAccesos
);
router.post(
  '/acceso',
  authenticateToken,
  requireAdmin,
  registrarAcceso
);

router.get(
  '/acceso/historial',
  authenticateToken,
  requireAdmin,
  obtenerHistorialCompleto
);
router.delete(
  '/acceso/historial',
  authenticateToken,
  requireAdmin,
  borrarHistorial
);

router.get(
  '/acceso/estadisticas',
  authenticateToken,
  requireAdmin,
  obtenerEstadisticas
);
router.get(
  '/acceso/graficos',
  authenticateToken,
  requireAdmin,
  obtenerGraficos
);
router.get(
  '/dashboard/stats',
  authenticateToken,
  requireAdmin,
  obtenerGraficos
);

export default router;