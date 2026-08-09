import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error("❌ Faltan las variables de entorno SUPABASE_URL o SUPABASE_KEY.");
  process.exit(1);
}

// Cliente oficial de Supabase
export const supabase = createClient(supabaseUrl, supabaseKey);

// Mantenemos initDB por si tienes scripts que lo llaman al iniciar, 
// pero Supabase no necesita crear tablas por código, se hace desde su panel o SQL Editor.
export const initDB = async () => {
  try {
    console.log("⏳ Verificando conexión a Supabase...");
    
    // Hacemos una consulta rápida para ver si conecta
    const { data, error } = await supabase.from('personas').select('id').limit(1);
    
    if (error) {
      throw error;
    }
    
    console.log("✅ Conexión a Supabase (PostgreSQL) establecida correctamente.");
  } catch (error) {
    console.error("❌ Error conectando a Supabase:", error);
  }
};