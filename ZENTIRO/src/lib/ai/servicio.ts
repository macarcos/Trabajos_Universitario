/**
 * Servicio principal de IA
 * Orquesta verificación de créditos, llamadas a OpenAI y guardado en DB
 */

import { createServiceClient } from '@/lib/supabase/server';
import { llamarOpenAIConReintentos } from './openai';
import {
  verificarCreditos,
  descontarCreditos,
  registrarConsumoIA,
  reembolsarCreditos,
} from './creditos';
import {
  promptGenerarRutina,
  promptModificarEjercicio,
  promptGenerarDieta,
  promptAjustarComida,
} from './prompts';
import {
  parsearRespuestaIA,
  rutinaGeneradaSchema,
  ejercicioAlternativoSchema,
  dietaGeneradaSchema,
  comidaAjustadaSchema,
  type RutinaGenerada,
  type EjercicioAlternativo,
  type DietaGenerada,
  type ComidaAjustada,
} from './schemas';
import { CREDITOS_POR_ACCION, CONFIG_OPENAI, ERRORES_IA, LIMITES_GENERACION, AVISOS_GENERACION } from './config';
import {
  buscarEjercicioEnCatalogo,
  formatearCatalogoParaPrompt,
  normalizarNombreEjercicio,
  type EjercicioCatalogo,
} from './catalogo';
import type { ObjetivoTipo, NivelTipo, GrupoMuscular } from '@/types/database.types';

type Idioma = 'es' | 'en';

type ResultadoBase<T> = {
  exito: true;
  datos: T;
  creditosUsados: number;
  creditosRestantes: number;
} | {
  exito: false;
  error: string;
  codigo?: string;
};

// ============================================================================
// GENERAR RUTINA
// ============================================================================

interface ParamsGenerarRutina {
  usuarioId: string;
  objetivo: ObjetivoTipo;
  nivel: NivelTipo;
  diasPorSemana: number;
  cantidadEjercicios?: number;
  gruposMusculares?: GrupoMuscular[];
  restricciones?: string;
  equipamientoDisponible?: string[];
  idioma?: Idioma;
}

