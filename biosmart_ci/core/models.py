"""Modelos de la aplicacion core."""
from django.db import models


class Ejercicio(models.Model):
    """Representa un ejercicio del sistema BioSmart Coach.

    Esta tabla se crea automaticamente en PostgreSQL al aplicar las migraciones.
    Nombre real de la tabla en la base de datos: core_ejercicio
    """

    # Opciones para los campos de seleccion
    GRUPO_MUSCULAR = [
        ('piernas', 'Piernas'),
        ('brazos', 'Brazos'),
        ('hombros', 'Hombros'),
        ('pecho', 'Pecho'),
        ('espalda', 'Espalda'),
        ('core', 'Core / Abdomen'),
    ]
    DIFICULTAD = [
        ('principiante', 'Principiante'),
        ('intermedio', 'Intermedio'),
        ('avanzado', 'Avanzado'),
    ]

    nombre = models.CharField('Nombre del ejercicio', max_length=100)
    descripcion = models.TextField('Descripcion', blank=True)
    grupo_muscular = models.CharField(
        'Grupo muscular', max_length=20, choices=GRUPO_MUSCULAR, default='piernas'
    )
    dificultad = models.CharField(
        'Dificultad', max_length=20, choices=DIFICULTAD, default='intermedio'
    )
    repeticiones_objetivo = models.PositiveIntegerField('Repeticiones objetivo', default=10)
    series = models.PositiveIntegerField('Numero de series', default=3)
    creado_en = models.DateTimeField('Fecha de creacion', auto_now_add=True)

    class Meta:
        verbose_name = 'Ejercicio'
        verbose_name_plural = 'Ejercicios'
        ordering = ['-creado_en']

    def __str__(self):
        return self.nombre

    def es_valido(self):
        """Valida que el ejercicio tenga repeticiones positivas."""
        return self.repeticiones_objetivo > 0

    def icono(self):
        """Devuelve un emoji segun el grupo muscular."""
        iconos = {
            'piernas': '🦵', 'brazos': '💪', 'hombros': '🤸',
            'pecho': '🫁', 'espalda': '🔙', 'core': '🎯',
        }
        return iconos.get(self.grupo_muscular, '🏋️')
