# AVANCE DEL PROYECTO: Plataforma Fitness SaaS con IA

## Estado actual: Módulo 9 completado ✓ (PROYECTO COMPLETO)

---

## MÓDULO 1: Esquema SQL de Supabase ✓

**Completado:** Sí

### Descripción
Esquema completo de base de datos en español, normalizado a 3FN, con RLS (Row Level Security) en todas las tablas y sistema de créditos con reinicio automático mensual.

### Archivos creados

```
supabase/
├── config.toml                              # Configuración de Supabase
├── migrations/
│   ├── 001_esquema_inicial.sql              # 14 tablas con RLS completo
│   ├── 002_seed_ejercicios.sql              # 40 ejercicios (licencia MIT)
│   └── 003_configuracion_ia.sql             # Costos de IA y funciones
└── templates/email/
    ├── confirmation.html                     # Email de confirmación
    └── recovery.html                         # Email de recuperación

src/types/
├── database.types.ts                         # Tipos TypeScript del esquema
└── creditos.ts                               # Constantes de costos de créditos

.env.example                                  # Variables de entorno documentadas
.gitignore                                    # Archivos ignorados por git
```

### Tablas creadas
- `perfiles` - Datos de usuario (extiende auth.users)
- `planes` - Definición de planes de suscripción
- `suscripciones` - Suscripciones activas (agnóstica al proveedor)
- `creditos` - Control de créditos y gasto de IA
- `ejercicios` - Catálogo de ejercicios (dataset MIT)
- `rutinas` - Rutinas generadas por IA o entrenador
- `rutina_ejercicios` - Ejercicios de cada rutina
- `dietas` - Planes de alimentación
- `dieta_comidas` - Comidas de cada dieta
- `relaciones_entrenador` - Relación entrenador-estudiante
- `mensajes` - Chat realtime
- `logs_ia` - Auditoría de llamadas a IA
- `webhooks_procesados` - Idempotencia de webhooks
- `logs_seguridad` - Eventos de seguridad
- `configuracion_ia` - Configuración centralizada de IA

### Funciones SQL principales
- `verificar_y_descontar_creditos()` - Descuenta créditos atómicamente
- `reiniciar_creditos_mensuales()` - Cron job para reinicio mensual
- `calcular_costo_ia()` - Calcula costo real en centavos
- `es_admin()`, `es_entrenador_de()` - Helpers de autorización

---

## MÓDULO 2: Auth y roles ✓

**Completado:** Sí

### Descripción
Sistema completo de autenticación con Supabase Auth, incluyendo registro, login, OAuth con Google, verificación de email, recuperación de contraseña, middleware de protección por rol, y ruta admin ofuscada con verificación en servidor.

### Archivos creados

```
src/
├── app/
│   ├── (admin)/[adminSlug]/
│   │   ├── layout.tsx                       # Verificación de rol admin en servidor
│   │   └── page.tsx                         # Dashboard admin con KPIs
│   ├── (app)/
│   │   ├── layout.tsx                       # Layout para rutas autenticadas
│   │   ├── dashboard/page.tsx               # Dashboard usuario (placeholder)
│   │   └── onboarding/page.tsx              # Wizard onboarding (placeholder)
│   ├── (auth)/
│   │   ├── layout.tsx                       # Layout de páginas de auth
│   │   ├── login/page.tsx
│   │   ├── registro/page.tsx
│   │   ├── recuperar-contrasena/page.tsx
│   │   ├── restablecer-contrasena/page.tsx
│   │   └── verificar-email/page.tsx
│   ├── auth/callback/route.ts               # Callback para OAuth y verificación
│   ├── actions/auth.ts                      # Server Actions de autenticación
│   ├── layout.tsx                           # Layout raíz con AuthProvider
│   ├── globals.css                          # Estilos globales con Tailwind
│   ├── page.tsx                             # Landing pública (placeholder)
│   ├── error.tsx                            # Página de error global
│   └── not-found.tsx                        # Página 404
├── components/auth/
│   ├── index.ts                             # Exportaciones
│   ├── LoginForm.tsx                        # Formulario de login
│   ├── RegistroForm.tsx                     # Formulario de registro
│   ├── RecuperarContrasenaForm.tsx          # Formulario recuperar contraseña
│   ├── RestablecerContrasenaForm.tsx        # Formulario nueva contraseña
│   └── VerificarEmail.tsx                   # Pantalla de verificación pendiente
├── contexts/
│   └── AuthContext.tsx                      # Contexto de auth con realtime
├── lib/
│   ├── supabase/
│   │   ├── index.ts                         # Exportaciones
│   │   ├── client.ts                        # Cliente para browser
│   │   ├── server.ts                        # Cliente servidor + service_role
│   │   └── middleware.ts                    # Cliente para middleware
│   └── validations/
│       └── auth.ts                          # Esquemas Zod bilingües
└── middleware.ts                            # Protección de rutas por rol

# Archivos de configuración
tailwind.config.ts                           # Configuración de Tailwind CSS
postcss.config.js                            # Configuración de PostCSS
next.config.ts                               # Configuración de Next.js
tsconfig.json                                # Configuración de TypeScript
package.json                                 # Dependencias del proyecto
```

