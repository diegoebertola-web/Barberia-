# Torito The Barber$ - Sitio web de barbería

## Descripción
Página web para la barbería Torito The Barber$ (Guaymallén, Mendoza). Su objetivo es dar a conocer el local y permitir reservar turnos en línea. Incluye:

- Carrusel de imágenes e información del equipo, servicios y horarios.
- Formulario de reserva con elección de barbero, fecha, hora y servicios.
- Calculadora de precios automática.
- Guardado de las reservas en una base de datos MySQL.

## Autor
[Completar: nombre o equipo]

## Fecha de creación
[Completar: fecha de inicio del proyecto]

## Estructura del proyecto
| Archivo | Función |
|---|---|
| `index.html` | Estructura y contenido de la página |
| `estilos.css` | Diseño visual y adaptación a celulares |
| `main.js` | Navegación, calculadora, mensajes y envío de reservas |
| `app.py` | Servidor y API; crea la base de datos al iniciar |
| `README.md` | Documentación del proyecto |

## Tecnologías utilizadas
- HTML5
- CSS3
- JavaScript (ES2020)
- Bootstrap 5.3.2 y Font Awesome 6.5.1
- Python 3 con Flask, Flask-CORS y Waitress
- MySQL (por ejemplo, el incluido en XAMPP)

## Instrucciones de uso
1. Instalar Python 3 y MySQL, y **encender el servidor MySQL**.
2. Instalar las dependencias:
   ```bash
   pip install flask flask-cors mysql-connector-python waitress
   ```
3. Desde la carpeta del proyecto, iniciar el servidor:
   ```bash
   python app.py
   ```
4. Abrir `index.html` en el navegador.

La conexión usa el usuario `root` sin contraseña en el puerto 3306. Si tu MySQL es distinto, cambiá `CONFIG` en `app.py`.

Al iniciar se crea el usuario `admin` con la contraseña `admin123`, solo para pruebas.

### Rutas de la API
| Método | Ruta | Función |
|---|---|---|
| POST | `/reserva` | Crear una reserva |
| GET | `/reservas` | Listar reservas |
| PUT | `/reserva/<id>` | Cambiar la hora |
| DELETE | `/reserva/<id>` | Borrar una reserva |
| POST | `/login` | Validar usuario |

Las rutas no exigen inicio de sesión, por eso el proyecto es para uso local y no debe publicarse así en internet.

## Contribuciones
1. Hacer un *fork* del repositorio.
2. Crear una rama: `git checkout -b mi-mejora`.
3. Guardar los cambios: `git commit -m "Descripción del cambio"`.
4. Subir la rama: `git push origin mi-mejora`.
5. Abrir un *Pull Request* explicando la mejora.