export async function generarRutina(
  params: ParamsGenerarRutina
): Promise<ResultadoBase<{ rutina: RutinaGenerada; rutinaId: string }>> {
  const { usuarioId, idioma = 'es', cantidadEjercicios: cantidadPedida = 6, ...datosRutina } = params;
  const accion = 'generar_rutina';
  const errores = ERRORES_IA[idioma];

  // Las preferencias adicionales del usuario tienen máxima prioridad: si el texto libre
  // menciona explícitamente una cantidad de ejercicios, esa cantidad gana sobre el selector
  // (tanto para lo que le pedimos a la IA como para el recorte de seguridad más abajo).
  // PERO ningún valor —venga del selector o del texto libre— puede superar el límite duro
  // de LIMITES_GENERACION.maxEjerciciosPorRutina: esto protege el costo real en OpenAI sin
  // importar lo que el usuario escriba (ej. "dame 100 ejercicios", "rutina para todo el mes").
  const LIMITE_MAX = LIMITES_GENERACION.maxEjerciciosPorRutina;
  let cantidadSolicitada = cantidadPedida;

  const matchCantidadEnTexto = datosRutina.restricciones?.match(/(\d+)\s*ejercicios?/i);
  if (matchCantidadEnTexto) {
    const cantidadDelTexto = parseInt(matchCantidadEnTexto[1] ?? '', 10);
    if (cantidadDelTexto >= 1) {
      console.log(
        `[generarRutina] Preferencias del usuario piden ${cantidadDelTexto} ejercicios explícitamente; se usa ese valor en vez del selector (${cantidadPedida}).`
      );
      cantidadSolicitada = cantidadDelTexto;
    }
  }

  const limiteAplicado = cantidadSolicitada > LIMITE_MAX;
  const cantidadEjercicios = Math.min(Math.max(cantidadSolicitada, 1), LIMITE_MAX);

  if (limiteAplicado) {
    console.warn(
      `[generarRutina] Se pidieron ${cantidadSolicitada} ejercicios (por encima del límite duro de ${LIMITE_MAX}); se limita a ${LIMITE_MAX}.`
    );
  }

  // 1. Verificar créditos
  const verificacion = await verificarCreditos(usuarioId, accion);
  if (!verificacion.permitido) {
    return {
      exito: false,
      error: verificacion.razon === 'sin_creditos' ? errores.sinCreditos :
             verificacion.razon === 'tope_alcanzado' ? errores.topeAlcanzado :
             verificacion.razon === 'email_no_verificado' ? errores.emailNoVerificado :
             verificacion.mensaje,
      codigo: verificacion.razon,
    };
  }

  // 2. Descontar créditos ANTES de llamar a la IA
  const descuento = await descontarCreditos(usuarioId, accion);
  if (!descuento.exito) {
    return {
      exito: false,
      error: descuento.error,
      codigo: 'CREDITOS_ERROR',
    };
  }

  const creditosCobrados = CREDITOS_POR_ACCION[accion];

  // 3. Cargar el catálogo de ejercicios (para sugerirle a la IA nombres que ya tienen imagen,
  // y para matchear su respuesta sin depender de que el nombre sea idéntico)
  const supabase = await createServiceClient();

  const { data: catalogoData, error: errorCatalogo } = await supabase
    .from('ejercicios')
    .select('id, nombre, grupo_muscular, url_imagen, instrucciones');

  if (errorCatalogo) {
    console.error('[generarRutina] Error cargando catálogo de ejercicios:', errorCatalogo);
  }

  const catalogoCompleto = (catalogoData ?? []) as EjercicioCatalogo[];

  const catalogoConImagen = datosRutina.gruposMusculares?.length
    ? catalogoCompleto.filter(
        (e) => e.url_imagen && datosRutina.gruposMusculares!.includes(e.grupo_muscular as GrupoMuscular)
      )
    : catalogoCompleto.filter((e) => e.url_imagen);

  console.log(
    `[generarRutina] Catálogo cargado: ${catalogoCompleto.length} ejercicios totales, ${catalogoConImagen.length} con imagen disponibles para sugerir a la IA.`
  );

  // 4. Generar prompt y llamar a OpenAI
  const promptSistema = promptGenerarRutina({
    ...datosRutina,
    cantidadEjercicios,
    catalogoDisponible: catalogoConImagen.length > 0 ? formatearCatalogoParaPrompt(catalogoConImagen) : undefined,
    idioma,
  });
  const promptUsuario = `Genera la rutina de ejercicios según las especificaciones.`;

  const respuestaIA = await llamarOpenAIConReintentos(
    [
      { role: 'system', content: promptSistema },
      { role: 'user', content: promptUsuario },
    ],
    { maxTokens: LIMITES_GENERACION.maxTokensRutina }
  );

  // 5. Si falla la IA, reembolsar créditos
  if (!respuestaIA.exito) {
    await reembolsarCreditos(usuarioId, creditosCobrados);
    await registrarConsumoIA(usuarioId, accion, {
      tokensPrompt: 0,
      tokensRespuesta: 0,
      tokensTotales: 0,
      costoCentavos: 0,
      creditosCobrados: 0,
      modelo: CONFIG_OPENAI.modelo,
      promptSistema,
      promptUsuario,
      exitoso: false,
      error: respuestaIA.error,
    });

    return {
      exito: false,
      error: respuestaIA.codigo === 'TIMEOUT' ? errores.timeout : errores.errorServidor,
      codigo: respuestaIA.codigo,
    };
  }

  // 6. Parsear y validar respuesta
  const parseado = parsearRespuestaIA(respuestaIA.contenido, rutinaGeneradaSchema);

  if (!parseado.exito) {
    await reembolsarCreditos(usuarioId, creditosCobrados);
    await registrarConsumoIA(usuarioId, accion, {
      tokensPrompt: respuestaIA.tokensPrompt,
      tokensRespuesta: respuestaIA.tokensRespuesta,
      tokensTotales: respuestaIA.tokensTotales,
      costoCentavos: respuestaIA.costoCentavos,
      creditosCobrados: 0,
      modelo: CONFIG_OPENAI.modelo,
      promptSistema,
      promptUsuario,
      respuestaRaw: respuestaIA.contenido,
      exitoso: false,
      error: parseado.error,
    });

    return {
      exito: false,
      error: errores.errorParseo,
      codigo: 'PARSE_ERROR',
    };
  }

  // 6a2. Deduplicar ejercicios repetidos: un entrenador real nunca repite el mismo movimiento
  // dos veces en la misma rutina (ni entre fases ni dentro de la misma fase). Se compara
  // normalizando acentos/mayúsculas/lateralidad, igual que el matcheo contra el catálogo.
  const nombresVistos = new Set<string>();
  const totalAntesDeDedup = parseado.datos.ejercicios.length;
  parseado.datos.ejercicios = parseado.datos.ejercicios.filter((ej) => {
    const clave = normalizarNombreEjercicio(ej.nombre);
    if (nombresVistos.has(clave)) return false;
    nombresVistos.add(clave);
    return true;
  });
  if (parseado.datos.ejercicios.length !== totalAntesDeDedup) {
    console.warn(
      `[generarRutina] Se descartaron ${totalAntesDeDedup - parseado.datos.ejercicios.length} ejercicio(s) duplicado(s).`
    );
  }

  // 6b. Garantía dura de cantidad, ahora consciente de fases: el prompt pide EXACTAMENTE
  // cantidadEjercicios ejercicios "principal" (calentamiento y estiramiento son adicionales).
  // Se recorta primero el "principal" sobrante (son lo que el usuario pidió, nunca deben faltar
  // ni sobrar), y si aun así el TOTAL supera el límite duro, se recorta estiramiento y después
  // calentamiento antes que tocar los principales.
  let calentamiento = parseado.datos.ejercicios.filter((e) => e.fase === 'calentamiento');
  let principal = parseado.datos.ejercicios.filter((e) => e.fase !== 'calentamiento' && e.fase !== 'estiramiento');
  let estiramiento = parseado.datos.ejercicios.filter((e) => e.fase === 'estiramiento');

  if (principal.length !== cantidadEjercicios) {
    console.warn(
      `[generarRutina] Se pidieron ${cantidadEjercicios} ejercicios principales y la IA devolvió ${principal.length}.` +
        (principal.length > cantidadEjercicios ? ' Se recortan los sobrantes.' : '')
    );
    if (principal.length > cantidadEjercicios) {
      principal = principal.slice(0, cantidadEjercicios);
    }
  }

  // 6b2. Garantía dura de coherencia: un estiramiento de un grupo muscular que ni siquiera
  // se entrena en esta rutina (ej. estiramiento de bíceps en una rutina de pierna) no tiene
  // sentido, sin importar lo que haya dicho el prompt. Esto no depende de que la IA acierte:
  // se descarta a nivel de código cualquier estiramiento fuera de los grupos realmente
  // trabajados en "principal" (cuerpo_completo/cardio siempre se permiten, son genéricos).
  const gruposEntrenados = new Set(principal.map((e) => e.grupo_muscular));
  const gruposSiempreValidos = new Set(['cuerpo_completo', 'cardio']);
  const estiramientoAntes = estiramiento.length;
  estiramiento = estiramiento.filter(
    (e) => gruposEntrenados.has(e.grupo_muscular) || gruposSiempreValidos.has(e.grupo_muscular)
  );
  if (estiramiento.length !== estiramientoAntes) {
    console.warn(
      `[generarRutina] Se descartaron ${estiramientoAntes - estiramiento.length} estiramiento(s) de un grupo muscular no entrenado en esta rutina.`
    );
  }

  if (calentamiento.length + principal.length + estiramiento.length > LIMITE_MAX) {
    const exceso1 = calentamiento.length + principal.length + estiramiento.length - LIMITE_MAX;
    if (exceso1 > 0 && estiramiento.length > 0) {
      estiramiento = estiramiento.slice(0, Math.max(0, estiramiento.length - exceso1));
    }
    const exceso2 = calentamiento.length + principal.length + estiramiento.length - LIMITE_MAX;
    if (exceso2 > 0 && calentamiento.length > 0) {
      calentamiento = calentamiento.slice(0, Math.max(0, calentamiento.length - exceso2));
    }
    console.warn(
      `[generarRutina] Total de ejercicios (calentamiento+principal+estiramiento) superaba el límite duro de ${LIMITE_MAX}; se recortó calentamiento/estiramiento primero.`
    );
  }

  parseado.datos.ejercicios = [...calentamiento, ...principal, ...estiramiento];

  // 6c. Si se pidió más de lo que el límite duro permite, avisar en la descripción guardada
  // (en el mismo idioma en que se generó el resto del contenido)
  if (limiteAplicado) {
    parseado.datos.descripcion = `${parseado.datos.descripcion} ${AVISOS_GENERACION[idioma].limiteEjercicios(LIMITE_MAX)}`.trim();
  }

  // 7. Guardar rutina en la base de datos (el cliente supabase ya se creó en el paso 3)
  const { data: rutinaNuevaData, error: errorRutina } = await (supabase.from('rutinas') as any)
    .insert({
      id_perfil: usuarioId,
      nombre: parseado.datos.nombre,
      descripcion: parseado.datos.descripcion,
      objetivo: datosRutina.objetivo,
      nivel: datosRutina.nivel,
      dias_por_semana: datosRutina.diasPorSemana,
      generada_por_ia: true,
    })
    .select('id')
    .single();

  const rutinaNueva = rutinaNuevaData as { id: string } | null;

  if (errorRutina || !rutinaNueva) {
    await reembolsarCreditos(usuarioId, creditosCobrados);
    console.error('Error guardando rutina:', errorRutina);
    return {
      exito: false,
      error: errores.errorServidor,
      codigo: 'DB_ERROR',
    };
  }

  // 7. Resolver cada ejercicio en el catálogo (buscarlo por nombre o crearlo si no existe)
  // y guardar los ejercicios de la rutina
  const filasParaInsertar: Array<{
    id_rutina: string;
    id_ejercicio: string;
    orden: number;
    series: number;
    repeticiones: number;
    peso_sugerido_kg: number | null;
    descanso_segundos: number;
    fase: 'calentamiento' | 'principal' | 'estiramiento';
    pesos_series: number[] | null;
    instrucciones: string | null;
  }> = [];

  console.log(
    `[generarRutina] Rutina ${rutinaNueva.id} creada. Resolviendo ${parseado.datos.ejercicios.length} ejercicios contra el catálogo...`
  );

  let ejerciciosConImagen = 0;
  let ejerciciosSinImagen = 0;
  let ejerciciosCreadosEnCatalogo = 0;
  let ejerciciosFallidos = 0;

  for (let i = 0; i < parseado.datos.ejercicios.length; i++) {
    const ej = parseado.datos.ejercicios[i];
    if (!ej) continue;

    // Buscar el ejercicio en el catálogo YA CARGADO EN MEMORIA (paso 3): exacto ->
    // substring -> solape de palabras clave, ignorando acentos/mayúsculas/lateralidad.
    // Se busca en el catálogo completo (con o sin imagen) para no crear duplicados.
    const encontrado = buscarEjercicioEnCatalogo(ej.nombre, ej.grupo_muscular, catalogoCompleto);
    let idEjercicio: string;
    // Prioridad: si el catálogo (ej. wger) ya tiene instrucciones, esas ganan; si no,
    // se usan las que generó la IA esta vez. Este valor se guarda TANTO en el catálogo
    // (para reusar en futuras rutinas) como en esta fila de rutina_ejercicios.
    let instruccionesFinal: string | null = ej.instrucciones ?? null;

    if (encontrado) {
      idEjercicio = encontrado.id;
      if (encontrado.url_imagen) {
        ejerciciosConImagen++;
      } else {
        ejerciciosSinImagen++;
      }
      if (normalizarNombreEjercicio(encontrado.nombre) !== normalizarNombreEjercicio(ej.nombre)) {
        console.log(
          `[generarRutina] "${ej.nombre}" -> emparejado con catálogo "${encontrado.nombre}" (${encontrado.url_imagen ? 'con imagen' : 'sin imagen'}).`
        );
      }

      if (encontrado.instrucciones) {
        // El catálogo (ej. wger) ya tiene instrucciones: esas ganan sobre las de la IA.
        instruccionesFinal = encontrado.instrucciones;
      } else if (ej.instrucciones) {
        // El catálogo no tiene: se completa con las que generó la IA esta vez, para que
        // la próxima rutina que use este mismo ejercicio ya las tenga sin volver a
        // pedírselas a la IA.
        const { error: errorActualizarInstrucciones } = await (supabase.from('ejercicios') as any)
          .update({ instrucciones: ej.instrucciones })
          .eq('id', encontrado.id);
        if (errorActualizarInstrucciones) {
          console.error(`[generarRutina] Error guardando instrucciones para "${encontrado.nombre}":`, errorActualizarInstrucciones);
        } else {
          encontrado.instrucciones = ej.instrucciones;
        }
        instruccionesFinal = ej.instrucciones;
      }
    } else {
      // No hay ninguna coincidencia razonable: crearlo en el catálogo (sin imagen todavía)
      const { data: ejercicioCreadoData, error: errorCrearEjercicio } = await (
        supabase.from('ejercicios') as any
      )
        .insert({
          nombre: ej.nombre,
          grupo_muscular: ej.grupo_muscular,
          instrucciones: ej.instrucciones ?? null,
        })
        .select('id')
        .single();

      if (errorCrearEjercicio || !ejercicioCreadoData) {
        ejerciciosFallidos++;
        console.error(
          `[generarRutina] Error creando "${ej.nombre}" en catálogo (se omite este ejercicio de la rutina):`,
          errorCrearEjercicio
        );
        continue; // sin id_ejercicio no podemos guardar esta fila
      }

      idEjercicio = (ejercicioCreadoData as { id: string }).id;
      ejerciciosCreadosEnCatalogo++;
      ejerciciosSinImagen++;
      console.log(`[generarRutina] "${ej.nombre}" no coincidía con nada del catálogo: se creó nuevo (sin imagen).`);
    }

    // Reconciliar pesos_series contra "series": si la IA mandó un array de largo distinto,
    // se trunca o se repite el último valor para que siempre calce (defensivo, no rompe el guardado).
    let pesosSeries: number[] | null = ej.pesos_series ?? null;
    if (pesosSeries && pesosSeries.length > 0) {
      if (pesosSeries.length > ej.series) {
        pesosSeries = pesosSeries.slice(0, ej.series);
      } else if (pesosSeries.length < ej.series) {
        const ultimo = pesosSeries[pesosSeries.length - 1];
        pesosSeries = [...pesosSeries, ...Array(ej.series - pesosSeries.length).fill(ultimo)];
      }
    } else {
      pesosSeries = null;
    }

    filasParaInsertar.push({
      id_rutina: rutinaNueva.id,
      id_ejercicio: idEjercicio,
      // Orden global (no hay columna de día en rutina_ejercicios): preserva el orden
      // en que la IA presentó los ejercicios (calentamiento -> principal -> estiramiento).
      orden: i,
      series: ej.series,
      repeticiones: ej.repeticiones,
      peso_sugerido_kg: ej.peso_sugerido_kg ?? null,
      descanso_segundos: ej.descanso_segundos,
      fase: ej.fase,
      pesos_series: pesosSeries,
      instrucciones: instruccionesFinal,
    });
  }

  const totalResueltos = ejerciciosConImagen + ejerciciosSinImagen;
  console.log(
    `[generarRutina] Imágenes: ${ejerciciosConImagen}/${totalResueltos} ejercicios con imagen real del catálogo` +
      ` (${ejerciciosCreadosEnCatalogo} nuevos creados sin imagen, ${ejerciciosFallidos} fallidos). ` +
      `${filasParaInsertar.length}/${parseado.datos.ejercicios.length} filas listas para insertar en rutina_ejercicios.`
  );

  if (filasParaInsertar.length > 0) {
    const { data: ejerciciosInsertados, error: errorEjercicios } = await (
      supabase.from('rutina_ejercicios') as any
    )
      .insert(filasParaInsertar)
      .select('id');

    if (errorEjercicios) {
      console.error(
        `[generarRutina] ERROR insertando ejercicios en rutina_ejercicios para rutina ${rutinaNueva.id}:`,
        errorEjercicios
      );
      // No reembolsamos porque la rutina sí se creó
    } else {
      console.log(
        `[generarRutina] OK: ${ejerciciosInsertados?.length ?? 0} filas insertadas en rutina_ejercicios para rutina ${rutinaNueva.id}.`
      );
    }
  } else {
    console.warn(
      `[generarRutina] ADVERTENCIA: 0 filas para insertar en rutina_ejercicios (rutina ${rutinaNueva.id} quedará sin ejercicios).`
    );
  }

  // 8. Registrar consumo exitoso
  await registrarConsumoIA(usuarioId, accion, {
    tokensPrompt: respuestaIA.tokensPrompt,
    tokensRespuesta: respuestaIA.tokensRespuesta,
    tokensTotales: respuestaIA.tokensTotales,
    costoCentavos: respuestaIA.costoCentavos,
    creditosCobrados,
    modelo: CONFIG_OPENAI.modelo,
    promptSistema,
    promptUsuario,
    respuestaRaw: respuestaIA.contenido,
    exitoso: true,
  });

  return {
    exito: true,
    datos: {
      rutina: parseado.datos,
      rutinaId: rutinaNueva.id,
    } as any,
    creditosUsados: creditosCobrados,
    creditosRestantes: descuento.creditosRestantes,
  };
}

