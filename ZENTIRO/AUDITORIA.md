# Auditoría técnica — Plataforma Fitness SaaS con IA

**Fecha:** 31 jul – 1 ago 2026 (sesión 1: diagnóstico + infraestructura · sesión 2: lint, seguridad ampliada, confirmación de estado del admin)
**Alcance:** repositorio completo + proyecto Supabase en vivo (`vrhebmmywigqefbdggnz`), solo lectura sobre la base de datos.
**Nota:** en ningún momento se modificó ningún dato en Supabase. Los cambios de código/config listados en las secciones 1, 6 y 8 sí se aplicaron al repo local.

---

## Resumen ejecutivo

El código está bien estructurado — RLS, control de créditos, verificación de rol en servidor, todo sigue el diseño de `PROYECTO.md`. El problema real es que **la base de datos de Supabase en vivo se desvió de los archivos de migración y de los tipos de TypeScript**: en algún momento se hicieron cambios directos en Supabase que nunca se reflejaron en el repo. Eso dejó tablas fantasma — código que consulta nombres de tabla o columna que ya no existen — y un sistema de tipos que ocultaba el problema en vez de señalarlo.

Los hallazgos más importantes:

- Un bug en `database.types.ts` hacía que **TypeScript viera `never` en cualquier consulta a la base de datos**, así que el compilador nunca podía detectar errores reales. Corregido.
- **6 tablas/columnas que el código usa activamente no existen en la base real** (`logs_seguridad`, `webhooks_procesados`, `relaciones_entrenador`, `logs_ia`, `perfiles.bloqueado`, `configuracion_ia`), en 25 puntos de 7 archivos distintos.
- El **panel admin ya existe completo** (Módulo 8) — no falta construirlo, pero 2 de sus 5 páginas están permanentemente vacías y el dashboard principal muestra costo de IA y logins siempre en cero, por las tablas faltantes.
- El flujo de invitación entrenador↔estudiante tiene una migración de base de datos ya decidida y documentada en el propio repo (migración 011), pero el código de la app nunca se actualizó para usarla.
- Seguridad: RLS confirmado funcionando (probado en vivo), verificación de rol admin sólida, pero idempotencia de webhooks de pago rota, sin rastro de auditoría de seguridad, riesgo de inyección de filtro en el buscador del admin **y en el chat** (`chat.ts`, corre con service_role sin red de seguridad de RLS), y Next.js 15.0.0 en rango vulnerable a un CVE de bypass de middleware.
- Un bug de login (cookies de sesión) reportado en una sesión anterior **ya está resuelto** en el código actual — verificado línea por línea, no requiere acción.
- `npm run lint` nunca se había podido correr (no existía config de ESLint). Se creó la config y se corrigieron 15 issues triviales (imports/variables sin usar, `<a>` sin `<Link>`, una comilla sin escapar); quedan 25 errores `no-explicit-any` y 18 warnings de diseño/lógica sin tocar, más 2 hallazgos de funcionalidades a medio construir (ver sección 6).

---

## 1. Ya corregido en el código

Cuatro cambios de bajo riesgo, sin tocar la base de datos:

### 1.1 Causa raíz: el tipo `Database` hacía que TypeScript viera `never` en todo

`src/types/database.types.ts` no cumplía la forma que exige `@supabase/supabase-js`: le faltaba `Views` y `Relationships` en cada tabla, y las filas estaban declaradas como `interface` en vez de `type` (TypeScript no las trata igual para satisfacer un tipo con índice de string). Consecuencia real: **cada `.from('tabla').select()` en toda la app devolvía tipo `never`**, así que el compilador nunca detectaba un error real en ninguna consulta. Es la razón por la que aparecieron tantos hallazgos nuevos en esta auditoría: estaban ahí desde antes, invisibles para TypeScript.

- Archivo: `src/types/database.types.ts`
- Se agregó `Views: Record<string, never>` y `Relationships: []` a cada tabla, y se convirtieron las interfaces de fila (`Perfil`, `Rutina`, `Suscripcion`, etc.) a `type`.

### 1.2 Dependencia desactualizada: `@supabase/ssr` 0.5.2 vs `@supabase/supabase-js` 2.110.8

