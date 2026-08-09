# Usuarios API

API REST básica desarrollada con **Node.js**, **Express** y **PostgreSQL** para gestionar usuarios. Permite listar, registrar, actualizar y consultar usuarios a través de endpoints HTTP.

## Tecnologías utilizadas

- **Node.js** — Entorno de ejecución de JavaScript.
- **Express** — Framework para el servidor y las rutas.
- **PostgreSQL** — Base de datos relacional.
- **pg** — Cliente de PostgreSQL para Node.js.
- **cors** — Middleware para permitir peticiones desde otros orígenes.

## Requisitos previos

Antes de comenzar, asegúrate de tener instalado en tu equipo:

- [Node.js](https://nodejs.org/) (versión 18 o superior).
- [PostgreSQL](https://www.postgresql.org/download/) y [pgAdmin](https://www.pgadmin.org/).
- [Git](https://git-scm.com/).

## 1. Clonar el repositorio

Abre una terminal y ejecuta:

```bash
git clone https://github.com/TU_USUARIO/usuarios-api.git
cd usuarios-api
```

> Reemplaza `TU_USUARIO` por tu nombre de usuario de GitHub.

## 2. Instalar las dependencias

Dentro de la carpeta del proyecto, ejecuta:

```bash
npm install
```

Esto instalará automáticamente `express`, `cors` y `pg` según el archivo `package.json`.

## 3. Crear la base de datos y la tabla

Abre **pgAdmin** y crea una base de datos llamada `usuarios_db`. Luego, en el **Query Tool**, ejecuta el siguiente script para crear la tabla:

```sql
CREATE TABLE usuarios (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(50),
    correo VARCHAR(100),
    contrasena VARCHAR(100)
);
```

## 4. Configurar la conexión a la base de datos

Abre el archivo `db.js` y coloca la contraseña de tu usuario `postgres` en el campo `password`:

```javascript
const pool = new Pool({
  host: "localhost",
  port: 5432,
  user: "postgres",
  password: "TU_CONTRASEÑA_AQUI", // 👈 Coloca aquí tu contraseña de PostgreSQL
  database: "usuarios_db",
});
```

## 5. Ejecutar el servidor

Inicia el servidor con:

```bash
node server.js
```

Si todo está correcto, verás en la terminal:

```
Servidor escuchando en http://localhost:3000
✅ Conexión exitosa a la base de datos usuarios_db
```

## 6. Probar la API

### Endpoints disponibles

| Método | Ruta             | Descripción                          |
|--------|------------------|--------------------------------------|
| GET    | `/`              | Verifica que el servidor funciona.   |
| GET    | `/usuarios`      | Devuelve todos los usuarios.         |
| GET    | `/usuarios/:id`  | Devuelve un usuario por su id.       |
| POST   | `/usuarios`      | Registra uno o varios usuarios.      |

### Probar GET

Abre en el navegador:

- `http://localhost:3000` → mensaje de servidor activo.
- `http://localhost:3000/usuarios` → lista de usuarios.

### Probar POST con Postman

1. Crea una petición **POST** a `http://localhost:3000/usuarios`.
2. Ve a la pestaña **Body** → **raw** → selecciona **JSON**.
3. Para registrar un solo usuario:

```json
{
  "nombre": "Marcos Salazar",
  "correo": "marcos.salazar@correo.com",
  "contraseña": "1234"
}
```

4. Para registrar varios usuarios a la vez, envía un arreglo:

```json
[
  { "nombre": "Marcos Salazar", "correo": "marcos.salazar@correo.com", "contraseña": "1234" },
  { "nombre": "Jeremy Robles", "correo": "jeremy.robles@correo.com", "contraseña": "5678" },
  { "nombre": "Melanie Garcia", "correo": "melanie.garcia@correo.com", "contraseña": "9012" }
]
```

5. Presiona **Send**. Deberías recibir el o los usuarios creados con su `id`.

## Estructura del proyecto

```
usuarios-api/
├── node_modules/
├── db.js            # Configuración de la conexión a PostgreSQL
├── server.js        # Servidor Express y endpoints de la API
├── package.json
├── package-lock.json
└── README.md
```

## Notas

- Las consultas usan parámetros (`$1, $2, $3`) para prevenir inyección SQL.
- El campo se envía como `contraseña` (con ñ) en el body, y se almacena en la columna `contrasena` (sin ñ) de la base de datos.
- El archivo `node_modules` no debe subirse a GitHub; se recomienda incluir un archivo `.gitignore` con la línea `node_modules/`.

## Autor

Proyecto desarrollado como tarea académica de la Unidad 3 — Lenguaje del lado del servidor (Back-End con Node.js y PostgreSQL).
