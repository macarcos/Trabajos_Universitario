import { LegalMarkdown } from './LegalMarkdown';

/**
 * Muestra el documento legal completo en los dos idiomas, uno debajo del
 * otro, sin depender del idioma activo del usuario (para que el contenido
 * bilingüe siempre esté disponible independientemente de su preferencia).
 */
export function BilingualLegalContent({ en, es }: { en: string; es: string }) {
  return (
    <>
      <LegalMarkdown contenido={en} />
      <div className="my-10 flex items-center gap-4" role="separator">
        <div className="h-px flex-1 bg-gray-800" />
        <span className="text-xs font-semibold tracking-wider text-gray-500 uppercase">
          Español
        </span>
        <div className="h-px flex-1 bg-gray-800" />
      </div>
      <LegalMarkdown contenido={es} />
    </>
  );
}
