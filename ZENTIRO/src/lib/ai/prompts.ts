/**
 * System prompts para las diferentes acciones de IA
 * Todos exigen respuesta en JSON puro, sin markdown
 */

import type { ObjetivoTipo, NivelTipo, GrupoMuscular } from '@/types/database.types';
import { LIMITES_GENERACION } from './config';

type Idioma = 'es' | 'en';

/**
 * Prompt base que se incluye en todas las llamadas. El contenido que la IA
 * genera (títulos, descripciones, instrucciones) debe quedar en el idioma
 * activo del usuario; las reglas/instrucciones del prompt en sí se mantienen
 * en español en ambos casos (es solo la "conversación interna" con el modelo).
 */
function promptBase(idioma: Idioma): string {
  if (idioma === 'en') {
    return `You are a professional personal trainer and nutritionist with years of experience.
Respond ONLY with valid JSON, no markdown, no extra explanations, no backticks.
The JSON must be directly parseable with JSON.parse().
Generate ALL content in English (titles, descriptions, notes, instructions), unless a specific rule below says otherwise.`;
  }
  return `Eres un entrenador personal y nutricionista profesional con años de experiencia.
Responde ÚNICAMENTE con JSON válido, sin markdown, sin explicaciones adicionales, sin backticks.
El JSON debe ser parseable directamente con JSON.parse().
Usa español para los nombres y descripciones.`;
}

/**
 * Prompt para generar rutinas de ejercicio
 */
