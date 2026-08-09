# BioSmart CI/CD Demo

Proyecto Django demostrativo para implementar un pipeline de Integracion y
Despliegue Continuo (CI/CD) usando **GitHub Actions** y **Docker**.

## Tecnologias

- Django 5.0
- PostgreSQL 15
- Docker / Docker Compose
- GitHub Actions

## Estructura

```
biosmart_ci/
├── config/              # Configuracion del proyecto (settings, urls, wsgi)
├── core/                # App funcional con modelo, vistas y tests
│   ├── models.py        # Modelo Ejercicio
│   ├── views.py         # Vistas home y health_check
│   └── tests/           # Pruebas unitarias (6 tests)
├── templates/           # Plantillas HTML
├── .github/workflows/   # Pipeline CI/CD (ci.yml)
├── Dockerfile           # Imagen del contenedor Django
├── docker-compose.yml   # Orquestacion Django + PostgreSQL
├── requirements.txt     # Dependencias
└── deploy-notes.md      # Notas de despliegue
```

## Uso rapido

```bash
# Con Docker (recomendado)
docker compose up --build

# Acceder en http://localhost:8000
```

## Ejecutar tests localmente

```bash
python manage.py test
```