`package.json` fijaba `@supabase/ssr` en `^0.5.1`, versión vieja que importa un archivo interno de `@supabase/supabase-js` que ya no existe en la versión instalada (2.110.8 — el rango `^2.45.0` permitió que subiera mucho sin que nadie lo notara). Actualizado a `^0.12.4`.

### 1.3 Traducción sin respaldo cuando falta la clave

`src/lib/i18n/traducciones.ts:272` — la función `t()` podía devolver `undefined` en vez de texto. Ahora cae de vuelta a la clave original si no encuentra la traducción.

### 1.4 El widget "rutinas recientes" del dashboard consultaba columnas inexistentes

`src/app/(app)/dashboard/page.tsx:147-151` — filtraba por `usuario_id` y `activa`, columnas que existían en la migración vieja (001) pero no en la tabla real (`id_perfil`, sin columna `activa`). Estaba silenciosamente roto para todo usuario. Corregido a `id_perfil` + `es_plantilla = false`.

---

## 2. Base de datos real vs. código

Se comparó el esquema real (introspección de solo lectura vía API de Supabase, verificado con `PGRST205 — could not find the table`, no es una inferencia a partir de los archivos de migración) contra lo que el código asume:

| Código espera | Realidad en Supabase | Usos rotos | Impacto |
|---|---|---|---|
| `logs_seguridad` | no existe | 13 | **Alto** — ningún evento de seguridad se registra |
| `webhooks_procesados` | no existe | 2 | **Alto** — idempotencia de pagos no funciona |
| `relaciones_entrenador` | `entrenador_estudiante` (sin estado) | 7 | **Alto** — invitación entrenador↔estudiante rota |
| `logs_ia` | `eventos_ia` (columnas distintas) | 3 | **Medio** — KPIs de costo IA en admin siempre en 0 |
| `perfiles.bloqueado` | columna no existe | 7 | **Medio** — "bloquear usuario" en admin no funciona |
| `configuracion_ia` | no existe | 0 usos activos | **Bajo** — definida en migración 003, nunca se creó ni se usa hoy |
| `creditos` | `creditos_ciclo` | 0 usos rotos | ya migrado correctamente en el código actual |

**Por qué no explota visiblemente:** casi todo el código hace `const { data } = await supabase.from(...)` sin revisar `error`, y usa `data || []` o `!!data`. Cuando la tabla no existe, Supabase no lanza excepción — devuelve `data: null` en silencio. El resultado son fallos silenciosos: listas vacías, contadores en cero, chequeos que siempre dan "no procesado todavía". Nunca una pantalla de error visible.

### Tablas ajenas al proyecto

El proyecto Supabase también tiene las tablas `courses`, `recipes` y `tools`, sin relación con la plataforma de fitness — probablemente resto de otro proyecto/plantilla compartiendo la misma instancia. RLS las bloquea igual que al resto (`[]` para anon sin sesión), no representan un riesgo de exposición, pero vale la pena que sepas que están ahí.

---

## 3. Flujo entrenador-estudiante: migración de base de datos a medias

Este caso es distinto a los demás: **ya está decidido y documentado en el propio repo**, solo que nadie terminó de aplicarlo en el código. La migración `supabase/migrations/011_codigo_invitacion_entrenador.sql` lo dice en su propio comentario:

> NOTA IMPORTANTE DE ESQUEMA: la tabla real de vínculo entrenador-estudiante es `entrenador_estudiante` (id, id_entrenador, id_estudiante, creado_en), NO `relaciones_entrenador` (esa tabla, referenciada en migraciones viejas y en código viejo de invitarEstudianteAction/aceptarInvitacionAction/chat, no existe en la base real). Este cambio usa la tabla real.
> — líneas 4-8

El diseño nuevo ya está en la base real: cada entrenador tiene un `codigo_invitacion` permanente (ej. `FIT-A4X9`) en `perfiles`, y el vínculo en `entrenador_estudiante` es directo — no existe el concepto de "pendiente / aceptada / rechazada" que el código viejo todavía maneja.

Archivos que siguen sobre el diseño viejo:

- `src/app/actions/entrenador.ts` — `invitarEstudianteAction`, `aceptarInvitacionAction`, `rechazarInvitacionAction`, `terminarRelacionAction` (6 consultas rotas)
- `src/app/(app)/dashboard/page.tsx:161` — el widget de "invitaciones pendientes" del estudiante

