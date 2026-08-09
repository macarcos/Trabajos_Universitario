"""Vistas de la aplicacion core."""
from django.http import JsonResponse
from django.shortcuts import render, redirect, get_object_or_404
from django.contrib import messages
from .models import Ejercicio
from .forms import EjercicioForm


def home(request):
    """Pagina principal: lista todos los ejercicios de la base de datos."""
    ejercicios = Ejercicio.objects.all()

    # Estadisticas para el dashboard
    total = ejercicios.count()
    total_reps = sum(e.repeticiones_objetivo for e in ejercicios)
    grupos = len(set(e.grupo_muscular for e in ejercicios))
    promedio = round(total_reps / total) if total else 0

    contexto = {
        'ejercicios': ejercicios,
        'total': total,
        'total_reps': total_reps,
        'grupos': grupos,
        'promedio': promedio,
    }
    return render(request, 'core/home.html', contexto)


def crear_ejercicio(request):
    """Muestra y procesa el formulario para crear un ejercicio nuevo."""
    if request.method == 'POST':
        form = EjercicioForm(request.POST)
        if form.is_valid():
            ejercicio = form.save()
            messages.success(
                request, f'Ejercicio "{ejercicio.nombre}" guardado en la base de datos.'
            )
            return redirect('core:home')
    else:
        form = EjercicioForm()

    return render(request, 'core/formulario.html', {'form': form, 'titulo': 'Nuevo ejercicio'})


def editar_ejercicio(request, pk):
    """Edita un ejercicio existente."""
    ejercicio = get_object_or_404(Ejercicio, pk=pk)
    if request.method == 'POST':
        form = EjercicioForm(request.POST, instance=ejercicio)
        if form.is_valid():
            form.save()
            messages.success(request, 'Ejercicio actualizado correctamente.')
            return redirect('core:home')
    else:
        form = EjercicioForm(instance=ejercicio)

    return render(request, 'core/formulario.html', {
        'form': form, 'titulo': 'Editar ejercicio', 'editar': True,
    })


def eliminar_ejercicio(request, pk):
    """Elimina un ejercicio de la base de datos."""
    ejercicio = get_object_or_404(Ejercicio, pk=pk)
    nombre = ejercicio.nombre
    ejercicio.delete()
    messages.success(request, f'Ejercicio "{nombre}" eliminado.')
    return redirect('core:home')


def health_check(request):
    """Endpoint de salud para verificar que el servicio esta activo."""
    return JsonResponse({
        'status': 'ok',
        'servicio': 'BioSmart CI/CD Demo',
        'total_ejercicios': Ejercicio.objects.count(),
    })
