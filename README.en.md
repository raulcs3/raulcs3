# Raúl Corral Sánchez

**Tier 1 IT Support Technician at Nubentia**<br>
Applied AI for IT support · Prompt engineering · LLM evaluation

[Español](https://github.com/raulcs3) · [LinkedIn](https://www.linkedin.com/in/ra%C3%BAl-corral-s%C3%A1nchez-152218161/) · Dos Hermanas, Seville, Spain

> “I can open the quote in the shared folder, but I get access denied when I save it.”

The caller has already told me they can get in. Why ask them to check again? I’d rather find out whether they’re having trouble with one file or with everything in the folder.

That’s why I started **[Mi PockeTI](https://github.com/raulcs3/Mi-PockeTI/blob/main/README.en.md)**. I wanted something I could reach for on my phone when a caller describes an issue I’ve never seen before.

[![Mi PockeTI on mobile. Guided checks, case history and tools.](https://raw.githubusercontent.com/raulcs3/Mi-PockeTI/main/capturas/portada-en.png)](https://raulcs3.github.io/Mi-PockeTI/en.html)

[**Describe a support issue**](https://raulcs3.github.io/Mi-PockeTI/en.html) · [Watch the 28-second walkthrough](https://raulcs3.github.io/Mi-PockeTI/en.html#video) · [How it works](https://github.com/raulcs3/Mi-PockeTI/blob/main/README.en.md#how-it-works)

## What surprised me about the prompts

I asked Qwen to skip checks the caller had already answered. After I added that and a few other instructions, I ran into a different problem. The model skipped **59 of 75 valid support questions**.

I changed how I described the “none of the above” option. When I ran the same cases again with Qwen 3.5 9B, it skipped **8 of 75**. The shortest prompt still got more answers right. I published the individual decisions so you can see where each prompt went wrong.

[**Compare all three prompts**](https://raulcs3.github.io/Mi-PockeTI/pruebas.html?lang=en) · [Reproduce the experiment in Python](https://github.com/raulcs3/Mi-PockeTI/blob/main/evaluacion/contrastes/README.en.md)

I also tested how the phone picks a guide without AI. On the same [50 simulated calls](https://github.com/raulcs3/Mi-PockeTI/blob/main/evaluacion/rc16/README.en.md), the previous version picked the expected guide 41 times and the new one 46. One miss confused OneDrive storage with local disk space.

I work with **Python, JavaScript, Playwright and Ollama**. Mi PockeTI is a personal project, independent of Nubentia. I use fictional cases for testing.
