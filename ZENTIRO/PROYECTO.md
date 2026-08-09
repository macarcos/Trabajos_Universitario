# PROYECTO: Plataforma Fitness SaaS con IA

Eres el desarrollador principal de este proyecto. Construye una plataforma web
SaaS de fitness con inteligencia artificial, profesional y lista para producción,
que cobre suscripciones a nivel mundial.

## REGLAS DE EJECUCIÓN
- Construye POR MÓDULOS, en el orden listado al final. Entrega cada módulo
  COMPLETO y FUNCIONAL antes de pasar al siguiente. Pregunta antes de avanzar.
- Todo el código dentro de una sola carpeta raíz del proyecto.
- Todos los secretos en variables de entorno, con un `.env.example` comentado.
- Nada de código falso, "TODO", ni relleno. Si algo no lo puedes hacer, dilo.
- Escribe código con tipos estrictos de TypeScript. Sin `any`.

## STACK OBLIGATORIO
- Frontend: Next.js (App Router) + React + TypeScript + Tailwind CSS
- Backend / Auth / DB: Supabase (Postgres + Auth + RLS + Realtime + Edge Functions)
- IA: OpenAI GPT-4o-mini, llamada SIEMPRE desde el servidor, NUNCA desde el cliente
- Archivos: Cloudflare R2 (imágenes) + Cloudflare Stream (videos). Nunca binarios en Postgres.
- Pagos: Lemon Squeezy (merchant of record, acepta creadores de Ecuador, cobra mundialmente)
- Hosting: Vercel
- Idiomas: interfaz bilingüe español/inglés (i18n)
- Base de datos: tablas y columnas EN ESPAÑOL, normalizada a 3FN

## MODELO DE NEGOCIO — SISTEMA DE CRÉDITOS
El mayor riesgo es el costo de la IA. Se controla así:
- Internamente se cuentan TOKENS reales de OpenAI (el costo verdadero).
- Al usuario se le muestran CRÉDITOS (número redondo) y una BARRA DE PROGRESO.
  Al llegar al 100% se bloquea hasta la próxima recarga.
- Los créditos SE REINICIAN cada mes en la fecha de renovación del usuario
  (use-it-or-lose-it, NO se acumulan — esto protege el margen).
- Costo por acción: generar rutina = 10 créditos, cambiar ejercicio = 2,
  generar dieta = 15, ajustar comida = 3.

### REGLA DE ORO
El gasto real de tokens de un usuario NUNCA puede superar su tope mensual. Antes
de CADA llamada a la IA se verifica el saldo; si no alcanza, se rechaza con
mensaje claro: "Alcanzaste tu límite mensual, renueva o sube de plan".

### Planes
| Plan       | Mensual | Anual | Créditos/mes | Tope gasto IA | Anuncios |
|------------|---------|-------|--------------|---------------|----------|
| Gratis     | $0      | —     | 20           | $0.10         | Sí       |
| Normal     | $2.50   | $25   | 100          | $1.50         | No       |
| Pro        | $4.00   | $40   | 250          | $3.00         | No       |
| Premium    | $8.00   | $80   | 600          | $6.00         | No       |
| Entrenador | $2.00   | $20   | 100          | $1.50         | No       |

- Anual: se cobra una vez, el presupuesto se libera mensualmente en la fecha de
  compra (compró el 5 → recarga el 5 de cada mes).
- Entrenador: hasta 10 estudiantes GRATIS; más estudiantes = tramos de precio mayores.

## LOS 3 ROLES
1. **Usuario:** genera rutinas y dietas con IA, ve su barra de créditos, gestiona
   su suscripción, chatea con su entrenador.
2. **Entrenador:** todo lo anterior + panel de estudiantes, crear/asignar rutinas
   y ejercicios, chat con estudiantes, suscripción escalonada.
3. **Admin:** RUTA SEPARADA Y OFUSCADA (slug difícil de adivinar, no enlazada
   públicamente, protección extra de rol). Ve estadísticas: usuarios, ingresos,
   consumo de IA, suscripciones activas, margen real.

## FUNCIONALIDAD DE IA
- El usuario pide "rutina de pecho" y la IA devuelve JSON ESTRUCTURADO:
  ejercicios, series, repeticiones, peso sugerido, descanso. Se guarda en DB.
- Ajustes: "cambia este ejercicio" → gasta pocos créditos.
- Igual para dietas: peso, objetivo, restricciones → plan de comidas con macros.
- System prompt exige JSON puro, sin markdown. Parsear con manejo de errores.
- Mostrar el costo en créditos ANTES de ejecutar cada acción.

## CONTENIDO DE EJERCICIOS — SIN RIESGO LEGAL
Usar SOLO datasets con licencia libre para uso comercial (ej. azilRababe/
Exercises_Dataset, licencia MIT). NO usar GIFs © Gym Visual ni datasets
educativos — riesgo de demanda. Guardar la atribución que exija la licencia.

## SEGURIDAD (OWASP + Supabase) — CRÍTICO

### Autenticación y sesiones
- Supabase Auth con email + contraseña y opción Google OAuth.
- Verificación de email obligatoria antes de usar funciones de IA.
- Contraseña mínima 8 caracteres, validada en cliente Y servidor.
- Recuperación de contraseña por token de un solo uso con expiración.
- Sesiones con refresh token en cookie httpOnly + secure + sameSite.
- Middleware de Next.js que protege rutas por rol; nunca confiar solo en el cliente.
- Cerrar sesión invalida el refresh token del lado servidor.