### Funcionalidades implementadas
- Registro con email + contraseña (validación: 8+ chars, mayúscula, minúscula, número)
- Login con email + contraseña
- Login con Google OAuth
- Verificación de email obligatoria
- Recuperación de contraseña por email
- Restablecimiento de contraseña
- Middleware que protege rutas por rol
- Rate limiting en login (5 intentos/min por IP)
- Ruta admin ofuscada con verificación doble en servidor
- Logs de seguridad (login exitoso/fallido, registro, cambios de contraseña)
- Contexto de auth con suscripción realtime a cambios de créditos

---

## MÓDULO 3: Motor de IA con control de créditos ✓

**Completado:** Sí

### Descripción
Motor de inteligencia artificial que genera rutinas y dietas usando GPT-4o-mini. Incluye verificación de créditos ANTES de cada llamada, descuento atómico, registro de consumo real de tokens, y reembolso automático si falla la llamada.

### Archivos creados

```
src/lib/ai/
├── index.ts                    # Exportaciones del módulo
├── config.ts                   # Configuración: costos, límites, modelo
├── prompts.ts                  # System prompts para cada acción
├── schemas.ts                  # Esquemas Zod para validar respuestas
├── openai.ts                   # Cliente de OpenAI con reintentos
├── creditos.ts                 # Gestión de créditos (verificar, descontar, reembolsar)
└── servicio.ts                 # Servicio principal que orquesta todo

src/app/api/ai/
├── generar-rutina/route.ts     # POST /api/ai/generar-rutina
├── generar-dieta/route.ts      # POST /api/ai/generar-dieta
├── modificar-ejercicio/route.ts # POST /api/ai/modificar-ejercicio
└── ajustar-comida/route.ts     # POST /api/ai/ajustar-comida

src/hooks/
├── index.ts                    # Exportaciones de hooks
└── useIA.ts                    # Hooks para usar IA desde el cliente
```

### Funcionalidades implementadas

| Endpoint | Créditos | Descripción |
|----------|----------|-------------|
| `POST /api/ai/generar-rutina` | 10 | Genera rutina de ejercicios personalizada |
| `POST /api/ai/generar-dieta` | 15 | Genera plan de alimentación con macros |
| `POST /api/ai/modificar-ejercicio` | 2 | Sugiere ejercicio alternativo |
| `POST /api/ai/ajustar-comida` | 3 | Ajusta una comida del plan |

### Flujo de cada llamada a IA
1. **Verificar créditos** - Verifica que el usuario tenga suficientes créditos y no haya alcanzado el tope de gasto
2. **Descontar créditos** - Descuenta créditos ANTES de llamar a OpenAI (atómico con lock)
3. **Llamar a OpenAI** - Envía prompt con `response_format: json_object`, reintentos automáticos
4. **Validar respuesta** - Parsea JSON y valida con esquema Zod
5. **Guardar en DB** - Guarda rutina/dieta en la base de datos
6. **Registrar consumo** - Guarda tokens usados y costo real en `logs_ia`
7. **Reembolsar si falla** - Si algo falla, reembolsa los créditos automáticamente

