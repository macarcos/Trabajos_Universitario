/**
 * Genera y descarga un PDF de una dieta, 100% en el navegador con jsPDF —
 * sin servidor ni servicio externo.
 */

import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { Dieta, Comida } from '@/types/database.types';

type DietaConComidas = Dieta & { comidas: Comida[] };

const MARGEN = 14;

const ETIQUETAS_POR_CANTIDAD: Record<number, string[]> = {
  1: ['Comida'],
  2: ['Desayuno', 'Cena'],
  3: ['Desayuno', 'Almuerzo', 'Cena'],
  4: ['Desayuno', 'Almuerzo', 'Merienda', 'Cena'],
  5: ['Desayuno', 'Almuerzo', 'Merienda', 'Cena', 'Snack'],
  6: ['Desayuno', 'Snack', 'Almuerzo', 'Merienda', 'Cena', 'Snack'],
};

function etiquetaComida(orden: number, total: number): string {
  const etiquetas = ETIQUETAS_POR_CANTIDAD[total];
  if (etiquetas && etiquetas[orden]) return etiquetas[orden];
  if (orden === 0) return 'Desayuno';
  if (orden === total - 1) return 'Cena';
  return `Comida ${orden + 1}`;
}

export function generarPdfDieta(dieta: DietaConComidas): void {
  const doc = new jsPDF();
  let y = 20;

  doc.setFontSize(18);
  doc.text(dieta.nombre, MARGEN, y);
  y += 8;

  if (dieta.calorias_objetivo) {
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Objetivo: ${dieta.calorias_objetivo} kcal/día`, MARGEN, y);
    doc.setTextColor(0);
    y += 8;
  }

  const comidas = [...dieta.comidas].sort((a, b) => a.orden - b.orden);

  const totales = comidas.reduce(
    (acc, c) => ({
      calorias: acc.calorias + (c.calorias || 0),
      proteinas: acc.proteinas + (c.proteinas_g || 0),
      carbohidratos: acc.carbohidratos + (c.carbohidratos_g || 0),
      grasas: acc.grasas + (c.grasas_g || 0),
    }),
    { calorias: 0, proteinas: 0, carbohidratos: 0, grasas: 0 }
  );

  autoTable(doc, {
    startY: y,
    margin: { left: MARGEN, right: MARGEN },
    head: [['', 'Comida', 'Kcal', 'Proteínas', 'Carbos', 'Grasas']],
    body: comidas.map((c) => [
      etiquetaComida(c.orden, comidas.length),
      c.nombre,
      `${c.calorias ?? 0}`,
      `${c.proteinas_g ?? 0}g`,
      `${c.carbohidratos_g ?? 0}g`,
      `${c.grasas_g ?? 0}g`,
    ]),
    foot: [['', 'Total', `${totales.calorias}`, `${totales.proteinas}g`, `${totales.carbohidratos}g`, `${totales.grasas}g`]],
    styles: { fontSize: 9 },
    headStyles: { fillColor: [168, 85, 247] },
    footStyles: { fillColor: [40, 40, 40], fontStyle: 'bold' },
  });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let yDescripciones = ((doc as any).lastAutoTable?.finalY ?? y) + 8;

  const conDescripcion = comidas.filter((c) => c.descripcion);
  if (conDescripcion.length > 0) {
    doc.setFontSize(9);
    doc.setTextColor(90);
    for (const c of conDescripcion) {
      const lineas = doc.splitTextToSize(`• ${c.nombre}: ${c.descripcion}`, 182);
      if (yDescripciones + lineas.length * 4 > 280) {
        doc.addPage();
        yDescripciones = 20;
      }
      doc.text(lineas, MARGEN, yDescripciones);
      yDescripciones += lineas.length * 4 + 2;
    }
    doc.setTextColor(0);
  }

  const nombreArchivo = `${dieta.nombre.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}.pdf`;
  doc.save(nombreArchivo);
}