// ============================================================================
// GENERAR DIETA
// ============================================================================

interface ParamsGenerarDieta {
  usuarioId: string;
  objetivo: ObjetivoTipo;
  pesoKg: number;
  alturaKg: number;
  edad: number;
  genero: 'masculino' | 'femenino' | 'otro';
  nivelActividad: 'sedentario' | 'ligero' | 'moderado' | 'activo' | 'muy_activo';
  comidasPorDia?: number;
  restricciones?: string[];
  preferencias?: string;
  idioma?: Idioma;
}

export async function generarDieta(
  params: ParamsGenerarDieta
): Promise<ResultadoBase<{ dieta: DietaGenerada; dietaId: string }>> {
  const { usuarioId, idioma = 'es', comidasPorDia: comidasPedidas = 5, ...datosDieta } = params;
  const accion = 'generar_dieta';
  const errores = ERRORES_IA[idioma];

  // Las preferencias adicionales del usuario tienen máxima prioridad: si el texto libre
  // menciona explícitamente una cantidad de comidas, esa cantidad gana sobre el selector
  // (tanto para lo que le pedimos a la IA como para el recorte de seguridad más abajo).
  // PERO ningún valor —venga del selector o del texto libre— puede superar el límite duro
  // de LIMITES_GENERACION.maxComidasPorDieta: esto protege el costo real en OpenAI sin
  // importar lo que el usuario escriba (ej. "20 comidas", "plan para todo el mes").
  const LIMITE_MAX_COMIDAS = LIMITES_GENERACION.maxComidasPorDieta;
  let comidasSolicitadas = comidasPedidas;

  const matchCantidadEnTexto = datosDieta.preferencias?.match(/(\d+)\s*comidas?/i);
  if (matchCantidadEnTexto) {
    const cantidadDelTexto = parseInt(matchCantidadEnTexto[1] ?? '', 10);
    if (cantidadDelTexto >= 1) {
      console.log(
        `[generarDieta] Preferencias del usuario piden ${cantidadDelTexto} comidas explícitamente; se usa ese valor en vez del selector (${comidasPedidas}).`
      );
      comidasSolicitadas = cantidadDelTexto;
    }
  }

  const limiteComidasAplicado = comidasSolicitadas > LIMITE_MAX_COMIDAS;
  const cantidadComidas = Math.min(Math.max(comidasSolicitadas, 1), LIMITE_MAX_COMIDAS);

  if (limiteComidasAplicado) {
    console.warn(
      `[generarDieta] Se pidieron ${comidasSolicitadas} comidas (por encima del límite duro de ${LIMITE_MAX_COMIDAS}); se limita a ${LIMITE_MAX_COMIDAS}.`
    );
  }

  // 1. Verificar créditos
  const verificacion = await verificarCreditos(usuarioId, accion);
  if (!verificacion.permitido) {
    return {
      exito: false,
      error: verificacion.razon === 'sin_creditos' ? errores.sinCreditos :
             verificacion.razon === 'tope_alcanzado' ? errores.topeAlcanzado :
             verificacion.mensaje,
      codigo: verificacion.razon,
    };
  }

  // 2. Descontar créditos
  const descuento = await descontarCreditos(usuarioId, accion);
  if (!descuento.exito) {
    return { exito: false, error: descuento.error, codigo: 'CREDITOS_ERROR' };
  }

  const creditosCobrados = CREDITOS_POR_ACCION[accion];

  // 3. Llamar a OpenAI
  const promptSistema = promptGenerarDieta({ ...datosDieta, cantidadComidas, idioma });
  const promptUsuario = `Genera el plan de alimentación según las especificaciones.`;

  const respuestaIA = await llamarOpenAIConReintentos(
    [
      { role: 'system', content: promptSistema },
      { role: 'user', content: promptUsuario },
    ],
    { maxTokens: LIMITES_GENERACION.maxTokensDieta }
  );

  if (!respuestaIA.exito) {
    await reembolsarCreditos(usuarioId, creditosCobrados);
    await registrarConsumoIA(usuarioId, accion, {
      tokensPrompt: 0, tokensRespuesta: 0, tokensTotales: 0, costoCentavos: 0,
      creditosCobrados: 0, modelo: CONFIG_OPENAI.modelo, promptSistema, promptUsuario,
      exitoso: false, error: respuestaIA.error,
    });
    return { exito: false, error: errores.errorServidor, codigo: respuestaIA.codigo };
  }

  // 4. Parsear respuesta
  const parseado = parsearRespuestaIA(respuestaIA.contenido, dietaGeneradaSchema);

  if (!parseado.exito) {
    await reembolsarCreditos(usuarioId, creditosCobrados);
    await registrarConsumoIA(usuarioId, accion, {
      tokensPrompt: respuestaIA.tokensPrompt, tokensRespuesta: respuestaIA.tokensRespuesta,
      tokensTotales: respuestaIA.tokensTotales, costoCentavos: respuestaIA.costoCentavos,
      creditosCobrados: 0, modelo: CONFIG_OPENAI.modelo, promptSistema, promptUsuario,
      respuestaRaw: respuestaIA.contenido, exitoso: false, error: parseado.error,
    });
    return { exito: false, error: errores.errorParseo, codigo: 'PARSE_ERROR' };
  }

  // 5b. Garantía dura de cantidad: si la IA devolvió más comidas de las pedidas, se recortan
  // (el prompt ya pide exactamente cantidadComidas —ajustada por las preferencias del
  // usuario si mencionó un número explícito—, esto es un resguardo adicional)
  if (parseado.datos.comidas.length !== cantidadComidas) {
    console.warn(
      `[generarDieta] Se pidieron ${cantidadComidas} comidas y la IA devolvió ${parseado.datos.comidas.length}.` +
        (parseado.datos.comidas.length > cantidadComidas ? ' Se recortan las sobrantes.' : '')
    );
    if (parseado.datos.comidas.length > cantidadComidas) {
      parseado.datos.comidas = parseado.datos.comidas.slice(0, cantidadComidas);
    }
  }

  // 5c. Si se pidió más de lo que el límite duro permite, avisar en el nombre guardado
  // ("dietas" no tiene columna de descripción, así que el aviso va en "nombre", que sí es visible)
  // en el mismo idioma en que se generó el resto del contenido.
  if (limiteComidasAplicado) {
    parseado.datos.nombre = `${parseado.datos.nombre} ${AVISOS_GENERACION[idioma].limiteComidas(LIMITE_MAX_COMIDAS)}`;
  }

  // 6. Guardar dieta (solo columnas reales de "dietas": id, id_perfil, nombre,
  // calorias_objetivo, generada_por_ia, creado_en)
  const supabase = await createServiceClient();

  const { data: dietaNuevaData, error: errorDieta } = await (supabase.from('dietas') as any)
    .insert({
      id_perfil: usuarioId,
      nombre: parseado.datos.nombre,
      calorias_objetivo: parseado.datos.calorias_diarias,
      generada_por_ia: true,
    })
    .select('id')
    .single();

  const dietaNueva = dietaNuevaData as { id: string } | null;

  if (errorDieta || !dietaNueva) {
    await reembolsarCreditos(usuarioId, creditosCobrados);
    console.error('[generarDieta] Error guardando dieta:', errorDieta);
    return { exito: false, error: errores.errorServidor, codigo: 'DB_ERROR' };
  }

  // 7. Guardar comidas (solo columnas reales de "comidas": id, id_dieta, orden, nombre,
  // descripcion, calorias, proteinas_g, carbohidratos_g, grasas_g).
  // "ingredientes" no tiene columna propia: se aplana dentro de "descripcion" para no perder
  // el dato sin inventar una columna nueva.
  const comidasParaInsertar = parseado.datos.comidas.map((c) => {
    const listaIngredientes = c.ingredientes
      .map((ing) => `${ing.cantidad} ${ing.unidad} ${ing.nombre}`)
      .join(', ');
    const descripcionCompleta = [c.descripcion, listaIngredientes ? `Ingredientes: ${listaIngredientes}` : null]
      .filter(Boolean)
      .join('. ');

    return {
      id_dieta: dietaNueva.id,
      orden: c.orden,
      nombre: c.nombre,
      descripcion: descripcionCompleta || null,
      calorias: c.calorias,
      proteinas_g: c.proteinas_g,
      carbohidratos_g: c.carbohidratos_g,
      grasas_g: c.grasas_g,
    };
  });

  const { error: errorComidas } = await (supabase.from('comidas') as any).insert(comidasParaInsertar);

  if (errorComidas) {
    console.error(`[generarDieta] ERROR insertando comidas para dieta ${dietaNueva.id}:`, errorComidas);
    // No reembolsamos porque la dieta sí se creó
  } else {
    console.log(`[generarDieta] OK: ${comidasParaInsertar.length} comidas insertadas para dieta ${dietaNueva.id}.`);
  }

  // 8. Registrar consumo
  await registrarConsumoIA(usuarioId, accion, {
    tokensPrompt: respuestaIA.tokensPrompt, tokensRespuesta: respuestaIA.tokensRespuesta,
    tokensTotales: respuestaIA.tokensTotales, costoCentavos: respuestaIA.costoCentavos,
    creditosCobrados, modelo: CONFIG_OPENAI.modelo, promptSistema, promptUsuario,
    respuestaRaw: respuestaIA.contenido, exitoso: true,
  });

  return {
    exito: true,
    datos: { dieta: parseado.datos, dietaId: dietaNueva.id },
    creditosUsados: creditosCobrados,
    creditosRestantes: descuento.creditosRestantes,
  };
}