### Características de seguridad
- API key de OpenAI SOLO en el servidor (nunca expuesta al cliente)
- Verificación de email obligatoria antes de usar IA
- Límite de tokens por respuesta (4000 max)
- Timeout de 30 segundos por llamada
- Reintentos automáticos con backoff exponencial (max 2)
- Reembolso automático de créditos si la llamada falla

### Hooks disponibles para el cliente
```typescript
// Generar rutina
const { generar, cargando, datos, error } = useGenerarRutina();

// Generar dieta
const { generar, cargando, datos, error } = useGenerarDieta();

// Modificar ejercicio
const { modificar, cargando, datos, error } = useModificarEjercicio();

// Ajustar comida
const { ajustar, cargando, datos, error } = useAjustarComida();
```

---

## MÓDULO 4: Pagos con Lemon Squeezy ✓

**Completado:** Sí

### Descripción
Sistema completo de pagos y suscripciones usando Lemon Squeezy como Merchant of Record. Incluye creación de checkouts, procesamiento de webhooks con verificación HMAC, gestión de suscripciones (pausar, reanudar, cancelar), y componentes de UI para selección de planes.

### Archivos creados

```
src/lib/pagos/
├── index.ts                    # Exportaciones del módulo
├── config.ts                   # Configuración de Lemon Squeezy y planes
├── lemon-squeezy.ts            # Cliente API de Lemon Squeezy
├── webhook-handler.ts          # Procesador de webhooks con HMAC
└── suscripciones.ts            # Gestión de suscripciones en DB

src/app/api/
├── webhooks/lemon-squeezy/route.ts  # Endpoint de webhooks
└── pagos/
    ├── checkout/route.ts            # Crear URL de checkout
    └── suscripcion/route.ts         # GET/DELETE/PATCH suscripción

src/app/actions/
└── pagos.ts                    # Server Actions para pagos

src/app/(app)/suscripcion/
├── page.tsx                    # Página de suscripción (servidor)
├── SuscripcionClientPage.tsx   # Página de suscripción (cliente)
└── exito/page.tsx              # Página de éxito post-checkout

src/components/pagos/
├── index.ts                    # Exportaciones de componentes
├── TarjetaPlan.tsx             # Tarjeta individual de plan
├── ListaPlanes.tsx             # Grid de planes con toggle anual
└── EstadoSuscripcion.tsx       # Estado y gestión de suscripción

src/hooks/
└── useSuscripcion.ts           # Hooks para suscripciones
```

### Funcionalidades implementadas

| Función | Descripción |
|---------|-------------|
| `crearCheckout()` | Genera URL de checkout de Lemon Squeezy |
| `verificarFirmaWebhook()` | Verifica firma HMAC con timing-safe comparison |
| `procesarWebhook()` | Procesa eventos de suscripción con idempotencia |
| `obtenerSuscripcionActiva()` | Obtiene suscripción activa con créditos |
| `cancelarSuscripcionUsuario()` | Cancela en Lemon Squeezy y DB |
| `pausarSuscripcionUsuario()` | Pausa suscripción |
| `reanudarSuscripcionUsuario()` | Reanuda suscripción pausada |
| `crearSuscripcionGratis()` | Crea suscripción gratis para nuevos usuarios |

### Eventos de webhook soportados
- `subscription_created` - Nueva suscripción
- `subscription_updated` - Actualización de suscripción
- `subscription_cancelled` - Cancelación
- `subscription_expired` - Expiración
- `subscription_paused` - Pausa
- `subscription_resumed` / `subscription_unpaused` - Reanudación
- `subscription_payment_success` - Pago exitoso (renovación)
- `subscription_payment_failed` - Pago fallido