Efecto práctico: **un estudiante nunca puede aceptar/rechazar una invitación de entrenador con el flujo actual**, porque la tabla sobre la que opera no existe. Es una reescritura acotada a esos 2 archivos, no una decisión de arquitectura pendiente — el diseño ya está tomado.

---

## 4. Estado real del panel admin

El panel admin **ya existe, completo** (Módulo 8) — no es algo por construir de cero. Vive en la ruta ofuscada configurada en `ADMIN_ROUTE_SLUG` (`.env.local`).

| Página | Archivo | Estado real |
|---|---|---|
| Dashboard / KPIs | `(admin)/[adminSlug]/page.tsx` | Parcial — usuarios y suscripciones bien, costo IA y logins siempre en 0 |
| Usuarios | `(admin)/[adminSlug]/usuarios/page.tsx` | Parcial — listar funciona, bloquear/desbloquear falla (columna inexistente) |
| Suscripciones | `(admin)/[adminSlug]/suscripciones/page.tsx` | Funciona |
| Logs IA | `(admin)/[adminSlug]/logs-ia/page.tsx` | Vacía siempre — consulta tabla inexistente |
| Seguridad | `(admin)/[adminSlug]/seguridad/page.tsx` | Vacía siempre — consulta tabla inexistente |

La protección de la ruta está bien hecha: verificación de rol contra la base directamente en el servidor (`(admin)/[adminSlug]/layout.tsx`), usa `notFound()` en vez de `redirect()` para no revelar que la ruta existe si alguien la adivina, y el slug es un token largo aleatorio — exactamente el diseño que pide `PROYECTO.md`.

**Lectura de por qué se siente incompleto:** se entra al panel y dos de sus cinco páginas están permanentemente vacías, y los números del dashboard principal (costo de IA, logins de hoy) están en cero aunque haya actividad real. Funcionalmente se siente incompleto aunque el código esté todo ahí.

*Confirmado de nuevo en sesión 2, sin cambios desde la primera revisión.*

---

## 5. Revisión de seguridad

### Verificado y correcto

- **RLS activo y funcionando de verdad** — probado con la clave anónima, sin sesión, contra `perfiles`, `suscripciones`, `creditos_ciclo`, `eventos_ia`, `entrenador_estudiante`, `mensajes` y `registros_entrenamiento`: todas devuelven `[]`. Ningún dato sensible es visible sin autenticación.
- **Ruta admin con doble verificación real** — el rol se confirma contra la base en el layout del servidor, no solo en middleware; usa `notFound()` para no confirmar que la ruta existe.
- **Verificación HMAC del webhook de Lemon Squeezy** usa `crypto.timingSafeEqual` (protege contra timing attacks) y está envuelta en `try/catch`, así que una firma malformada no tumba el proceso sin control.
- **Flujo de login** (`AuthContext.iniciarSesion` + `LoginForm`) ya usa `createBrowserClient`, navegación completa (`window.location.href`) tras login exitoso, y el middleware usa `createServerClient` con `getAll`/`setAll` correctamente. Un bug reportado sobre esto en una sesión anterior ya está resuelto — verificado línea por línea, no requiere acción. Existe una segunda función `iniciarSesion` (Server Action en `app/actions/auth.ts`) que no se usa desde ningún componente — código muerto, sin impacto funcional, pero conviene limpiarlo o unificar con el patrón de `registrarse`.
- **Resto de server actions revisadas** (`entrenamiento.ts`, `onboarding.ts`, `idioma.ts`, `pagos.ts`, y los checks de ownership en `biblioteca.ts`): todas verifican `auth.getUser()` antes de operar, usan `.eq()` parametrizado, y `idioma.ts` valida contra una allowlist explícita. `enviarRutinaAEstudiantesAction` (biblioteca.ts) valida que cada estudiante destino esté realmente vinculado al entrenador antes de copiarle la rutina. Sin hallazgos en estos archivos.

### Hallazgos

**Alto — Idempotencia de webhooks de pago no funcional.** Como `webhooks_procesados` no existe, el chequeo de "¿ya procesé este evento?" siempre da negativo. Si Lemon Squeezy reintenta un webhook (pasa seguido: timeouts, 5xx transitorios), el evento se procesaría dos veces — riesgo real de duplicar la asignación de créditos o reactivar una suscripción cancelada.
`src/lib/pagos/webhook-handler.ts:90-117`

