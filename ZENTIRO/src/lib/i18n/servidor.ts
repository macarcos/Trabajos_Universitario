import 'server-only';

/**
 * Resuelve el idioma actual del lado del servidor:
 * prioriza perfiles.idioma (si hay sesión) sobre la cookie
 */

import { cookies } from 'next/headers';
import { createClient } from '@/lib/supabase/server';
import { IDIOMAS, IDIOMA_DEFAULT, type Idioma } from './config';

const COOKIE_IDIOMA = 'fitai-lang';

function esIdiomaValido(valor: string | undefined): valor is Idioma {
  return !!valor && (IDIOMAS as readonly string[]).includes(valor);
}

export async function obtenerIdiomaActual(): Promise<Idioma> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (user) {
    const { data } = await supabase
      .from('perfiles')
      .select('idioma')
      .eq('id', user.id)
      .single();

    const idiomaPerfil = (data as { idioma: string } | null)?.idioma;
    if (esIdiomaValido(idiomaPerfil)) {
      return idiomaPerfil;
    }
  }

  const cookieStore = await cookies();
  const idiomaCookie = cookieStore.get(COOKIE_IDIOMA)?.value;

  return esIdiomaValido(idiomaCookie) ? idiomaCookie : IDIOMA_DEFAULT;
}
