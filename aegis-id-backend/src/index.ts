
import express from 'express';
import cors from 'cors';
import { initDB } from './config/db';
import apiRoutes from './routes/api';

const app = express();

// ✅ CONFIGURACIÓN CORS PERMISIVA (Para que funcione el link público)
app.use(cors({
    origin: '*', // Acepta peticiones desde cualquier URL (localhost o el link público)
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json({ limit: '10mb' }));

// Log de peticiones (Útil para ver si tus amigos están "llegando" a tu PC)
app.use((req, res, next) => {
  console.log(`📥 ${req.method} ${req.path} - IP: ${req.ip}`);
  next();
});

// Ruta de prueba
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Servidor funcionando correctamente' });
});

// Rutas API
app.use('/api', apiRoutes);

// Error 404
app.use((req, res) => {
  console.log(`❌ 404: ${req.path}`);
  res.status(404).json({ error: 'Ruta no encontrada' });
});

// Iniciar servidor
const iniciar = async () => {
  try {
    console.log('⏳ Inicializando base de datos...');
    await initDB();
    console.log('✅ Base de datos lista\n');
    
    // Escuchar en 0.0.0.0 es a veces necesario para túneles, aunque localhost suele bastar
    app.listen(3000, () => {
      console.log('🚀 Servidor UNEMI Activo');
      console.log('🔗 Local: http://localhost:3000');
      console.log('📡 Esperando conexiones externas...\n');
    });
  } catch (err) {
    console.error('❌ Error fatal:', err);
    process.exit(1);
  }
};

iniciar();