### Características de seguridad
- Verificación HMAC con `crypto.timingSafeEqual()` para prevenir timing attacks
- Idempotencia de webhooks usando tabla `webhooks_procesados`
- Logs de seguridad para todos los eventos de pago
- Validación de email confirmado antes de checkout
- Degradación automática a plan gratis al cancelar

### Hooks disponibles para el cliente
```typescript
// Estado de suscripción actual
const { suscripcion, cargando, error, recargar } = useSuscripcion();

// Crear checkout
const { crearCheckout, cargando, error } = useCheckout();

// Gestionar suscripción
const { cancelar, pausar, reanudar, cargando, error } = useGestionSuscripcion();
```

---

---

## MÓDULO 5: Sección Usuario (UI completa) ✓

**Completado:** Sí

### Descripción
UI completa de la sección de usuario incluyendo: layout con sidebar y header con barra de créditos, onboarding wizard de 4 pasos, dashboard con accesos rápidos, generador de rutinas con IA, generador de dietas con IA, modo entrenamiento con temporizador y registro serie por serie, y página de perfil.

### Archivos creados

```
src/components/ui/
├── index.ts                    # Exportaciones
├── BarraCreditos.tsx           # Barra de créditos animada
├── Sidebar.tsx                 # Navegación lateral
├── Header.tsx                  # Header con menú de usuario
├── SkeletonLoader.tsx          # Skeleton loaders
├── EmptyState.tsx              # Estado vacío
└── Card.tsx                    # Tarjetas reutilizables

src/components/layout/
├── index.ts                    # Exportaciones
└── AppShell.tsx                # Layout principal (sidebar + header)

src/components/onboarding/
├── index.ts                    # Exportaciones
└── OnboardingWizard.tsx        # Wizard de 4 pasos

src/components/rutinas/
├── index.ts                    # Exportaciones
├── GeneradorRutina.tsx         # Formulario de generación con IA
├── DetalleRutina.tsx           # Vista de detalle de rutina
└── ModoEntrenamiento.tsx       # Modo entrenamiento con timer

src/components/dietas/
├── index.ts                    # Exportaciones
├── GeneradorDieta.tsx          # Formulario de generación con IA
└── DetalleDieta.tsx            # Vista de detalle de dieta

src/app/(app)/
├── layout.tsx                  # Layout con AppShell
├── dashboard/page.tsx          # Dashboard con accesos rápidos
├── onboarding/page.tsx         # Página de onboarding
├── perfil/page.tsx             # Página de perfil
├── entrenar/page.tsx           # Modo entrenamiento
├── rutinas/
│   ├── page.tsx                # Lista de rutinas
│   ├── nueva/page.tsx          # Generador de rutina
│   └── [id]/page.tsx           # Detalle de rutina
└── dietas/
    ├── page.tsx                # Lista de dietas
    ├── nueva/page.tsx          # Generador de dieta
    └── [id]/page.tsx           # Detalle de dieta

src/app/actions/
└── onboarding.ts               # Server Actions para onboarding
```

### Funcionalidades implementadas

| Página/Componente | Descripción |
|-------------------|-------------|
| `AppShell` | Layout con sidebar responsivo y header con créditos |
| `OnboardingWizard` | 4 pasos: rol → datos físicos → objetivo → nivel/días |
| `Dashboard` | Tarjetas de acción rápida + resumen de rutinas/dietas |
| `GeneradorRutina` | Formulario + llamada a IA + redirección a detalle |
| `GeneradorDieta` | Formulario con macros + restricciones + IA |
| `ModoEntrenamiento` | Timer de descanso, registro de series, progreso |
| `DetalleRutina` | Vista por día, ejercicios con series/reps/peso |
| `DetalleDieta` | Vista por día, macros, ingredientes por comida |
| `Perfil` | Edición de datos personales con Server Actions |

