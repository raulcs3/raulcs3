# Raúl Corral Sánchez

**Técnico de soporte informático N1 en Nubentia**<br>
IA aplicada al soporte · Prompt engineering · Evaluación de modelos de lenguaje

[English](https://github.com/raulcs3/raulcs3/blob/main/README.en.md) · [LinkedIn](https://www.linkedin.com/in/ra%C3%BAl-corral-s%C3%A1nchez-152218161/) · Dos Hermanas, Sevilla

> «La carpeta abre, pero no me deja guardar».

Si ya me han dicho que la carpeta abre, ¿para qué voy a preguntar otra vez si pueden entrar? Prefiero empezar por algo que sí me ayude a acotar el problema. ¿Les pasa con todos los archivos o solo con uno?

Esa es la idea de **[Mi PockeTI](https://github.com/raulcs3/Mi-PockeTI)**. Quería tener a mano, en el móvil, una guía para cuando me llamen por una avería que nunca haya visto.

[![Mi PockeTI en el móvil. Diagnóstico de una llamada, historial de incidencias y herramientas.](https://raw.githubusercontent.com/raulcs3/Mi-PockeTI/main/capturas/portada.png)](https://raulcs3.github.io/Mi-PockeTI/)

[**Prueba una llamada**](https://raulcs3.github.io/Mi-PockeTI/) · [Vídeo de 28 s](https://raulcs3.github.io/Mi-PockeTI/#video) · [Cómo funciona](https://github.com/raulcs3/Mi-PockeTI#cómo-funciona-por-dentro)

## Lo que me sorprendió al probar los prompts

Le pedí a Qwen que evitara preguntas que el usuario ya había contestado. Al añadir esa y otras instrucciones, me encontré con otro problema. El modelo dejó sin respuesta **59 de 75 consultas de soporte**.

Cambié la forma de explicarle cuándo elegir «ninguna de las opciones». Al repetir la prueba con Qwen 3.5 9B, esa cifra bajó a **8 de 75**. Aun así, el prompt más corto consiguió más aciertos. Dejé publicadas las respuestas para que puedas ver en qué se equivocó cada versión.

[**Compara los tres prompts**](https://raulcs3.github.io/Mi-PockeTI/pruebas.html) · [Repite el experimento en Python](https://github.com/raulcs3/Mi-PockeTI/tree/main/evaluacion/contrastes)

Trabajo con **Python, JavaScript, Playwright y Ollama**. Mi PockeTI es un proyecto personal, independiente de Nubentia. Para las pruebas uso casos inventados.