**Alto — No hay rastro de auditoría de seguridad.** Login fallido, login exitoso, cambio de contraseña, bloqueo de usuario, cancelación de suscripción — todo intenta escribir en `logs_seguridad` y todo falla en silencio. `PROYECTO.md` pide explícitamente este log. Hoy no hay forma de detectar, por ejemplo, un ataque de fuerza bruta después del hecho.
`src/app/actions/auth.ts` (6), `src/app/actions/admin.ts` (4), `src/lib/pagos/suscripciones.ts` (1), `src/lib/pagos/webhook-handler.ts` (1)

**Medio-Alto — Inyección de filtro PostgREST en el chat, sin red de seguridad de RLS.**
`src/app/actions/chat.ts` arma `.or()` interpolando directo el id del otro usuario, en 3 funciones (`existeVinculo` — usada por `enviarMensajeAction`, `obtenerMensajesAction`, `obtenerOCrearConversacionAction` — y la propia `obtenerMensajesAction`):
```ts
.or(`and(id_entrenador.eq.${usuarioA},id_estudiante.eq.${usuarioB}),and(id_entrenador.eq.${usuarioB},id_estudiante.eq.${usuarioA})`)
```
Estas server actions usan `createServiceClient()` (**bypassea RLS**), así que si alguien logra manipular ese id (formato no-UUID con `,`/`)`) para alterar el filtro, no hay RLS de respaldo detrás — riesgo de leer o enviar mensajes fuera del vínculo entrenador-estudiante real. El mismo patrón existe en `src/hooks/useChat.ts:86`, pero ahí corre con la clave anónima y sí queda protegido por RLS (severidad menor). Validar que los ids sean UUID válidos antes de interpolarlos, en ambos lugares.
`src/app/actions/chat.ts:36,138,198`

**Medio — Filtro de búsqueda de usuarios sin escapar en el admin.** Mismo tipo de problema que el de arriba, pero en un input de texto libre en vez de un id:
```ts
query = query.or(`email.ilike.%${busqueda}%,nombre_completo.ilike.%${busqueda}%`);
```
No es inyección SQL clásica (PostgREST parametriza el valor final), pero `busqueda` puede contener `,` o `)`, caracteres con significado especial en la sintaxis de filtro de PostgREST, permitiendo alterar la condición que realmente se ejecuta. Sanitizar o escapar antes de interpolar.
`src/app/actions/admin.ts:134`

**Observación de arquitectura — dependencia de checks manuales en vez de RLS.** `biblioteca.ts`, `chat.ts` y `entrenador.ts` usan `createServiceClient()` (bypassea RLS) y enforcian la autorización a mano (comparar `id_perfil === user.id`, verificar vínculo en `entrenador_estudiante`, etc.). Los checks que se revisaron están bien puestos, pero al no haber red de seguridad de RLS detrás, **cualquier función nueva que use este cliente depende enteramente de que alguien no se olvide el chequeo de ownership.** No es un hallazgo puntual, es un patrón a vigilar en cambios futuros.

**Medio — Next.js 15.0.0 dentro del rango vulnerable de varios CVE.** `npm audit` marca un CVE crítico sobre Next.js que incluye, entre una lista larga, un *authorization bypass en Next.js Middleware* — justamente la pieza que protege por rol las rutas de entrenador y (en parte) admin en este proyecto. Recomendado actualizar, pero es un salto mayor (15 → 16.2.12) que conviene probar en una rama aparte antes de subir a producción.

**Bajo — Resto de `npm audit`** (16 altas, 2 críticas). Casi todas son herramientas de desarrollo que no llegan a producción: la cadena de `eslint` → `minimatch`/`brace-expansion`, y el CLI de `supabase` → `tar` (la crítica de `tar` es por ahí). Bajo riesgo real; se pueden limpiar con `npm audit fix` cuando haya tiempo.

**Bajo — Webhook inválido responde 500 en vez de 401.** Si la firma llega con longitud distinta a la esperada, `crypto.timingSafeEqual` lanza una excepción que el `try/catch` exterior atrapa y convierte en 500. No es un bypass (la petición se rechaza igual), pero le dice a Lemon Squeezy que reintente algo que nunca va a validar. Cosmético.

