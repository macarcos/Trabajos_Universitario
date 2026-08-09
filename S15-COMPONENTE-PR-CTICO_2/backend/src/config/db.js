import mongoose from 'mongoose';

// Conecta la aplicacion a MongoDB Atlas usando la URI del archivo .env
export const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB conectado: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error al conectar a MongoDB: ${error.message}`);
    // Si no hay base de datos, la app no puede funcionar: se detiene
    process.exit(1);
  }
};