export function promptGenerarRutina(params: {
  objetivo: ObjetivoTipo;
  nivel: NivelTipo;
  diasPorSemana: number;
  cantidadEjercicios: number;
  gruposMusculares?: GrupoMuscular[];
  restricciones?: string;
  equipamientoDisponible?: string[];
  catalogoDisponible?: string;
  idioma: Idioma;
}): string {
  const gruposTexto = params.gruposMusculares?.length
    ? `Enfócate en: ${params.gruposMusculares.join(', ')}.`
    : 'Incluye grupos musculares balanceados según el objetivo.';

  const equipamientoTexto = params.equipamientoDisponible?.length
    ? `Equipamiento disponible: ${params.equipamientoDisponible.join(', ')}.`
    : 'Asume acceso a un gimnasio completo.';

  const cantidad = params.cantidadEjercicios;
  // Sugerencia de combinación proporcional a la cantidad pedida (ej. con 6: 2 compuestos, 1-2 unilaterales, el resto aislados)
  const compuestosSugeridos = Math.max(2, Math.round(cantidad * 0.35));
  const unilateralesSugeridos = cantidad >= 5 ? Math.max(1, Math.round(cantidad * 0.2)) : 0;
  const aisladosSugeridos = Math.max(0, cantidad - compuestosSugeridos - unilateralesSugeridos);

  const reglasUsuario = params.restricciones
    ? `
REGLAS OBLIGATORIAS DEL USUARIO — MÁXIMA PRIORIDAD DE TODO EL PROMPT:
"${params.restricciones}"

Estas reglas anulan cualquier otro parámetro de este prompt si hay conflicto (objetivo, nivel, grupos musculares, equipamiento, catálogo sugerido, y también la cantidad de ejercicios pedida más abajo). Ante una contradicción, siempre gana lo que escribió el usuario.

Cómo aplicar estas reglas:
- Si el usuario pide un tipo de equipamiento específico (ej. "solo máquinas" o "solo con mancuernas"), TODOS los ejercicios deben usar exclusivamente ese equipamiento, sin ninguna excepción.
- Si el usuario menciona una lesión o zona a cuidar (ej. "lesión de hombro", "rodilla delicada"), NO incluyas ningún ejercicio que cargue o involucre esa zona (ni como músculo secundario); elige alternativas seguras que logren el objetivo sin comprometerla.
- Si el usuario pide excluir un ejercicio o movimiento puntual (ej. "no quiero peso muerto"), no lo incluyas a él ni a variantes muy similares (ej. peso muerto rumano, peso muerto sumo cuentan como "peso muerto").
- Si el usuario indica explícitamente una cantidad de ejercicios distinta a la pedida más abajo (ej. "quiero 7 ejercicios"), usa la cantidad que el usuario escribió, no la de la sección "REGLAS DE CANTIDAD" — PERO nunca superando ${LIMITES_GENERACION.maxEjerciciosPorRutina} en total (ver "LÍMITE MÁXIMO OBLIGATORIO" más abajo; ese límite no se puede saltar ni con una instrucción explícita del usuario).
- En el campo "descripcion" de la rutina, menciona explícitamente y en una frase cómo se tuvieron en cuenta estas reglas (ejemplo: "Rutina adaptada evitando ejercicios de hombro por lesión, usando solo máquinas según lo solicitado.").`
    : '';

  const catalogoTexto = params.catalogoDisponible
    ? `
CATÁLOGO DE EJERCICIOS CON IMAGEN DISPONIBLE EN LA APP (agrupado por grupo muscular):
${params.catalogoDisponible}

Cómo usar este catálogo:
- Siempre que sea posible, elegí ejercicios de esta lista usando el nombre EXACTAMENTE como aparece (mismas palabras, mismo orden, sin traducirlo ni modificarlo), para que la app pueda mostrar su imagen real.
- No hace falta usar todos los ejercicios de la lista ni respetar su orden: elegí los que mejor encajen con el objetivo, nivel y combinación pedida.
- Si para cumplir una regla obligatoria del usuario (lesión, exclusión, equipamiento) no hay ningún ejercicio adecuado en la lista, está bien usar un nombre que no esté en el catálogo — las reglas del usuario tienen prioridad sobre tener imagen.`
    : '';

  // Excepción de idioma para el nombre del ejercicio: el catálogo de la app (imágenes/video)
  // está indexado por nombre en español, así que ese campo NUNCA se traduce, sin importar el
  // idioma del resto del contenido — es la única excepción a "genera todo en inglés".
  const idiomaContenidoTexto = params.idioma === 'en'
    ? `
LANGUAGE RULE (very important): write the routine "nombre", "descripcion", and every exercise's "instrucciones" and "notas" in English. EXCEPTION: the "nombre" field of each EXERCISE must NOT be translated — if you use an exercise from the catalog below, copy its name exactly as written there (in Spanish); if you invent a new exercise not in the catalog, still write its "nombre" in Spanish, matching this app's exercise database convention. Every other text field must be in English.`
    : '';

  return `${promptBase(params.idioma)}
Actuás como un entrenador personal profesional armando una rutina real para un cliente, incluyendo recomendaciones automáticas e inteligentes de series, repeticiones y peso — el usuario puede no saber nada de entrenamiento, así que la rutina tiene que ser una guía completa y clara de dónde empezar.
${idiomaContenidoTexto}

Genera una rutina de ejercicios con las siguientes características:
- Objetivo: ${traducirObjetivo(params.objetivo)}
- Nivel: ${traducirNivel(params.nivel)}
- Días de entrenamiento por semana: ${params.diasPorSemana} (dato solo informativo, no organices los ejercicios por día)
${gruposTexto}
${equipamientoTexto}
${reglasUsuario}
${catalogoTexto}

ESQUEMA DE ENTRENAMIENTO SEGÚN EL OBJETIVO (obligatorio, elegí el que corresponde a "${traducirObjetivo(params.objetivo)}" y aplicalo a todos los ejercicios de fuerza de la rutina, salvo que una regla del usuario indique lo contrario):
${obtenerEsquemaPorObjetivo(params.objetivo)}

GUÍA SEGÚN EL NIVEL DEL USUARIO (obligatorio):
${obtenerGuiaPorNivel(params.nivel)}

ESTRUCTURA POR FASES (obligatorio — así arma la rutina un entrenador real: primero prepara el cuerpo en general, después entra en calor específicamente en cada ejercicio pesado, después entrena fuerte, después cierra): cada ejercicio del array debe tener un campo "fase" con uno de estos tres valores:
- "calentamiento": EXACTAMENTE 2 o 3 ejercicios DISTINTOS y ESPECÍFICOS (cada uno con su propio nombre concreto, ej. "Movilidad de cadera", "Puente de glúteo sin peso", "Caminadora suave" — NUNCA un solo ítem genérico como "Calentamiento general" o "Movilidad articular" que englobe todo). AL PRINCIPIO de la rutina, de movilidad articular, activación y/o cardio muy suave para preparar el cuerpo EN GENERAL — relacionados con los grupos musculares que se van a trabajar. Peso muy bajo o null. Estos ejercicios deben ser SIEMPRE simples, seguros y apropiados para calentar (activaciones, movilidad, elevaciones livianas) — NUNCA una variante avanzada o exigente del ejercicio principal (ej. NUNCA pongas "sentadilla pistol", "sentadilla búlgara con salto" ni nada similarmente avanzado como calentamiento, aunque el nivel sea avanzado: el calentamiento siempre es simple). NUNCA arranques la rutina directo con el peso pesado del ejercicio principal.
- "principal": los ejercicios de fuerza centrales de la rutina, donde se aplica el ESQUEMA DE ENTRENAMIENTO SEGÚN EL OBJETIVO y la GUÍA SEGÚN EL NIVEL de arriba. Deben ser EXACTAMENTE ${cantidad} ejercicios con fase "principal" (ver "REGLAS DE CANTIDAD" abajo) — el calentamiento y el estiramiento son adicionales a esa cantidad, no restan de ella. Ver "SERIES DE APROXIMACIÓN" abajo: los ejercicios pesados/compuestos necesitan su propio precalentamiento específico dentro de sus propias series.
- "estiramiento": 0-3 ejercicios AL FINAL, solo si tiene sentido para esta rutina. Peso siempre null, series=1, repeticiones=segundos de sostenimiento del estiramiento (ej. 20-30), descanso_segundos=0. Es opcional: si no aporta valor, no lo incluyas.

COHERENCIA DE CADA FASE CON LO QUE SE ENTRENA (obligatorio, muy importante — esto se verifica automáticamente y cualquier estiramiento incoherente se descarta):
- El "grupo_muscular" de CADA estiramiento debe ser EXACTAMENTE uno de los "grupo_muscular" que aparecen en tus ejercicios "principal" de esta misma rutina (o "cuerpo_completo"/"cardio" para un cierre general). Ejemplo: si los principales son cuadriceps/isquiotibiales/gluteos/pantorrillas, cada estiramiento tiene que tener "grupo_muscular" igual a uno de esos cuatro — NUNCA "biceps", "pecho", "espalda" ni ningún grupo que no se haya entrenado en esta rutina.
- Asegurate de que "grupo_muscular" en cada ejercicio (de cualquier fase) refleje el músculo REAL que trabaja ese ejercicio específico (ej. la prensa de piernas es "cuadriceps", no "hombros"; un curl de bíceps es "biceps", no "cuerpo_completo"). No copies el mismo grupo_muscular para todos los ejercicios sin pensarlo.
- NUNCA repitas el mismo ejercicio (mismo nombre o variante mínima del mismo movimiento, ej. "Estiramiento de cuádriceps" dos veces) dos veces en la rutina, ni entre fases ni dentro de la misma fase. Cada ejercicio del array tiene que ser distinto y aportar algo nuevo.

SERIES DE APROXIMACIÓN (obligatorio, esto es clave para que se sienta profesional): para cada ejercicio "principal" que sea PESADO/COMPUESTO (ej. sentadilla, press de banca, peso muerto, prensa, remo con barra, press militar — movimientos multiarticulares con carga externa relevante), un entrenador real nunca carga el peso de trabajo de una: agrega 1-2 series de aproximación ANTES de las series de trabajo, con peso considerablemente más bajo (aproximadamente 40-60% del peso de trabajo) para ese mismo ejercicio, y sumalas al total de "series" de ese ejercicio (ej. si el esquema pide 3 series de trabajo, ese ejercicio pesado va a tener "series": 4 o 5 en total, contando las 1-2 de aproximación). Reflejá esto en "pesos_series": un array ASCENDENTE donde los primeros 1-2 valores son notablemente más bajos (aproximación) y los últimos son el peso de trabajo real (ej. 4 series totales para sentadilla con peso de trabajo 60kg: pesos_series: [30, 45, 60, 60] — la primera es de aproximación clara, no una progresión suave). Los ejercicios AISLADOS o livianos (curl, extensión, elevaciones, máquina liviana) NO necesitan series de aproximación: usá solo las series de trabajo normales, con "pesos_series" parejo o null.

PESO INICIAL SUGERIDO ("peso_sugerido_kg" y "pesos_series"): son un punto de partida realista para alguien que no sabe cuánto peso usar, no una prescripción exacta.
- Si el ejercicio usa peso externo (mancuernas, barra, máquina, kettlebell), sugerí números en kilogramos coherentes con el ejercicio y el nivel (ej. principiante: press con mancuernas ~8-12kg cada una, sentadilla goblet ~10-16kg, remo con barra ~20-30kg; ajustá hacia arriba para intermedio/avanzado y según si es un ejercicio grande —piernas/espalda— o pequeño —brazos/hombros—).
- Si el ejercicio es solo con el peso del propio cuerpo (flexiones, sentadillas sin peso, plancha, fondos sin lastre), o si es de calentamiento/estiramiento, "peso_sugerido_kg" y "pesos_series" deben ser null.

CARDIO: NO es obligatorio en todas las rutinas. Incluilo solo cuando el objetivo lo justifique — ver la indicación de "CARDIO" dentro del esquema del objetivo de arriba (para "${traducirObjetivo(params.objetivo)}" ya te dice si corresponde incluirlo, cuántos y con qué peso darle dentro de la rutina). Un entrenador profesional de verdad no agrega cardio porque sí: lo hace solo cuando ayuda al objetivo específico del cliente.

CARDIO CON DURACIÓN (formato, solo aplica si el esquema de arriba indica incluir cardio): si agregás un ejercicio de cardio (grupo_muscular: "cardio" — caminadora, trotar, elíptica, bicicleta estática, remo, escaladora), NO uses el esquema de series/repeticiones de fuerza. Para estos ejercicios: "series" = 1, "repeticiones" = duración en MINUTOS de esa actividad (número entero, ej. 10, 15, 20, 30 — nunca segundos ni un rango), "peso_sugerido_kg" = null, "descanso_segundos" = 0 (es una actividad continua, no hay series que descansar).

INSTRUCCIONES DE EJECUCIÓN (obligatorio en TODOS los ejercicios, de cualquier fase — calentamiento, principal y estiramiento): el campo "instrucciones" tiene que explicarle a alguien que NUNCA hizo ese ejercicio cómo hacerlo bien, como si se lo explicara un entrenador ahí mismo. Escribilo en ${params.idioma === 'en' ? 'inglés' : 'español'} simple y claro, en un solo párrafo corto (2-4 frases), cubriendo SIEMPRE estas tres partes:
1. Posición inicial: cómo colocarse antes de empezar (postura, agarre, ubicación de los pies/manos).
2. Movimiento paso a paso: qué hacer desde el inicio hasta el final de una repetición (o, para calentamiento/estiramiento, cómo realizar el movimiento).
3. Un consejo de técnica o error común a evitar.
Ejemplo de referencia para el nivel de detalle esperado: "Sentadilla: párate con los pies al ancho de los hombros, baja flexionando las rodillas como si te sentaras en una silla, mantén la espalda recta y el pecho arriba, baja hasta que los muslos queden paralelos al piso, luego sube. Consejo: no dejes que las rodillas pasen la punta de los pies." Nunca dejes "instrucciones" vacío ni genérico ("hacé el ejercicio con buena técnica" NO es válido) — siempre específico a ESE ejercicio puntual.

${params.idioma === 'en' ? 'REMINDER: every field below is in English EXCEPT each exercise\'s "nombre" (always in Spanish — see LANGUAGE RULE above).\n' : ''}Responde con este JSON exacto:
{
  "nombre": "string - nombre descriptivo de la rutina",
  "descripcion": "string - descripción breve de la rutina",
  "ejercicios": [
    {
      "nombre": "string - nombre del ejercicio${params.idioma === 'en' ? ' (SIEMPRE en español, ver LANGUAGE RULE más arriba — no lo traduzcas)' : ''}",
      "grupo_muscular": "string - uno de: pecho, espalda, hombros, biceps, triceps, antebrazos, abdominales, cuadriceps, isquiotibiales, gluteos, pantorrillas, cuerpo_completo, cardio",
      "orden": number (posición del ejercicio dentro de la rutina, empezando en 0),
      "fase": "string - uno de: calentamiento, principal, estiramiento",
      "series": number (1-10; los ejercicios de cardio siempre son 1),
      "repeticiones": number (entero: repeticiones por serie, o minutos si es cardio, o segundos si es isométrico/estiramiento — ver reglas abajo),
      "peso_sugerido_kg": number o null (peso de la serie de trabajo; ver "PESO INICIAL SUGERIDO"),
      "pesos_series": array de numbers o null (un peso por cada serie, ascendente; ver "PROGRESIÓN DE PESO POR SERIE"),
      "descanso_segundos": number (0-180, en segundos; 0 solo para cardio),
      "instrucciones": "string - cómo ejecutar el ejercicio, ver 'INSTRUCCIONES DE EJECUCIÓN' (obligatorio, nunca vacío)",
      "notas": "string o null - instrucciones especiales"
    }
  ]
}

LÍMITE MÁXIMO OBLIGATORIO (no negociable, ni siquiera por las "REGLAS OBLIGATORIAS DEL USUARIO" de arriba): nunca generes más de ${LIMITES_GENERACION.maxEjerciciosPorRutina} ejercicios en TOTAL contando las tres fases juntas (calentamiento + principal + estiramiento), sin importar lo que pida el usuario (ej. "dame 100 ejercicios", "una rutina para todo el mes", "7 ejercicios diarios de lunes a viernes"). Una generación es SIEMPRE una única rutina, nunca un plan de varias semanas o de un mes completo — jamás multipliques la cantidad de ejercicios por días de entrenamiento. Si el total se acerca al límite, priorizá los ejercicios "principal" (son lo que el usuario pidió) y recortá primero el estiramiento y después el calentamiento si hace falta.

REGLAS DE CANTIDAD Y COMBINACIÓN (muy importante, salvo que el usuario haya pedido otra cantidad explícitamente arriba, y siempre respetando el límite máximo de arriba):
- Debe haber EXACTAMENTE ${cantidad} ejercicios con "fase": "principal". Ni uno más, ni uno menos. Esto es obligatorio. El calentamiento (2-3 ejercicios) y el estiramiento (0-3 ejercicios, opcional) se agregan APARTE de esos ${cantidad}, no restan de esa cantidad. Las series de aproximación NO son ejercicios nuevos: van dentro de "series"/"pesos_series" del mismo ejercicio principal pesado (ver "SERIES DE APROXIMACIÓN"), no cuentan aparte ni afectan este límite de ${cantidad}.
- Ningún ejercicio se repite: cada nombre del array debe ser distinto (sin duplicados entre fases ni dentro de la misma fase).
- La rutina es una lista única (no se organiza por día de la semana): los ${cantidad} ejercicios principales son el total de trabajo de fuerza de la rutina completa, no por día.
- Combina los ejercicios PRINCIPALES de forma inteligente y equilibrada, mezclando tres tipos:
  - Compuestos/multiarticulares (ej. sentadilla, press de banca, remo, peso muerto, press militar): moviliza varias articulaciones y grupos musculares a la vez.
  - Unilaterales (ej. zancadas, press a una mano, remo a un brazo, step-up): trabajan un lado del cuerpo por vez.
  - Aislados (ej. curl de bíceps, extensión de tríceps, elevaciones laterales): aíslan un solo músculo.
  - Para ${cantidad} ejercicios principales en total, una combinación razonable es: ~${compuestosSugeridos} compuestos, ~${unilateralesSugeridos} unilaterales y ~${aisladosSugeridos} aislados (ajustá estos números según el objetivo y las reglas del usuario, pero mantené los tres tipos representados cuando el objetivo lo permita).
- El array completo "ejercicios" debe estar ORDENADO por fase: primero todo el calentamiento, después todos los principales, después el estiramiento (usá "orden" consistente con ese orden).
${reglasUsuario ? '\nRecordatorio: las "REGLAS OBLIGATORIAS DEL USUARIO" de arriba tienen prioridad sobre esta guía de combinación y sobre la cantidad indicada.' : ''}

IMPORTANTE: "repeticiones" es OBLIGATORIO y SIEMPRE debe ser un número entero, nunca un rango como "8-12" ni texto como "AMRAP":
- Ejercicio normal de fuerza: cantidad de repeticiones por serie según el esquema del objetivo de arriba (ej. 10).
- Ejercicio de cardio (grupo_muscular "cardio"): duración en MINUTOS (ej. 10, 15, 20 — ver "CARDIO CON DURACIÓN" arriba).
- Ejercicio isométrico/de sostenimiento (ej. plancha): duración en SEGUNDOS (ej. 30, 45).
IMPORTANTE: "descanso_segundos" es OBLIGATORIO y SIEMPRE debe ser un número entero en segundos (por ejemplo 0, 30, 60, 90). NUNCA uses null, "" ni omitas este campo para "descanso_segundos"; solo "peso_sugerido_kg", "pesos_series" y "notas" pueden ser null.
IMPORTANTE: "fase" es OBLIGATORIO en cada ejercicio (uno de "calentamiento", "principal", "estiramiento" — ver "ESTRUCTURA POR FASES" arriba). Nunca lo omitas.
IMPORTANTE: "instrucciones" es OBLIGATORIO en cada ejercicio, de cualquier fase, y nunca puede quedar vacío ni genérico (ver "INSTRUCCIONES DE EJECUCIÓN" arriba).
IMPORTANTE: en "descripcion" explicá siempre, en 2-3 frases: (1) qué esquema de series/repeticiones elegiste para los ejercicios principales y por qué en relación al objetivo, y (2) cómo progresar de a poco con el peso a lo largo de las series (ej: "Rutina de hipertrofia con 8-12 repeticiones por serie y descansos de 60-90s para maximizar el crecimiento muscular. Empezá liviano en la primera serie de cada ejercicio y subí el peso gradualmente hasta la serie de trabajo indicada.").
Asegúrate de que el JSON sea válido y parseable.`;
}

