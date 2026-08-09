#!/usr/bin/env node
/**
 * Rellena "instrucciones" para ejercicios del catálogo que ya existen en tu Supabase
 * pero no tienen instrucciones guardadas (ej. los que se sembraron con
 * seed-ejercicios.mjs antes de que capturara la descripción de wger).
 *
 * No hace falta correrlo: si un ejercicio no tiene instrucciones, la IA las genera
 * la primera vez que ese ejercicio aparece en una rutina nueva, y la app las guarda
 * sola en el catálogo. Este script es solo un atajo para rellenar de una todos los
 * que ya existen, usando la descripción original de wger en vez de gastar créditos
 * de IA para generarlas.
 *
 * Uso:
 *   node scripts/backfill-instrucciones.mjs            (escribe en tu Supabase real)
 *   node scripts/backfill-instrucciones.mjs --dry-run   (solo muestra qué actualizaría)
 */

import { createClient } from '@supabase/supabase-js';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const DRY_RUN = process.argv.includes('--dry-run');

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

function limpiarHtml(html) {
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&[a-z]+;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function resolverInstrucciones(ejercicio) {
  const es = ejercicio.translations.find((t) => t.language === IDIOMA_ESPANOL && t.description?.trim());
  if (es) return limpiarHtml(es.description).slice(0, 1000) || null;
  const en = ejercicio.translations.find((t) => t.language === IDIOMA_INGLES && t.description?.trim());
  return en ? limpiarHtml(en.description).slice(0, 1000) || null : null;
}

function normalizar(nombre) {
  return nombre.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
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
    console.log(`  ...${todos.length} de ${data.count} ejercicios descargados de wger`);
  }
  return todos;
}

async function main() {
  console.log(`Modo: ${DRY_RUN ? 'DRY RUN (no escribe nada en Supabase)' : 'ACTUALIZACIÓN REAL'}`);

  const { data: sinInstrucciones, error } = await supabase
    .from('ejercicios')
    .select('id, nombre')
    .is('instrucciones', null);

  if (error) {
    console.error('Error leyendo catálogo:', error);
    process.exit(1);
  }

  if (!sinInstrucciones || sinInstrucciones.length === 0) {
    console.log('Todos los ejercicios del catálogo ya tienen instrucciones. Nada que hacer.');
    return;
  }

  console.log(`${sinInstrucciones.length} ejercicios sin instrucciones en tu catálogo. Descargando datos de wger...`);
  const ejerciciosWger = await obtenerTodosLosEjercicios();

  // Índice por nombre normalizado (español e inglés) para matchear rápido
  const indice = new Map();
  for (const ej of ejerciciosWger) {
    for (const t of ej.translations) {
      if ((t.language === IDIOMA_ESPANOL || t.language === IDIOMA_INGLES) && t.name?.trim()) {
        indice.set(normalizar(t.name), ej);
      }
    }
  }

  let actualizados = 0;
  let sinMatch = 0;

  for (const fila of sinInstrucciones) {
    const match = indice.get(normalizar(fila.nombre));
    if (!match) {
      sinMatch++;
      continue;
    }
    const instrucciones = resolverInstrucciones(match);
    if (!instrucciones) {
      sinMatch++;
      continue;
    }

    if (DRY_RUN) {
      console.log(`  [dry-run] "${fila.nombre}" <- ${instrucciones.slice(0, 80)}...`);
    } else {
      const { error: errorUpdate } = await supabase
        .from('ejercicios')
        .update({ instrucciones })
        .eq('id', fila.id);
      if (errorUpdate) {
        console.error(`  Error actualizando "${fila.nombre}":`, errorUpdate);
        continue;
      }
    }
    actualizados++;
  }

  console.log(`\n${DRY_RUN ? 'Se actualizarían' : 'Se actualizaron'} ${actualizados} ejercicios.`);
  console.log(`${sinMatch} quedaron sin instrucciones (no se encontró match en wger o wger no tiene descripción) — la IA las va a generar la próxima vez que se usen en una rutina.`);
}

main().catch((err) => {
  console.error('Error inesperado:', err);
  process.exit(1);
});
