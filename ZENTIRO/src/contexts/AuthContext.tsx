'use client';

/**
 * Contexto de autenticacion para manejar el estado del usuario
 * Proporciona informacion del usuario y funciones de auth a toda la app
 */

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import type { User, Session } from '@supabase/supabase-js';
import type { Perfil, Creditos } from '@/types/database.types';

interface AuthState {
  user: User | null;
  perfil: Perfil | null;
  creditos: Creditos | null;
  session: Session | null;
  cargando: boolean;
  error: string | null;
}

interface AuthContextType extends AuthState {
  // Funciones de autenticacion
  iniciarSesion: (email: string, contrasena: string) => Promise<{ error: string | null }>;
  registrarse: (email: string, contrasena: string, nombre: string) => Promise<{ error: string | null }>;
  cerrarSesion: () => Promise<void>;
  recuperarContrasena: (email: string) => Promise<{ error: string | null }>;
  actualizarContrasena: (nuevaContrasena: string) => Promise<{ error: string | null }>;
  reenviarVerificacion: () => Promise<{ error: string | null }>;
  iniciarSesionConGoogle: () => Promise<{ error: string | null }>;

  // Funciones de perfil
  actualizarPerfil: (datos: Partial<Perfil>) => Promise<{ error: string | null }>;
  refrescarPerfil: () => Promise<void>;
  refrescarCreditos: () => Promise<void>;

