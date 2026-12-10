<div align="center">

# Solicitud a presupuesto

**Cada solicitud, en su sitio.** Una demo de seguimiento comercial para pequeños negocios de servicios e instalaciones.

![Vista conceptual de la demo Solicitud a presupuesto en ordenador y móvil](docs/portfolio-preview.svg)

*Proyecto demostrativo con interfaz y datos ficticios. No es un caso de cliente ni una plataforma desplegada.*

**Perfil de GitHub:** [raulcs3](https://github.com/raulcs3).

</div>

## Qué problema explora

Las consultas de una empresa pueden llegar por distintos canales y quedarse repartidas entre mensajes, notas y hojas. Esta demo muestra una forma sencilla de registrar cada solicitud, saber en qué estado está y anotar el siguiente paso.

## Recorrido de la demo

1. Rellena el formulario de ejemplo con datos inventados.
2. Encuentra la solicitud en el panel y filtra por servicio o estado.
3. Abre su ficha para cambiar el estado, dejar una nota o apuntar una fecha de seguimiento.
4. Comprueba el historial de cambios.

La respuesta confirma la recepción de la solicitud de prueba; no ofrece precio, diagnóstico, disponibilidad ni plazo. La clasificación, el seguimiento y cualquier respuesta comercial quedan en manos de una persona.

## Ejecutar en local

Requisitos: Python 3.9 o posterior. El proyecto no necesita paquetes de terceros ni claves.

```powershell
python app.py
```

Abre <http://127.0.0.1:8000>. La portada comercial presenta ocho áreas de servicio; la demo interactiva está en <http://127.0.0.1:8000/demo.html>. El servidor escucha en el propio equipo. Deténlo con `Ctrl+C`.

## Qué incluye

- Formulario adaptable con validación en navegador y servidor.
- Panel con búsqueda, filtros y cinco estados: Nueva, En revisión, Presupuesto enviado, Ganada y Cerrada.
- Ficha con notas internas, fecha de seguimiento e historial de estados.
- Registros semilla ficticios y persistencia local en JSON.
- Mockups e interacciones de presentación construidos con HTML, CSS y JavaScript.

## Tecnologías y estructura

- **Servidor:** Python estándar (`http.server`), API JSON y almacenamiento local.
- **Interfaz:** HTML semántico, CSS responsive y JavaScript sin dependencias.
- `app.py` — servidor y API.
- `public/index.html`, `public/styles.css`, `public/site.js` — portada de portfolio.
- `public/demo.html`, `public/demo.css`, `public/demo.js` — producto demostrativo.
- `tests/test_app.py` — pruebas automatizadas.
- `docs/portfolio-preview.svg` — portada visual del proyecto para este README.

## Comprobaciones

```powershell
python -m unittest discover -s tests -v
python -m py_compile app.py tests/test_app.py
node --check public/site.js
node --check public/demo.js
```

Las pruebas cubren validación, guardado, cambios de estado, historial y rutas del sitio. Las microdemostraciones de la portada se ejecutan localmente y no llaman a servicios externos.

## Alcance y privacidad

Es un prototipo local para enseñar y conversar sobre un flujo posible. Los datos se guardan sin cifrar en `data/requests.json`; el panel no tiene autenticación. No uses datos reales ni expongas el servidor a Internet. El archivo con registros locales está excluido de Git.

No hay correo, WhatsApp, pagos, calendarios, CRM, IA conectada, alojamiento ni captación de contactos. Para un piloto real hay que acordar primero el canal de contacto, acceso al panel, tratamiento y conservación de datos, copias de seguridad y responsabilidades.

Los servicios, pantallas y gráficas que aparecen en la portada son composiciones conceptuales; no representan clientes, trabajos previos, testimonios, certificaciones ni resultados empresariales.

No se ha elegido una licencia de reutilización. El repositorio sirve como muestra de trabajo; publicar el código no concede por sí solo permisos adicionales de uso.

## Estado

Demo funcional local · sin despliegue.

