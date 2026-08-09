/**
 * Genera y descarga un PDF de una rutina (propia o asignada por un entrenador),
 * 100% en el navegador con jsPDF — sin servidor ni servicio externo.
 */

import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { normalizarPesosSeries } from '@/lib/rutinas/pesosSeries';
import type { Rutina, RutinaEjercicio, Ejercicio } from '@/types/database.types';

type RutinaConEjercicios = Rutina & {
  rutina_ejercicios: (RutinaEjercicio & { ejercicios: Ejercicio })[];
};

const FASES_ORDEN = [
  { clave: 'calentamiento', label: 'Calentamiento' },
  { clave: 'principal', label: 'Ejercicios principales' },
  { clave: 'estiramiento', label: 'Estiramiento' },
] as const;

const MARGEN = 14;
const ANCHO_UTIL = 182;
const ALTO_PAGINA = 280;

function finalYDe(doc: jsPDF): number {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (doc as any).lastAutoTable?.finalY ?? MARGEN;
}

export function generarPdfRutina(rutina: RutinaConEjercicios): void {
  const doc = new jsPDF();
  let y = 20;

  doc.setFontSize(18);
  doc.text(rutina.nombre, MARGEN, y);
  y += 8;

  const meta: string[] = [];
  if (rutina.objetivo) meta.push(`Objetivo: ${rutina.objetivo.replace(/_/g, ' ')}`);
  if (rutina.nivel) meta.push(`Nivel: ${rutina.nivel}`);
  if (rutina.dias_por_semana) meta.push(`${rutina.dias_por_semana} días/semana`);

  if (meta.length > 0) {
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(meta.join('   •   '), MARGEN, y);
    doc.setTextColor(0);
    y += 6;
  }

  if (rutina.descripcion) {
    doc.setFontSize(10);
    doc.setTextColor(80);
    const lineas = doc.splitTextToSize(rutina.descripcion, ANCHO_UTIL);
    doc.text(lineas, MARGEN, y);
    doc.setTextColor(0);
    y += lineas.length * 5 + 4;
  }

  const ejerciciosOrdenados = [...rutina.rutina_ejercicios].sort((a, b) => a.orden - b.orden);

  for (const fase of FASES_ORDEN) {
    const ejerciciosFase = ejerciciosOrdenados.filter((ej) => (ej.fase ?? 'principal') === fase.clave);
    if (ejerciciosFase.length === 0) continue;

    if (y > ALTO_PAGINA - 30) {
      doc.addPage();
      y = 20;
    }

    doc.setFontSize(13);
    doc.text(fase.label, MARGEN, y);
    y += 3;

    const filas = ejerciciosFase.map((ej) => {
      const esCardio = ej.ejercicios.grupo_muscular === 'cardio';
      const seriesReps = esCardio ? `${ej.repeticiones} min` : `${ej.series} x ${ej.repeticiones}`;
      const pesosSeries = normalizarPesosSeries(ej.pesos_series);
      const peso =
        pesosSeries.length > 0
          ? pesosSeries.map((p, i) => `S${i + 1}:${p}kg`).join('  ')
          : ej.peso_sugerido_kg
            ? `${ej.peso_sugerido_kg}kg`
            : '-';
      const descanso = esCardio ? '-' : `${ej.descanso_segundos}s`;
      return [ej.ejercicios.nombre, seriesReps, peso, descanso];
    });

    autoTable(doc, {
      startY: y,
      margin: { left: MARGEN, right: MARGEN },
      head: [['Ejercicio', 'Series x Reps', 'Peso', 'Descanso']],
      body: filas,
      styles: { fontSize: 9 },
      headStyles: { fillColor: [16, 185, 129] },
    });

    y = finalYDe(doc) + 6;

    const conInstrucciones = ejerciciosFase.filter((ej) => ej.instrucciones ?? ej.ejercicios.instrucciones);
    if (conInstrucciones.length > 0) {
      doc.setFontSize(9);
      doc.setTextColor(90);
      for (const ej of conInstrucciones) {
        const texto = ej.instrucciones ?? ej.ejercicios.instrucciones;
        if (!texto) continue;
        const lineas = doc.splitTextToSize(`• ${ej.ejercicios.nombre}: ${texto}`, ANCHO_UTIL);
        if (y + lineas.length * 4 > ALTO_PAGINA) {
          doc.addPage();
          y = 20;
        }
        doc.text(lineas, MARGEN, y);
        y += lineas.length * 4 + 2;
      }
      doc.setTextColor(0);
      y += 4;
    }
  }

  const nombreArchivo = `${rutina.nombre.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}.pdf`;
  doc.save(nombreArchivo);
}