### Características de diseño
- Estética oscura deportiva (fondo gray-950, acentos emerald/purple)
- Mobile-first con sidebar colapsable
- Barra de créditos siempre visible en header
- Estados de carga con skeleton loaders
- Estados vacíos con CTAs claros
- Modo entrenamiento con vibración al terminar descanso
- Cards con hover states y transiciones suaves

### Hooks utilizados
```typescript
// Del módulo 3 - AI
const { generar, cargando, error } = useGenerarRutina();
const { generar, cargando, error } = useGenerarDieta();
```

---

---

## MÓDULO 6: Sección Entrenador (UI completa) ✓

**Completado:** Sí

### Descripción
Panel completo de entrenador con gestión de estudiantes, sistema de invitaciones, contador de slots disponibles, asignación de rutinas a estudiantes, y visualización de invitaciones pendientes en el dashboard del estudiante.

### Archivos creados

```
src/components/entrenador/
├── index.ts                    # Exportaciones
├── ContadorEstudiantes.tsx     # Barra de X/10 estudiantes
├── InvitarEstudiante.tsx       # Modal de invitación por email
├── ListaEstudiantes.tsx        # Grid de estudiantes activos
├── AccionesEstudiante.tsx      # Menú de acciones (chat, terminar)
├── AsignarRutina.tsx           # Modal asignar/crear rutina
└── InvitacionesPendientes.tsx  # Invitaciones para estudiantes

src/app/(app)/estudiantes/
├── page.tsx                    # Lista de estudiantes
└── [id]/page.tsx               # Detalle de estudiante

src/app/actions/
└── entrenador.ts               # Server Actions para entrenador
```

### Funcionalidades implementadas

| Función | Descripción |
|---------|-------------|
| `invitarEstudianteAction` | Busca usuario por email y envía invitación |
| `aceptarInvitacionAction` | El estudiante acepta la invitación |
| `rechazarInvitacionAction` | El estudiante rechaza la invitación |
| `terminarRelacionAction` | Entrenador termina relación con estudiante |
| `crearRutinaParaEstudianteAction` | Crea rutina nueva directamente para estudiante |
| `asignarRutinaAction` | Copia rutina existente al estudiante |

### Componentes principales

**ContadorEstudiantes:**
- Barra de progreso visual X/10 slots
- Colores según porcentaje (verde/amarillo/naranja)
- Enlace a mejorar plan cuando está lleno

**InvitarEstudiante:**
- Modal con búsqueda por email
- Validaciones (usuario existe, no duplicado, límite)
- Feedback de éxito/error

**ListaEstudiantes:**
- Grid responsivo con cards
- Avatar, nombre, email, objetivo, nivel
- Link a detalle de cada estudiante

**AsignarRutina:**
- Dos modos: asignar existente o crear nueva
- Lista de rutinas propias disponibles
- Copia completa con ejercicios

**InvitacionesPendientes:**
- Se muestra en el dashboard del estudiante
- Botones aceptar/rechazar por invitación
- Refresh automático al procesar

### Validaciones de seguridad
- Verificación de rol entrenador en todas las acciones
- Verificación de relación activa antes de asignar
- Límite de estudiantes según plan
- No auto-invitación
- No duplicación de invitaciones

---

---

## MÓDULO 7: Chat realtime con subida a R2/Stream ✓

**Completado:** Sí

### Descripción
Sistema de chat realtime entre entrenadores y estudiantes usando Supabase Realtime. Incluye subida de imágenes a Cloudflare R2 y videos a Cloudflare Stream, con URLs firmadas para subida directa desde el cliente.

### Archivos creados

