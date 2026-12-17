---
name: pitch-and-demo
description: Use in the delivery phase of a challenge that ends with a presentation or live demo. Creates PITCH.md with a 3-5 minute pitch outline built around the WOW MOMENT, an exact demo script, a backup plan if the network or the app fails, and likely jury questions.
---

El usuario es quien presenta, así que `PITCH.md` debe poder leerse en voz alta. Escríbelo en español, con frases cortas. Crea un borrador en NÚCLEO LISTO (una línea, guion por bloques y guion de demo) y complétalo en la entrega; no lo dejes para el final.

## Reglas
- Nunca inventes cifras, estadísticas ni nombres de clientes. Todo número que no venga del enunciado o de algo que se midió se marca como "estimación" o "supuesto".
- Describe solo lo que la app hace hoy. Lo que falta va en "Siguientes pasos", no en la demo.
- Si el tiempo de presentación es otro, escala los segundos de la tabla.
- La demo gira alrededor del MOMENTO WOW de PLAN.md: llega a él pronto y dale tiempo.

## Estructura de `PITCH.md`

1. **Una línea.** "<Producto> ayuda a <usuario> a <resultado> sin <fricción actual>."
2. **Guion por bloques** (referencia para 4 minutos):

| Bloque | Tiempo | Contenido |
|---|---|---|
| Problema y usuario | 30 s | Un caso concreto y reconocible, no una estadística. |
| Solución y diferencial | 30 s | Tres ideas en lenguaje de usuario y qué lo hace distinto. |
| Demo en vivo | 90 s | El flujo principal con el MOMENTO WOW, con los pasos exactos de abajo. |
| Cómo usamos IA | 30 s | Qué hace el modelo, qué pasa si falla (caché y respaldo) y qué límites tiene. Di solo lo que `source` demuestra: si la demo corre en respaldo, dilo. |
| Impacto | 30 s | La métrica de PLAN.md y cómo se mediría. Marcada como estimación. |
| Siguientes pasos | 30 s | Qué se haría con más tiempo, incluidas las limitaciones honestas. |

3. **Guion de demo.** Cinco pasos numerados con los datos de ejemplo exactos que se escriben o se pulsan, y el resultado esperado en pantalla. La app arranca con datos de ejemplo precargados para que funcione en 30 segundos.
4. **Plan B.** Si falla la red o la clave del modelo:
   - El modo fallback de la app sigue demostrando el flujo.
   - Genera capturas del flujo principal con Edge headless (comandos en la skill `design-direction`, paso 6) usando `?demo=before` y `?demo=after`, y guárdalas en `docs/demo/`. Pide además al usuario 2 o 3 capturas manuales (Win + Mayús + S) del flujo real como respaldo.
   - Indica al usuario que arranque el servidor y abra la app antes de empezar a presentar.
5. **Preguntas probables del jurado.** Escribe 5 con una respuesta corta cada una. Incluye siempre: por qué este usuario y no otro, qué hace la IA que no haría una regla simple, qué pasa si el modelo se equivoca, cómo escalaría, y qué harían con una semana más.
6. **Reparto de roles**, solo si se presenta en grupo. Se asume que presenta una persona.

Al terminar, pide al usuario que lea el pitch en voz alta una vez y cronometre. Ajusta si se pasa del tiempo.

## Versiones del pitch según el tiempo
Prepara tres cortes en `PITCH.md`: 60 segundos (una línea, el WOW y el impacto), 3 minutos (la tabla sin extender los siguientes pasos) y 5 minutos (completa). Si recortan el tiempo en el último momento, se usa el corte que corresponde, sin improvisar.

## Si el evento exige diapositivas
Añade a `PITCH.md` una sección diapositiva por diapositiva (título, una idea y qué se muestra), lista para pegar en PowerPoint o Google Slides.

## Video de respaldo
Pide al usuario que grabe un video de 60 a 90 segundos del flujo completo con el guion exacto (Win + G abre la barra de juegos y permite grabar; también sirve Clipchamp) y lo guarde en `docs/demo/`. Que lo haga cuando el núcleo esté estable, no al final. Si el evento exige un video de entrega, es el mismo, con voz.

## Día de la demo (lista para el usuario, copiada en `PITCH.md`)
1. Ejecutar `npm run check` y abrir `GET /api/health` (modo de IA y datos de ejemplo cargados).
2. Pulsar `Reiniciar demo` y dejar la app en el estado inicial del guion.
3. Probar el flujo con internet y en modo avión: debe funcionar en los dos casos.
4. Cerrar otras aplicaciones, activar Asistente de concentración, cargador conectado, navegador en pantalla completa (F11), zoom al 100% y la resolución del proyector.
5. Si se presenta desde otro computador: `git clone`, `npm ci` y `npm start`, y probarlo allí antes de subir al escenario.
6. Dejar abiertos: la app, `docs/demo/` con las capturas y el video de respaldo.

## Si la demo falla en vivo
Una frase para ganar tiempo ("Vamos con el respaldo, que muestra el mismo flujo"), pasar al video o a `?demo=after` en menos de 5 segundos y seguir hablando del impacto. Nunca se depura frente al jurado.

## Si el jurado prueba la app
El reviewer ya probó entradas vacías, muy largas, caracteres especiales y doble clic, y `Reiniciar demo` restaura el estado inicial. Indica al usuario qué flujos son seguros para invitar a probar y cuáles conviene evitar.

## RappiMakers 2026
Se presenta a un equipo de tech. El hilo es: qué eran realmente los datos y cómo se descubrió, qué se construyó, qué herramientas de AI se usaron y por qué, qué se descartó. Usa `docs/EXPLAIN.md` para las preguntas probables. La prueba en modo avión no aplica.
