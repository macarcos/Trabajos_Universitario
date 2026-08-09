# Proyecto Unidad 4 – CRUD + JWT + OAuth

API REST desarrollada con **Node.js + Express + MongoDB Atlas**, que implementa:

- CRUD completo de usuarios (MongoDB / Mongoose)
- Autenticación con **JWT** (JSON Web Tokens)
- Encriptación de contraseñas con **bcryptjs**
- Login con **Google (OAuth 2.0)** usando Passport
- Rutas protegidas mediante middleware de verificación de token

---

## 🛠️ Tecnologías

- Node.js
- Express
- MongoDB Atlas + Mongoose
- jsonwebtoken
- bcryptjs
- passport + passport-google-oauth20

---

## 📦 Instalación

1. Clonar el repositorio:

```bash
git clone https://github.com/TU_USUARIO/proyecto-unidad4.git
cd proyecto-unidad4/backend
```

2. Instalar dependencias:

```bash
npm install
```

3. Crear el archivo `.env` en la carpeta `backend/` con el siguiente contenido:

```env
PORT=5000
MONGO_URI=tu_string_de_conexion_de_mongodb_atlas
JWT_SECRET=tu_secreto_jwt
GOOGLE_CLIENT_ID=tu_google_client_id
GOOGLE_CLIENT_SECRET=tu_google_client_secret
GOOGLE_CALLBACK_URL=http://localhost:5000/api/oauth/google/callback
SESSION_SECRET=tu_secreto_de_sesion
```

4. Ejecutar el servidor:

```bash
npm run dev
```

El servidor quedará corriendo en `http://localhost:5000`

---

## 📡 Endpoints

### CRUD de Usuarios

| Método | Ruta                  | Descripción              | Protegida |
|--------|-----------------------|--------------------------|-----------|
| POST   | /api/usuarios         | Crear usuario            | No        |
| GET    | /api/usuarios         | Listar todos             | Sí (JWT)  |
| GET    | /api/usuarios/:id     | Obtener uno              | Sí (JWT)  |
| PUT    | /api/usuarios/:id     | Actualizar               | Sí (JWT)  |
| DELETE | /api/usuarios/:id     | Eliminar                 | Sí (JWT)  |

### Autenticación

| Método | Ruta                          | Descripción                  |
|--------|-------------------------------|------------------------------|
| POST   | /api/auth/login               | Login y obtención de token   |
| GET    | /api/oauth/google             | Login con Google             |
| GET    | /api/oauth/google/callback    | Callback de Google           |

---

## 🔑 Uso del token JWT

En las rutas protegidas, enviar el token en el header:

```
Authorization: Bearer <tu_token>
```

---

## 🚀 Despliegue

- **Backend:** Render / Heroku
- **Frontend:** Vercel

Recuerda actualizar `GOOGLE_CALLBACK_URL` con la URL de producción al desplegar.
