'use server';

/**
 * Server Actions para autenticación
 * Todas las validaciones se hacen en el servidor para seguridad
 */

import { createClient, createServiceClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { headers } from 'next/headers';
import {
  crearEsquemaLogin,
  crearEsquemaRegistro,
  crearEsquemaRecuperarContrasena,
  crearEsquemaRestablecerContrasena,
} from '@/lib/validations/auth';
import { obtenerIdiomaActual } from '@/lib/i18n/servidor';
import type { Idioma } from '@/lib/i18n';

// Tipos para respuestas
interface ActionResponse {
  success: boolean;
  error?: string;
  message?: string;
}

const MENSAJES = {
  es: {
    demasiadosIntentos: (segundos?: number) => `Demasiados intentos. Espera ${segundos} segundos.`,
    errorValidacion: 'Error de validación',
    revisaEmail: 'Revisa tu email para confirmar tu cuenta',
    siEmailExiste: 'Si el email existe, recibirás un enlace de recuperación',
    contrasenaActualizada: 'Contraseña actualizada correctamente',
    noAutenticado: 'No hay usuario autenticado',
    emailReenviado: 'Email de verificación reenviado',
  },
  en: {
    demasiadosIntentos: (segundos?: number) => `Too many attempts. Wait ${segundos} seconds.`,
    errorValidacion: 'Validation error',
    revisaEmail: 'Check your email to confirm your account',
    siEmailExiste: "If the email exists, you'll receive a recovery link",
    contrasenaActualizada: 'Password updated successfully',
    noAutenticado: 'No authenticated user',
    emailReenviado: 'Verification email resent',
  },
};

// Rate limiting simple (en producción usar Redis)
const intentosLogin = new Map<string, { count: number; timestamp: number }>();
const LIMITE_INTENTOS = 5;
const TIEMPO_BLOQUEO = 60 * 1000; // 1 minuto

/**
 * Obtener IP del cliente para rate limiting
 */
async function obtenerIP(): Promise<string> {
  const headersList = await headers();
  return (
    headersList.get('x-forwarded-for')?.split(',')[0] ||
    headersList.get('x-real-ip') ||
    'unknown'
  );
}

/**
 * Verificar rate limiting
 */
function verificarRateLimit(ip: string): { permitido: boolean; segundosRestantes?: number } {
  const ahora = Date.now();
  const registro = intentosLogin.get(ip);

  if (!registro) {
    intentosLogin.set(ip, { count: 1, timestamp: ahora });
    return { permitido: true };
  }

  // Reiniciar si pasó el tiempo de bloqueo
  if (ahora - registro.timestamp > TIEMPO_BLOQUEO) {
    intentosLogin.set(ip, { count: 1, timestamp: ahora });
    return { permitido: true };
  }

  // Verificar límite
  if (registro.count >= LIMITE_INTENTOS) {
    const segundosRestantes = Math.ceil(
      (TIEMPO_BLOQUEO - (ahora - registro.timestamp)) / 1000
    );
    return { permitido: false, segundosRestantes };
  }

  // Incrementar contador
  registro.count++;
  return { permitido: true };
}

/**
 * Registrar intento fallido
 */
function registrarIntentoFallido(ip: string): void {
  const registro = intentosLogin.get(ip);
  if (registro) {
    registro.count++;
  }
}

/**
 * Limpiar intentos exitosos
 */
function limpiarIntentos(ip: string): void {
  intentosLogin.delete(ip);
}

/**
 * Iniciar sesión
 */
export async function iniciarSesion(formData: FormData): Promise<ActionResponse> {
  const idioma = await obtenerIdiomaActual();
  const m = MENSAJES[idioma];
  const ip = await obtenerIP();

  // Verificar rate limiting
  const rateLimit = verificarRateLimit(ip);
  if (!rateLimit.permitido) {
    return {
      success: false,
      error: m.demasiadosIntentos(rateLimit.segundosRestantes),
    };
  }

  // Validar datos
  const datos = {
    email: formData.get('email'),
    contrasena: formData.get('contrasena'),
  };

  const validacion = crearEsquemaLogin(idioma).safeParse(datos);
  if (!validacion.success) {
    registrarIntentoFallido(ip);
    return {
      success: false,
      error: validacion.error.errors[0]?.message || m.errorValidacion,
    };
  }

  const supabase = await createClient();

  const { data, error } = await supabase.auth.signInWithPassword({
    email: validacion.data.email,
    password: validacion.data.contrasena,
  });

  if (error) {
    registrarIntentoFallido(ip);

    // Log de seguridad (usar service client para no depender de la sesión)
    const serviceClient = await createServiceClient();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (serviceClient.from('logs_seguridad') as any).insert({
      evento: 'login_fallido',
      ip_address: ip,
      detalles: { email: validacion.data.email, error: error.message },
    });

    return {
      success: false,
      error: traducirErrorAuth(error.message, idioma),
    };
  }

  // Login exitoso
  limpiarIntentos(ip);

  // Log de seguridad con service client
  if (data.user) {
    const serviceClient = await createServiceClient();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (serviceClient.from('logs_seguridad') as any).insert({
      usuario_id: data.user.id,
      evento: 'login_exitoso',
      ip_address: ip,
    });
  }

  return { success: true };
}

/**
 * Registrar nuevo usuario
 */
export async function registrarse(formData: FormData): Promise<ActionResponse> {
  const idioma = await obtenerIdiomaActual();
  const m = MENSAJES[idioma];
  const ip = await obtenerIP();

  // Validar datos
  const datos = {
    nombre: formData.get('nombre'),
    email: formData.get('email'),
    contrasena: formData.get('contrasena'),
    confirmarContrasena: formData.get('confirmarContrasena'),
  };

  const validacion = crearEsquemaRegistro(idioma).safeParse(datos);
  if (!validacion.success) {
    return {
      success: false,
      error: validacion.error.errors[0]?.message || m.errorValidacion,
    };
  }

  const supabase = await createClient();

  const { data, error } = await supabase.auth.signUp({
    email: validacion.data.email,
    password: validacion.data.contrasena,
    options: {
      data: {
        nombre_completo: validacion.data.nombre,
      },
    },
  });

  if (error) {
    return {
      success: false,
      error: traducirErrorAuth(error.message, idioma),
    };
  }

  // Actualizar nombre e idioma en perfil (el trigger ya creó el perfil)
  if (data.user) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase.from('perfiles') as any)
      .update({ nombre_completo: validacion.data.nombre, idioma })
      .eq('id', data.user.id);

    // Log de seguridad
    const serviceClient = await createServiceClient();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (serviceClient.from('logs_seguridad') as any).insert({
      usuario_id: data.user.id,
      evento: 'registro',
      ip_address: ip,
    });
  }

  return {
    success: true,
    message: m.revisaEmail,
  };
}