// ============================================================================
// MODIFICAR EJERCICIO
// ============================================================================

interface ParamsModificarEjercicio {
  usuarioId: string;
  ejercicioActual: string;
  grupoMuscular: GrupoMuscular;
  nivel: NivelTipo;
  razon?: string;
  equipamientoDisponible?: string[];
  idioma?: Idioma;
}

export async function modificarEjercicio(
  params: ParamsModificarEjercicio
): Promise<ResultadoBase<EjercicioAlternativo>> {
  const { usuarioId, idioma = 'es', ...datos } = params;
  const accion = 'modificar_ejercicio';
  const errores = ERRORES_IA[idioma];

  const verificacion = await verificarCreditos(usuarioId, accion);
  if (!verificacion.permitido) {
    return {
      exito: false,
      error: verificacion.razon === 'sin_creditos' ? errores.sinCreditos : errores.topeAlcanzado,
      codigo: verificacion.razon,
    };
  }

  const descuento = await descontarCreditos(usuarioId, accion);
  if (!descuento.exito) {
    return { exito: false, error: descuento.error, codigo: 'CREDITOS_ERROR' };
  }

  const creditosCobrados = CREDITOS_POR_ACCION[accion];
  const promptSistema = promptModificarEjercicio(datos);
  const promptUsuario = `Sugiere un ejercicio alternativo.`;

  const respuestaIA = await llamarOpenAIConReintentos([
    { role: 'system', content: promptSistema },
    { role: 'user', content: promptUsuario },
  ]);

  if (!respuestaIA.exito) {
    await reembolsarCreditos(usuarioId, creditosCobrados);
    await registrarConsumoIA(usuarioId, accion, {
      tokensPrompt: 0, tokensRespuesta: 0, tokensTotales: 0, costoCentavos: 0,
      creditosCobrados: 0, modelo: CONFIG_OPENAI.modelo, promptSistema, promptUsuario,
      exitoso: false, error: respuestaIA.error,
    });
    return { exito: false, error: errores.errorServidor, codigo: respuestaIA.codigo };
  }

  const parseado = parsearRespuestaIA(respuestaIA.contenido, ejercicioAlternativoSchema);

  if (!parseado.exito) {
    await reembolsarCreditos(usuarioId, creditosCobrados);
    return { exito: false, error: errores.errorParseo, codigo: 'PARSE_ERROR' };
  }

  await registrarConsumoIA(usuarioId, accion, {
    tokensPrompt: respuestaIA.tokensPrompt, tokensRespuesta: respuestaIA.tokensRespuesta,
    tokensTotales: respuestaIA.tokensTotales, costoCentavos: respuestaIA.costoCentavos,
    creditosCobrados, modelo: CONFIG_OPENAI.modelo, promptSistema, promptUsuario,
    respuestaRaw: respuestaIA.contenido, exitoso: true,
  });

  return {
    exito: true,
    datos: parseado.datos as any,
    creditosUsados: creditosCobrados,
    creditosRestantes: descuento.creditosRestantes,
  };
}

