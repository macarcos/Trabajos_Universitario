/**
 * Exportaciones de clientes de Supabase
 */

export { createClient as createBrowserClient, getSupabaseClient } from './client';
export { createClient as createServerClient, createServiceClient } from './server';
export { updateSession } from './middleware';