  // Helpers
  esAdmin: boolean;
  esEntrenador: boolean;
  tieneEmailVerificado: boolean;
  completoOnboarding: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    perfil: null,
    creditos: null,
    session: null,
    cargando: true,
    error: null,
  });

  const [suscripcionActivaId, setSuscripcionActivaId] = useState<string | null>(null);

  const router = useRouter();
  const supabase = createClient();

  /**
   * Cargar perfil del usuario
   */
  const cargarPerfil = useCallback(async (userId: string) => {
    const { data, error } = await supabase
      .from('perfiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (error) {
      console.error('Error al cargar perfil:', error);
      return null;
    }

    return data;
  }, [supabase]);

  /**
   * Cargar creditos del usuario
   * La relacion es: creditos_ciclo.id_suscripcion -> suscripciones.id -> suscripciones.id_perfil
   */
  const cargarCreditos = useCallback(async (userId: string) => {
    // Primero obtener la suscripcion activa del usuario
    const { data: suscripcion, error: errorSuscripcion } = await supabase
      .from('suscripciones')
      .select('id')
      .eq('id_perfil', userId)
      .eq('estado', 'activa')
      .single();

    if (errorSuscripcion || !suscripcion) {
      // El usuario puede no tener suscripcion activa (plan gratis sin registro)
      console.log('Sin suscripcion activa:', errorSuscripcion?.message);
      return null;
    }

    // Luego obtener los creditos del ciclo activo
    const { data: creditos, error: errorCreditos } = await supabase
      .from('creditos_ciclo')
      .select('*')
      .eq('id_suscripcion', suscripcion.id)
      .eq('activo', true)
      .single();

    if (errorCreditos) {
      console.error('Error al cargar creditos:', errorCreditos);
      return null;
    }

    return creditos;
  }, [supabase]);

  // Cargar id de suscripcion cuando hay usuario (para Realtime)
  useEffect(() => {
    if (!state.user) {
      setSuscripcionActivaId(null);
      return;
    }

    const cargarSuscripcionId = async () => {
      const { data } = await supabase
        .from('suscripciones')
        .select('id')
        .eq('id_perfil', state.user!.id)
        .eq('estado', 'activa')
        .single();

      setSuscripcionActivaId(data?.id || null);
    };

    cargarSuscripcionId();
  }, [state.user, supabase]);

  /**
   * Inicializar sesion al montar el componente
   */
  useEffect(() => {
    const inicializarSesion = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();

        if (session?.user) {
          const [perfil, creditos] = await Promise.all([
            cargarPerfil(session.user.id),
            cargarCreditos(session.user.id),
          ]);

          setState({
            user: session.user,
            perfil,
            creditos,
            session,
            cargando: false,
            error: null,
          });
        } else {
          setState((prev) => ({ ...prev, cargando: false }));
        }
      } catch (error) {
        console.error('Error al inicializar sesion:', error);
        setState((prev) => ({
          ...prev,
          cargando: false,
          error: 'Error al cargar la sesion',
        }));
      }
    };

    inicializarSesion();

    // Escuchar cambios de autenticacion
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === 'SIGNED_IN' && session?.user) {
          const [perfil, creditos] = await Promise.all([
            cargarPerfil(session.user.id),
            cargarCreditos(session.user.id),
          ]);

          setState({
            user: session.user,
            perfil,
            creditos,
            session,
            cargando: false,
            error: null,
          });
        } else if (event === 'SIGNED_OUT') {
          setState({
            user: null,
            perfil: null,
            creditos: null,
            session: null,
            cargando: false,
            error: null,
          });
        } else if (event === 'TOKEN_REFRESHED' && session) {
          setState((prev) => ({ ...prev, session }));
        } else if (event === 'USER_UPDATED' && session?.user) {
          const perfil = await cargarPerfil(session.user.id);
          setState((prev) => ({ ...prev, user: session.user, perfil }));
        }
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, [supabase, cargarPerfil, cargarCreditos]);

  /**
   * Suscribirse a cambios en creditos (realtime)
   * Filtra por id_suscripcion ya que creditos_ciclo no tiene usuario_id
   */
  useEffect(() => {
    if (!suscripcionActivaId) return;

    const channel = supabase
      .channel('creditos-cambios')
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'creditos_ciclo',
          filter: `id_suscripcion=eq.${suscripcionActivaId}`,
        },
        (payload) => {
          setState((prev) => ({
            ...prev,
            creditos: payload.new as Creditos,
          }));
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [suscripcionActivaId, supabase]);

  /**
   * Iniciar sesion con email y contrasena
   */
  const iniciarSesion = async (email: string, contrasena: string) => {
    setState((prev) => ({ ...prev, cargando: true, error: null }));

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password: contrasena,
    });

    if (error) {
      const mensajeError = traducirErrorAuth(error.message);
      setState((prev) => ({ ...prev, cargando: false, error: mensajeError }));
      return { error: mensajeError };
    }

    router.refresh();
    return { error: null };
  };

  /**
   * Registrarse con email y contrasena
   */
  const registrarse = async (email: string, contrasena: string, nombre: string) => {
    setState((prev) => ({ ...prev, cargando: true, error: null }));

    const { error } = await supabase.auth.signUp({
      email,
      password: contrasena,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
        data: {
          nombre_completo: nombre,
        },
      },
    });

    if (error) {
      const mensajeError = traducirErrorAuth(error.message);
      setState((prev) => ({ ...prev, cargando: false, error: mensajeError }));
      return { error: mensajeError };
    }

    setState((prev) => ({ ...prev, cargando: false }));
    return { error: null };
  };

  /**
   * Cerrar sesion
   */
  const cerrarSesion = async () => {
    setState((prev) => ({ ...prev, cargando: true }));
    await supabase.auth.signOut();
    router.push('/');
    router.refresh();
  };

  /**
   * Enviar email de recuperacion de contrasena
   */
  const recuperarContrasena = async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/callback?type=recovery`,
    });

    if (error) {
      return { error: traducirErrorAuth(error.message) };
    }

    return { error: null };
  };

  /**
   * Actualizar contrasena
   */
  const actualizarContrasena = async (nuevaContrasena: string) => {
    const { error } = await supabase.auth.updateUser({
      password: nuevaContrasena,
    });

    if (error) {
      return { error: traducirErrorAuth(error.message) };
    }

    return { error: null };
  };

  /**
   * Reenviar email de verificacion
   */
  const reenviarVerificacion = async () => {
    if (!state.user?.email) {
      return { error: 'No hay usuario autenticado' };
    }

    const { error } = await supabase.auth.resend({
      type: 'signup',
      email: state.user.email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (error) {
      return { error: traducirErrorAuth(error.message) };
    }

    return { error: null };
  };

  /**
   * Iniciar sesion con Google OAuth
   */
  const iniciarSesionConGoogle = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (error) {
      return { error: traducirErrorAuth(error.message) };
    }

    return { error: null };
  };

  /**
   * Actualizar perfil del usuario
   */
  const actualizarPerfil = async (datos: Partial<Perfil>) => {
    if (!state.user) {
      return { error: 'No hay usuario autenticado' };
    }

    const { error } = await (supabase.from('perfiles') as any)
      .update(datos)
      .eq('id', state.user.id);

    if (error) {
      return { error: 'Error al actualizar el perfil' };
    }

    // Refrescar perfil
    const perfil = await cargarPerfil(state.user.id);
    setState((prev) => ({ ...prev, perfil }));

    return { error: null };
  };

  /**
   * Refrescar perfil manualmente
   */
  const refrescarPerfil = async () => {
    if (!state.user) return;
    const perfil = await cargarPerfil(state.user.id);
    setState((prev) => ({ ...prev, perfil }));
  };

  /**
   * Refrescar creditos manualmente
   */
  const refrescarCreditos = async () => {
    if (!state.user) return;
    const creditos = await cargarCreditos(state.user.id);
    setState((prev) => ({ ...prev, creditos }));
  };

  // Helpers computados
  const esAdmin = state.perfil?.rol === 'admin';
  const esEntrenador = state.perfil?.rol === 'entrenador';
  // Fuente real de verificación: Supabase Auth (user.email_confirmed_at), no la
  // columna perfiles.email_verificado (puede quedar desactualizada según el
  // flujo de confirmación; hay un trigger de DB que la sincroniza, pero el
  // estado de auth siempre es la fuente de verdad cuando está disponible acá).
  const tieneEmailVerificado = state.user?.email_confirmed_at != null;
  const completoOnboarding = state.perfil?.onboarding_completado ?? false;

  const value: AuthContextType = {
    ...state,
    iniciarSesion,
    registrarse,
    cerrarSesion,
    recuperarContrasena,
    actualizarContrasena,
    reenviarVerificacion,
    iniciarSesionConGoogle,
    actualizarPerfil,
    refrescarPerfil,
    refrescarCreditos,
    esAdmin,
    esEntrenador,
    tieneEmailVerificado,
    completoOnboarding,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/**
 * Hook para usar el contexto de autenticacion
 */
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth debe usarse dentro de un AuthProvider');
  }
  return context;
}

/**
 * Traducir mensajes de error de Supabase Auth
 */
function traducirErrorAuth(mensaje: string): string {
  const traducciones: Record<string, string> = {
    'Invalid login credentials': 'Email o contrasena incorrectos',
    'Email not confirmed': 'Por favor, confirma tu email antes de iniciar sesion',
    'User already registered': 'Este email ya esta registrado',
    'Password should be at least 6 characters': 'La contrasena debe tener al menos 8 caracteres',
    'Unable to validate email address: invalid format': 'El formato del email no es valido',
    'Signup requires a valid password': 'Debes ingresar una contrasena valida',
    'User not found': 'No existe una cuenta con este email',
    'Email rate limit exceeded': 'Demasiados intentos. Espera unos minutos.',
    'For security purposes, you can only request this once every 60 seconds':
      'Por seguridad, solo puedes solicitar esto una vez cada 60 segundos',
  };

  return traducciones[mensaje] || mensaje;
}