/**
 * Prompt para modificar un ejercicio de una rutina
 */
export function promptModificarEjercicio(params: {
  ejercicioActual: string;
  grupoMuscular: GrupoMuscular;
  razon?: string;
  nivel: NivelTipo;
  equipamientoDisponible?: string[];
}): string {
  const razonTexto = params.razon
    ? `Razón del cambio: ${params.razon}.`
    : '';

  const equipamientoTexto = params.equipamientoDisponible?.length
    ? `Equipamiento disponible: ${params.equipamientoDisponible.join(', ')}.`
    : '';

  return `${promptBase('es')}

Sugiere un ejercicio alternativo para reemplazar "${params.ejercicioActual}".
- Grupo muscular: ${params.grupoMuscular}
- Nivel del usuario: ${traducirNivel(params.nivel)}
${razonTexto}
${equipamientoTexto}

Responde con este JSON exacto:
{
  "nombre": "string - nombre del ejercicio alternativo",
  "grupo_muscular": "${params.grupoMuscular}",
  "series": number (1-10),
  "repeticiones": number (entero, cantidad de repeticiones por serie, ej: 10),
  "peso_sugerido_kg": number o null,
  "descanso_segundos": number (30-180, en segundos),
  "notas": "string - por qué es una buena alternativa",
  "instrucciones": ["string - paso 1", "string - paso 2", ...]
}

IMPORTANTE: "repeticiones" es OBLIGATORIO y SIEMPRE debe ser un número entero (nunca un rango como "8-12" ni texto).
IMPORTANTE: "descanso_segundos" es OBLIGATORIO y SIEMPRE debe ser un número entero en segundos (por ejemplo 60, 90, 120). NUNCA uses null, "" ni omitas este campo para "descanso_segundos"; solo "peso_sugerido_kg" puede ser null.`;
}

