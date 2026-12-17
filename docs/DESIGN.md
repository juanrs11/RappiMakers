# DESIGN — Pulso

## 1. Ancla
- **Sujeto:** operaciones y tech de Rappi revisando disponibilidad histórica en monitor de escritorio, buscando cuándo la red "respira" distinto a lo normal.
- **Trabajo de la pantalla:** ver en segundos la forma del día, dónde cae la disponibilidad y preguntar al copiloto que mueve la vista a esa franja.
- **Vocabulario visual:** monitoreo, pulso/latido, banda de normalidad, huecos como cortes de señal (flatline), reloj en hora Bogotá. Métrica = índice de tiendas visibles (ventana móvil 5 min), nunca "nº de tiendas".

## 2. MOMENTO WOW
El héroe es **el pulso del día**: una traza continua tipo monitor que ocupa la mitad superior. La línea sube con la mañana, se mantiene y cae de noche. Los **huecos son cortes reales** (la línea se interrumpe, no se une). Cuando el copiloto responde, el dashboard **se mueve**: filtra al rango citado y lo resalta con un pulso. Antes: día completo. Después: franja citada resaltada con su cifra anclada al punto.

## 3. Plan
**Color** (oscuro, contexto de monitoreo/sala de control, lectura prolongada sin fatiga):
- `--bg: #0E1116` fondo sala de control
- `--surface: #151A21` paneles
- `--line: #2A323D` rejilla/bordes
- `--ink: #E8EDF2` texto principal
- `--muted: #8A96A3` texto secundario
- `--pulse: #15C26B` el latido (verde señal, disponibilidad sana)
- `--alert: #FF6B4A` caídas/fuera de banda
- `--gap: #3A4150` tramos sin señal (huecos)

**Tipografía** (npm, sin CDN):
- Display/números: `Space Grotesk` (carácter técnico, buena lectura de cifras grandes).
- Mono para evidencia/timestamps: `IBM Plex Mono`.
Escala: 48/32/20/15/13 px. Pesos 400/500/700.

**Layout** (1280×720, alineación izquierda — lectura de datos occidental):
```
┌───────────────────────────────────────────────┬───────────────┐
│  Pulso · índice de tiendas visibles   [fechas] │  Copiloto     │
│  ┌─────────── EL PULSO DEL DÍA ──────────────┐ │  ───────────  │
│  │  ╱╲      banda normalidad   ╱╲            │ │  mensajes...  │
│  │ ╱  ╲___╱            ┆hueco┆  ╲___         │ │  [fuente]     │
│  └───────────────────────────────────────────┘ │  [evidencia]  │
│  [pico] [promedio] [hora pico] [cobertura]      │  ───────────  │
│  banda guardia / heatmap (P1)                   │  input + send │
└───────────────────────────────────────────────┴───────────────┘
```

**Principios propios:**
1. Todo lo que se mueve es información (el copiloto mueve la vista, no decora).
2. Un hueco se dibuja como corte, jamás se interpola.
3. Cada cifra dice de dónde salió (fuente + evidencia).

**Audacia:** solo el pulso del día. El resto, quieto y disciplinado.

## 4. Anti-genérico
- Fondo oscuro con un acento: **justificado** — es una vista de monitoreo/sala de control de lectura prolongada, no estética por reflejo. Acento no es un coral de moda suelto: verde=señal sana, naranja=caída, gris=sin señal, cada color tiene rol semántico.
- Nada de tarjetas idénticas con glow: KPIs son cifras sobre línea base, no cajas con sombra.
- Sin Inter: Space Grotesk + IBM Plex Mono.
- Sin MAYÚSCULAS con interletraje decorativo ni "etiqueta pequeña" ornamental; las etiquetas pequeñas que haya nombran rol de dato.
- Títulos que dicen el valor, no el nombre técnico.
- Movimiento solo en respuesta a acción (filtro del copiloto), respeta reduced-motion.

## 5. Estados
Carga: línea esqueleto latiendo tenue. Vacío: "No hay datos en este rango". Error chat: "No pude responder; muestra el motivo y sugiere una pregunta que sí puedo responder".
