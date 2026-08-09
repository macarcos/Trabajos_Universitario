import { body } from 'express-validator';

// Reglas de validacion para crear y actualizar eventos
export const eventRules = [
  body('title').trim().notEmpty().withMessage('El titulo es obligatorio'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('La descripcion es obligatoria'),
  body('category')
    .notEmpty()
    .withMessage('La categoria es obligatoria')
    .isIn(['Conferencia', 'Taller', 'Concierto', 'Deportivo', 'Social', 'Otro'])
    .withMessage('Categoria no valida'),
  body('location').trim().notEmpty().withMessage('La ubicacion es obligatoria'),
  body('date')
    .notEmpty()
    .withMessage('La fecha es obligatoria')
    .isISO8601()
    .withMessage('La fecha no tiene un formato valido'),
  body('capacity')
    .notEmpty()
    .withMessage('El aforo es obligatorio')
    .isInt({ min: 1 })
    .withMessage('El aforo debe ser un numero mayor a 0'),
];