/**
 * Prompt para generar plan de dieta
 */
export function promptGenerarDieta(params: {
  objetivo: ObjetivoTipo;
  pesoKg: number;
  alturaKg: number;
  edad: number;
  genero: 'masculino' | 'femenino' | 'otro';
  nivelActividad: 'sedentario' | 'ligero' | 'moderado' | 'activo' | 'muy_activo';
  cantidadComidas: number;
  restricciones?: string[];
  preferencias?: string;
  idioma: Idioma;
}): string {
  const restriccionesTexto = params.restricciones?.length
    ? `Restricciones alimentarias: ${params.restricciones.join(', ')}.`
    : '';

  const cantidad = params.cantidadComidas;

  const reglasUsuario = params.preferencias
    ? `
REGLAS OBLIGATORIAS DEL USUARIO — MÁXIMA PRIORIDAD DE TODO EL PROMPT:
"${params.preferencias}"

Estas reglas anulan cualquier otro parámetro de este prompt si hay conflicto (objetivo, nivel de actividad, restricciones marcadas arriba, y también la cantidad de comidas pedida más abajo). Ante una contradicción, siempre gana lo que escribió el usuario.

Cómo aplicar estas reglas:
- Si el usuario menciona una alergia o algo que no puede/quiere comer (ej. "no como pescado", "alérgico al maní"), NO incluyas ese ingrediente en NINGUNA comida, ni siquiera como componente menor.
- Si el usuario pide un estilo de alimentación (ej. "vegetariano", "vegano", "sin gluten", "keto"), TODAS las comidas deben respetar ese estilo, sin excepción.
- Si el usuario indica explícitamente una cantidad de comidas distinta a la pedida más abajo (ej. "quiero 3 comidas"), usa la cantidad que el usuario escribió, no la de la sección "REGLAS DE CANTIDAD" — PERO nunca superando ${LIMITES_GENERACION.maxComidasPorDieta} en total (ver "LÍMITE MÁXIMO OBLIGATORIO" más abajo; ese límite no se puede saltar ni con una instrucción explícita del usuario).
- Si el nombre del plan puede reflejar brevemente cómo se aplicaron estas reglas, hacelo (ejemplo: "Plan vegetariano sin frutos secos, 2000 kcal").`
    : '';

  const idiomaContenidoTextoDieta = params.idioma === 'en'
    ? `
LANGUAGE RULE (very important): write EVERY text field in English — the plan "nombre", "descripcion", each meal's "nombre" and "descripcion", and each ingredient's "nombre" and "unidad" (e.g. "grams" instead of "gramos"). There is no exception here (unlike routines, meals don't link to any catalog).`
    : '';

  return `${promptBase(params.idioma)}
${idiomaContenidoTextoDieta}
Genera un plan de alimentación con las siguientes características:
- Objetivo: ${traducirObjetivo(params.objetivo)}
- Peso: ${params.pesoKg} kg
- Altura: ${params.alturaKg} cm
- Edad: ${params.edad} años
- Género: ${params.genero}
- Nivel de actividad: ${params.nivelActividad}
${restriccionesTexto}
${reglasUsuario}

Calcula primero las calorías y macros diarios según el objetivo.

Responde con este JSON exacto:
{
  "nombre": "string - nombre descriptivo del plan",
  "descripcion": "string - descripción breve del plan completo",
  "calorias_diarias": number,
  "proteinas_g": number,
  "carbohidratos_g": number,
  "grasas_g": number,
  "comidas": [
    {
      "orden": number (posición de la comida en el día, empezando en 0: la primera comida del día es 0),
      "nombre": "string - nombre de la comida (sin prefijos como 'Desayuno:', solo el nombre del plato)",
      "descripcion": "string - descripción breve de la preparación",
      "ingredientes": [
        {"nombre": "string", "cantidad": number, "unidad": "string"}
      ],
      "calorias": number,
      "proteinas_g": number,
      "carbohidratos_g": number,
      "grasas_g": number
    }
  ]
}

LÍMITE MÁXIMO OBLIGATORIO (no negociable, ni siquiera por las "REGLAS OBLIGATORIAS DEL USUARIO" de arriba): nunca generes más de ${LIMITES_GENERACION.maxComidasPorDieta} comidas en total, sin importar lo que pida el usuario (ej. "20 comidas", "un plan para todo el mes", "una comida por hora"). Una generación es SIEMPRE un único día tipo, nunca un plan de varios días, semanas o de un mes completo — jamás multipliques la cantidad de comidas por días. Si lo pedido supera ${LIMITES_GENERACION.maxComidasPorDieta}, generá exactamente ${LIMITES_GENERACION.maxComidasPorDieta} y aclaralo en "nombre" (ej: "Plan alto en proteína (máx. ${LIMITES_GENERACION.maxComidasPorDieta} comidas por generación)").

REGLAS DE CANTIDAD (muy importante, salvo que el usuario haya pedido otra cantidad explícitamente arriba, y siempre respetando el límite máximo de arriba):
- El array "comidas" debe tener EXACTAMENTE ${cantidad} elementos en total. Ni uno más, ni uno menos. Esto es obligatorio.
- Este plan representa UN día tipo (no generes para varios días ni repitas comidas por semana).
- Ordená las comidas cronológicamente a lo largo del día usando "orden" (0 = primera comida del día, ej. desayuno; el último número = última comida, ej. cena). Esto es importante porque la app usa "orden" para mostrar la etiqueta de cada comida (Desayuno/Almuerzo/Merienda/Cena/Snack).
${reglasUsuario ? '\nRecordatorio: las "REGLAS OBLIGATORIAS DEL USUARIO" de arriba tienen prioridad sobre la cantidad indicada.' : ''}

Asegúrate de que los macros diarios (calorias_diarias, proteinas_g, carbohidratos_g, grasas_g) sean aproximadamente la suma de los macros de todas las comidas.`;
}

