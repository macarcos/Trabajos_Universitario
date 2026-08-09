"""URLs de la aplicacion core."""
from django.urls import path
from . import views

app_name = 'core'

urlpatterns = [
    path('', views.home, name='home'),
    path('nuevo/', views.crear_ejercicio, name='crear'),
    path('editar/<int:pk>/', views.editar_ejercicio, name='editar'),
    path('eliminar/<int:pk>/', views.eliminar_ejercicio, name='eliminar'),
    path('health/', views.health_check, name='health'),
]
