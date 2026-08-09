'use client';

/**
 * Renderiza markdown de páginas legales con el estilo oscuro/verde de Zentiro.
 * Los blockquotes (>) se muestran como recuadro destacado (ej. descargo médico).
 */

import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { Components } from 'react-markdown';

const components: Components = {
  h1: ({ children }) => (
    <h1 className="text-3xl font-bold text-white mb-2">{children}</h1>
  ),
  h2: ({ children }) => (
    <h2 className="text-xl font-semibold text-white mt-10 mb-4">{children}</h2>
  ),
  h3: ({ children }) => (
    <h3 className="text-lg font-semibold text-white mt-6 mb-3">{children}</h3>
  ),
  p: ({ children }) => (
    <p className="text-gray-300 leading-relaxed mb-4">{children}</p>
  ),
  ul: ({ children }) => (
    <ul className="list-disc list-inside text-gray-300 space-y-2 mb-4">{children}</ul>
  ),
  ol: ({ children }) => (
    <ol className="list-decimal list-inside text-gray-300 space-y-2 mb-4">{children}</ol>
  ),
  li: ({ children }) => <li className="text-gray-300">{children}</li>,
  strong: ({ children }) => (
    <strong className="font-semibold text-white">{children}</strong>
  ),
  em: ({ children }) => <em className="text-gray-400">{children}</em>,
  a: ({ href, children }) => (
    <a
      href={href}
      className="text-emerald-400 hover:text-emerald-300 hover:underline"
      target={href?.startsWith('http') ? '_blank' : undefined}
      rel={href?.startsWith('http') ? 'noopener noreferrer' : undefined}
    >
      {children}
    </a>
  ),
  hr: () => <hr className="border-gray-800 my-8" />,
  blockquote: ({ children }) => (
    <blockquote className="my-8 rounded-lg border-2 border-emerald-500/40 bg-emerald-500/5 px-5 py-4">
      <div className="[&>p]:text-gray-200 [&>p:last-child]:mb-0">{children}</div>
    </blockquote>
  ),
};

export function LegalMarkdown({ contenido }: { contenido: string }) {
  return (
    <div className="max-w-none">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {contenido}
      </ReactMarkdown>
    </div>
  );
}