/**
 * Cerrar sesión
 */
export async function cerrarSesion(): Promise<void> {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();

  if (user) {
    const ip = await obtenerIP();
    const serviceClient = await createServiceClient();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (serviceClient.from('logs_seguridad') as any).insert({
      usuario_id: user.id,
      evento: 'logout',
      ip_address: ip,
    });
  }

  await supabase.auth.signOut();
  redirect('/');
}

/**
 * Enviar email de recuperación de contraseña
 */
export async function recuperarContrasena(formData: FormData): Promise<ActionResponse> {
  const idioma = await obtenerIdiomaActual();
  const m = MENSAJES[idioma];
  const datos = {
    email: formData.get('email'),
  };

  const validacion = crearEsquemaRecuperarContrasena(idioma).safeParse(datos);
  if (!validacion.success) {
    return {
      success: false,
      error: validacion.error.errors[0]?.message || m.errorValidacion,
    };
  }

  const supabase = await createClient();

  const { error } = await supabase.auth.resetPasswordForEmail(
    validacion.data.email,
    {
      redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/callback?type=recovery`,
    }
  );

  if (error) {
    return {
      success: false,
      error: traducirErrorAuth(error.message, idioma),
    };
  }

  // Log de seguridad
  const ip = await obtenerIP();
  const serviceClient = await createServiceClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await (serviceClient.from('logs_seguridad') as any).insert({
    evento: 'recuperar_contrasena_solicitado',
    ip_address: ip,
    detalles: { email: validacion.data.email },
  });

  return {
    success: true,
    message: m.siEmailExiste,
  };
}

/**
 * Restablecer contraseña (después de usar enlace de recuperación)
 */
export async function restablecerContrasena(formData: FormData): Promise<ActionResponse> {
  const idioma = await obtenerIdiomaActual();
  const m = MENSAJES[idioma];
  const datos = {
    contrasena: formData.get('contrasena'),
    confirmarContrasena: formData.get('confirmarContrasena'),
  };

  const validacion = crearEsquemaRestablecerContrasena(idioma).safeParse(datos);
  if (!validacion.success) {
    return {
      success: false,
      error: validacion.error.errors[0]?.message || m.errorValidacion,
    };
  }

  const supabase = await createClient();

  const { error } = await supabase.auth.updateUser({
    password: validacion.data.contrasena,
  });

  if (error) {
    return {
      success: false,
      error: traducirErrorAuth(error.message, idioma),
    };
  }

  // Log de seguridad
  const { data: { user } } = await supabase.auth.getUser();
  if (user) {
    const ip = await obtenerIP();
    const serviceClient = await createServiceClient();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (serviceClient.from('logs_seguridad') as any).insert({
      usuario_id: user.id,
      evento: 'contrasena_restablecida',
      ip_address: ip,
    });
  }

  return {
    success: true,
    message: m.contrasenaActualizada,
  };
}

/**
 * Reenviar email de verificación
 */
export async function reenviarVerificacion(): Promise<ActionResponse> {
  const idioma = await obtenerIdiomaActual();
  const m = MENSAJES[idioma];
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();

  if (!user?.email) {
    return {
      success: false,
      error: m.noAutenticado,
    };
  }

  const { error } = await supabase.auth.resend({
    type: 'signup',
    email: user.email,
  });

  if (error) {
    return {
      success: false,
      error: traducirErrorAuth(error.message, idioma),
    };
  }

  return {
    success: true,
    message: m.emailReenviado,
  };
}

// Tipos para las consultas de auth
type PerfilCompleto = {
  id: string;
  email: string;
  nombre_completo: string | null;
  avatar_url: string | null;
  rol: string;
  fecha_nacimiento: string | null;
  genero: string | null;
  peso_kg: number | null;
  altura_cm: number | null;
  objetivo: string | null;
  nivel: string | null;
  dias_entrenamiento: number | null;
  restricciones_alimentarias: string[] | null;
  email_verificado: boolean;
  onboarding_completado: boolean;
  idioma: string;
  tema: string;
  creado_en: string;
  actualizado_en: string;
};

type SuscripcionIdAuth = { id: string };

type CreditosCompleto = {
  id: string;
  id_suscripcion: string;
  creditos_asignados: number;
  creditos_usados: number;
  tokens_reales_usados: number;
  costo_real_usd: number;
  ciclo_inicio: string;
  ciclo_fin: string;
  activo: boolean;
};

/**
 * Obtener usuario actual con perfil
 */
export async function obtenerUsuarioActual() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const { data: perfilData } = await supabase
    .from('perfiles')
    .select('*')
    .eq('id', user.id)
    .single();

  const perfil = perfilData as PerfilCompleto | null;

  // Obtener suscripcion activa primero
  const { data: suscripcionData } = await supabase
    .from('suscripciones')
    .select('id')
    .eq('id_perfil', user.id)
    .eq('estado', 'activa')
    .single();

  const suscripcion = suscripcionData as SuscripcionIdAuth | null;

  // Luego obtener creditos del ciclo activo
  let creditos: CreditosCompleto | null = null;
  if (suscripcion) {
    const { data: creditosData } = await supabase
      .from('creditos_ciclo')
      .select('*')
      .eq('id_suscripcion', suscripcion.id)
      .eq('activo', true)
      .single();
    creditos = creditosData as CreditosCompleto | null;
  }

  return {
    user,
    perfil,
    creditos,
  };
}

/**
 * Verificar si el usuario es admin (verificación en servidor)
 */
export async function verificarEsAdmin(): Promise<boolean> {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return false;
  }

  const { data: perfilData } = await supabase
    .from('perfiles')
    .select('rol')
    .eq('id', user.id)
    .single();

  const perfil = perfilData as { rol: string } | null;

  return perfil?.rol === 'admin';
}

/**
 * Traducir mensajes de error de Supabase Auth
 */
function traducirErrorAuth(mensaje: string, idioma: Idioma): string {
  const traducciones: Record<Idioma, Record<string, string>> = {
    es: {
      'Invalid login credentials': 'Email o contraseña incorrectos',
      'Email not confirmed': 'Por favor, confirma tu email antes de iniciar sesión',
      'User already registered': 'Este email ya está registrado',
      'Password should be at least 6 characters': 'La contraseña debe tener al menos 8 caracteres',
      'Unable to validate email address: invalid format': 'El formato del email no es válido',
      'Signup requires a valid password': 'Debes ingresar una contraseña válida',
      'User not found': 'No existe una cuenta con este email',
      'Email rate limit exceeded': 'Demasiados intentos. Espera unos minutos.',
      'For security purposes, you can only request this once every 60 seconds':
        'Por seguridad, solo puedes solicitar esto una vez cada 60 segundos',
      'New password should be different from the old password':
        'La nueva contraseña debe ser diferente a la anterior',
    },
    en: {
      'Invalid login credentials': 'Incorrect email or password',
      'Email not confirmed': 'Please confirm your email before signing in',
      'User already registered': 'This email is already registered',
      'Password should be at least 6 characters': 'Password must be at least 8 characters',
      'Unable to validate email address: invalid format': 'The email format is not valid',
      'Signup requires a valid password': 'You must enter a valid password',
      'User not found': 'No account exists with this email',
      'Email rate limit exceeded': 'Too many attempts. Wait a few minutes.',
      'For security purposes, you can only request this once every 60 seconds':
        'For security purposes, you can only request this once every 60 seconds',
      'New password should be different from the old password':
        'The new password must be different from the previous one',
    },
  };

  return traducciones[idioma][mensaje] || mensaje;
}
