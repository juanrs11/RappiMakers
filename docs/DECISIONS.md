# Decisiones

## D1 — Interpretación de los datos (aprobada por usuario)
`synthetic_monitoring_visible_stores` = índice de tiendas visibles, acumulado en **ventana móvil de 5 min**. NO es conteo de cambios online/offline ni número de tiendas de Rappi. Las etiquetas visibles viven en `src/shared/metric.ts` para poder ajustarlas en 1 min.

## D2 — Hipótesis ventana móvil: VALIDADA con los 201 archivos
En `quality.json`, los huecos nocturnos grandes (~365 min, de ~00:06 a ~06:11) vienen precedidos de un `valueBefore` muy bajo (0, 361, 1382, 2763, 5186): la suma móvil se vacía hacia ~0 en los ~5 min previos al corte, justo como se vacía una ventana móvil cuando deja de entrar información. Consecuencia operativa: los ~5 min de vaciado anteriores a cada hueco **se excluyen** de mínimos, promedios y detección de anomalías. Los huecos no se rellenan con ceros ni se unen con la línea.

## D3 — Sin API key hoy
Se implementa y prueba todo con el **respaldo por reglas**, usando exactamente las mismas herramientas deterministas de `src/shared/`. El modelo (Gemini, cuando haya key) solo elige herramienta y redacta; nunca calcula. Capa de proveedor intercambiable en `src/ai/`. Al modelo solo se le envían la pregunta y los resultados agregados de las tools.

## D4 — Tiempo reescalado
Entrega 12:00, inicio real 10:48 → ~72 min. Se colapsan fases; núcleo P0 end-to-end primero.

## D5 — No abrir CSV crudos en contexto
Solo se lee `data/processed/quality.json` y las series agregadas vía scripts. Los CSV tienen cientos de columnas.
