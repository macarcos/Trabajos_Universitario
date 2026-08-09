/**
 * Cliente de Supabase para el navegador (Client Components)
 * Usa la clave anónima pública - seguro para el cliente
 */

import { createBrowserClient } from '@supabase/ssr';
import type { Database } from '@/types/database.types';

let client: ReturnType<typeof createBrowserClient<Database>> | null = null;

export function createClient() {
  if (client) return client;

  client = createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  return client;
}

/**
 * Hook para obtener el cliente de Supabase
 * Usar en componentes del cliente
 */
export function getSupabaseClient() {
  return createClient();
}
