---
name: challenge-kickoff
description: Use at the start of a timed challenge. Extracts requirements and deliverables, clarifies the actual variable duration, creates an adaptive time budget and a concise execution plan.
---

# Inicio del reto

Trabaja rápido. El objetivo del kickoff es eliminar incertidumbre y empezar a construir, no producir documentación extensa.

## 1. Tiempo real (obligatorio)
- Lee el prompt completo buscando duración de desarrollo, hora de inicio, deadline, hitos, duración de presentación y hora/formato de entrega.
- La duración es variable. Nunca asumas 120 minutos ni uses un presupuesto fijo.
- Si falta el tiempo disponible o el deadline no se puede deducir, pregunta al usuario antes de planificar.
- Separa tiempo de desarrollo, entrega y presentación. No cuentes la presentación como tiempo de construcción salvo que el prompt lo indique.
- Si hay hora límite absoluta, registra zona horaria y confirma la hora local con el usuario si es ambigua.
- Define INICIO, DURACIÓN, DEADLINE y tiempo restante. Usa Get-Date solo cuando el reloj real sea relevante.

## 2. Requisitos y entregables
- Extrae requisitos explícitos como R1, R2... conservando el sentido del enunciado.
- Registra criterios de evaluación, formato de entrega, repositorio, video, diapositivas, demo y restricciones obligatorias/prohibidas.
- Identifica datasets, APIs, credenciales y recursos provistos.
- Inspecciona archivos/datasets solo lo necesario para entender formato y viabilidad; no gastes más del 10% del tiempo disponible en exploración.

## 3. Preguntas
Haz como máximo tres preguntas en un único mensaje y solo si bloquean el diseño. No preguntes algo que ya está en el prompt. Prioriza:
1. Duración/deadline real, si falta.
2. Proveedor y disponibilidad de credenciales si una función de IA lo necesita.
3. Criterios y formato de entrega, si no aparecen.

Lista el resto como supuestos explícitos.

## 4. Presupuesto adaptativo
No uses porcentajes rígidos. Como punto de partida, ajusta según el tiempo y el reto:
- Kickoff y elección: normalmente 5-15%.
- Arquitectura/diseño: normalmente 5-15%.
- Construcción del flujo principal: normalmente 40-60%.
- Integración y verificación: normalmente 10-20%.
- Diferenciador/pulido: normalmente 5-15%.
- Entrega/pitch: reserva al menos 10% o 10 minutos si es viable; respeta el mínimo del evento.

Para retos muy cortos, fusiona fases y prioriza un único flujo end-to-end. Para retos largos, aumenta pruebas, robustez y profundidad. Si los mínimos no caben, dilo y recorta alcance; no finjas que todo cabe.

Define hitos según el tiempo real:
- CORE-DONE: el flujo principal funciona end-to-end.
- FEATURE FREEZE: deja de añadir funciones y pasa a integración/validación/entrega.
- FINAL HANDOFF: margen previo al deadline para entregar.

Si el tiempo cambia, recalcula usando solo el tiempo restante.

## 5. Archivos mínimos
Crea PLAN.md, docs/BACKLOG.md y docs/DECISIONS.md. Mantén PLAN.md conciso y útil:

- Inicio, duración, deadline, presentación y hitos.
- Estado actual y siguiente paso exacto.
- Criterios, entregables, recursos y restricciones.
- Concepto, usuario, problema, flujo principal y WOW (solo si aporta).
- Tabla R# -> estado -> evidencia.
- Entorno y supuestos.
- Orden de recortes por valor/coste.
- Cómo ejecutar y verificar.

No crees documentación larga antes de que exista un flujo funcional.

## RappiMakers 2026
La exploración de datos no se hace a mano: se ejecuta la skill `data-pipeline` y se lee solo `quality.json`.
