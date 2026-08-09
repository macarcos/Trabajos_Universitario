/**
 * Traducciones de la aplicación
 */

import type { Idioma } from './config';

export const traducciones = {
  // ==========================================
  // Navegación y UI general
  // ==========================================
  nav: {
    inicio: { es: 'Inicio', en: 'Home' },
    rutinas: { es: 'Rutinas', en: 'Routines' },
    dietas: { es: 'Dietas', en: 'Diets' },
    entrenar: { es: 'Entrenar', en: 'Train' },
    chat: { es: 'Chat', en: 'Chat' },
    estudiantes: { es: 'Estudiantes', en: 'Students' },
    suscripcion: { es: 'Suscripción', en: 'Subscription' },
    perfil: { es: 'Perfil', en: 'Profile' },
    cerrarSesion: { es: 'Cerrar sesión', en: 'Log out' },
  },

  // ==========================================
  // Autenticación
  // ==========================================
  auth: {
    iniciarSesion: { es: 'Iniciar sesión', en: 'Log in' },
    registrarse: { es: 'Registrarse', en: 'Sign up' },
    email: { es: 'Correo electrónico', en: 'Email' },
    contrasena: { es: 'Contraseña', en: 'Password' },
    confirmarContrasena: { es: 'Confirmar contraseña', en: 'Confirm password' },
    olvidasteContrasena: { es: '¿Olvidaste tu contraseña?', en: 'Forgot password?' },
    noTienesCuenta: { es: '¿No tienes cuenta?', en: "Don't have an account?" },
    yaTienesCuenta: { es: '¿Ya tienes cuenta?', en: 'Already have an account?' },
    continuarConGoogle: { es: 'Continuar con Google', en: 'Continue with Google' },
    verificarEmail: { es: 'Verificar email', en: 'Verify email' },
    recuperarContrasena: { es: 'Recuperar contraseña', en: 'Reset password' },
    nuevaContrasena: { es: 'Nueva contraseña', en: 'New password' },
  },

  // ==========================================
  // Onboarding
  // ==========================================
  onboarding: {
    titulo: { es: 'Configura tu perfil', en: 'Set up your profile' },
    paso1Titulo: { es: '¿Cuál es tu rol?', en: 'What is your role?' },
    rolUsuario: { es: 'Usuario', en: 'User' },
    rolEntrenador: { es: 'Entrenador', en: 'Trainer' },
    paso2Titulo: { es: 'Tus datos físicos', en: 'Your physical data' },
    peso: { es: 'Peso (kg)', en: 'Weight (kg)' },
    altura: { es: 'Altura (cm)', en: 'Height (cm)' },
    paso3Titulo: { es: '¿Cuál es tu objetivo?', en: 'What is your goal?' },
    perderPeso: { es: 'Perder peso', en: 'Lose weight' },
    ganarMusculo: { es: 'Ganar músculo', en: 'Build muscle' },
    mantener: { es: 'Mantenerme', en: 'Maintain' },
    resistencia: { es: 'Mejorar resistencia', en: 'Improve endurance' },
    flexibilidad: { es: 'Flexibilidad', en: 'Flexibility' },
    paso4Titulo: { es: 'Tu nivel y disponibilidad', en: 'Your level and availability' },
    nivel: { es: 'Nivel de experiencia', en: 'Experience level' },
    principiante: { es: 'Principiante', en: 'Beginner' },
    intermedio: { es: 'Intermedio', en: 'Intermediate' },
    avanzado: { es: 'Avanzado', en: 'Advanced' },
    diasEntrenamiento: { es: 'Días de entrenamiento por semana', en: 'Training days per week' },
    siguiente: { es: 'Siguiente', en: 'Next' },
    anterior: { es: 'Anterior', en: 'Back' },
    finalizar: { es: 'Finalizar', en: 'Finish' },
  },

  // ==========================================
  // Dashboard
  // ==========================================
  dashboard: {
    bienvenido: { es: 'Bienvenido', en: 'Welcome' },
    tuRutina: { es: 'Tu rutina', en: 'Your routine' },
    tuDieta: { es: 'Tu dieta', en: 'Your diet' },
    creditos: { es: 'Créditos', en: 'Credits' },
    creditosRestantes: { es: 'créditos restantes', en: 'credits remaining' },
    generarRutina: { es: 'Generar rutina', en: 'Generate routine' },
    generarDieta: { es: 'Generar diet plan', en: 'Generate diet' },
    empezarEntrenar: { es: 'Empezar a entrenar', en: 'Start training' },
    verRutinas: { es: 'Ver rutinas', en: 'View routines' },
    verDietas: { es: 'Ver dietas', en: 'View diets' },
  },

  // ==========================================
  // Rutinas
  // ==========================================
  rutinas: {
    titulo: { es: 'Mis rutinas', en: 'My routines' },
    nueva: { es: 'Nueva rutina', en: 'New routine' },
    generar: { es: 'Generar con IA', en: 'Generate with AI' },
    nombre: { es: 'Nombre de la rutina', en: 'Routine name' },
    dias: { es: 'días', en: 'days' },
    ejercicios: { es: 'ejercicios', en: 'exercises' },
    series: { es: 'series', en: 'sets' },
    repeticiones: { es: 'repeticiones', en: 'reps' },
    peso: { es: 'Peso', en: 'Weight' },
    descanso: { es: 'Descanso', en: 'Rest' },
    sinRutinas: { es: 'No tienes rutinas aún', en: "You don't have any routines yet" },
  },

  // ==========================================
  // Dietas
  // ==========================================
  dietas: {
    titulo: { es: 'Mis dietas', en: 'My diets' },
    nueva: { es: 'Nueva dieta', en: 'New diet' },
    generar: { es: 'Generar con IA', en: 'Generate with AI' },
    calorias: { es: 'calorías', en: 'calories' },
    proteinas: { es: 'Proteínas', en: 'Protein' },
    carbohidratos: { es: 'Carbohidratos', en: 'Carbs' },
    grasas: { es: 'Grasas', en: 'Fat' },
    desayuno: { es: 'Desayuno', en: 'Breakfast' },
    almuerzo: { es: 'Almuerzo', en: 'Lunch' },
    cena: { es: 'Cena', en: 'Dinner' },
    snack: { es: 'Snack', en: 'Snack' },
    ingredientes: { es: 'Ingredientes', en: 'Ingredients' },
    sinDietas: { es: 'No tienes dietas aún', en: "You don't have any diets yet" },
  },

  // ==========================================
  // Entrenamiento
  // ==========================================
  entrenamiento: {
    titulo: { es: 'Modo entrenamiento', en: 'Training mode' },
    descanso: { es: 'Descanso', en: 'Rest' },
    siguiente: { es: 'Siguiente', en: 'Next' },
    omitir: { es: 'Omitir', en: 'Skip' },
    completado: { es: '¡Completado!', en: 'Completed!' },
    serieActual: { es: 'Serie actual', en: 'Current set' },
    ejercicioActual: { es: 'Ejercicio actual', en: 'Current exercise' },
    tiempoDescanso: { es: 'Tiempo de descanso', en: 'Rest time' },
  },

  // ==========================================
  // Chat
  // ==========================================
  chat: {
    titulo: { es: 'Mensajes', en: 'Messages' },
    enviar: { es: 'Enviar', en: 'Send' },
    escribeMensaje: { es: 'Escribe un mensaje...', en: 'Write a message...' },
    sinConversaciones: { es: 'No tienes conversaciones', en: 'No conversations' },
    sinMensajes: { es: 'No hay mensajes aún', en: 'No messages yet' },
  },

  // ==========================================
  // Suscripción
  // ==========================================
  suscripcion: {
    titulo: { es: 'Tu suscripción', en: 'Your subscription' },
    planActual: { es: 'Plan actual', en: 'Current plan' },
    cambiarPlan: { es: 'Cambiar plan', en: 'Change plan' },
    cancelar: { es: 'Cancelar suscripción', en: 'Cancel subscription' },
    pausar: { es: 'Pausar', en: 'Pause' },
    reanudar: { es: 'Reanudar', en: 'Resume' },
    mensual: { es: 'Mensual', en: 'Monthly' },
    anual: { es: 'Anual', en: 'Annual' },
    ahorras: { es: 'Ahorras', en: 'Save' },
    porMes: { es: '/mes', en: '/month' },
    porAno: { es: '/año', en: '/year' },
    elegirPlan: { es: 'Elegir plan', en: 'Choose plan' },
    planActivo: { es: 'Plan activo', en: 'Active plan' },
  },

  // ==========================================
  // Entrenador
  // ==========================================
  entrenador: {
    misEstudiantes: { es: 'Mis estudiantes', en: 'My students' },
    invitar: { es: 'Invitar estudiante', en: 'Invite student' },
    emailEstudiante: { es: 'Email del estudiante', en: 'Student email' },
    enviarInvitacion: { es: 'Enviar invitación', en: 'Send invitation' },
    asignarRutina: { es: 'Asignar rutina', en: 'Assign routine' },
    terminarRelacion: { es: 'Terminar relación', en: 'End relationship' },
    slotsDisponibles: { es: 'slots disponibles', en: 'slots available' },
    sinEstudiantes: { es: 'No tienes estudiantes', en: 'No students yet' },
  },

  // ==========================================
  // Errores y mensajes
  // ==========================================
  errores: {
    generico: { es: 'Ha ocurrido un error', en: 'An error occurred' },
    noAutorizado: { es: 'No autorizado', en: 'Not authorized' },
    noEncontrado: { es: 'No encontrado', en: 'Not found' },
    sinCreditos: { es: 'No tienes suficientes créditos', en: 'Not enough credits' },
    campoRequerido: { es: 'Este campo es requerido', en: 'This field is required' },
    emailInvalido: { es: 'Email inválido', en: 'Invalid email' },
    contrasenaCorta: { es: 'La contraseña es muy corta', en: 'Password is too short' },
  },

  // ==========================================
  // Acciones generales
  // ==========================================
  acciones: {
    guardar: { es: 'Guardar', en: 'Save' },
    cancelar: { es: 'Cancelar', en: 'Cancel' },
    eliminar: { es: 'Eliminar', en: 'Delete' },
    editar: { es: 'Editar', en: 'Edit' },
    ver: { es: 'Ver', en: 'View' },
    crear: { es: 'Crear', en: 'Create' },
    buscar: { es: 'Buscar', en: 'Search' },
    filtrar: { es: 'Filtrar', en: 'Filter' },
    cargarMas: { es: 'Cargar más', en: 'Load more' },
    aceptar: { es: 'Aceptar', en: 'Accept' },
    rechazar: { es: 'Rechazar', en: 'Reject' },
    confirmar: { es: 'Confirmar', en: 'Confirm' },
  },

  // ==========================================
  // Landing y marketing
  // ==========================================
  landing: {
    heroTitulo: {
      es: 'Tu entrenador personal con IA',
      en: 'Your AI personal trainer'
    },
    heroSubtitulo: {
      es: 'Rutinas y dietas personalizadas generadas por inteligencia artificial',
      en: 'Personalized routines and diets generated by artificial intelligence'
    },
    empezarGratis: { es: 'Empezar gratis', en: 'Start free' },
    verPlanes: { es: 'Ver planes', en: 'View plans' },
    caracteristica1Titulo: { es: 'Rutinas personalizadas', en: 'Personalized routines' },
    caracteristica1Desc: {
      es: 'Generadas con IA según tu objetivo, nivel y disponibilidad',
      en: 'AI-generated based on your goal, level and availability'
    },
    caracteristica2Titulo: { es: 'Planes de alimentación', en: 'Meal plans' },
    caracteristica2Desc: {
      es: 'Dietas adaptadas a tus macros y restricciones',
      en: 'Diets adapted to your macros and restrictions'
    },
    caracteristica3Titulo: { es: 'Modo entrenamiento', en: 'Training mode' },
    caracteristica3Desc: {
      es: 'Timer, series y registro de progreso integrado',
      en: 'Built-in timer, sets and progress tracking'
    },
  },

  // ==========================================
  // Footer y legal
  // ==========================================
  footer: {
    derechos: { es: 'Todos los derechos reservados', en: 'All rights reserved' },
    privacidad: { es: 'Política de privacidad', en: 'Privacy policy' },
    terminos: { es: 'Términos de servicio', en: 'Terms of service' },
    cookies: { es: 'Política de cookies', en: 'Cookie policy' },
    contacto: { es: 'Contacto', en: 'Contact' },
  },
} as const;

/**
 * Obtiene una traducción
 */
export function t(
  clave: string,
  idioma: Idioma = 'es'
): string {
  const partes = clave.split('.');
  let resultado: unknown = traducciones;

  for (const parte of partes) {
    if (resultado && typeof resultado === 'object' && parte in resultado) {
      resultado = (resultado as Record<string, unknown>)[parte];
    } else {
      return clave; // Devolver la clave si no existe
    }
  }

  if (resultado && typeof resultado === 'object' && idioma in resultado) {
    return (resultado as Record<string, string>)[idioma] ?? clave;
  }

  return clave;
}
