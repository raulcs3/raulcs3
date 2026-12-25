# Raúl Corral Sánchez

**Tier 1 IT Support Technician at Nubentia**<br>
Applied AI · Prompt Engineering · LLM Evaluation

[Español](https://github.com/raulcs3) · [LinkedIn](https://www.linkedin.com/in/ra%C3%BAl-corral-s%C3%A1nchez-152218161/) · Dos Hermanas, Seville, Spain

I build and test IT support assistants. **When a caller has already given us a clue, how can we avoid asking them to repeat a check?**

[![Mi PockeTI. Three screens from the Android and Windows support assistant](https://raw.githubusercontent.com/raulcs3/Mi-PockeTI/main/capturas/portada-en.png)](https://raulcs3.github.io/Mi-PockeTI/en.html)

[**Try three calls →**](https://raulcs3.github.io/Mi-PockeTI/en.html)　·　[View project](https://github.com/raulcs3/Mi-PockeTI/blob/main/README.en.md)　·　[Compare models](https://raulcs3.github.io/Mi-PockeTI/pruebas.html?lang=en)

**Mi PockeTI** is my personal project, independent of Nubentia. It separates questions for the caller from technical checks. The guides work offline. On Windows, a local model can suggest the next step.

## What I learned from evaluating prompts

> “Regular emails go through. When I attach the plans, it says I’ve exceeded the limit.”

With a short prompt, Qwen 3.5 9B picked the attachment size check. After I added more rules, it declined to help. When I clarified when to abstain, it picked the right check again.

I tested **three prompts and two models on 120 fictional cases**. All 720 decisions are public, including failures, so you can inspect what changed in each case.

[Explore the responses](https://raulcs3.github.io/Mi-PockeTI/pruebas.html?lang=en) · [Read the analysis and reproduce the test in Python](https://github.com/raulcs3/Mi-PockeTI/blob/main/evaluacion/contrastes/README.en.md)

I work with **Python, JavaScript, Playwright and Ollama**. I also explore local agent coordination in [Pixel Agents](https://github.com/raulcs3/pixel-agents) and service request tracking in [ClimaControl](https://raulcs3.github.io/raulcs3/climacontrol/).
