"""Configuracion del panel de administracion."""
from django.contrib import admin
from .models import Ejercicio


@admin.register(Ejercicio)
class EjercicioAdmin(admin.ModelAdmin):
    list_display = ('nombre', 'grupo_muscular', 'dificultad',
                    'repeticiones_objetivo', 'series', 'creado_en')
    list_filter = ('grupo_muscular', 'dificultad')
    search_fields = ('nombre',)
