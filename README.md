# Raúl Corral Sánchez

**Técnico de soporte informático N1 en Nubentia**<br>
IA aplicada al soporte · Prompt engineering · Evaluación de modelos de lenguaje

[English](https://github.com/raulcs3/raulcs3/blob/main/README.en.md) · [LinkedIn](https://www.linkedin.com/in/ra%C3%BAl-corral-s%C3%A1nchez-152218161/) · Dos Hermanas, Sevilla

> «Puedo abrir el presupuesto en la carpeta compartida, pero al guardar me sale acceso denegado».

Ya sé que puede entrar y qué aviso le sale. Lo que me interesa ahora es saber si le pasa solo con ese presupuesto o con todo lo que intenta guardar en la carpeta.

Esa es la idea de **[Mi PockeTI](https://github.com/raulcs3/Mi-PockeTI)**. Quería tener a mano, en el móvil, una guía para cuando me llamen por una avería que nunca haya visto.

[![Mi PockeTI en el móvil. Diagnóstico de una llamada, historial de incidencias y herramientas.](https://raw.githubusercontent.com/raulcs3/Mi-PockeTI/main/capturas/portada.png)](https://raulcs3.github.io/Mi-PockeTI/)

[**Escribe tu propio ejemplo**](https://raulcs3.github.io/Mi-PockeTI/) · [Vídeo de 28 s](https://raulcs3.github.io/Mi-PockeTI/#video) · [Cómo funciona por dentro](https://github.com/raulcs3/Mi-PockeTI#cómo-funciona-por-dentro)

## Lo que me sorprendió al probar los prompts

Le pedí a Qwen que evitara preguntas que el usuario ya había contestado. Con esa y otras instrucciones, el modelo eligió «ninguna de las opciones» en **59 de 75 consultas de soporte** que sí tenían una comprobación útil.

Cambié la forma de explicarle cuándo elegir «ninguna de las opciones». Al repetir la prueba con Qwen 3.5 9B, esa cifra bajó a **8 de 75**. Aun así, el prompt más corto consiguió más aciertos. Dejé publicadas las respuestas para que puedas ver en qué se equivocó cada versión.

[**Compara los tres prompts**](https://raulcs3.github.io/Mi-PockeTI/pruebas.html) · [Repite el experimento en Python](https://github.com/raulcs3/Mi-PockeTI/tree/main/evaluacion/contrastes)

También probé qué guía abre el móvil sin usar IA. Con las mismas [50 llamadas simuladas](https://github.com/raulcs3/Mi-PockeTI/tree/main/evaluacion/rc16), la versión anterior acertó a la primera en 41 y la nueva en 46. Uno de los cuatro fallos fue confundir el espacio de OneDrive con el del ordenador.

Trabajo con **Python, JavaScript, Playwright y Ollama**. Mi PockeTI es un proyecto personal, independiente de Nubentia. Para las pruebas uso casos inventados.
