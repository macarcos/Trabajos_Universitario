#!/usr/bin/env node
/**
 * Seed del catálogo de ejercicios usando la base de datos pública de wger.de.
 *
 * Dataset: wger Workout Manager (https://wger.de/api/v2/exerciseinfo/)
 * Licencia: cada ejercicio/imagen trae su propia licencia (mayoría CC-BY-SA 4.0,
 * también hay CC-BY 4.0, CC0 y ODbL) — se guarda tal cual, por fila, en la
 * columna "licencia", con atribución al autor y a wger.de.
 * Todas son licencias libres aptas para uso comercial (CC-BY-SA/CC-BY exigen
 * atribución; ninguna es "todos los derechos reservados").
 *
 * Uso:
 *   node scripts/seed-ejercicios.mjs            (inserta en tu Supabase real)
 *   node scripts/seed-ejercicios.mjs --dry-run   (solo muestra qué insertaría)
 */

import { createClient } from '@supabase/supabase-js';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const DRY_RUN = process.argv.includes('--dry-run');

// --- Cargar variables desde .env.local sin agregar dependencias nuevas ---
function cargarEnvLocal() {
  const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const ruta = path.join(raiz, '.env.local');
  if (!existsSync(ruta)) return;

  for (const linea of readFileSync(ruta, 'utf-8').split('\n')) {
    const match = linea.match(/^([A-Z0-9_]+)=(.*)$/);
    if (match && !process.env[match[1]]) {
      process.env[match[1]] = match[2].replace(/^["']|["']$/g, '');
    }
  }
}
cargarEnvLocal();

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  console.error('Faltan NEXT_PUBLIC_SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY en .env.local');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

const WGER_API = 'https://wger.de/api/v2';
const IDIOMA_ESPANOL = 4;
const IDIOMA_INGLES = 2;

// Nombre corto de músculo (wger, en inglés) -> uno de los 13 valores que ya usa
// el enum grupo_muscular de la app (los mismos que genera la IA en las rutinas).
const MUSCULO_A_GRUPO = {
  Chest: 'pecho',
  Shoulders: 'hombros',
  Biceps: 'biceps',
  Triceps: 'triceps',
  Lats: 'espalda',
  Glutes: 'gluteos',
  Quads: 'cuadriceps',
  Hamstrings: 'isquiotibiales',
  Calves: 'pantorrillas',
  Abs: 'abdominales',
};

// Fallback por nombre anatómico completo, para músculos sin name_en corto
const MUSCULO_LATIN_A_GRUPO = {
  Brachialis: 'biceps',
  'Obliquus externus abdominis': 'abdominales',
  'Serratus anterior': 'pecho',
  Soleus: 'pantorrillas',
  Trapezius: 'espalda',
};

// Fallback final por categoría general de wger
const CATEGORIA_A_GRUPO = {
  Abs: 'abdominales',
  Arms: 'biceps',
  Back: 'espalda',
  Calves: 'pantorrillas',
  Cardio: 'cardio',
  Chest: 'pecho',
  Legs: 'cuadriceps',
  Shoulders: 'hombros',
};

const EQUIPO_A_ESPANOL = {
  Barbell: 'barra',
  Bench: 'banco',
  'Cable machine': 'máquina de cable',
  Dumbbell: 'mancuerna',
  'Gym mat': 'colchoneta',
  'Incline bench': 'banco inclinado',
  Kettlebell: 'kettlebell',
  'Pull-up bar': 'barra de dominadas',
  'Resistance band': 'banda elástica',
  'SZ-Bar': 'barra Z',
  'Swiss Ball': 'pelota suiza',
  'none (bodyweight exercise)': 'peso corporal',
};

function resolverGrupoMuscular(ejercicio) {
  for (const musculo of ejercicio.muscles ?? []) {
    if (musculo.name_en && MUSCULO_A_GRUPO[musculo.name_en]) {
      return MUSCULO_A_GRUPO[musculo.name_en];
    }
  }
  for (const musculo of ejercicio.muscles ?? []) {
    if (MUSCULO_LATIN_A_GRUPO[musculo.name]) {
      return MUSCULO_LATIN_A_GRUPO[musculo.name];
    }
  }
  if (ejercicio.category?.name && CATEGORIA_A_GRUPO[ejercicio.category.name]) {
    return CATEGORIA_A_GRUPO[ejercicio.category.name];
  }
  return 'cuerpo_completo';
}

function resolverNombre(ejercicio) {
  const es = ejercicio.translations.find((t) => t.language === IDIOMA_ESPANOL && t.name?.trim());
  if (es) return es.name.trim();
  const en = ejercicio.translations.find((t) => t.language === IDIOMA_INGLES && t.name?.trim());
  return en?.name?.trim() ?? null;
}

function limpiarHtml(html) {
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&[a-z]+;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// Instrucciones de ejecución: se usa la descripción original de wger (en español si
// existe, si no en inglés) como texto de "cómo hacer el ejercicio". Viene en HTML.
function resolverInstrucciones(ejercicio) {
  const es = ejercicio.translations.find((t) => t.language === IDIOMA_ESPANOL && t.description?.trim());
  if (es) return limpiarHtml(es.description).slice(0, 1000) || null;
  const en = ejercicio.translations.find((t) => t.language === IDIOMA_INGLES && t.description?.trim());
  return en ? limpiarHtml(en.description).slice(0, 1000) || null : null;
}

function resolverEquipo(ejercicio) {
  if (!ejercicio.equipment?.length) return null;
  return ejercicio.equipment.map((e) => EQUIPO_A_ESPANOL[e.name] ?? e.name).join(', ');
}

function resolverLicencia(ejercicio, imagen) {
  const nombreLicencia = imagen?.license_title || ejercicio.license?.short_name || 'CC-BY-SA';
  const autor = imagen?.license_author || ejercicio.license_author || 'wger.de';
  return `${nombreLicencia} - wger.de (autor: ${autor})`;
}

async function obtenerTodosLosEjercicios() {
  const todos = [];
  let url = `${WGER_API}/exerciseinfo/?format=json&limit=200`;

  while (url) {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Error consultando wger (${res.status}): ${url}`);
    const data = await res.json();
    todos.push(...data.results);
    url = data.next;
    console.log(`  ...${todos.length} de ${data.count} ejercicios descargados`);
  }

  return todos;
}

async function main() {
  console.log(`Modo: ${DRY_RUN ? 'DRY RUN (no escribe nada en Supabase)' : 'INSERCIÓN REAL'}`);
  console.log('Descargando catálogo de ejercicios desde wger.de...');

  const ejerciciosWger = await obtenerTodosLosEjercicios();
  const conImagen = ejerciciosWger.filter((e) => e.images?.length > 0);

  console.log(
    `${ejerciciosWger.length} ejercicios totales en wger, ${conImagen.length} con al menos una imagen (se usan solo estos).`
  );

  console.log('Consultando ejercicios ya existentes en tu catálogo (para no duplicar)...');
  const { data: existentesData, error: errorExistentes } = await supabase
    .from('ejercicios')
    .select('nombre');

  if (errorExistentes) {
    console.error('Error leyendo ejercicios existentes:', errorExistentes);
    process.exit(1);
  }

  const nombresExistentes = new Set((existentesData ?? []).map((e) => e.nombre.toLowerCase()));
  const nombresVistos = new Set();
  const filas = [];

  for (const ej of conImagen) {
    const nombre = resolverNombre(ej);
    if (!nombre) continue;

    const clave = nombre.toLowerCase();
    if (nombresExistentes.has(clave) || nombresVistos.has(clave)) continue;
    nombresVistos.add(clave);

    const imagenPrincipal = ej.images.find((img) => img.is_main) ?? ej.images[0];

    filas.push({
      nombre,
      grupo_muscular: resolverGrupoMuscular(ej),
      equipo: resolverEquipo(ej),
      url_imagen: imagenPrincipal.image,
      licencia: resolverLicencia(ej, imagenPrincipal),
      instrucciones: resolverInstrucciones(ej),
    });
  }

  console.log(`${filas.length} ejercicios nuevos para insertar (se omitieron duplicados/sin imagen).`);
  console.log('Ejemplo de las primeras 3 filas:');
  console.log(JSON.stringify(filas.slice(0, 3), null, 2));

  if (DRY_RUN) {
    console.log('\nDRY RUN: no se insertó nada. Corré sin --dry-run para escribir en Supabase.');
    return;
  }

  const TAMANO_LOTE = 50;
  let insertados = 0;

  for (let i = 0; i < filas.length; i += TAMANO_LOTE) {
    const lote = filas.slice(i, i + TAMANO_LOTE);
    const { error } = await supabase.from('ejercicios').insert(lote);

    if (error) {
      console.error(`\nError insertando el lote ${i / TAMANO_LOTE + 1}:`, error);
      console.error('Primera fila de ese lote (para diagnosticar la columna/tipo que falla):');
      console.error(JSON.stringify(lote[0], null, 2));
      process.exit(1);
    }

    insertados += lote.length;
    console.log(`  ...${insertados}/${filas.length} insertados`);
  }

  console.log(`\nListo. Se insertaron ${insertados} ejercicios nuevos en el catálogo.`);
}

main().catch((err) => {
  console.error('Error inesperado:', err);
  process.exit(1);
});
