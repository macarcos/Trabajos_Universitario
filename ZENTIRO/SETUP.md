# Guía de Instalación - Zentiro

Esta guía te llevará paso a paso para poner en marcha el proyecto desde cero.

---

## Índice

1. [Requisitos previos](#1-requisitos-previos)
2. [Clonar e instalar](#2-clonar-e-instalar)
3. [Crear cuenta en Supabase](#3-crear-cuenta-en-supabase)
4. [Crear cuenta en OpenAI](#4-crear-cuenta-en-openai)
5. [Crear cuenta en Lemon Squeezy](#5-crear-cuenta-en-lemon-squeezy)
6. [Crear cuenta en Cloudflare](#6-crear-cuenta-en-cloudflare)
7. [Configurar variables de entorno](#7-configurar-variables-de-entorno)
8. [Ejecutar migraciones en Supabase](#8-ejecutar-migraciones-en-supabase)
9. [Iniciar el proyecto](#9-iniciar-el-proyecto)
10. [Crear usuario admin](#10-crear-usuario-admin)
11. [Configurar webhooks](#11-configurar-webhooks)

---

## 1. Requisitos previos

Necesitas tener instalado:

- **Node.js 18+** → [Descargar](https://nodejs.org/)
- **Git** → [Descargar](https://git-scm.com/)
- **Editor de código** → Recomendado: [VS Code](https://code.visualstudio.com/)

Verifica que estén instalados:

```bash
node --version   # Debe mostrar v18 o superior
npm --version    # Debe mostrar 9 o superior
git --version    # Debe mostrar cualquier versión
```

---

## 2. Clonar e instalar

```bash
# 1. Clonar el repositorio (o descomprimir si lo tienes en zip)
cd tu-carpeta-de-proyectos
git clone <url-del-repo> fitai
cd fitai

# 2. Instalar dependencias
npm install

# 3. Crear archivo de variables de entorno
cp .env.example .env.local
```

> ⚠️ **No inicies el servidor aún.** Primero necesitas configurar las cuentas y variables.

---

## 3. Crear cuenta en Supabase

Supabase es la base de datos y autenticación del proyecto.

### Paso 1: Crear cuenta
1. Ve a [supabase.com](https://supabase.com/)
2. Click en "Start your project"
3. Inicia sesión con GitHub (recomendado) o email

### Paso 2: Crear proyecto
1. Click en "New Project"
2. Llena los datos:
   - **Name:** `fitai` (o el nombre que quieras)
   - **Database Password:** Genera una contraseña segura y **guárdala**
   - **Region:** Elige la más cercana a tus usuarios
3. Click en "Create new project"
4. Espera 2-3 minutos mientras se crea

### Paso 3: Obtener las claves
1. Ve a **Settings** (engranaje) → **API**
2. Copia estos valores para tu `.env.local`:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

> ⚠️ **NUNCA** compartas la `SERVICE_ROLE_KEY`. Solo va en el servidor.

### Paso 4: Configurar autenticación
1. Ve a **Authentication** → **Providers**
2. Asegúrate de que **Email** esté habilitado
3. (Opcional) Para Google OAuth:
   - Habilita **Google**
   - Necesitarás crear credenciales en [Google Cloud Console](https://console.cloud.google.com/)
   - Configura el Client ID y Client Secret

### Paso 5: Configurar URLs de redirección
1. Ve a **Authentication** → **URL Configuration**
2. Configura:
   - **Site URL:** `http://localhost:3000` (desarrollo) o tu dominio (producción)
   - **Redirect URLs:** Agrega `http://localhost:3000/auth/callback`

---

## 4. Crear cuenta en OpenAI

OpenAI proporciona la IA para generar rutinas y dietas.

### Paso 1: Crear cuenta
1. Ve a [platform.openai.com](https://platform.openai.com/)
2. Click en "Sign up"
3. Crea cuenta o inicia sesión

### Paso 2: Agregar créditos
1. Ve a **Settings** → **Billing**
2. Agrega un método de pago
3. Compra créditos (mínimo $5 para empezar)

> 💡 El modelo GPT-4o-mini es muy económico: ~$0.15 por 1M tokens de entrada.

### Paso 3: Crear API Key
1. Ve a **API Keys** en el menú lateral
2. Click en "Create new secret key"
3. Dale un nombre: `fitai-dev`
4. **Copia la clave inmediatamente** (solo se muestra una vez)

```env
# OpenAI
OPENAI_API_KEY=sk-proj-xxxxxxxxxxxxx
```

---

## 5. Crear cuenta en Lemon Squeezy

Lemon Squeezy maneja los pagos y suscripciones.

### Paso 1: Crear cuenta
1. Ve a [lemonsqueezy.com](https://www.lemonsqueezy.com/)
2. Click en "Get started free"
3. Completa el registro

### Paso 2: Crear tienda
1. Sigue el wizard para crear tu tienda
2. Configura:
   - Nombre de la tienda
   - Moneda (USD recomendado)
   - País

### Paso 3: Crear productos (planes)
Necesitas crear estos productos con variantes:

| Producto | Variante Mensual | Variante Anual |
|----------|------------------|----------------|
| Plan Normal | $9.99/mes | $99/año |
| Plan Pro | $19.99/mes | $199/año |
| Plan Premium | $49.99/mes | $499/año |
| Plan Entrenador | $29.99/mes | $299/año |

Para cada producto:
1. Ve a **Products** → **New Product**
2. Tipo: **Subscription**
3. Crea variantes para mensual y anual
4. Anota el **Variant ID** de cada uno (lo ves en la URL al editar)

### Paso 4: Obtener claves
1. Ve a **Settings** → **API**
2. Crea una API Key
3. Ve a **Settings** → **Webhooks** → Crea uno (lo configuraremos después)
4. Copia el **Signing Secret** del webhook
5. Tu **Store ID** está en la URL: `https://app.lemonsqueezy.com/stores/XXXXX`

```env
# Lemon Squeezy
LEMON_SQUEEZY_API_KEY=eyJ...
LEMON_SQUEEZY_STORE_ID=12345
LEMON_SQUEEZY_WEBHOOK_SECRET=whsec_xxxxx

# Variant IDs (reemplaza con los tuyos)
LEMON_VARIANT_NORMAL_MENSUAL=123456
LEMON_VARIANT_NORMAL_ANUAL=123457
LEMON_VARIANT_PRO_MENSUAL=123458
LEMON_VARIANT_PRO_ANUAL=123459
LEMON_VARIANT_PREMIUM_MENSUAL=123460
LEMON_VARIANT_PREMIUM_ANUAL=123461
LEMON_VARIANT_ENTRENADOR_MENSUAL=123462
LEMON_VARIANT_ENTRENADOR_ANUAL=123463
```

---

## 6. Crear cuenta en Cloudflare

Cloudflare R2 almacena imágenes y Stream almacena videos.

### Paso 1: Crear cuenta
1. Ve a [cloudflare.com](https://www.cloudflare.com/)
2. Click en "Sign up"
3. Crea cuenta con tu email

### Paso 2: Configurar R2 (almacenamiento de imágenes)
1. Ve a **R2** en el menú lateral
2. Click en "Create bucket"
3. Nombre: `fitness-media`
4. Ubicación: Automática o la más cercana

### Paso 3: Crear credenciales R2
1. En R2, click en "Manage R2 API Tokens"
2. Click en "Create API Token"
3. Permisos: **Object Read & Write**
4. Especifica el bucket: `fitness-media`
5. Copia el **Access Key ID** y **Secret Access Key**

### Paso 4: Configurar acceso público R2
1. Ve a tu bucket → **Settings**
2. Habilita **Public Access** (si quieres URLs públicas)
3. O configura un dominio personalizado

### Paso 5: Configurar Stream (opcional, para videos)
1. Ve a **Stream** en el menú lateral
2. Si no tienes, activa el plan (tiene capa gratuita)
3. Ve a **Stream** → **API Tokens**
4. Crea un token con permisos de Stream

### Paso 6: Obtener Account ID
1. En cualquier página de Cloudflare, mira la URL
2. O ve a la página principal y busca tu Account ID

```env
# Cloudflare
CLOUDFLARE_ACCOUNT_ID=xxxxxxxxx

# R2 (imágenes)
R2_ACCESS_KEY_ID=xxxxx
R2_SECRET_ACCESS_KEY=xxxxx
R2_BUCKET_NAME=fitness-media
NEXT_PUBLIC_R2_PUBLIC_URL=https://pub-xxxxx.r2.dev

# Stream (videos) - Opcional
CLOUDFLARE_STREAM_TOKEN=xxxxx
NEXT_PUBLIC_CLOUDFLARE_STREAM_SUBDOMAIN=customer-xxxxx.cloudflarestream.com
```

---

## 7. Configurar variables de entorno

Abre `.env.local` y completa todas las variables:

```env
# ===========================================
# SUPABASE
# ===========================================
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...

# ===========================================
# OPENAI
# ===========================================
OPENAI_API_KEY=sk-proj-xxxxx

# ===========================================
# LEMON SQUEEZY (Pagos)
# ===========================================
LEMON_SQUEEZY_API_KEY=eyJ...
LEMON_SQUEEZY_STORE_ID=12345
LEMON_SQUEEZY_WEBHOOK_SECRET=whsec_xxxxx

# Variant IDs de tus productos
LEMON_VARIANT_NORMAL_MENSUAL=
LEMON_VARIANT_NORMAL_ANUAL=
LEMON_VARIANT_PRO_MENSUAL=
LEMON_VARIANT_PRO_ANUAL=
LEMON_VARIANT_PREMIUM_MENSUAL=
LEMON_VARIANT_PREMIUM_ANUAL=
LEMON_VARIANT_ENTRENADOR_MENSUAL=
LEMON_VARIANT_ENTRENADOR_ANUAL=

# ===========================================
# CLOUDFLARE
# ===========================================
CLOUDFLARE_ACCOUNT_ID=xxxxx

# R2 (imágenes)
R2_ACCESS_KEY_ID=xxxxx
R2_SECRET_ACCESS_KEY=xxxxx
R2_BUCKET_NAME=fitness-media
NEXT_PUBLIC_R2_PUBLIC_URL=https://pub-xxxxx.r2.dev

# Stream (videos) - Opcional
CLOUDFLARE_STREAM_TOKEN=xxxxx
NEXT_PUBLIC_CLOUDFLARE_STREAM_SUBDOMAIN=customer-xxxxx.cloudflarestream.com

# ===========================================
# APLICACIÓN
# ===========================================
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Ruta secreta del admin (cámbiala por algo único)
ADMIN_ROUTE_SLUG=mi-panel-admin-secreto-123
```

---

## 8. Ejecutar migraciones en Supabase

Ahora necesitas crear las tablas en la base de datos.

### Opción A: Desde el SQL Editor (recomendado para empezar)

1. Ve a tu proyecto en Supabase
2. Click en **SQL Editor** en el menú lateral
3. Ejecuta los scripts en este orden:

**Orden de ejecución:**

| # | Archivo | Descripción |
|---|---------|-------------|
| 1 | `supabase/migrations/001_esquema_inicial.sql` | Tablas principales |
| 2 | `supabase/migrations/002_seed_ejercicios.sql` | Catálogo de ejercicios |
| 3 | `supabase/migrations/003_configuracion_ia.sql` | Config de IA |
| 4 | `supabase/migrations/20240107000007_chat_tables.sql` | Tablas del chat |

Para cada archivo:
1. Abre el archivo en tu editor
2. Copia todo el contenido
3. Pégalo en el SQL Editor de Supabase
4. Click en "Run"
5. Verifica que no haya errores

### Opción B: Con Supabase CLI (avanzado)

```bash
# Instalar CLI
npm install -g supabase

# Iniciar sesión
supabase login

# Vincular proyecto
supabase link --project-ref tu-project-ref

# Ejecutar migraciones
supabase db push
```

---

## 9. Iniciar el proyecto

¡Ya estás listo para iniciar!

```bash
# Iniciar en modo desarrollo
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) en tu navegador.

### Verificar que funciona:

1. ✅ La página principal carga
2. ✅ Puedes ir a `/registro` y crear una cuenta
3. ✅ Recibes email de verificación (revisa spam)
4. ✅ Después de verificar, puedes hacer login
5. ✅ El onboarding aparece para usuarios nuevos

---

## 10. Crear usuario admin

Para acceder al panel de administración:

### Paso 1: Crea una cuenta normal
1. Ve a `/registro`
2. Crea una cuenta con tu email
3. Verifica el email

### Paso 2: Cambiar rol a admin
1. Ve a Supabase → **Table Editor** → **perfiles**
2. Encuentra tu usuario
3. Cambia la columna `rol` de `usuario` a `admin`
4. Guarda

### Paso 3: Acceder al admin
1. Ve a `/TU-ADMIN-ROUTE-SLUG` (el que pusiste en `.env.local`)
2. Por ejemplo: `http://localhost:3000/mi-panel-admin-secreto-123`

---

## 11. Configurar webhooks

Para que los pagos funcionen, necesitas configurar webhooks.

### En desarrollo (con ngrok)

1. Instala ngrok: [ngrok.com](https://ngrok.com/)
2. Inicia un túnel:
   ```bash
   ngrok http 3000
   ```
3. Copia la URL (ej: `https://abc123.ngrok.io`)
4. Ve a Lemon Squeezy → **Settings** → **Webhooks**
5. Edita tu webhook:
   - **URL:** `https://abc123.ngrok.io/api/webhooks/lemon-squeezy`
   - **Events:** Selecciona todos los de `subscription_*`

### En producción

1. Despliega tu app (Vercel recomendado)
2. Ve a Lemon Squeezy → **Settings** → **Webhooks**
3. Actualiza la URL:
   - **URL:** `https://tu-dominio.com/api/webhooks/lemon-squeezy`

---

## Solución de problemas comunes

### "Invalid API Key" de OpenAI
- Verifica que la key empiece con `sk-proj-`
- Asegúrate de tener créditos en tu cuenta

### "No se puede conectar a Supabase"
- Verifica que las URLs no tengan espacios
- La `ANON_KEY` es pública, la `SERVICE_ROLE_KEY` es secreta

### "Error en migraciones"
- Ejecuta las migraciones en orden
- Si una falla, puede que ya exista la tabla (no pasa nada)

### "Los pagos no funcionan"
- Verifica que el webhook esté configurado
- En desarrollo, usa ngrok
- Revisa los logs en Lemon Squeezy → Webhooks → Logs

### "No puedo subir imágenes"
- Verifica las credenciales de R2
- El bucket debe existir y tener los permisos correctos

---

## Siguiente paso: Producción

Cuando estés listo para publicar:

1. **Despliega en Vercel:**
   ```bash
   npm install -g vercel
   vercel
   ```

2. **Configura variables de entorno en Vercel:**
   - Ve a tu proyecto → Settings → Environment Variables
   - Agrega todas las variables del `.env.local`
   - Cambia `NEXT_PUBLIC_APP_URL` a tu dominio

3. **Actualiza URLs en Supabase:**
   - Authentication → URL Configuration → Site URL

4. **Actualiza webhook en Lemon Squeezy:**
   - Usa la URL de producción

---

## ¿Necesitas ayuda?

- Revisa los archivos en `/docs` (si existen)
- Revisa el archivo `AVANCE.md` para entender la estructura
- Abre un issue en el repositorio

---

¡Listo! Tu aplicación Zentiro debería estar funcionando. 🎉
