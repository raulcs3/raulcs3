# Surco · recepción y seguimiento

Surco es una demo interactiva de un flujo cotidiano para pequeños negocios: recibir una consulta, registrar los datos, preparar una respuesta y recordar el siguiente paso.

**[Abrir portfolio y probar Surco](https://raulcs3.github.io/raulcs3/)** · [Código de la demo](https://github.com/raulcs3/raulcs3/tree/main/solicitud-a-presupuesto-demo)

## Qué incluye

- Lista de consultas ficticias con búsqueda, filtros y estados.
- Fichas con notas e historial.
- Asistente guiado que convierte respuestas ficticias en una nueva solicitud.
- Borrador de respuesta que requiere revisión humana.
- Persistencia local en el navegador; no se envían datos a ningún servicio.

El asistente es una simulación basada en reglas: no usa un modelo de IA ni se conecta a WhatsApp, correo o CRM. No introduzcas datos reales.

## Abrir localmente

Requiere Python 3.9 o posterior, sin paquetes adicionales:

```powershell
python app.py
```

Abre <http://127.0.0.1:8000> para ver el portfolio y <http://127.0.0.1:8000/demo.html> para probar Surco. Detén el servidor con `Ctrl+C`.

La versión pública estática se publica en GitHub Pages; el servidor local de Python no se despliega.
