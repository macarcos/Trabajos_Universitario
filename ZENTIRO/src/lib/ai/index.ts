/**
 * Exportaciones del módulo de IA
 */

// Servicios principales
export {
  generarRutina,
  generarDieta,
  modificarEjercicio,
  ajustarComida,
} from './servicio';

// Gestión de créditos
export {
  verificarCreditos,
  descontarCreditos,
  registrarConsumoIA,
  reembolsarCreditos,
  obtenerEstadoCreditos,
} from './creditos';

// Configuración
export {
  MODELO_IA,
  CONFIG_OPENAI,
  COSTOS_TOKENS,
  CREDITOS_POR_ACCION,
  ERRORES_IA,
  calcularCostoReal,
} from './config';

// Schemas y tipos
export {
  rutinaGeneradaSchema,
  ejercicioAlternativoSchema,
  dietaGeneradaSchema,
  comidaAjustadaSchema,
  parsearRespuestaIA,
  type RutinaGenerada,
  type EjercicioAlternativo,
  type DietaGenerada,
  type ComidaAjustada,
} from './schemas';
