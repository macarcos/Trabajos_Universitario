"""Pruebas de las vistas."""
from django.test import TestCase
from django.urls import reverse
from core.models import Ejercicio


class ViewsTest(TestCase):
    """Pruebas para las vistas de la aplicacion."""

    def setUp(self):
        self.ejercicio = Ejercicio.objects.create(
            nombre='Curl Martillo', grupo_muscular='brazos', repeticiones_objetivo=10
        )

    def test_home_status_code(self):
        """La pagina principal responde con codigo 200."""
        response = self.client.get(reverse('core:home'))
        self.assertEqual(response.status_code, 200)

    def test_health_check(self):
        """El endpoint de salud responde correctamente."""
        response = self.client.get(reverse('core:health'))
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data['status'], 'ok')
        self.assertEqual(data['total_ejercicios'], 1)

    def test_crear_ejercicio(self):
        """Verifica que se puede crear un ejercicio mediante el formulario."""
        response = self.client.post(reverse('core:crear'), {
            'nombre': 'Press Banca',
            'descripcion': 'Ejercicio de pecho',
            'grupo_muscular': 'pecho',
            'dificultad': 'avanzado',
            'repeticiones_objetivo': 8,
            'series': 4,
        })
        self.assertEqual(response.status_code, 302)  # Redirige tras guardar
        self.assertTrue(Ejercicio.objects.filter(nombre='Press Banca').exists())

    def test_eliminar_ejercicio(self):
        """Verifica que se puede eliminar un ejercicio."""
        self.client.get(reverse('core:eliminar', args=[self.ejercicio.pk]))
        self.assertFalse(Ejercicio.objects.filter(pk=self.ejercicio.pk).exists())
