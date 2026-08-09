// server.js
// Servidor Express con API REST básica para gestionar usuarios.
import express from "express";
import cors from "cors";
import pool from "./db.js";

const app = express();
const PORT = 3000;

// Middlewares
app.use(cors());            // Permite peticiones desde otros orígenes (ej. React)
app.use(express.json());    // Permite leer JSON en el body de las peticiones

// Endpoint raíz: comprueba que el servidor está activo.
app.get("/", (req, res) => {
  res.send("🚀 El servidor está funcionando correctamente");
});

// GET /usuarios: devuelve todos los usuarios registrados.
app.get("/usuarios", async (req, res) => {
  try {
    const resultado = await pool.query("SELECT * FROM usuarios ORDER BY id");
    res.json(resultado.rows);
  } catch (error) {
    console.error("Error al obtener usuarios:", error.message);
    res.status(500).json({ error: "Error al obtener los usuarios" });
  }
});

// POST /usuarios: registra un nuevo usuario.
app.post("/usuarios", async (req, res) => {
  try {
    const { nombre, correo, contraseña } = req.body;

    // Validación básica de los datos recibidos.
    if (!nombre || !correo || !contraseña) {
      return res
        .status(400)
        .json({ error: "Faltan datos: nombre, correo y contraseña son obligatorios" });
    }

    const resultado = await pool.query(
      "INSERT INTO usuarios (nombre, correo, contrasena) VALUES ($1, $2, $3) RETURNING *",
      [nombre, correo, contraseña]
    );

    res.status(201).json(resultado.rows[0]);
  } catch (error) {
    console.error("Error al registrar usuario:", error.message);
    res.status(500).json({ error: "Error al registrar el usuario" });
  }
});

// Arranque del servidor.
app.listen(PORT, () => {
  console.log(`Servidor escuchando en http://localhost:${PORT}`);
});