---

## 6. Lint

No existía configuración de ESLint en el repo (`npm run lint` pedía un setup interactivo la primera vez que se corrió). Se creó `.eslintrc.json` con el preset estándar de Next.js + TypeScript.

### 6.1 Corregido (triviales, sin lógica)

- Imports/variables sin usar: `createClient` y `totalTokensUsados` (dashboard admin y `admin.ts`), `router` sin usar (`TablaUsuarios.tsx`, `RegistroForm.tsx`, `RestablecerContrasenaForm.tsx`), prop `entrenadorId` sin usar (`InvitarEstudiante.tsx`), import `RolTipo` sin usar (`middleware.ts`), binding `error` sin usar en 4 `catch` de `useIA.ts`.
- `<a>` → `<Link>` en `(admin)/[adminSlug]/layout.tsx` y `error.tsx` (regla `no-html-link-for-pages`).
- Comilla sin escapar en `terminos/page.tsx:126`.

### 6.2 Reportado, sin tocar (implica lógica o diseño)

- **25 errores `@typescript-eslint/no-explicit-any`** en `lib/ai/*` (creditos.ts, schemas.ts, servicio.ts), `lib/pagos/suscripciones.ts`, páginas de admin y otros — arreglarlos bien requiere tipar cada caso puntualmente, no es mecánico.
- **17 warnings `no-img-element`** (usan `<img>` en vez de `next/image`) en varios componentes de chat, biblioteca, entrenador y rutinas — migrarlo requiere configurar dominios remotos permitidos y ajustar layout (ancho/alto), no es un cambio trivial.
- **`setEquipamiento` nunca se llama** en `GeneradorRutina.tsx:51` → el usuario nunca puede indicarle equipo disponible a la IA; ese campo (`equipamientoDisponible`) siempre viaja `undefined`. Es una función a medio construir (falta la UI para setearlo), no código muerto — no se tocó.
- **`seriesCompletadas` se acumula pero nunca se lee** en `ModoEntrenamiento.tsx:71` → el registro de series completadas durante el entrenamiento se arma en memoria (`setSeriesCompletadas` sí se llama) pero no se guarda ni se muestra en ningún lado. También a medio construir.
- **`react-hooks/exhaustive-deps`** en `ModoEntrenamiento.tsx:186` (falta `finalizarEntrenamiento` en las dependencias de un `useCallback`) — agregarlo puede cambiar el comportamiento del timer de descanso; se reporta, no se toca.

---

## 7. Errores de TypeScript restantes (22, de 35 originales)

Se agrupan en 4 causas:

**A. Reflejan las tablas rotas de las secciones 2-3 (11 errores).** `dashboard/page.tsx:192` (relaciones_entrenador+perfiles), y todo `webhook-handler.ts` / `suscripciones.ts` que inserta en `logs_seguridad` o `webhooks_procesados`. Se resuelven solos en cuanto se decida qué hacer con esas tablas.

**B. Falso positivo introducido por el arreglo de la sección 1.1 (2 errores).** Para tipar `Database` correctamente hubo que declarar `Relationships: []` (vacío) en cada tabla como parche temporal, sin la metadata real de las llaves foráneas. Efecto secundario: TypeScript ya no resuelve los `select` anidados tipo `rutinas → rutina_ejercicios`, aunque **en producción esa consulta funciona perfecto** (verificado contra la base real con una llamada directa a la API, no es un bug de runtime).
`mi-entrenador/page.tsx:61`, `rutinas/[id]/page.tsx:57`
Arreglo definitivo: regenerar `database.types.ts` desde el esquema real (ver sección 8.3).

**C. Falta validar filtros del admin antes de usarlos (3 errores).** `admin.ts:138,342,442` — parámetros de búsqueda (rol, tipo de acción, estado) llegan como `string` plano desde la URL y se pasan directo a un filtro que espera un valor exacto de un enum. No es una brecha de seguridad, es falta de validación de entrada.

**D. Forma del objeto no calza con la fila completa (9 errores).** `webhook-handler.ts` y `suscripciones.ts` insertan objetos parciales contra columnas que en la base real tienen valor por defecto pero que el tipo a mano marca como obligatorias. Mismo arreglo de fondo que el punto B.

