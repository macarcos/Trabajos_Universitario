/**
 * Skeletons de página completa, usados por los archivos loading.tsx
 * de cada ruta para evitar el "salto" de layout mientras carga.
 */

function Bloque({ className = '' }: { className?: string }) {
  return <div className={`animate-pulse bg-gray-800 rounded ${className}`} />;
}

function TarjetaSkeleton() {
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 sm:p-6">
      <div className="flex items-center gap-3 mb-4">
        <Bloque className="w-10 h-10 rounded-lg shrink-0" />
        <div className="flex-1 space-y-2">
          <Bloque className="h-4 w-2/3" />
          <Bloque className="h-3 w-1/3" />
        </div>
      </div>
      <div className="space-y-2">
        <Bloque className="h-3 w-full" />
        <Bloque className="h-3 w-4/5" />
      </div>
    </div>
  );
}

/** Dashboard: saludo + acciones rápidas + 2 tarjetas de contenido */
export function DashboardSkeleton() {
  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
      <div className="mb-8 space-y-2">
        <Bloque className="h-8 w-56" />
        <Bloque className="h-4 w-72" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-8">
        {[1, 2, 3].map((i) => (
          <TarjetaSkeleton key={i} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {[1, 2].map((i) => (
          <div key={i} className="bg-gray-900 border border-gray-800 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <Bloque className="h-5 w-28" />
              <Bloque className="h-4 w-16" />
            </div>
            <div className="space-y-3">
              {[1, 2, 3].map((j) => (
                <Bloque key={j} className="h-14 w-full rounded-lg" />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Listas (Rutinas, Dietas, Estudiantes): título + grilla de tarjetas */
export function ListaSkeleton({ maxWidth = 'max-w-6xl' }: { maxWidth?: string }) {
  return (
    <div className={`p-4 sm:p-6 lg:p-8 ${maxWidth} mx-auto`}>
      <div className="flex items-center justify-between mb-6">
        <Bloque className="h-8 w-40" />
        <Bloque className="h-10 w-32 rounded-lg" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <TarjetaSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}

/** Detalle (Rutina/Dieta/Estudiante por id) */
export function DetalleSkeleton() {
  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto space-y-6">
      <div className="space-y-2">
        <Bloque className="h-8 w-64" />
        <Bloque className="h-4 w-40" />
      </div>
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 space-y-4">
        {[1, 2, 3, 4].map((i) => (
          <Bloque key={i} className="h-16 w-full rounded-lg" />
        ))}
      </div>
    </div>
  );
}

/** Formularios (Nueva rutina/dieta) */
export function FormSkeleton() {
  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-3xl mx-auto space-y-6">
      <Bloque className="h-8 w-52" />
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 space-y-5">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="space-y-2">
            <Bloque className="h-3 w-24" />
            <Bloque className="h-11 w-full rounded-lg" />
          </div>
        ))}
        <Bloque className="h-11 w-full rounded-lg" />
      </div>
    </div>
  );
}

/** Chat: lista de conversaciones + panel de mensajes */
export function ChatSkeleton() {
  return (
    <div className="flex h-[calc(100vh-4rem)] bg-gray-900">
      <div className="w-full sm:w-80 shrink-0 border-r border-gray-800 p-4 space-y-3">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="flex items-center gap-3">
            <Bloque className="w-10 h-10 rounded-full shrink-0" />
            <div className="flex-1 space-y-2">
              <Bloque className="h-3 w-2/3" />
              <Bloque className="h-3 w-1/3" />
            </div>
          </div>
        ))}
      </div>
      <div className="hidden sm:flex flex-1 items-center justify-center">
        <Bloque className="w-12 h-12 rounded-full" />
      </div>
    </div>
  );
}

/** Configuración: título + una tarjeta */
export function ConfiguracionSkeleton() {
  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-2xl mx-auto">
      <Bloque className="h-7 w-40 mb-1" />
      <Bloque className="h-4 w-56 mb-6" />
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 flex items-center justify-between">
        <div className="space-y-2">
          <Bloque className="h-4 w-24" />
          <Bloque className="h-3 w-48" />
        </div>
        <Bloque className="h-9 w-28 rounded-lg" />
      </div>
    </div>
  );
}

/** Suscripción: estado actual + grilla de planes */
export function SuscripcionSkeleton() {
  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
      <div className="mb-8 space-y-2">
        <Bloque className="h-8 w-40" />
        <Bloque className="h-4 w-64" />
      </div>
      <div className="mb-8 max-w-md">
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 space-y-4">
          <Bloque className="h-5 w-32" />
          <Bloque className="h-3 w-full" />
          <Bloque className="h-2 w-full rounded-full" />
        </div>
      </div>
      <div className="border-t border-gray-800 mb-8" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="bg-gray-900 border border-gray-800 rounded-xl p-5 space-y-3">
            <Bloque className="h-4 w-16" />
            <Bloque className="h-8 w-20" />
            <Bloque className="h-3 w-full" />
            <Bloque className="h-9 w-full rounded-lg mt-4" />
          </div>
        ))}
      </div>
    </div>
  );
}

/** Perfil: título + tres tarjetas apiladas */
export function PerfilSkeleton() {
  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-2xl mx-auto space-y-6">
      <Bloque className="h-7 w-32" />
      {[1, 2, 3].map((i) => (
        <div key={i} className="bg-gray-900 border border-gray-800 rounded-xl p-6 space-y-3">
          <Bloque className="h-5 w-28" />
          <Bloque className="h-3 w-full" />
          <Bloque className="h-3 w-3/4" />
        </div>
      ))}
    </div>
  );
}

/** Entrenar: tarjeta centrada */
export function EntrenarSkeleton() {
  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-2xl mx-auto">
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-8 space-y-4">
        <Bloque className="h-6 w-40 mx-auto" />
        <Bloque className="h-32 w-full rounded-lg" />
        <Bloque className="h-11 w-full rounded-lg" />
      </div>
    </div>
  );
}
