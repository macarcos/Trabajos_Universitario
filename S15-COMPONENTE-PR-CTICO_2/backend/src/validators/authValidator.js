import { body } from 'express-validator';

// Reglas de validacion para el registro
export const registerRules = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('El nombre es obligatorio')
    .isLength({ min: 3 })
    .withMessage('El nombre debe tener al menos 3 caracteres'),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('El correo es obligatorio')
    .isEmail()
    .withMessage('Debe ser un correo valido'),
  body('password')
    .notEmpty()
    .withMessage('La contrasena es obligatoria')
    .isLength({ min: 6 })
    .withMessage('La contrasena debe tener al menos 6 caracteres'),
];

// Reglas de validacion para el login
export const loginRules = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('El correo es obligatorio')
    .isEmail()
    .withMessage('Debe ser un correo valido'),
  body('password').notEmpty().withMessage('La contrasena es obligatoria'),
];