---

## 8. Progreso de la sesión de infraestructura (CLI de Supabase)

Se inició el trabajo para regenerar `database.types.ts` desde el esquema real (arreglo definitivo de los grupos B y D de la sección 7). Estado al cierre de esta auditoría:

### 7.1 Corregido

- **`supabase/config.toml` — sección `[project]` inválida.** El CLI (v1.226.4) la rechazaba con *"Unknown config field: [project]"*. `project_id` ahora es un campo de nivel superior, sin la sección envolvente.
- **`supabase/config.toml` — `realtime.ip_version` con casing inválido.** Era `"ipv6"`, el CLI exige `"IPv6"` exacto. Corregido.
- **`.env.local` — texto pegado por error al final del archivo.** Un mensaje de depuración de una sesión anterior (sobre el bug de login de la sección 5) había quedado pegado donde no correspondía, y rompía el parser de variables de entorno del CLI de Supabase (*"failed to load .env: unexpected character in variable name"*). Eliminado; no afectaba a Next.js (que tolera líneas raras) pero sí al CLI.

### 7.2 Pendiente / bloqueado

- **`auth.email.template.confirmation.content_path`** — el CLI no resuelve la ruta relativa al archivo de plantilla en Windows, aunque el archivo existe en `supabase/templates/email/confirmation.html`. No se tocó.
- **CLI sin autenticar** — no se ejecutó `supabase login` (requiere navegador, es una acción que solo el usuario puede hacer). Sin esto, `supabase link --project-ref vrhebmmywigqefbdggnz` no puede completarse.
- El CLI instalado (v1.226.4) está muy desactualizado (v2.111.0 disponible); varios de los problemas de parseo de `config.toml` son típicos de versiones viejas y podrían no repetirse con el CLI nuevo.

### 7.3 A tener en cuenta cuando se retome

El script `npm run db:generate-types` escribe a **`src/types/database.generated.ts`**, no a `database.types.ts` (el que usa toda la app). Genera el archivo nuevo, pero hay que revisarlo y fusionarlo/reemplazar manualmente `database.types.ts` — no se actualiza solo.

### 7.4 Higiene de secretos

Durante la auditoría, algunos valores de `.env.local` (`SUPABASE_SERVICE_ROLE_KEY`, `OPENAI_API_KEY`, `ADMIN_ROUTE_SLUG`, `APP_SECRET`) quedaron visibles en el historial de esta conversación al leer el archivo para diagnosticar. `ADMIN_ROUTE_SLUG` y `APP_SECRET` ya fueron rotados. Las claves de R2 de Cloudflare **no** llegaron a mostrarse en ningún momento de esta auditoría. Queda a criterio del usuario si rota también `SUPABASE_SERVICE_ROLE_KEY` y `OPENAI_API_KEY`, que sí se mostraron y son de mayor impacto si se filtran.

---

## 9. Recomendación de siguientes pasos

En el orden de mayor a menor impacto:

1. **Terminar de enlazar el CLI de Supabase y regenerar `database.types.ts`** desde el esquema real (retomar sección 8) — elimina de raíz los grupos B y D de errores de tipos de la sección 7.
2. **Restaurar las 3 tablas y la columna faltantes** (`logs_seguridad`, `webhooks_procesados`, `perfiles.bloqueado`) con una migración nueva. Destraba seguridad, idempotencia de pagos y dos páginas enteras del admin de una sola vez. `configuracion_ia` puede quedar afuera — nada la usa hoy.
3. **Reescribir el flujo de invitación entrenador-estudiante** sobre el diseño que la migración 011 ya decidió (código de invitación + `entrenador_estudiante` plano). Acotado a 2 archivos.
4. **Corregir las dos inyecciones de filtro PostgREST** (`chat.ts` y `admin.ts`, sección 5) validando formato de ids/escapando texto libre antes de interpolar.
5. **Evaluar la actualización de Next.js** 15 → 16 en una rama aparte, con pruebas de regresión, por el CVE de bypass en middleware.
6. Correr `npm audit fix` para lo menor del reporte de dependencias (sección 5), y decidir si se completan las funcionalidades a medio construir de la sección 6.2 (`equipamientoDisponible`, registro de series) o se retiran.