### Autorización
- RLS ACTIVADO EN TODAS LAS TABLAS, sin excepción, con políticas por rol:
  cada usuario solo ve/edita sus propios datos; el entrenador solo ve a SUS
  estudiantes; el admin con política aparte.
- Funciones helper `security definer` para evitar recursión de RLS.
- El rol NUNCA se lee del cliente; siempre se verifica en el servidor contra la DB.
- La ruta admin verifica el rol en el servidor, no solo en el middleware.

### Datos e inyección
- Siempre el cliente de Supabase con consultas parametrizadas. NUNCA concatenar SQL.
- Validación de TODA entrada en el backend con Zod (tipos, longitudes, rangos).
- Sanitizar cualquier texto que se renderice para evitar XSS.
- Nunca poner datos sensibles en parámetros de URL.

### Secretos y llamadas externas
- API key de OpenAI, service_role de Supabase y secretos de Lemon Squeezy
  SOLO en el servidor (Edge Functions / variables de entorno). Jamás en el cliente
  ni en variables `NEXT_PUBLIC_`.
- Verificación de webhooks de Lemon Squeezy con firma HMAC (signing secret).
  Rechazar cualquier webhook sin firma válida.
- Idempotencia en webhooks: no procesar dos veces el mismo evento.

### Abuso y límites
- Rate limiting en endpoints de IA, login y registro (por IP y por usuario).
- Verificación de saldo de créditos ANTES de cada llamada a la IA, en el servidor.
- Validación de archivos subidos: tamaño máximo, tipo MIME real (no solo extensión),
  para fotos y videos del chat.
- Protección contra fuerza bruta en login (bloqueo temporal tras N intentos).

### Infraestructura y legal
- HTTPS obligatorio. Headers de seguridad: CSP, HSTS, X-Frame-Options,
  X-Content-Type-Options, Referrer-Policy.
- CORS restringido al dominio propio.
- Términos y Condiciones, Política de Privacidad y Política de Reembolso
  publicados ANTES de lanzar.
- Logs de eventos importantes (login fallido, cambio de plan, consumo de IA)
  sin guardar datos sensibles.

## PAGOS (Lemon Squeezy)
- Checkout de Lemon Squeezy (tarjeta + PayPal, limpio tipo Netflix).
- La verificación CVV/3D Secure NO se puede desactivar; la exige el banco emisor.
  La meta es que sea invisible y fluida, no ausente.
- Al comprar: webhook firmado → se crea/actualiza la suscripción en Supabase y se
  asignan los créditos del ciclo.
- Tabla de suscripciones AGNÓSTICA al proveedor (campos: proveedor, id_externo,
  estado, plan, fecha_inicio, fecha_proxima_recarga) para añadir otros métodos
  después sin reescribir nada.

## SEO
HTML semántico, meta tags, Open Graph, sitemap.xml, robots.txt, schema.org
(Organization, Product, FAQPage), Core Web Vitals optimizados. Aprovechar el
renderizado de servidor de Next.js.

## DISEÑO
- Estética limpia, deportiva, moderna. Referencia: Whoop, Strava, Linear.
- Fondo oscuro profundo + color de acento energético. Modo claro y oscuro.
- Tipografía sans geométrica en títulos; números tabulares para métricas.
- Mobile-first, responsive de 320px a 1920px.
- Micro-animaciones, skeleton loaders mientras la IA genera, barra de créditos animada.
- Cada estado diseñado: vacío, cargando, error, éxito. Nada de pantallas en blanco.
- Accesibilidad AA: contraste, navegación por teclado, aria-labels, foco visible.
- Textos en `es.json` / `en.json`, nunca hardcodeados.
- NADA de plantilla genérica ni gradientes morados de dashboard por defecto.

## PANTALLAS
1. Landing pública (hero, cómo funciona, funciones, precios con toggle
   mensual/anual, bloque entrenadores, testimonios, FAQ, footer legal)
2. Auth: registro, login, recuperar contraseña, verificar email
3. Onboarding wizard 4 pasos (rol → datos físicos → objetivo → nivel y días)
4. Dashboard usuario (sidebar + barra de créditos siempre visible en el header)
5. Generador de rutinas con IA + modo entrenamiento (temporizador, serie por serie)
6. Generador de dietas con IA (macros, ajuste por comida)
7. Chat tipo WhatsApp con entrenador (realtime, fotos y videos)
8. Suscripción y pagos (planes, checkout, mi suscripción, sin créditos)
9. Panel entrenador (estudiantes, asignar rutinas, contador 7/10 alumnos gratis)
10. Panel admin ofuscado (KPIs, gráficas, tablas)
11. Legales: T&C, Privacidad, Reembolsos, 404, 500

## ORDEN DE CONSTRUCCIÓN
- MÓDULO 1: Esquema SQL de Supabase en español, con RLS completo y cron de
  reinicio de créditos.
- MÓDULO 2: Auth y roles (registro, login, middleware, ruta admin ofuscada).
- MÓDULO 3: Motor de IA con control de créditos (verifica saldo → llama a
  GPT-4o-mini con JSON estructurado → descuenta según tokens reales → guarda).
- MÓDULO 4: Pagos con Lemon Squeezy (checkout, webhook firmado, activación).
- MÓDULO 5: Sección Usuario (UI completa).
- MÓDULO 6: Sección Entrenador (UI completa).
- MÓDULO 7: Chat realtime con subida a R2/Stream.
- MÓDULO 8: Panel Admin.
- MÓDULO 9: SEO + i18n + páginas legales.

## INSTRUCCIÓN INICIAL
Confirma el plan brevemente, luego construye el MÓDULO 1 completo. No avances al
Módulo 2 hasta que yo lo apruebe.