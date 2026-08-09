const jwt = require("jsonwebtoken");

// Middleware que verifica el token JWT enviado en el header Authorization
const verificarToken = (req, res, next) => {
  // El token se envía como: Authorization: Bearer <token>
  const authHeader = req.header("Authorization");

  if (!authHeader) {
    return res.status(401).json({ mensaje: "Acceso denegado. No hay token." });
  }

  // Separamos "Bearer" del token real
  const token = authHeader.startsWith("Bearer ")
    ? authHeader.slice(7)
    : authHeader;

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.usuario = decoded; // guardamos los datos del usuario en la request
    next(); // continúa a la ruta protegida
  } catch (error) {
    res.status(401).json({ mensaje: "Token inválido o expirado." });
  }
};

module.exports = verificarToken;
