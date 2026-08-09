require("dotenv").config();
const express = require("express");
const cors = require("cors");
const session = require("express-session");
const conectarDB = require("./config/db");
const passport = require("./config/passport");

// Inicializar la app
const app = express();

// Conectar a MongoDB
conectarDB();

// Middlewares
app.use(cors());
app.use(express.json());

// Configuración de sesión (necesaria para passport)
app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
  })
);

// Inicializar passport
app.use(passport.initialize());
app.use(passport.session());

// Rutas
app.use("/api/usuarios", require("./routes/usuarios"));
app.use("/api/auth", require("./routes/auth"));
app.use("/api/oauth", require("./routes/oauth"));

// Ruta de prueba
app.get("/", (req, res) => {
  res.json({ mensaje: "API Unidad 4 funcionando 🚀" });
});

// Levantar el servidor
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
});
