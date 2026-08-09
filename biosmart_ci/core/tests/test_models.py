"""Pruebas unitarias de los modelos."""
from django.test import TestCase
from core.models import Ejercicio


class EjercicioModelTest(TestCase):
    """Pruebas para el modelo Ejercicio."""

    def setUp(self):
        self.ejercicio = Ejercicio.objects.create(
            nombre='Sentadilla',
            descripcion='Ejercicio de piernas',
            grupo_muscular='piernas',
            dificultad='intermedio',
            repeticiones_objetivo=12,
            series=4,
        )

    def test_creacion_ejercicio(self):
        """Verifica que el ejercicio se crea correctamente."""
        self.assertEqual(self.ejercicio.nombre, 'Sentadilla')
        self.assertEqual(self.ejercicio.repeticiones_objetivo, 12)
        self.assertEqual(self.ejercicio.series, 4)

    def test_str_ejercicio(self):
        """Verifica la representacion en texto del ejercicio."""
        self.assertEqual(str(self.ejercicio), 'Sentadilla')

    def test_ejercicio_es_valido(self):
        """Verifica que un ejercicio con repeticiones positivas es valido."""
        self.assertTrue(self.ejercicio.es_valido())

    def test_ejercicio_no_valido(self):
        """Verifica que un ejercicio con cero repeticiones no es valido."""
        ejercicio = Ejercicio(nombre='Test', repeticiones_objetivo=0)
        self.assertFalse(ejercicio.es_valido())

    def test_icono_segun_grupo(self):
        """Verifica que el icono corresponde al grupo muscular."""
        self.assertEqual(self.ejercicio.icono(), '🦵')
