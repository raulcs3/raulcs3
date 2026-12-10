<div align="center">

# Solicitud a presupuesto

**Cada solicitud, en su sitio.** Una demo local para que pequeños negocios de servicios e instalaciones anoten consultas y recuerden el siguiente paso.

<p align="center">
  <img src="public/images/demo-01-lista.svg" alt="Lista de consultas ficticias en PC y móvil" width="32%">
  <img src="public/images/demo-02-apuntar-consulta.svg" alt="Formulario de consulta en PC y móvil" width="32%">
  <img src="public/images/demo-03-seguimiento.svg" alt="Ficha de seguimiento en PC y móvil" width="32%">
</p>

<p align="center"><sub>La misma demo en tres momentos: revisar, apuntar y hacer seguimiento.</sub></p>

*Proyecto demostrativo con interfaz y datos ficticios. No es un caso de cliente ni una plataforma desplegada.*

**Perfil de GitHub:** [raulcs3](https://github.com/raulcs3).

</div>

## Qué problema explora

Una llamada o un mensaje puede quedarse en una libreta, una conversación o en la memoria. Esta demo muestra una forma sencilla de apuntar la consulta, ver qué presupuesto falta y dejar anotado qué toca después.

## Recorrido de la demo

1. Pulsa **Apuntar una consulta** y registra una llamada o mensaje de ejemplo.
2. Encuéntrala en la lista, buscando por nombre o trabajo.
3. Abre su ficha para marcar si está por revisar, si ya se envió el presupuesto o si se cerró.
4. Anota una nota o una fecha para retomarla.

La respuesta confirma la recepción de la solicitud de prueba; no ofrece precio, diagnóstico, disponibilidad ni plazo. La clasificación, el seguimiento y cualquier respuesta comercial quedan en manos de una persona.

## Ejecutar en local

Requisitos: Python 3.9 o posterior. El proyecto no necesita paquetes de terceros ni claves.

```powershell
python app.py
```

Abre <http://127.0.0.1:8000> para ver la presentación del proyecto y <http://127.0.0.1:8000/demo.html> para probar el panel de seguimiento. El servidor escucha en el propio equipo. Deténlo con `Ctrl+C`.

## Qué incluye

- Formulario adaptable con validación en navegador y servidor.
- Panel con búsqueda y tres estados sencillos: Por revisar, Presupuesto enviado y Cerrada.
- Ficha con notas internas, fecha de seguimiento e historial de estados.
- Registros semilla ficticios y persistencia local en JSON.
- Tres mockups de la demo en ordenador y móvil, junto a la presentación web.

## Tecnologías y estructura

- **Servidor:** Python estándar (`http.server`), API JSON y almacenamiento local.
- **Interfaz:** HTML semántico, CSS responsive y JavaScript sin dependencias.
- `app.py` — servidor y API.
- `public/index.html`, `public/styles.css`, `public/site.js` — portada de portfolio.
- `public/demo.html`, `public/demo.css`, `public/demo.js` — producto demostrativo.
- `tests/test_app.py` — pruebas automatizadas.
- `public/images/` — tres vistas de la demo en ordenador y móvil.

## Comprobaciones

```powershell
python -m unittest discover -s tests -v
python -m py_compile app.py tests/test_app.py
node --check public/site.js
node --check public/demo.js
```

Las pruebas cubren validación, guardado, cambios de estado, historial y rutas del sitio. La portada y el panel se sirven localmente; no llaman a servicios externos salvo la fotografía de Pexels de la portada.

## Alcance y privacidad

Es un prototipo local para enseñar y conversar sobre un flujo posible. Los datos se guardan sin cifrar en `data/requests.json`; el panel no tiene autenticación. No uses datos reales ni expongas el servidor a Internet. El archivo con registros locales está excluido de Git.

No hay correo, WhatsApp, pagos, calendarios, CRM, IA conectada, alojamiento ni captación de contactos. Para un piloto real hay que acordar primero el canal de contacto, acceso al panel, tratamiento y conservación de datos, copias de seguridad y responsabilidades.

Los servicios, pantallas y gráficas que aparecen en la portada son composiciones conceptuales; no representan clientes, trabajos previos, testimonios, certificaciones ni resultados empresariales.

No se ha elegido una licencia de reutilización. El repositorio sirve como muestra de trabajo; publicar el código no concede por sí solo permisos adicionales de uso.

## Estado

Demo funcional local · sin despliegue.

