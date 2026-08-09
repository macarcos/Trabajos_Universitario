# Guia de PostgreSQL - BioSmart CI/CD

## DONDE ESTA POSTGRESQL?

Tienes DOS formas de correr este proyecto. Elige UNA:

---

## OPCION A: PostgreSQL dentro de Docker (RECOMENDADO, mas facil)

No necesitas instalar PostgreSQL en tu Windows. Docker crea el servidor
automaticamente dentro de un contenedor.

### Pasos:

1. Abre Docker Desktop y espera a que diga "Engine running".

2. En la terminal, dentro de la carpeta del proyecto:

```
docker compose up --build
```

Esto crea automaticamente:
- Un contenedor con PostgreSQL (servidor de base de datos)
- Un contenedor con Django
- La base de datos llamada "biosmart_db"
- Aplica las migraciones (crea la tabla core_ejercicio)

3. Abre el navegador en: http://localhost:8000/

4. Click en "+ Nuevo ejercicio", llena el formulario y guarda.
   El dato queda guardado en PostgreSQL.

### Credenciales de PostgreSQL (ya configuradas en docker-compose.yml):

| Dato        | Valor       |
|-------------|-------------|
| Base de datos | biosmart_db |
| Usuario     | postgres    |
| Contrasena  | postgres    |
| Host        | db          |
| Puerto      | 5432        |

### Como VER la base de datos y la tabla?

En otra terminal (sin cerrar la anterior):

```
docker compose exec db psql -U postgres -d biosmart_db
```

Ya dentro de psql:

```
\dt                          -- lista todas las tablas
SELECT * FROM core_ejercicio;  -- muestra los ejercicios guardados
\q                           -- salir
```

---

## OPCION B: PostgreSQL instalado en tu Windows

Si prefieres instalar PostgreSQL directamente:

1. Descarga PostgreSQL de https://www.postgresql.org/download/windows/
2. Durante la instalacion te pedira una contrasena para el usuario "postgres".
   Anotala bien.
3. Abre pgAdmin (viene incluido) y crea una base de datos llamada "biosmart_db".
4. Edita el archivo .env (copialo desde .env.example) con tus datos:

```
POSTGRES_DB=biosmart_db
POSTGRES_USER=postgres
POSTGRES_PASSWORD=TU_CONTRASENA_AQUI
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
```

5. Crea un entorno virtual e instala dependencias:

```
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
```

6. Aplica las migraciones (crea la tabla en PostgreSQL):

```
python manage.py migrate
```

7. Arranca el servidor:

```
python manage.py runserver
```

8. Abre http://localhost:8000/

---

## CREAR UN USUARIO ADMINISTRADOR (opcional)

Para entrar al panel de administracion de Django en /admin/:

Con Docker:
```
docker compose exec web python manage.py createsuperuser
```

Sin Docker:
```
python manage.py createsuperuser
```

Luego entra a http://localhost:8000/admin/ con ese usuario.

---

## LA TABLA QUE SE CREA

El modelo "Ejercicio" genera esta tabla en PostgreSQL:

Tabla: core_ejercicio

| Columna              | Tipo         |
|----------------------|--------------|
| id                   | bigint (PK)  |
| nombre               | varchar(100) |
| descripcion          | text         |
| grupo_muscular       | varchar(20)  |
| dificultad           | varchar(20)  |
| repeticiones_objetivo| integer      |
| series               | integer      |
| creado_en            | timestamp    |