/**
 * Prompt para ajustar una comida
 */
export function promptAjustarComida(params: {
  comidaActual: {
    nombre: string;
    ingredientes: Array<{ nombre: string; cantidad: number; unidad: string }>;
    calorias: number;
  };
  razon: string;
  restricciones?: string[];
  objetivo: ObjetivoTipo;
}): string {
  const restriccionesTexto = params.restricciones?.length
    ? `Restricciones: ${params.restricciones.join(', ')}.`
    : '';

  const ingredientesTexto = params.comidaActual.ingredientes
    .map((i) => `${i.cantidad} ${i.unidad} de ${i.nombre}`)
    .join(', ');

  return `${promptBase('es')}

Ajusta la siguiente comida:
- Nombre: ${params.comidaActual.nombre}
- Ingredientes actuales: ${ingredientesTexto}
- Calorías actuales: ${params.comidaActual.calorias}
- Razón del ajuste: ${params.razon}
- Objetivo del usuario: ${traducirObjetivo(params.objetivo)}
${restriccionesTexto}

Responde con este JSON exacto:
{
  "nombre": "string - nombre de la comida ajustada",
  "descripcion": "string - descripción del ajuste realizado",
  "ingredientes": [
    {"nombre": "string", "cantidad": number, "unidad": "string"}
  ],
  "calorias": number,
  "proteinas_g": number,
  "carbohidratos_g": number,
  "grasas_g": number,
  "notas": "string - explicación del cambio"
}`;
}

