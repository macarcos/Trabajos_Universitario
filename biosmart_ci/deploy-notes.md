# Notas de Despliegue Simulado - BioSmart CI/CD Demo

Este documento describe los pasos para simular el despliegue continuo del
proyecto Django en un entorno local usando Docker Compose.

## Requisitos previos

- Docker Desktop instalado y corriendo
- Git instalado
- Python 3.10 o superior (opcional, solo para ejecucion local sin Docker)

## Pasos del despliegue simulado

### 1. Clonar el proyecto en una carpeta externa

```bash
cd C:\despliegue-simulado
git clone https://github.com/TU_USUARIO/biosmart_ci.git
cd biosmart_ci
```

### 2. Levantar los contenedores con Docker Compose

```bash
docker compose up --build
```

Esto realiza automaticamente:
- Construccion de la imagen Django desde el Dockerfile
- Arranque del contenedor PostgreSQL
- Aplicacion de migraciones (`python manage.py migrate`)
- Arranque del servidor en el puerto 8000

### 3. Validar desde el navegador

Abrir en el navegador:

- Pagina principal: http://localhost:8000/
- Endpoint de salud: http://localhost:8000/health/

El endpoint `/health/` debe devolver:

```json
{
  "status": "ok",
  "servicio": "BioSmart CI/CD Demo",
  "total_ejercicios": 0
}
```

### 4. Crear datos de prueba (opcional)

En otra terminal:

```bash
docker compose exec web python manage.py createsuperuser
```

Luego ingresar a http://localhost:8000/admin/ para crear ejercicios.

### 5. Detener los contenedores

```bash
docker compose down
```

Para borrar tambien la base de datos:

```bash
docker compose down -v
```

## Flujo automatizado (GitHub Actions)

Cada vez que se hace `push` a las ramas `main` o `ci-setup`:

1. **Job test**: levanta PostgreSQL, instala dependencias y ejecuta
   `python manage.py test`.
2. **Job build**: si los tests pasan, construye la imagen Docker y la guarda
   como artefacto descargable en GitHub (simulacion de subida a DockerHub).

El artefacto `imagen-docker-biosmart` queda disponible en la pestana
**Actions** del repositorio para descargar.

## Verificacion del pipeline completo

| Etapa | Comando / Accion | Resultado esperado |
|-------|------------------|--------------------|
| CI (test) | `python manage.py test` | 6 tests OK |
| Build | `docker compose build` | Imagen creada sin errores |
| Deploy | `docker compose up` | Servidor en http://localhost:8000 |
