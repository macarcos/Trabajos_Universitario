import dotenv from 'dotenv';
import app from './app.js';
import { connectDB } from './config/db.js';

// Carga las variables de entorno del archivo .env
dotenv.config();

// Conecta a la base de datos y luego levanta el servidor
const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
  });
});
