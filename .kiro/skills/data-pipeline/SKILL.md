---
name: data-pipeline
description: Use first thing in the RappiMakers challenge to consolidate the wide one-row CSV exports into clean time series, detect gaps and produce the quality report that dashboard and chatbot read.
---

# Pipeline de datos

1. Los CSV van en `data/raw/` (se admiten subcarpetas).
2. Ejecuta: `node .kiro/skills/data-pipeline/build-data.mjs data/raw data/processed`
3. Lee solo `data/processed/quality.json`. **Nunca abras los CSV crudos en el contexto**: tienen cientos de columnas.

## Salidas
- `series-10s.json`, `series-1m.json`, `series-5m.json`, `series-1h.json`: `[[epochMs, valor], ...]`. En las agregadas el valor es el promedio del intervalo.
- `quality.json`: archivos leídos, puntos únicos, conflictos, rango, huecos.

## Verificar antes de seguir (2 minutos)
- `conflicts` debe ser 0 o explicarse.
- Revisa `gaps` contra la hipótesis de ventana móvil: si antes de cada hueco hay ~5 min de caída lineal hacia 0, queda confirmada; anótalo en DECISIONS. Esos tramos se excluyen de anomalías, mínimos y promedios.
- Las horas se muestran en `America/Bogota`, sin depender de la zona del navegador o del servidor.

## Herramientas del chatbot sobre estas series (en `src/shared/`)
`valor_en(fecha_hora)`, `pico_del_dia(fecha)`, `comparar_dias(a, b)`, `perfil_tipico(dia_semana)`, `detectar_anomalias(rango)`, `cobertura(rango)`.
El modelo elige herramienta y redacta; los números salen siempre de la función.
