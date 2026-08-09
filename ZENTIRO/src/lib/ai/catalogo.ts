/**
 * Utilidades para conectar las rutinas generadas por IA con el catálogo real
 * de "ejercicios" (nombre exacto + matching flexible cuando no coincide exacto)
 */

export interface EjercicioCatalogo {
  id: string;
  nombre: string;
  grupo_muscular: string;
  url_imagen: string | null;
  instrucciones: string | null;
}

const PALABRAS_LATERALIDAD =
  /\b(izquierda|derecha|izquierdo|derecho|unilateral|alterno|alterna|alternado|alternada|bilateral)\b/g;
const FRASES_LATERALIDAD =
  /\b(a un brazo|a una mano|a una pierna|con un brazo|con una mano|con una pierna|de un brazo|de una pierna)\b/g;

const STOPWORDS = new Set([
  'de', 'del', 'la', 'el', 'los', 'las', 'con', 'a', 'en', 'y', 'o',
  'un', 'una', 'para', 'al', 'por', 'sobre',
]);

/**
 * Normaliza un nombre de ejercicio: sin acentos, minúsculas, sin lateralidad
 * (izquierda/derecha/unilateral), sin puntuación, espacios colapsados.
 */
export function normalizarNombreEjercicio(nombre: string): string {
  return nombre
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(FRASES_LATERALIDAD, ' ')
    .replace(PALABRAS_LATERALIDAD, ' ')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function palabrasSignificativas(nombreNormalizado: string): string[] {
  return nombreNormalizado.split(' ').filter((p) => p.length > 2 && !STOPWORDS.has(p));
}

/**
 * Busca el ejercicio del catálogo que mejor coincide con el nombre devuelto por la IA.
 * Orden de intento: 1) igual normalizado, 2) uno contiene al otro, 3) solape de
 * palabras clave (con preferencia por el mismo grupo_muscular). Devuelve null si
 * no hay ninguna coincidencia razonable.
 */
export function buscarEjercicioEnCatalogo(
  nombreIA: string,
  grupoMuscular: string,
  catalogo: EjercicioCatalogo[]
): EjercicioCatalogo | null {
  const nombreNorm = normalizarNombreEjercicio(nombreIA);
  if (!nombreNorm) return null;

  // 1. Coincidencia exacta una vez normalizado (ignora acentos/mayúsculas/lateralidad)
  const exacto = catalogo.find((c) => normalizarNombreEjercicio(c.nombre) === nombreNorm);
  if (exacto) return exacto;

  // 2. Uno contiene al otro como substring normalizado
  const porSubstring = catalogo.find((c) => {
    const cNorm = normalizarNombreEjercicio(c.nombre);
    return cNorm.length > 0 && (cNorm.includes(nombreNorm) || nombreNorm.includes(cNorm));
  });
  if (porSubstring) return porSubstring;

  // 3. Solapamiento de palabras clave, con bonus si coincide el grupo muscular
  const palabrasIA = palabrasSignificativas(nombreNorm);
  if (palabrasIA.length === 0) return null;

  let mejor: { item: EjercicioCatalogo; score: number } | null = null;

  for (const item of catalogo) {
    const palabrasItem = palabrasSignificativas(normalizarNombreEjercicio(item.nombre));
    const comunes = palabrasIA.filter((p) => palabrasItem.includes(p)).length;
    if (comunes === 0) continue;

    const bonusGrupo = item.grupo_muscular === grupoMuscular ? 0.5 : 0;
    const score = comunes + bonusGrupo;

    if (!mejor || score > mejor.score) {
      mejor = { item, score };
    }
  }

  // Umbral mínimo: al menos una palabra significativa en común
  return mejor && mejor.score >= 1 ? mejor.item : null;
}

/**
 * Arma el texto del catálogo (solo ejercicios con imagen) agrupado por
 * grupo_muscular, para incluir en el prompt de generación.
 */
export function formatearCatalogoParaPrompt(catalogoConImagen: EjercicioCatalogo[]): string {
  const porGrupo = new Map<string, string[]>();

  for (const ej of catalogoConImagen) {
    const lista = porGrupo.get(ej.grupo_muscular) ?? [];
    lista.push(ej.nombre);
    porGrupo.set(ej.grupo_muscular, lista);
  }

  const lineas: string[] = [];
  for (const [grupo, nombres] of porGrupo) {
    lineas.push(`- ${grupo}: ${nombres.join(', ')}`);
  }

  return lineas.join('\n');
}
