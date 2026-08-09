const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const Usuario = require("../models/Usuario");
const verificarToken = require("../middleware/auth");

// ============================================
// CREATE - Crear un nuevo usuario
// POST /api/usuarios
// ============================================
router.post("/", async (req, res) => {
  try {
    const { nombre, email, password, edad } = req.body;

    // Verificar si el email ya existe
    const existe = await Usuario.findOne({ email });
    if (existe) {
      return res.status(400).json({ mensaje: "El email ya está registrado." });
    }

    // Encriptar la contraseña
    let passwordEncriptada = undefined;
    if (password) {
      const salt = await bcrypt.genSalt(10);
      passwordEncriptada = await bcrypt.hash(password, salt);
    }

    const usuario = new Usuario({
      nombre,
      email,
      password: passwordEncriptada,
      edad,
    });

    await usuario.save();

    // No devolvemos la contraseña
    const respuesta = usuario.toObject();
    delete respuesta.password;

    res.status(201).json({ mensaje: "Usuario creado", usuario: respuesta });
  } catch (error) {
    res.status(500).json({ mensaje: "Error al crear usuario", error: error.message });
  }
});

// ============================================
// READ - Obtener todos los usuarios
// GET /api/usuarios  (ruta protegida con JWT)
// ============================================
router.get("/", verificarToken, async (req, res) => {
  try {
    const usuarios = await Usuario.find().select("-password");
    res.json(usuarios);
  } catch (error) {
    res.status(500).json({ mensaje: "Error al obtener usuarios", error: error.message });
  }
});

// ============================================
// READ - Obtener un usuario por ID
// GET /api/usuarios/:id  (ruta protegida)
// ============================================
router.get("/:id", verificarToken, async (req, res) => {
  try {
    const usuario = await Usuario.findById(req.params.id).select("-password");
    if (!usuario) {
      return res.status(404).json({ mensaje: "Usuario no encontrado" });
    }
    res.json(usuario);
  } catch (error) {
    res.status(500).json({ mensaje: "Error al obtener usuario", error: error.message });
  }
});

// ============================================
// UPDATE - Actualizar un usuario por ID
// PUT /api/usuarios/:id  (ruta protegida)
// ============================================
router.put("/:id", verificarToken, async (req, res) => {
  try {
    const { nombre, email, edad } = req.body;

    const usuario = await Usuario.findByIdAndUpdate(
      req.params.id,
      { nombre, email, edad },
      { new: true, runValidators: true }
    ).select("-password");

    if (!usuario) {
      return res.status(404).json({ mensaje: "Usuario no encontrado" });
    }

    res.json({ mensaje: "Usuario actualizado", usuario });
  } catch (error) {
    res.status(500).json({ mensaje: "Error al actualizar usuario", error: error.message });
  }
});

// ============================================
// DELETE - Eliminar un usuario por ID
// DELETE /api/usuarios/:id  (ruta protegida)
// ============================================
router.delete("/:id", verificarToken, async (req, res) => {
  try {
    const usuario = await Usuario.findByIdAndDelete(req.params.id);
    if (!usuario) {
      return res.status(404).json({ mensaje: "Usuario no encontrado" });
    }
    res.json({ mensaje: "Usuario eliminado correctamente" });
  } catch (error) {
    res.status(500).json({ mensaje: "Error al eliminar usuario", error: error.message });
  }
});

module.exports = router;
