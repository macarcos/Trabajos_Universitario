/**
 * Esquemas de validación para autenticación
 * Usando Zod para validación en cliente Y servidor
 */

import { z } from 'zod';

/**
 * Mensajes de error bilingües
 */
const mensajes = {
  es: {
    emailRequerido: 'El email es requerido',
    emailInvalido: 'Ingresa un email válido',
    contrasenaRequerida: 'La contraseña es requerida',
    contrasenaMinima: 'La contraseña debe tener al menos 8 caracteres',
    contrasenaMaxima: 'La contraseña no puede tener más de 72 caracteres',
    contrasenaMayuscula: 'La contraseña debe tener al menos una mayúscula',
    contrasenaMinuscula: 'La contraseña debe tener al menos una minúscula',
    contrasenaNumero: 'La contraseña debe tener al menos un número',
    contrasenasNoCoinciden: 'Las contraseñas no coinciden',
    nombreRequerido: 'El nombre es requerido',
    nombreMinimo: 'El nombre debe tener al menos 2 caracteres',
    nombreMaximo: 'El nombre no puede tener más de 100 caracteres',
  },
  en: {
    emailRequerido: 'Email is required',
    emailInvalido: 'Enter a valid email',
    contrasenaRequerida: 'Password is required',
    contrasenaMinima: 'Password must be at least 8 characters',
    contrasenaMaxima: 'Password cannot be more than 72 characters',
    contrasenaMayuscula: 'Password must have at least one uppercase letter',
    contrasenaMinuscula: 'Password must have at least one lowercase letter',
    contrasenaNumero: 'Password must have at least one number',
    contrasenasNoCoinciden: 'Passwords do not match',
    nombreRequerido: 'Name is required',
    nombreMinimo: 'Name must be at least 2 characters',
    nombreMaximo: 'Name cannot be more than 100 characters',
  },
};

type Idioma = 'es' | 'en';

/**
 * Crea el esquema de email con mensajes en el idioma especificado
 */
export function crearEsquemaEmail(idioma: Idioma = 'es') {
  const msg = mensajes[idioma];
  return z
    .string({ required_error: msg.emailRequerido })
    .min(1, msg.emailRequerido)
    .email(msg.emailInvalido)
    .toLowerCase()
    .trim();
}

/**
 * Crea el esquema de contraseña con mensajes en el idioma especificado
 * Requisitos: mínimo 8 caracteres, 1 mayúscula, 1 minúscula, 1 número
 */
export function crearEsquemaContrasena(idioma: Idioma = 'es') {
  const msg = mensajes[idioma];
  return z
    .string({ required_error: msg.contrasenaRequerida })
    .min(8, msg.contrasenaMinima)
    .max(72, msg.contrasenaMaxima)
    .regex(/[A-Z]/, msg.contrasenaMayuscula)
    .regex(/[a-z]/, msg.contrasenaMinuscula)
    .regex(/[0-9]/, msg.contrasenaNumero);
}

/**
 * Crea el esquema de contraseña simple (solo para login)
 */
export function crearEsquemaContrasenaSimple(idioma: Idioma = 'es') {
  const msg = mensajes[idioma];
  return z
    .string({ required_error: msg.contrasenaRequerida })
    .min(1, msg.contrasenaRequerida);
}

/**
 * Crea el esquema de nombre con mensajes en el idioma especificado
 */
export function crearEsquemaNombre(idioma: Idioma = 'es') {
  const msg = mensajes[idioma];
  return z
    .string({ required_error: msg.nombreRequerido })
    .min(2, msg.nombreMinimo)
    .max(100, msg.nombreMaximo)
    .trim();
}

/**
 * Esquema de login
 */
export function crearEsquemaLogin(idioma: Idioma = 'es') {
  return z.object({
    email: crearEsquemaEmail(idioma),
    contrasena: crearEsquemaContrasenaSimple(idioma),
  });
}

/**
 * Esquema de registro
 */
export function crearEsquemaRegistro(idioma: Idioma = 'es') {
  const msg = mensajes[idioma];
  return z
    .object({
      nombre: crearEsquemaNombre(idioma),
      email: crearEsquemaEmail(idioma),
      contrasena: crearEsquemaContrasena(idioma),
      confirmarContrasena: z.string(),
    })
    .refine((data) => data.contrasena === data.confirmarContrasena, {
      message: msg.contrasenasNoCoinciden,
      path: ['confirmarContrasena'],
    });
}

/**
 * Esquema de recuperar contraseña
 */
export function crearEsquemaRecuperarContrasena(idioma: Idioma = 'es') {
  return z.object({
    email: crearEsquemaEmail(idioma),
  });
}

/**
 * Esquema de restablecer contraseña
 */
export function crearEsquemaRestablecerContrasena(idioma: Idioma = 'es') {
  const msg = mensajes[idioma];
  return z
    .object({
      contrasena: crearEsquemaContrasena(idioma),
      confirmarContrasena: z.string(),
    })
    .refine((data) => data.contrasena === data.confirmarContrasena, {
      message: msg.contrasenasNoCoinciden,
      path: ['confirmarContrasena'],
    });
}

// Tipos inferidos de los esquemas
export type LoginInput = z.infer<ReturnType<typeof crearEsquemaLogin>>;
export type RegistroInput = z.infer<ReturnType<typeof crearEsquemaRegistro>>;
export type RecuperarContrasenaInput = z.infer<ReturnType<typeof crearEsquemaRecuperarContrasena>>;
export type RestablecerContrasenaInput = z.infer<ReturnType<typeof crearEsquemaRestablecerContrasena>>;

// Esquemas por defecto (español) para uso en servidor
export const esquemaLogin = crearEsquemaLogin('es');
export const esquemaRegistro = crearEsquemaRegistro('es');
export const esquemaRecuperarContrasena = crearEsquemaRecuperarContrasena('es');
export const esquemaRestablecerContrasena = crearEsquemaRestablecerContrasena('es');