```
src/lib/storage/
├── index.ts                    # Exportaciones del módulo
├── r2.ts                       # Cliente de Cloudflare R2 (imágenes)
└── stream.ts                   # Cliente de Cloudflare Stream (videos)

src/app/actions/
└── chat.ts                     # Server Actions para el chat

src/app/api/chat/
└── upload/route.ts             # API para obtener URLs de subida

src/components/chat/
├── index.ts                    # Exportaciones
├── MensajeChat.tsx             # Componente de mensaje individual
├── InputMensaje.tsx            # Input con soporte para media
├── AreaMensajes.tsx            # Área de mensajes con scroll
├── ListaConversaciones.tsx     # Lista de conversaciones
├── VistaChat.tsx               # Vista principal con realtime
└── BotonIniciarChat.tsx        # Botón para iniciar chat

src/app/(app)/chat/
└── page.tsx                    # Página del chat

src/hooks/
└── useChat.ts                  # Hooks para chat (mensajes no leídos)

supabase/migrations/
└── 20240107000007_chat_tables.sql  # Tablas del chat con RLS
```

### Funcionalidades implementadas

| Función | Descripción |
|---------|-------------|
| `enviarMensajeAction` | Envía mensaje de texto, imagen o video |
| `obtenerOCrearConversacionAction` | Obtiene o crea conversación entre usuarios |
| `marcarMensajesLeidosAction` | Marca mensajes como leídos |
| `obtenerConversacionesAction` | Lista conversaciones del usuario |
| `obtenerMensajesAction` | Obtiene mensajes de una conversación |
| `eliminarMensajeAction` | Elimina mensaje propio |
| `generarUrlSubidaR2` | Genera URL firmada para subir imagen a R2 |
| `generarUrlSubidaStream` | Genera URL para subir video a Stream |

### Componentes principales

**VistaChat:**
- Layout responsivo (lista lateral + área de chat)
- Suscripción realtime a nuevos mensajes
- Auto-scroll al recibir mensajes
- Marcado automático como leído

**InputMensaje:**
- Soporte para texto, imágenes y videos
- Drag & drop para archivos
- Paste de imágenes desde clipboard
- Preview antes de enviar
- Validación de tipos y tamaños

**MensajeChat:**
- Burbujas diferenciadas (propio vs otro)
- Preview de imágenes expandibles
- Reproductor de video integrado
- Tiempo relativo ("hace 5 min")
- Opción de eliminar mensaje propio

**BotonIniciarChat:**
- Crear/obtener conversación con un usuario
- Redirección automática al chat
- Integrado en página de estudiante

### Tablas de base de datos

**conversaciones:**
- `usuario1_id`, `usuario2_id` (con constraint para evitar duplicados)
- `ultimo_mensaje`, `ultimo_mensaje_en`
- Realtime habilitado

**mensajes:**
- `conversacion_id`, `remitente_id`
- `contenido`, `tipo_contenido` (texto/imagen/video)
- `url_media`, `metadata_media`
- `leido`, `creado_en`
- Trigger para actualizar último mensaje
- Realtime habilitado

### RLS implementado
- Ver solo conversaciones propias
- Enviar solo en conversaciones propias
- Eliminar solo mensajes propios
- Marcar leído solo mensajes recibidos

### Hooks disponibles
```typescript
// Contar mensajes no leídos
const { conteo, cargando, recargar } = useMensajesNoLeidos();

// Verificar si existe conversación
const { existe, conversacionId, cargando } = useConversacionExistente(userId);
```

### Variables de entorno requeridas
```env
# Cloudflare R2
CLOUDFLARE_ACCOUNT_ID=xxx
R2_ACCESS_KEY_ID=xxx
R2_SECRET_ACCESS_KEY=xxx
R2_BUCKET_NAME=fitness-media
NEXT_PUBLIC_R2_PUBLIC_URL=https://pub-xxx.r2.dev

# Cloudflare Stream
CLOUDFLARE_STREAM_TOKEN=xxx
NEXT_PUBLIC_CLOUDFLARE_STREAM_SUBDOMAIN=customer-xxx.cloudflarestream.com
```

---

## MÓDULO 8: Panel Admin ✓

**Completado:** Sí

### Descripción
Panel de administración completo con dashboard de KPIs, gestión de usuarios, visualización de suscripciones, logs de IA y logs de seguridad. Incluye acciones como bloquear/desbloquear usuarios, cambiar roles y ajustar créditos.

### Archivos creados

