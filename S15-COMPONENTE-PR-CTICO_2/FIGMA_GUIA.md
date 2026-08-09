# Guia para el diseno en Figma — EventPro

El sistema ya esta programado con un tema visual definido. Para el entregable de Figma solo necesitas **recrear estas pantallas** con los mismos colores y estilos. Asi el diseno coincide con la app real (lo cual se ve muy bien en la defensa).

Cuando termines: **File → Export** o comparte el enlace (Share → Copy link) como pide la evidencia.

---

## Colores (crea estos estilos en Figma)

| Nombre        | Hex       | Uso                          |
|---------------|-----------|------------------------------|
| Fondo         | `#0D0E14` | Fondo de toda la app         |
| Fondo tarjeta | `#1B1E27` | Tarjetas, formularios        |
| Borde         | `#262A35` | Bordes de tarjetas e inputs  |
| Texto         | `#EEF0F5` | Texto principal              |
| Texto suave   | `#9AA0B0` | Subtitulos, descripciones    |
| Primario      | `#7C5CFF` | Botones, acentos (violeta)   |
| Acento        | `#24E0C5` | Detalles, categorias (cian)  |
| Peligro       | `#FF5C72` | Botones de eliminar          |

## Tipografia

- **Titulos:** Space Grotesk (Bold / SemiBold)
- **Texto:** Inter (Regular / Medium)

Ambas son gratis en Figma (busca las fuentes por nombre).

## Estilo general

- Esquinas redondeadas: **14px** en tarjetas, **9px** en botones e inputs.
- Espaciado generoso, fondo oscuro, botones violetas.

---

## Pantallas que debes disenar (minimo requerido)

### 1. Login
- Tarjeta centrada sobre fondo oscuro.
- Titulo "Bienvenido de nuevo", subtitulo gris.
- Campos: Correo, Contrasena.
- Boton violeta "Iniciar sesion" (ancho completo).
- Enlace abajo: "No tienes cuenta? Registrate".

### 2. Registro
- Igual que Login pero con campo extra **Nombre**.
- Titulo "Crea tu cuenta".
- Boton "Registrarse".

### 3. Dashboard
- Barra superior (navbar) con logo "◆ EventPro" y boton "Cerrar sesion".
- Saludo "Hola, [nombre]".
- 4 tarjetas de estadisticas en fila: Eventos totales, Programados, Finalizados, Aforo total (numeros grandes de colores).

### 4. Pantalla principal (Mis eventos)
- Titulo "Mis eventos" + boton "+ Nuevo evento".
- Barra de busqueda.
- Grilla de tarjetas de evento (3 columnas). Cada tarjeta: etiqueta de estado (badge), categoria, titulo, descripcion, ubicacion/fecha/aforo, botones Editar y Eliminar.

### 5. Formulario (modal)
- Ventana centrada sobre fondo oscurecido.
- Titulo "Nuevo evento".
- Campos: Titulo, Descripcion, Categoria y Estado (en fila), Ubicacion, Fecha y Aforo (en fila).
- Botones "Cancelar" y "Guardar".

### 6. Listado / Landing (pantalla de bienvenida publica)
- Titulo grande "Organiza tus eventos sin complicaciones".
- Texto descriptivo y dos botones: "Comenzar gratis" y "Ya tengo cuenta".
- 3 tarjetas de caracteristicas abajo.

---

## Navegacion entre pantallas (en Figma usa Prototype)

Conecta con flechas (modo Prototype):
- Landing → Login (boton "Ya tengo cuenta")
- Landing → Registro (boton "Comenzar gratis")
- Login → Dashboard (boton "Iniciar sesion")
- Login ↔ Registro (enlaces de abajo)
- Dashboard → Mis eventos (boton "Ir a mis eventos")
- Mis eventos → Formulario (boton "+ Nuevo evento")
- Navbar "Cerrar sesion" → Login

---

## Consejo para la defensa

Como el Figma usa los mismos colores y estructura que la app real, puedes mostrar el prototipo y luego la app funcionando, explicando que **primero se diseno en Figma y despues se implemento**. Eso demuestra el flujo correcto de trabajo.
