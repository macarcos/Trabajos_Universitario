'use server';

/**
 * Server Action para cambiar el idioma de la app
 * Persiste en cookie (visitantes anónimos) y en perfiles.idioma si hay sesión
 */

import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { IDIOMAS, type Idioma } from '@/lib/i18n';

const COOKIE_IDIOMA = 'fitai-lang';

export async function establecerIdiomaAction(idioma: Idioma): Promise<{ exito: boolean }> {
  if (!IDIOMAS.includes(idioma)) {
    return { exito: false };
  }

  const cookieStore = await cookies();
  cookieStore.set(COOKIE_IDIOMA, idioma, {
    path: '/',
    maxAge: 60 * 60 * 24 * 365,
    sameSite: 'lax',
  });

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (user) {
    await (supabase.from('perfiles') as any).update({ idioma }).eq('id', user.id);
    revalidatePath('/', 'layout');
  }

  return { exito: true };
}
