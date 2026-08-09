const express = require("express");
const router = express.Router();
const passport = require("passport");
const jwt = require("jsonwebtoken");

// ============================================
// Iniciar login con Google
// GET /api/oauth/google
// ============================================
router.get(
  "/google",
  passport.authenticate("google", { scope: ["profile", "email"] })
);

// ============================================
// Callback de Google después del login
// GET /api/oauth/google/callback
// ============================================
router.get(
  "/google/callback",
  passport.authenticate("google", {
    session: false,
    failureRedirect: "/api/oauth/error",
  }),
  (req, res) => {
    // Generamos un token JWT para el usuario de Google
    const token = jwt.sign(
      { id: req.user._id, email: req.user.email, nombre: req.user.nombre },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    // Mostramos el resultado (puedes redirigir al frontend con el token)
    res.json({
      mensaje: "Login con Google exitoso ✅",
      usuario: {
        nombre: req.user.nombre,
        email: req.user.email,
      },
      token,
    });
  }
);

// Ruta de error
router.get("/error", (req, res) => {
  res.status(401).json({ mensaje: "Error al autenticar con Google" });
});

module.exports = router;
