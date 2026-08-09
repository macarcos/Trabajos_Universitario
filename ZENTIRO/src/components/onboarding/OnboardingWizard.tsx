'use client';

/**
 * Wizard de onboarding - 4 pasos
 * 1. Selección de rol
 * 2. Datos físicos (peso, altura, género, fecha nacimiento)
 * 3. Objetivo (perder peso, ganar músculo, etc.)
 * 4. Nivel y días de entrenamiento
 */

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useIdioma } from '@/contexts/IdiomaContext';
import type { RolTipo, ObjetivoTipo, NivelTipo, Genero } from '@/types/database.types';

interface OnboardingData {
  rol: RolTipo;
  genero: Genero | null;
  fecha_nacimiento: string;
  peso_kg: number | null;
  altura_cm: number | null;
  objetivo: ObjetivoTipo;
  nivel: NivelTipo;
  dias_entrenamiento: number;
  restricciones_alimentarias: string[];
}

interface OnboardingWizardProps {
  nombreUsuario: string;
  onCompletar: (datos: OnboardingData) => Promise<{ error?: string }>;
}

const PASOS = [
  { numero: 1, titulo: { es: 'Tu rol', en: 'Your role' } },
  { numero: 2, titulo: { es: 'Datos físicos', en: 'Physical data' } },
  { numero: 3, titulo: { es: 'Tu objetivo', en: 'Your goal' } },
  { numero: 4, titulo: { es: 'Nivel y días', en: 'Level & days' } },
];

const TEXTOS = {
  es: {
    bienvenida: '¡Bienvenido',
    subtitulo: 'Configura tu perfil en unos segundos',
    anterior: 'Anterior',
    siguiente: 'Siguiente',
    guardando: 'Guardando...',
    comenzar: 'Comenzar',
  },
  en: {
    bienvenida: 'Welcome',
    subtitulo: 'Set up your profile in a few seconds',
    anterior: 'Back',
    siguiente: 'Next',
    guardando: 'Saving...',
    comenzar: 'Get started',
  },
};

