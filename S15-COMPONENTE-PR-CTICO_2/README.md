# EventPro — Sistema de gestion de eventos

Aplicacion web full-stack para crear, administrar y controlar eventos (conferencias, talleres, conciertos y mas). Incluye autenticacion con JWT, CRUD completo, dashboard con estadisticas y diseno responsive.

Este proyecto cumple con todos los requisitos tecnicos: **React + Node.js/Express + MongoDB + JWT + Postman + Git/GitHub + Figma**.

---

## Tabla de contenido

1. [Tecnologias](#tecnologias)
2. [Estructura del proyecto](#estructura-del-proyecto)
3. [Paso 1: Crear la base de datos en MongoDB Atlas](#paso-1-crear-la-base-de-datos-en-mongodb-atlas)
4. [Paso 2: Configurar y correr el backend](#paso-2-configurar-y-correr-el-backend)
5. [Paso 3: Configurar y correr el frontend](#paso-3-configurar-y-correr-el-frontend)
6. [Paso 4: Probar la API con Postman](#paso-4-probar-la-api-con-postman)
7. [Como funciona el JWT](#como-funciona-el-jwt)
8. [Endpoints de la API](#endpoints-de-la-api)
9. [Subir el proyecto a GitHub](#subir-el-proyecto-a-github)

---

## Tecnologias

**Frontend:** React 18, React Router, Axios, Vite
**Backend:** Node.js, Express, Mongoose, JWT (jsonwebtoken), bcryptjs, express-validator
**Base de datos:** MongoDB Atlas
**Pruebas de API:** Postman
**Diseno:** Figma
**Control de versiones:** Git + GitHub

---

## Estructura del proyecto

```
eventpro/
├── backend/
│   ├── src/
│   │   ├── config/          # Conexion a la BD y generador de tokens
│   │   ├── controllers/     # Logica de auth y eventos
│   │   ├── middleware/      # Proteccion de rutas, errores, validaciones
│   │   ├── models/          # Modelos User y Event (Mongoose)
│   │   ├── routes/          # Rutas de auth y eventos
│   │   ├── validators/      # Reglas de validacion
│   │   ├── app.js           # Configuracion de Express
│   │   └── server.js        # Punto de entrada
│   ├── .env.example         # Plantilla de variables de entorno
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/      # Navbar, EventCard, EventForm, etc.
│   │   ├── context/         # AuthContext (manejo de sesion)
│   │   ├── pages/           # Landing, Login, Register, Dashboard, Events
│   │   ├── services/        # Consumo de la API (axios)
│   │   ├── styles/          # Estilos globales
│   │   ├── App.jsx          # Rutas
│   │   └── main.jsx         # Punto de entrada
│   ├── .env.example
│   └── package.json
├── database/                # Esquema y datos de ejemplo
├── EventPro.postman_collection.json
└── README.md
```

---

## Paso 1: Crear la base de datos en MongoDB Atlas

MongoDB Atlas es MongoDB en la nube (gratis). Sigue estos pasos:

1. Entra a **https://www.mongodb.com/atlas** y crea una cuenta gratuita.
2. Crea un **nuevo proyecto** y dentro de el crea un **cluster gratuito** (opcion M0, Free).
3. En **Database Access** (menu izquierdo), crea un usuario de base de datos:
   - Anota el **usuario** y la **contrasena** (los necesitaras despues).
4. En **Network Access**, agrega una regla de IP: haz clic en **Add IP Address** y elige **Allow access from anywhere** (`0.0.0.0/0`). Esto permite conectarte desde tu PC.
5. Vuelve a **Database** → boton **Connect** → **Drivers**.
6. Copia la **cadena de conexion**, se ve asi:
   ```
   mongodb+srv://usuario:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
7. Reemplaza `<password>` por tu contrasena real y agrega el nombre de la base (`eventpro`) antes del `?`:
   ```
   mongodb+srv://usuario:MiClave123@cluster0.xxxxx.mongodb.net/eventpro?retryWrites=true&w=majority
   ```

Esa cadena final es la que iras en el archivo `.env` del backend (variable `MONGO_URI`).

> **Opcional:** para cargar los datos de ejemplo, usa **MongoDB Compass**, conectate con la misma cadena, crea la base `eventpro` y importa los archivos de la carpeta `database/`.

---

## Paso 2: Configurar y correr el backend

1. Abre una terminal dentro de la carpeta `backend`:
   ```bash
   cd backend
   npm install
   ```

2. Crea el archivo de variables de entorno. Copia `.env.example` y renombralo a `.env`:
   ```bash
   cp .env.example .env
   ```

3. Abre `.env` y **cambia estos valores**:
   ```env
   PORT=5000
   MONGO_URI=<pega aqui tu cadena de MongoDB Atlas del Paso 1>
   JWT_SECRET=<escribe una frase larga y aleatoria, por ejemplo: eventpro_clave_super_secreta_2026_xyz>
   JWT_EXPIRES_IN=7d
   CLIENT_URL=http://localhost:5173
   ```

   - `MONGO_URI`: la cadena completa de Atlas (con tu usuario, contrasena y `/eventpro`).
   - `JWT_SECRET`: cualquier texto largo y unico. Es la clave con la que se firman los tokens.

4. Arranca el servidor:
   ```bash
   npm run dev
   ```

   Si todo esta bien veras en la terminal:
   ```
   MongoDB conectado: cluster0-shard-...
   Servidor corriendo en http://localhost:5000
   ```

   Si abres `http://localhost:5000` en el navegador debe responder:
   ```json
   { "message": "API de EventPro funcionando correctamente" }
   ```

---

## Paso 3: Configurar y correr el frontend

1. En **otra terminal**, entra a la carpeta `frontend`:
   ```bash
   cd frontend
   npm install
   ```

2. Crea su archivo `.env`:
   ```bash
   cp .env.example .env
   ```
   Su contenido apunta al backend (normalmente no necesitas cambiarlo):
   ```env
   VITE_API_URL=http://localhost:5000/api
   ```

3. Arranca el frontend:
   ```bash
   npm run dev
   ```

4. Abre en el navegador la URL que aparece (normalmente **http://localhost:5173**).
   Podras registrarte, iniciar sesion y administrar eventos.

> **Importante:** el backend y el frontend deben estar corriendo **al mismo tiempo**, cada uno en su propia terminal.

---

## Paso 4: Probar la API con Postman

Antes de usar el frontend puedes probar todos los endpoints con Postman.

1. Abre Postman → **Import** → selecciona el archivo `EventPro.postman_collection.json` (esta en la raiz del proyecto).
2. Se cargara la coleccion **EventPro API** con dos carpetas: **Auth** y **Eventos**.
3. Asegurate de que el backend este corriendo.
4. Ejecuta las peticiones **en este orden**:

   1. **Auth → Registro**: crea un usuario. La respuesta trae un `token`. La coleccion lo guarda automaticamente en la variable `{{token}}`.
   2. **Auth → Login**: inicia sesion con el mismo correo/contrasena. Tambien guarda el token.
   3. **Eventos → Crear evento**: crea un evento (guarda el `event_id` automaticamente).
   4. **Eventos → Listar eventos**: muestra tus eventos.
   5. **Eventos → Obtener evento por id / Actualizar / Eliminar**: prueban el resto del CRUD.
   6. **Eventos → Estadisticas**: devuelve los numeros del dashboard.

> Todos los endpoints de eventos requieren el token en el header `Authorization: Bearer {{token}}`. La coleccion ya lo agrega por ti.

**Como obtener el token manualmente** (por si lo necesitas): al hacer Login o Registro, la respuesta incluye un campo `token`. Ese texto largo es el JWT. Para usarlo en una peticion protegida, ve a la pestana **Authorization** o **Headers** y agrega:
```
Key: Authorization
Value: Bearer <pega_aqui_el_token>
```

---

## Como funciona el JWT

JWT (JSON Web Token) es la forma en que el sistema sabe **quien eres** sin pedir la contrasena en cada peticion.

1. Cuando te **registras** o haces **login**, el backend valida tus datos y genera un token firmado con la clave `JWT_SECRET` (archivo `config/generateToken.js`).
2. Ese token viaja al frontend y se guarda en `localStorage` (archivo `context/AuthContext.jsx`).
3. En cada peticion a rutas privadas, el frontend envia el token en el header `Authorization: Bearer <token>` (archivo `services/api.js`, con un interceptor de axios que lo agrega solo).
4. El backend valida el token con el middleware `protect` (archivo `middleware/authMiddleware.js`): verifica la firma, decodifica el `id` del usuario y lo adjunta a la peticion. Si el token es invalido o expiro, responde `401` y el frontend cierra la sesion.

**Rutas protegidas:** `/dashboard` y `/events` en el frontend; todo `/api/events/*` y `/api/auth/profile` en el backend.

---

## Endpoints de la API

Base: `http://localhost:5000/api`

| Metodo | Ruta                  | Protegido | Descripcion                       |
|--------|-----------------------|-----------|-----------------------------------|
| POST   | /auth/register        | No        | Registrar usuario                 |
| POST   | /auth/login           | No        | Iniciar sesion                    |
| GET    | /auth/profile         | Si        | Datos del usuario autenticado     |
| GET    | /events               | Si        | Listar eventos (soporta `?search=`)|
| POST   | /events               | Si        | Crear evento                      |
| GET    | /events/:id           | Si        | Obtener un evento                 |
| PUT    | /events/:id           | Si        | Actualizar evento                 |
| DELETE | /events/:id           | Si        | Eliminar evento                   |
| GET    | /events/stats         | Si        | Estadisticas del dashboard        |

El **cierre de sesion** se maneja en el frontend borrando el token del `localStorage`.

---

## Subir el proyecto a GitHub

1. Dentro de la carpeta `eventpro`:
   ```bash
   git init
   git add .
   git commit -m "Proyecto EventPro completo"
   ```
2. Crea un repositorio vacio en GitHub (sin README).
3. Conecta y sube:
   ```bash
   git remote add origin https://github.com/TU_USUARIO/eventpro.git
   git branch -M main
   git push -u origin main
   ```

> Los archivos `.env` **no se suben** (estan en `.gitignore`) para no exponer tus claves. Por eso se incluye `.env.example` como plantilla.

---

## Autores

- **Marcos Arcos** — Desarrollo
- **Ruth Garcia** — Documentacion y pruebas
- *(Tercer integrante)*

Universidad Estatal de Milagro (UNEMI)