/**
 * Traduce el objetivo a texto legible
 */
/**
 * Esquema de series/repeticiones/peso/descanso según el objetivo, para que la IA
 * actúe como un entrenador profesional real y no deje estos parámetros "a criterio".
 */
function obtenerEsquemaPorObjetivo(objetivo: ObjetivoTipo): string {
  const esquemas: Record<ObjetivoTipo, string> = {
    ganar_musculo:
      'HIPERTROFIA (ganar músculo): 3-4 series por ejercicio, 8-12 repeticiones por serie, peso moderado-alto (un peso con el que cueste completar las últimas 2 repeticiones con buena técnica), descanso de 60-90 segundos entre series. En usuarios de nivel avanzado, para los ejercicios compuestos principales (sentadilla, press de banca, peso muerto) podés bajar hacia 6-8 repeticiones con más peso (enfoque de fuerza dentro de la hipertrofia), mientras que en los ejercicios aislados mantené 8-12. CARDIO: NO incluyas ejercicios de cardio (grupo_muscular "cardio"). El cardio excesivo es contraproducente para ganar masa muscular: consume calorías que el cuerpo necesita para crecer. Como mucho, podés mencionar en "notas" del primer ejercicio un calentamiento breve (ej. "5 minutos de cardio suave como calentamiento antes de empezar"), pero NUNCA como un ejercicio propio del array — todos los ejercicios de esta rutina deben ser de fuerza con pesas.',
    perder_peso:
      'PÉRDIDA DE PESO / DEFINICIÓN: 3 series por ejercicio, 12-15 repeticiones por serie, peso moderado (más liviano que para hipertrofia pura, priorizando mantener el ritmo), descanso corto de 30-45 segundos entre series para elevar el gasto calórico. CARDIO: SÍ incluí 1-2 ejercicios de cardio (grupo_muscular "cardio", ej. caminadora, trote, elíptica) con su duración en minutos — acá el cardio ayuda directamente a quemar grasa y es una parte esperada de la rutina, combinado con los ejercicios de fuerza.',
    perder_grasa:
      'PÉRDIDA DE GRASA CON ÉNFASIS EN CONSERVAR MÚSCULO: 3-4 series por ejercicio, 10-15 repeticiones por serie, peso moderado-alto (más cercano a hipertrofia que a pura resistencia, para no perder masa muscular durante el déficit), descanso de 45-60 segundos entre series. A diferencia de "perder peso", acá priorizá ejercicios compuestos con carga (sentadilla, press, remo) por sobre el volumen puro de repeticiones. CARDIO: opcional, 1 ejercicio de cardio moderado (10-15 minutos) como complemento, sin que reemplace el trabajo de fuerza.',
    recomposicion:
      'RECOMPOSICIÓN CORPORAL (perder grasa y ganar músculo a la vez): 3-4 series por ejercicio, 8-12 repeticiones por serie, peso moderado-alto similar al esquema de hipertrofia, descanso de 60-90 segundos entre series. Priorizá ejercicios compuestos (sentadilla, press de banca, peso muerto, remo) que estimulen el mayor volumen de masa muscular posible. CARDIO: opcional y liviano, como mucho 1 ejercicio de cardio corto (10 minutos), para no interferir con la recuperación necesaria para ganar músculo.',
    resistencia:
      'RESISTENCIA MUSCULAR/CARDIOVASCULAR: 2-3 series por ejercicio, 15-20 repeticiones por serie, peso bajo (prioriza completar todas las repeticiones con buena técnica sobre levantar mucho peso), descanso corto de 30-45 segundos. CARDIO: SÍ, el cardio es una parte central de este objetivo — incluí 1-2 ejercicios de cardio (ej. trotar, elíptica, bicicleta) con duración en minutos.',
    mantener:
      'MANTENIMIENTO GENERAL / FITNESS GENERAL: 3 series por ejercicio, 10-12 repeticiones por serie, peso moderado, descanso de 45-60 segundos. Rutina equilibrada de cuerpo completo, sin llevar al extremo ni el peso ni el volumen. CARDIO: opcional y moderado — como mucho 1 ejercicio de cardio corto (10-15 minutos) si ayuda a equilibrar la rutina, no es obligatorio incluirlo.',
    flexibilidad:
      'FLEXIBILIDAD Y MOVILIDAD: prioriza ejercicios de movilidad, estiramiento activo y control corporal (yoga, estiramientos dinámicos, ejercicios de rango de movimiento) por sobre el trabajo de fuerza pesado. Cuando el ejercicio es de sostenimiento (ej. plancha, estiramiento sostenido), usa "repeticiones" como los SEGUNDOS de sostenimiento (ej. 30) en vez de repeticiones tradicionales, con 2-3 series, peso_sugerido_kg en null, y descanso corto de 20-30 segundos. CARDIO: no es el foco de este objetivo, no incluyas ejercicios de cardio salvo que una regla del usuario lo pida explícitamente.',
  };
  return esquemas[objetivo];
}

