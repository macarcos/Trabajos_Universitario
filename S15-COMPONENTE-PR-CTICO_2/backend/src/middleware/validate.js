import { validationResult } from 'express-validator';

// Revisa los resultados de express-validator y devuelve errores si existen
export const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: 'Datos invalidos',
      errors: errors.array().map((e) => ({ campo: e.path, error: e.msg })),
    });
  }
  next();
};