export function OnboardingWizard({ nombreUsuario, onCompletar }: OnboardingWizardProps) {
  const router = useRouter();
  const { idioma } = useIdioma();
  const t = TEXTOS[idioma];
  const [paso, setPaso] = useState(1);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [datos, setDatos] = useState<OnboardingData>({
    rol: 'usuario',
    genero: null,
    fecha_nacimiento: '',
    peso_kg: null,
    altura_cm: null,
    objetivo: 'mantener',
    nivel: 'intermedio',
    dias_entrenamiento: 3,
    restricciones_alimentarias: [],
  });

  const actualizarDatos = (campo: keyof OnboardingData, valor: unknown) => {
    setDatos((prev) => ({ ...prev, [campo]: valor }));
  };

  const siguiente = () => {
    if (paso < 4) setPaso(paso + 1);
  };

  const anterior = () => {
    if (paso > 1) setPaso(paso - 1);
  };

  const finalizar = async () => {
    setCargando(true);
    setError(null);

    const resultado = await onCompletar(datos);

    if (resultado.error) {
      setError(resultado.error);
      setCargando(false);
    } else {
      router.push('/dashboard');
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-lg">
        {/* Logo y bienvenida */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-emerald-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <svg
              className="h-10 w-10 text-emerald-400"
              viewBox="0 0 32 32"
              fill="none"
            >
              <path
                d="M16 2L4 8v16l12 6 12-6V8L16 2z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M16 12a4 4 0 100 8 4 4 0 000-8z"
                stroke="currentColor"
                strokeWidth="2"
              />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-white mb-1">
            {t.bienvenida}, {nombreUsuario.split(' ')[0]}!
          </h1>
          <p className="text-gray-400">{t.subtitulo}</p>
        </div>

        {/* Indicador de pasos */}
        <div className="flex items-center justify-center mb-8">
          {PASOS.map((p, i) => (
            <div key={p.numero} className="flex items-center">
              <div
                className={`
                  w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-colors
                  ${paso === p.numero
                    ? 'bg-emerald-500 text-black'
                    : paso > p.numero
                      ? 'bg-emerald-500/20 text-emerald-400'
                      : 'bg-gray-800 text-gray-500'
                  }
                `}
              >
                {paso > p.numero ? (
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                ) : (
                  p.numero
                )}
              </div>
              {i < PASOS.length - 1 && (
                <div
                  className={`w-12 h-0.5 mx-1 ${
                    paso > p.numero ? 'bg-emerald-500/50' : 'bg-gray-800'
                  }`}
                />
              )}
            </div>
          ))}
        </div>

        {/* Contenido del paso */}
        <div className="bg-gray-900/50 border border-gray-800 rounded-2xl p-6">
          {paso === 1 && <PasoRol datos={datos} actualizar={actualizarDatos} />}
          {paso === 2 && <PasoDatosFisicos datos={datos} actualizar={actualizarDatos} />}
          {paso === 3 && <PasoObjetivo datos={datos} actualizar={actualizarDatos} />}
          {paso === 4 && <PasoNivelDias datos={datos} actualizar={actualizarDatos} />}

          {error && (
            <p className="mt-4 text-sm text-red-400 text-center">{error}</p>
          )}

          {/* Botones de navegación */}
          <div className="flex gap-3 mt-6">
            {paso > 1 && (
              <button
                onClick={anterior}
                disabled={cargando}
                className="flex-1 py-3 px-4 rounded-lg font-medium text-gray-300 bg-gray-800 hover:bg-gray-700 transition-colors disabled:opacity-50"
              >
                {t.anterior}
              </button>
            )}
            {paso < 4 ? (
              <button
                onClick={siguiente}
                className="flex-1 py-3 px-4 rounded-lg font-semibold text-black bg-gradient-to-r from-emerald-400 to-emerald-500 hover:from-emerald-500 hover:to-emerald-600 transition-all"
              >
                {t.siguiente}
              </button>
            ) : (
              <button
                onClick={finalizar}
                disabled={cargando}
                className="flex-1 py-3 px-4 rounded-lg font-semibold text-black bg-gradient-to-r from-emerald-400 to-emerald-500 hover:from-emerald-500 hover:to-emerald-600 transition-all disabled:opacity-50"
              >
                {cargando ? t.guardando : t.comenzar}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// Componentes de cada paso
// ============================================================================

interface PasoProps {
  datos: OnboardingData;
  actualizar: (campo: keyof OnboardingData, valor: unknown) => void;
}

const TEXTOS_ROL = {
  es: {
    titulo: '¿Cómo quieres usar Zentiro?',
    subtitulo: 'Selecciona tu rol principal',
    usuarioTitulo: 'Usuario',
    usuarioDesc: 'Quiero entrenar y seguir mis rutinas y dietas',
    entrenadorTitulo: 'Entrenador',
    entrenadorDesc: 'Quiero entrenar a otras personas y gestionar clientes',
  },
  en: {
    titulo: 'How do you want to use Zentiro?',
    subtitulo: 'Select your main role',
    usuarioTitulo: 'User',
    usuarioDesc: 'I want to train and follow my own routines and diets',
    entrenadorTitulo: 'Trainer',
    entrenadorDesc: 'I want to train other people and manage clients',
  },
};

function PasoRol({ datos, actualizar }: PasoProps) {
  const { idioma } = useIdioma();
  const t = TEXTOS_ROL[idioma];

  const roles: Array<{ valor: RolTipo; titulo: string; descripcion: string; icono: React.ReactNode }> = [
    {
      valor: 'usuario',
      titulo: t.usuarioTitulo,
      descripcion: t.usuarioDesc,
      icono: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
      ),
    },
    {
      valor: 'entrenador',
      titulo: t.entrenadorTitulo,
      descripcion: t.entrenadorDesc,
      icono: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
      ),
    },
  ];

  return (
    <div>
      <h2 className="text-xl font-semibold text-white mb-2">{t.titulo}</h2>
      <p className="text-gray-400 text-sm mb-6">{t.subtitulo}</p>

      <div className="space-y-3">
        {roles.map((rol) => (
          <button
            key={rol.valor}
            onClick={() => actualizar('rol', rol.valor)}
            className={`
              w-full p-4 rounded-xl border-2 text-left transition-all
              ${datos.rol === rol.valor
                ? 'border-emerald-500 bg-emerald-500/10'
                : 'border-gray-800 hover:border-gray-700'
              }
            `}
          >
            <div className="flex items-start gap-4">
              <div className={`p-2 rounded-lg ${datos.rol === rol.valor ? 'bg-emerald-500/20 text-emerald-400' : 'bg-gray-800 text-gray-400'}`}>
                {rol.icono}
              </div>
              <div>
                <h3 className="font-medium text-white">{rol.titulo}</h3>
                <p className="text-sm text-gray-400">{rol.descripcion}</p>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

const TEXTOS_FISICOS = {
  es: {
    titulo: 'Tus datos físicos',
    subtitulo: 'Esto nos ayuda a personalizar tus rutinas y dietas',
    genero: 'Género',
    generos: {
      masculino: 'Masculino',
      femenino: 'Femenino',
      otro: 'Otro',
      prefiero_no_decir: 'Prefiero no decir',
    },
    fechaNacimiento: 'Fecha de nacimiento',
    peso: 'Peso (kg)',
    altura: 'Altura (cm)',
  },
  en: {
    titulo: 'Your physical data',
    subtitulo: 'This helps us personalize your routines and diets',
    genero: 'Gender',
    generos: {
      masculino: 'Male',
      femenino: 'Female',
      otro: 'Other',
      prefiero_no_decir: 'Prefer not to say',
    },
    fechaNacimiento: 'Date of birth',
    peso: 'Weight (kg)',
    altura: 'Height (cm)',
  },
};

function PasoDatosFisicos({ datos, actualizar }: PasoProps) {
  const { idioma } = useIdioma();
  const t = TEXTOS_FISICOS[idioma];

  const generos: Array<{ valor: Genero; label: string }> = [
    { valor: 'masculino', label: t.generos.masculino },
    { valor: 'femenino', label: t.generos.femenino },
    { valor: 'otro', label: t.generos.otro },
    { valor: 'prefiero_no_decir', label: t.generos.prefiero_no_decir },
  ];

  return (
    <div>
      <h2 className="text-xl font-semibold text-white mb-2">{t.titulo}</h2>
      <p className="text-gray-400 text-sm mb-6">{t.subtitulo}</p>

      <div className="space-y-4">
        {/* Género */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">{t.genero}</label>
          <div className="grid grid-cols-2 gap-2">
            {generos.map((g) => (
              <button
                key={g.valor}
                onClick={() => actualizar('genero', g.valor)}
                className={`
                  py-2 px-3 rounded-lg text-sm font-medium transition-all
                  ${datos.genero === g.valor
                    ? 'bg-emerald-500 text-black'
                    : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                  }
                `}
              >
                {g.label}
              </button>
            ))}
          </div>
        </div>

        {/* Fecha de nacimiento */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">{t.fechaNacimiento}</label>
          <input
            type="date"
            value={datos.fecha_nacimiento}
            onChange={(e) => actualizar('fecha_nacimiento', e.target.value)}
            className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
          />
        </div>

        {/* Peso y altura */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">{t.peso}</label>
            <input
              type="number"
              placeholder="70"
              value={datos.peso_kg || ''}
              onChange={(e) => actualizar('peso_kg', e.target.value ? Number(e.target.value) : null)}
              className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">{t.altura}</label>
            <input
              type="number"
              placeholder="170"
              value={datos.altura_cm || ''}
              onChange={(e) => actualizar('altura_cm', e.target.value ? Number(e.target.value) : null)}
              className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

const TEXTOS_OBJETIVO = {
  es: {
    titulo: '¿Cuál es tu objetivo?',
    subtitulo: 'Selecciona tu meta principal de entrenamiento',
    perderPeso: { titulo: 'Perder peso', descripcion: 'Quemar grasa y definir' },
    ganarMusculo: { titulo: 'Ganar músculo', descripcion: 'Hipertrofia y fuerza' },
    mantener: { titulo: 'Mantenerme', descripcion: 'Conservar mi forma actual' },
    resistencia: { titulo: 'Resistencia', descripcion: 'Mejorar mi condición cardiovascular' },
    flexibilidad: { titulo: 'Flexibilidad', descripcion: 'Movilidad y estiramiento' },
  },
  en: {
    titulo: 'What is your goal?',
    subtitulo: 'Select your main training goal',
    perderPeso: { titulo: 'Lose weight', descripcion: 'Burn fat and get lean' },
    ganarMusculo: { titulo: 'Build muscle', descripcion: 'Hypertrophy and strength' },
    mantener: { titulo: 'Maintain', descripcion: 'Keep my current shape' },
    resistencia: { titulo: 'Endurance', descripcion: 'Improve my cardiovascular fitness' },
    flexibilidad: { titulo: 'Flexibility', descripcion: 'Mobility and stretching' },
  },
};

function PasoObjetivo({ datos, actualizar }: PasoProps) {
  const { idioma } = useIdioma();
  const t = TEXTOS_OBJETIVO[idioma];

  const objetivos: Array<{ valor: ObjetivoTipo; titulo: string; descripcion: string; icono: string }> = [
    { valor: 'perder_peso', titulo: t.perderPeso.titulo, descripcion: t.perderPeso.descripcion, icono: '🔥' },
    { valor: 'ganar_musculo', titulo: t.ganarMusculo.titulo, descripcion: t.ganarMusculo.descripcion, icono: '💪' },
    { valor: 'mantener', titulo: t.mantener.titulo, descripcion: t.mantener.descripcion, icono: '⚖️' },
    { valor: 'resistencia', titulo: t.resistencia.titulo, descripcion: t.resistencia.descripcion, icono: '🏃' },
    { valor: 'flexibilidad', titulo: t.flexibilidad.titulo, descripcion: t.flexibilidad.descripcion, icono: '🧘' },
  ];

  return (
    <div>
      <h2 className="text-xl font-semibold text-white mb-2">{t.titulo}</h2>
      <p className="text-gray-400 text-sm mb-6">{t.subtitulo}</p>

      <div className="space-y-2">
        {objetivos.map((obj) => (
          <button
            key={obj.valor}
            onClick={() => actualizar('objetivo', obj.valor)}
            className={`
              w-full p-4 rounded-xl border-2 text-left transition-all
              ${datos.objetivo === obj.valor
                ? 'border-emerald-500 bg-emerald-500/10'
                : 'border-gray-800 hover:border-gray-700'
              }
            `}
          >
            <div className="flex items-center gap-3">
              <span className="text-2xl">{obj.icono}</span>
              <div>
                <h3 className="font-medium text-white">{obj.titulo}</h3>
                <p className="text-sm text-gray-400">{obj.descripcion}</p>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

const TEXTOS_NIVEL = {
  es: {
    titulo: 'Tu nivel y disponibilidad',
    subtitulo: 'Esto nos ayuda a adaptar la intensidad',
    nivelLabel: 'Tu nivel de experiencia',
    principiante: { titulo: 'Principiante', descripcion: 'Menos de 6 meses entrenando' },
    intermedio: { titulo: 'Intermedio', descripcion: '6 meses a 2 años de experiencia' },
    avanzado: { titulo: 'Avanzado', descripcion: 'Más de 2 años entrenando' },
    diasLabel: '¿Cuántos días puedes entrenar a la semana?',
    diasUno: 'Un día a la semana',
    diasPrincipiante: 'Ideal para principiantes',
    diasProgresar: 'Perfecto para progresar',
    diasAtletas: 'Para atletas dedicados',
  },
  en: {
    titulo: 'Your level and availability',
    subtitulo: 'This helps us adjust the intensity',
    nivelLabel: 'Your experience level',
    principiante: { titulo: 'Beginner', descripcion: 'Less than 6 months training' },
    intermedio: { titulo: 'Intermediate', descripcion: '6 months to 2 years of experience' },
    avanzado: { titulo: 'Advanced', descripcion: 'More than 2 years training' },
    diasLabel: 'How many days a week can you train?',
    diasUno: 'One day a week',
    diasPrincipiante: 'Ideal for beginners',
    diasProgresar: 'Perfect for progressing',
    diasAtletas: 'For dedicated athletes',
  },
};

function PasoNivelDias({ datos, actualizar }: PasoProps) {
  const { idioma } = useIdioma();
  const t = TEXTOS_NIVEL[idioma];

  const niveles: Array<{ valor: NivelTipo; titulo: string; descripcion: string }> = [
    { valor: 'principiante', titulo: t.principiante.titulo, descripcion: t.principiante.descripcion },
    { valor: 'intermedio', titulo: t.intermedio.titulo, descripcion: t.intermedio.descripcion },
    { valor: 'avanzado', titulo: t.avanzado.titulo, descripcion: t.avanzado.descripcion },
  ];

  return (
    <div>
      <h2 className="text-xl font-semibold text-white mb-2">{t.titulo}</h2>
      <p className="text-gray-400 text-sm mb-6">{t.subtitulo}</p>

      <div className="space-y-6">
        {/* Nivel */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-3">{t.nivelLabel}</label>
          <div className="space-y-2">
            {niveles.map((nivel) => (
              <button
                key={nivel.valor}
                onClick={() => actualizar('nivel', nivel.valor)}
                className={`
                  w-full p-3 rounded-xl border-2 text-left transition-all
                  ${datos.nivel === nivel.valor
                    ? 'border-emerald-500 bg-emerald-500/10'
                    : 'border-gray-800 hover:border-gray-700'
                  }
                `}
              >
                <h3 className="font-medium text-white">{nivel.titulo}</h3>
                <p className="text-sm text-gray-400">{nivel.descripcion}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Días de entrenamiento */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-3">
            {t.diasLabel}
          </label>
          <div className="flex items-center gap-4">
            <input
              type="range"
              min="1"
              max="7"
              value={datos.dias_entrenamiento}
              onChange={(e) => actualizar('dias_entrenamiento', Number(e.target.value))}
              className="flex-1 h-2 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
            />
            <span className="text-2xl font-bold text-emerald-400 w-8 text-center tabular-nums">
              {datos.dias_entrenamiento}
            </span>
          </div>
          <p className="text-sm text-gray-500 mt-2">
            {datos.dias_entrenamiento === 1 && t.diasUno}
            {datos.dias_entrenamiento >= 2 && datos.dias_entrenamiento <= 3 && t.diasPrincipiante}
            {datos.dias_entrenamiento >= 4 && datos.dias_entrenamiento <= 5 && t.diasProgresar}
            {datos.dias_entrenamiento >= 6 && t.diasAtletas}
          </p>
        </div>
      </div>
    </div>
  );
}
