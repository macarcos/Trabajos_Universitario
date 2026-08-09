"""Formularios de la aplicacion core."""
from django import forms
from .models import Ejercicio


class EjercicioForm(forms.ModelForm):
    """Formulario para crear y editar ejercicios.

    Genera automaticamente los campos a partir del modelo Ejercicio.
    """

    class Meta:
        model = Ejercicio
        fields = [
            'nombre', 'descripcion', 'grupo_muscular',
            'dificultad', 'repeticiones_objetivo', 'series',
        ]
        widgets = {
            'nombre': forms.TextInput(attrs={
                'class': 'campo',
                'placeholder': 'Ej: Sentadilla con barra',
            }),
            'descripcion': forms.Textarea(attrs={
                'class': 'campo',
                'rows': 3,
                'placeholder': 'Describe como se realiza el ejercicio...',
            }),
            'grupo_muscular': forms.Select(attrs={'class': 'campo'}),
            'dificultad': forms.Select(attrs={'class': 'campo'}),
            'repeticiones_objetivo': forms.NumberInput(attrs={
                'class': 'campo', 'min': 1, 'max': 100,
            }),
            'series': forms.NumberInput(attrs={
                'class': 'campo', 'min': 1, 'max': 20,
            }),
        }

    def clean_repeticiones_objetivo(self):
        """Valida que las repeticiones sean mayores a cero."""
        reps = self.cleaned_data.get('repeticiones_objetivo')
        if reps is not None and reps < 1:
            raise forms.ValidationError('Las repeticiones deben ser al menos 1.')
        return reps