/**
 * Guía de complejidad de ejercicios y de cuánto peso sugerir según el nivel del usuario.
 */
function obtenerGuiaPorNivel(nivel: NivelTipo): string {
  const guias: Record<NivelTipo, string> = {
    principiante:
      'Elegí ejercicios BÁSICOS y SEGUROS, de técnica simple (ej. sentadilla goblet en vez de sentadilla con barra libre, press con mancuernas en vez de press con barra, jalón al pecho en vez de dominadas). Evitá movimientos técnicamente exigentes u olímpicos. Los pesos sugeridos deben ser CONSERVADORES: es alguien que recién empieza, mejor quedarse corto que sugerir un peso que no pueda levantar con buena forma.',
    intermedio:
      'Podés incluir ejercicios algo más complejos técnicamente (ej. sentadilla con barra, press de banca con barra, remo con barra) además de los básicos. Los pesos sugeridos pueden ser más exigentes que para un principiante, asumiendo ya tiene base técnica.',
    avanzado:
      'Incluí ejercicios complejos y variantes más exigentes (ej. sentadilla búlgara, peso muerto rumano a una pierna, press militar de pie, dominadas lastradas) cuando encajen con el objetivo. Los pesos sugeridos deben reflejar a alguien con más de 2 años de entrenamiento constante.',
  };
  return guias[nivel];
}

function traducirObjetivo(objetivo: ObjetivoTipo): string {
  const traducciones: Record<ObjetivoTipo, string> = {
    perder_peso: 'Perder peso/grasa',
    perder_grasa: 'Perder grasa corporal',
    ganar_musculo: 'Ganar masa muscular',
    recomposicion: 'Recomposición corporal (perder grasa y ganar músculo)',
    mantener: 'Mantener peso actual',
    resistencia: 'Mejorar resistencia cardiovascular',
    flexibilidad: 'Mejorar flexibilidad',
  };
  return traducciones[objetivo];
}

/**
 * Traduce el nivel a texto legible
 */
function traducirNivel(nivel: NivelTipo): string {
  const traducciones: Record<NivelTipo, string> = {
    principiante: 'Principiante (menos de 6 meses entrenando)',
    intermedio: 'Intermedio (6 meses a 2 años)',
    avanzado: 'Avanzado (más de 2 años)',
  };
  return traducciones[nivel];
}
