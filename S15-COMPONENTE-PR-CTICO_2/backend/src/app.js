import express from 'express';
import cors from 'cors';
import authRoutes from './routes/authRoutes.js';
import eventRoutes from './routes/eventRoutes.js';
import { notFound, errorHandler } from './middleware/errorMiddleware.js';

const app = express();

// Middlewares globales
app.use(cors({ origin: process.env.CLIENT_URL || '*' }));
app.use(express.json());

// Ruta de prueba de estado
app.get('/', (req, res) => {
  res.json({ message: 'API de EventPro funcionando correctamente' });
});

// Rutas de la aplicacion
app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);

// Manejo de errores (siempre al final)
app.use(notFound);
app.use(errorHandler);

export default app;
