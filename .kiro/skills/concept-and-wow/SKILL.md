---
name: concept-and-wow
description: Use right after the requirements are extracted and before any design or code. Generates three distinct product concepts, scores them, defines the WOW MOMENT and the differentiator, and waits for the user to choose.
---

El objetivo no es cumplir el enunciado con lo mínimo, sino elegir una idea que se recuerde. Dedica como máximo el 5-8% del tiempo disponible. Si el reto es muy corto, no más de 2-3 minutos.

## 1. Tres conceptos distintos
Para cada uno escribe, en pocas líneas:
- **Nombre** y una frase que lo describa.
- **Usuario y dolor** concretos.
- **Momento WOW:** el instante de la demo que la gente recordará (un antes/después visible, algo que se ve moverse, un resultado sorprendente en segundos).
- **Imagen del WOW:** qué se dibuja en pantalla en el antes y el después, en la metáfora visual del oficio (no "dos números que cambian").
- **Papel esencial de la IA:** qué hace el modelo que una regla simple no podría hacer. Prueba de la regla: si un `sort`, un `if` o una fórmula da el mismo resultado, la IA no es esencial; rediseña el papel o puntúa 1 en "Uso esencial de la IA". Ten en cuenta si hay clave de LLM (PLAN.md, Entorno).
- **Núcleo:** lo mínimo que debe funcionar para que el WOW tenga sentido.
- **Capa de diferencial:** 2 o 3 mejoras ordenadas por valor sobre esfuerzo, para la fase de diferencial.
- **Riesgo técnico** y esfuerzo estimado (S, M, L) del núcleo y del diferencial.

Los tres conceptos deben diferir en el enfoque, no ser variantes del mismo. Evita los patrones genéricos: chatbot sin más, CRUD con panel, "resumidor" de texto, buscador con filtros.

## 2. Puntuar
Puntúa de 1 a 5 cada concepto. Si el usuario compartió criterios de evaluación, úsalos como criterios y pesos. Si no, usa estos:

| Criterio | Peso |
|---|---|
| Encaje con el enunciado y el usuario | x2 |
| Diferencial y originalidad | x2 |
| Se demuestra en 90 segundos | x1 |
| Factible en el tiempo disponible (núcleo a mitad de tiempo) | x2 |
| Uso esencial de la IA | x1 |

Muestra la tabla con los totales y recomienda un concepto con una razón de una línea. No inventes datos de mercado para justificar la puntuación.

## 3. Detenerse y preguntar
Presenta todo en un máximo de 20 líneas y espera la elección. Si el tiempo es muy corto, ofrece una recomendación principal y una alternativa, no tres análisis extensos. Si responde "elige tú", toma el de mayor puntuación.

## 4. Registrar en PLAN.md
Concepto elegido, MOMENTO WOW, diferencial, núcleo, capa de diferencial (en orden), y qué se recorta primero si falta tiempo.

## Excepción RappiMakers 2026
El concepto ya está fijado en `reto-rappimakers.md` y el chatbot es obligatorio. No ejecutes la comparación de conceptos.