```
src/app/actions/
└── admin.ts                    # Server Actions para el admin

src/components/admin/
├── index.ts                    # Exportaciones
├── TarjetaKPI.tsx              # Tarjeta de KPI animada
├── TablaUsuarios.tsx           # Tabla de usuarios con acciones
├── TablaLogsIA.tsx             # Tabla de logs de IA
├── TablaLogsSeguridad.tsx      # Tabla de logs de seguridad
└── Paginacion.tsx              # Componente de paginación

src/app/(admin)/[adminSlug]/
├── layout.tsx                  # Layout con navegación
├── page.tsx                    # Dashboard con KPIs
├── usuarios/page.tsx           # Gestión de usuarios
├── suscripciones/page.tsx      # Lista de suscripciones
├── logs-ia/page.tsx            # Logs de llamadas a IA
└── seguridad/page.tsx          # Logs de seguridad
```

### Funcionalidades implementadas

| Función | Descripción |
|---------|-------------|
| `obtenerEstadisticasAction` | Obtiene KPIs del sistema |
| `obtenerUsuariosAction` | Lista usuarios con paginación y búsqueda |
| `toggleBloqueoUsuarioAction` | Bloquea/desbloquea usuario |
| `cambiarRolUsuarioAction` | Cambia rol de usuario |
| `ajustarCreditosAction` | Ajusta créditos manualmente |
| `obtenerLogsIAAction` | Lista logs de IA con filtros |
| `obtenerLogsSeguridadAction` | Lista logs de seguridad |
| `obtenerSuscripcionesAction` | Lista suscripciones con filtros |

### KPIs del Dashboard
- Total usuarios (activos, entrenadores)
- Suscripciones activas
- Llamadas IA (30 días) con tasa de éxito
- Costo IA (30 días)
- Créditos usados total
- Logins del día (exitosos/fallidos)
- Tokens procesados (entrada/salida)
- Alertas automáticas del sistema

### Gestión de Usuarios
- Búsqueda por email o nombre
- Filtro por rol (usuario, entrenador, admin)
- Ver créditos disponibles/usados
- Estado (activo, pendiente, bloqueado)
- Acciones: bloquear, cambiar rol

### Logs de IA
- Filtro por tipo de acción
- Ver tokens entrada/salida
- Ver costo real en USD
- Estado (éxito/error)
- Resumen de página (totales, costos)

### Logs de Seguridad
- Filtro por tipo de evento
- Ver IP y descripción
- Detección de intentos fallidos
- Alertas de seguridad automáticas

### Características
- Ruta ofuscada (configurable via env)
- Doble verificación de rol admin
- Paginación en todas las tablas
- Logs de todas las acciones de admin
- Alertas visuales para problemas

---

## MÓDULO 9: SEO + i18n + páginas legales ✓

**Completado:** Sí

### Descripción
Sistema completo de SEO con metadatos, sitemap, robots.txt y datos estructurados JSON-LD. Internacionalización con soporte para español e inglés. Páginas legales completas (privacidad, términos, cookies) con banner de consentimiento.

### Archivos creados

```
src/lib/i18n/
├── index.ts                    # Exportaciones
├── config.ts                   # Configuración de idiomas
└── traducciones.ts             # Diccionario de traducciones

src/lib/seo/
├── index.ts                    # Exportaciones
├── metadata.ts                 # Generador de metadatos
└── structured-data.ts          # Schemas JSON-LD

src/app/
├── sitemap.ts                  # Sitemap dinámico
└── robots.ts                   # Robots.txt dinámico

src/app/(legal)/
├── layout.tsx                  # Layout de páginas legales
├── privacidad/page.tsx         # Política de privacidad
├── terminos/page.tsx           # Términos de servicio
└── cookies/page.tsx            # Política de cookies

src/components/legal/
├── index.ts                    # Exportaciones
└── BannerCookies.tsx           # Banner de consentimiento

src/components/ui/
└── SelectorIdioma.tsx          # Selector de idioma dropdown

src/components/layout/
└── Footer.tsx                  # Footer con links legales
```