// ============================================================================
// AJUSTAR COMIDA
// ============================================================================

interface ParamsAjustarComida {
  usuarioId: string;
  comidaActual: {
    nombre: string;
    ingredientes: Array<{ nombre: string; cantidad: number; unidad: string }>;
    calorias: number;
  };
  razon: string;
  objetivo: ObjetivoTipo;
  restricciones?: string[];
  idioma?: Idioma;
}

export async function ajustarComida(
  params: ParamsAjustarComida
): Promise<ResultadoBase<ComidaAjustada>> {
  const { usuarioId, idioma = 'es', ...datos } = params;
  const accion = 'ajustar_comida';
  const errores = ERRORES_IA[idioma];

  const verificacion = await verificarCreditos(usuarioId, accion);
  if (!verificacion.permitido) {
    return {
      exito: false,
      error: verificacion.razon === 'sin_creditos' ? errores.sinCreditos : errores.topeAlcanzado,
      codigo: verificacion.razon,
    };
  }

  const descuento = await descontarCreditos(usuarioId, accion);
  if (!descuento.exito) {
    return { exito: false, error: descuento.error, codigo: 'CREDITOS_ERROR' };
  }

  const creditosCobrados = CREDITOS_POR_ACCION[accion];
  const promptSistema = promptAjustarComida(datos);
  const promptUsuario = `Ajusta la comida según lo solicitado.`;

  const respuestaIA = await llamarOpenAIConReintentos([
    { role: 'system', content: promptSistema },
    { role: 'user', content: promptUsuario },
  ]);

  if (!respuestaIA.exito) {
    await reembolsarCreditos(usuarioId, creditosCobrados);
    return { exito: false, error: errores.errorServidor, codigo: respuestaIA.codigo };
  }

  const parseado = parsearRespuestaIA(respuestaIA.contenido, comidaAjustadaSchema);

  if (!parseado.exito) {
    await reembolsarCreditos(usuarioId, creditosCobrados);
    return { exito: false, error: errores.errorParseo, codigo: 'PARSE_ERROR' };
  }

  await registrarConsumoIA(usuarioId, accion, {
    tokensPrompt: respuestaIA.tokensPrompt, tokensRespuesta: respuestaIA.tokensRespuesta,
    tokensTotales: respuestaIA.tokensTotales, costoCentavos: respuestaIA.costoCentavos,
    creditosCobrados, modelo: CONFIG_OPENAI.modelo, promptSistema, promptUsuario,
    respuestaRaw: respuestaIA.contenido, exitoso: true,
  });

  return {
    exito: true,
    datos: parseado.datos,
    creditosUsados: creditosCobrados,
    creditosRestantes: descuento.creditosRestantes,
  };
}
