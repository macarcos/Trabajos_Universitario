import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// Middleware que valida el JWT enviado en el header Authorization
export const protect = async (req, res, next) => {
  let token;

  // El token viaja como: Authorization: Bearer <token>
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      token = req.headers.authorization.split(' ')[1];

      // Verifica la firma y decodifica el payload
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Adjunta el usuario al request (sin la contrasena)
      req.user = await User.findById(decoded.id).select('-password');

      if (!req.user) {
        return res.status(401).json({ message: 'Usuario no encontrado' });
      }

      return next();
    } catch (error) {
      return res.status(401).json({ message: 'Token invalido o expirado' });
    }
  }

  return res.status(401).json({ message: 'No autorizado, no hay token' });
};