### Funcionalidades de i18n

| Función | Descripción |
|---------|-------------|
| `t(clave, idioma)` | Obtiene traducción por clave |
| `detectarIdioma()` | Detecta idioma del navegador |
| `SelectorIdioma` | Componente dropdown para cambiar idioma |

### Secciones traducidas
- Navegación y UI general
- Autenticación (login, registro, recuperar)
- Onboarding (4 pasos)
- Dashboard
- Rutinas y dietas
- Entrenamiento
- Chat
- Suscripción
- Entrenador
- Errores y acciones
- Landing y marketing
- Footer y legal

### Funcionalidades de SEO

| Función | Descripción |
|---------|-------------|
| `generarMetadata()` | Genera metadatos Open Graph/Twitter |
| `organizationSchema()` | Schema de organización |
| `softwareApplicationSchema()` | Schema de aplicación |
| `webPageSchema()` | Schema de página web |
| `faqSchema()` | Schema de FAQ |
| `breadcrumbSchema()` | Schema de breadcrumbs |
| `JsonLd` | Componente para insertar JSON-LD |

### SEO implementado
- Metadatos base con template
- Open Graph (Facebook, LinkedIn)
- Twitter Cards
- Sitemap.xml dinámico
- Robots.txt con reglas
- JSON-LD para Google
- Canonical URLs
- Alternate languages (hreflang)

### Páginas legales
- **Privacidad:** Recopilación, uso, IA, compartición, seguridad, derechos
- **Términos:** Aceptación, servicio, cuenta, pagos, créditos, uso, IA, IP
- **Cookies:** Tipos, terceros, gestión, actualizaciones

### Banner de cookies
- Muestra al primer acceso
- Opciones: "Solo esenciales" o "Aceptar todas"
- Guarda preferencia en localStorage
- Diseño no intrusivo

---

## Notas de instalación

```bash
# 1. Instalar dependencias
npm install

# 2. Copiar variables de entorno
cp .env.example .env.local
# Editar .env.local con credenciales de Supabase y OpenAI

# 3. Ejecutar migraciones en Supabase SQL Editor
# - 001_esquema_inicial.sql
# - 002_seed_ejercicios.sql
# - 003_configuracion_ia.sql

# 4. Iniciar servidor de desarrollo
npm run dev
```

## Variables de entorno requeridas (Módulo 4)

```env
# OpenAI (SOLO SERVIDOR)
OPENAI_API_KEY=sk-...

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...

# Lemon Squeezy (SOLO SERVIDOR)
LEMON_SQUEEZY_API_KEY=eyJ...
LEMON_SQUEEZY_STORE_ID=12345
LEMON_SQUEEZY_WEBHOOK_SECRET=whsec_...

# Variant IDs de productos (configurar después de crear en Lemon Squeezy)
LEMON_VARIANT_NORMAL_MENSUAL=123456
LEMON_VARIANT_NORMAL_ANUAL=123457
LEMON_VARIANT_PRO_MENSUAL=123458
LEMON_VARIANT_PRO_ANUAL=123459
LEMON_VARIANT_PREMIUM_MENSUAL=123460
LEMON_VARIANT_PREMIUM_ANUAL=123461
LEMON_VARIANT_ENTRENADOR_MENSUAL=123462
LEMON_VARIANT_ENTRENADOR_ANUAL=123463

# URL de la aplicación (para redirects de checkout)
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Cloudflare R2 (almacenamiento de imágenes)
CLOUDFLARE_ACCOUNT_ID=xxx
R2_ACCESS_KEY_ID=xxx
R2_SECRET_ACCESS_KEY=xxx
R2_BUCKET_NAME=fitness-media
NEXT_PUBLIC_R2_PUBLIC_URL=https://pub-xxx.r2.dev

# Cloudflare Stream (videos)
CLOUDFLARE_STREAM_TOKEN=xxx
NEXT_PUBLIC_CLOUDFLARE_STREAM_SUBDOMAIN=customer-xxx.cloudflarestream.com
```
