import { z } from 'zod';

const esquemaUUID = z.string().uuid();

/**
 * Valida formato UUID antes de interpolar un id en un filtro .or() de
 * PostgREST, donde no hay parametrización automática (a diferencia de .eq()).
 */
export function esUUIDValido(valor: string): boolean {
  return esquemaUUID.safeParse(valor).success;
}
