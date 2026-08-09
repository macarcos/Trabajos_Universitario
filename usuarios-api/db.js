// db.js
// Configuración de la conexión a PostgreSQL usando un pool de conexiones.
import pkg from "pg";
const { Pool } = pkg;

const pool = new Pool({
  host: "localhost",
  port: 5432,
  user: "postgres",
  password: "12345", 
  database: "usuarios_db",
});

// Verificación rápida de la conexión al iniciar.
pool
  .connect()
  .then((client) => {
    console.log("✅ Conexión exitosa a la base de datos usuarios_db");
    client.release();
  })
  .catch((err) => {
    console.error("❌ Error al conectar con la base de datos:", err.message);
  });

export default pool;