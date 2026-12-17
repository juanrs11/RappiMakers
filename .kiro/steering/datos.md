---
inclusion: always
---

# Qué son los datos (y qué no)

## Forma
CSV anchos: una fila, métrica `synthetic_monitoring_visible_stores`, una columna por timestamp cada **10 segundos** (GMT-0500). Sin ID de tienda, ciudad, vertical ni eventos on/off individuales.

## Interpretación de trabajo
- El valor es un nivel muestreado cada 10 s. **No** es un total de cambios por hora.
- Por el nombre de la métrica se trata como un **índice de tiendas visibles** (disponibilidad).
- Hipótesis fuerte: está agregado en **ventana móvil de 5 min**. En la muestra del 8 feb, desde ~00:01:20 cae ~48.000 cada 10 s en línea recta y llega a ~0 a las 00:06:20, cinco minutos después, que es como se vacía una suma móvil cuando deja de entrar información.
- Por eso la magnitud no se presenta como número de tiendas de Rappi.
- Las etiquetas visibles de la métrica viven en un solo archivo (`src/shared/metric.ts`) para poder cambiarlas en un minuto si Rappi aclara otra cosa.

## Permitido
- Nivel, picos, valles, forma del día, comparación entre días y horas, desviación contra lo típico.
- Variación entre intervalos, rotulada "variación neta". No equivale al número de cambios online/offline.

## Prohibido
- Afirmar cuántas tiendas cambiaron de estado, o hablar de una tienda, ciudad o vertical.
- Contar como incidente un hueco o los ~5 min de vaciado anteriores a un hueco.
- Rellenar huecos con ceros o unir la línea a través de ellos.
- Inventar causas de una anomalía. Una causa se marca como hipótesis.

Si preguntan algo que la muestra no contiene, el chatbot lo dice y sugiere una pregunta que sí puede responder.
