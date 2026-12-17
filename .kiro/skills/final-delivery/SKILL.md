---
name: final-delivery
description: Use during the final delivery buffer. Verifies the actual required artifacts, core flow, startup instructions, honest limitations and handoff without exceeding the challenge deadline.
---

# Entrega final adaptada al tiempo

Respeta el deadline real de PLAN.md. No asumas una duración fija. No añadas funciones durante esta fase.

## Orden de prioridad
1. Entregables obligatorios del enunciado (formulario, repositorio, video, slides, archivo o demo).
2. Arranque reproducible y flujo principal.
3. Requisitos críticos con evidencia.
4. Plan B de demo.
5. Pulido no esencial.

## Verificación proporcional
- Ejecuta el comando de verificación disponible y el flujo principal.
- Sigue el README literalmente para instalación y arranque; corrige instrucciones que no funcionen.
- Comprueba .gitignore y que no haya claves en los archivos que vas a entregar.
- Si usa IA, identifica qué camino se probó (modelo/cache/fallback) y ajusta el pitch para no exagerar.
- Para cada requisito R#, registra evidencia o marca NOT VERIFIED.
- Haz una revisión del reviewer si hay tiempo; si no, realiza una comprobación manual de los riesgos críticos.

## Git y limpieza
- Conserva los cambios del usuario. No uses reset --hard, force push ni comandos destructivos.
- Haz un checkpoint/commit si Git está configurado y el flujo de verificación pasa.
- No borres carpetas ni procesos que no hayas creado.
- No hagas un clean clone, prueba offline exhaustiva o grabación de video si el tiempo restante no lo permite o no es requisito.

## Pitch y plan B
- Crea o actualiza PITCH.md según la duración real de presentación indicada por el evento.
- Describe solo funcionalidades que funcionan. Marca estimaciones y supuestos.
- Prepara un plan B simple: datos de ejemplo, capturas o video si son necesarios y factibles.
- No inventes métricas, usuarios, clientes ni resultados.

## Entrega al usuario
Resume en no más de 15 líneas: qué funciona, cómo ejecutarlo, entregables listos, limitaciones y cualquier requisito no verificado. Detente antes del deadline.

## Entregables de RappiMakers 2026
- URL pública verificada en ventana privada (skill `deploy`).
- Repo de GitHub accesible para los evaluadores, con README.
- Presentación de herramientas de AI: cuáles, cómo y por qué (sale de `docs/AI-USAGE.md`).
- Borrador del correo para andrey.vargas@rappi.com y lorena.alvarado@rappi.com, subject `AI Interns Prueba`, con los tres links. Lo envía el usuario.
