---
name: ui-polish
description: Use when building or improving any user interface for a demo or hackathon, after design-direction has produced docs/DESIGN.md. Covers component states, motion rules, realistic content, projector readability and the final visual checklist. It does not choose the visual identity; design-direction does.
---

La identidad visual (color, tipografía, layout, el WOW como imagen) se define en `design-direction` y vive en `docs/DESIGN.md`. Esta skill asegura que la interfaz sea completa, robusta y legible en la presentación. Si aún no existe `docs/DESIGN.md`, ejecuta primero `design-direction`.

## 1. Tokens
Declara variables CSS en `:root` con los valores de `docs/DESIGN.md`: colores con rol, escala tipográfica, escala de espaciado (4, 8, 12, 16, 24, 32, 48), dos o tres radios con rol y las sombras que realmente uses. Usa solo esas variables.

## 2. Estructura de pantalla
- Marco de aplicación con jerarquía clara, no una sola tarjeta centrada.
- El MOMENTO WOW está visible sin scroll y es el elemento más cuidado.
- Los títulos dicen el valor ("Cada pedido, a tiempo"), no el nombre técnico.
- No metas todo en tarjetas. Usa filas, líneas y espacio cuando bastan.

## 3. Estados de cada componente
- Botones: normal, hover, foco visible, deshabilitado y cargando.
- Listas y paneles: estado **vacío** con texto útil y una acción, estado de **carga** (esqueleto o indicador) y estado de **error** en lenguaje humano con reintento.
- Nada de `alert()`. Usa avisos no bloqueantes o mensajes en línea.
- Formularios: etiqueta visible, validación en línea, un solo botón principal.

## 4. Movimiento con intención
- Transiciones de 150 a 250 ms en respuestas a acciones del usuario.
- Un solo momento orquestado: el WOW. Sin entradas animadas en cada bloque y sin hover que levante todas las tarjetas.
- El texto generado por IA se muestra con streaming o con un indicador de "pensando".
- Respeta `prefers-reduced-motion`.

## 5. Datos y contenido
- Datos de ejemplo con nombres, cantidades y fechas plausibles, en español. Sin "Lorem ipsum", "Tarea 1" ni "Usuario de prueba".
- La UI no reimplementa la lógica del backend. Sin API, usa una captura real del API (fixture) con el mismo shape y márcala como datos de ejemplo; no cambies cifras en silencio.
- Si el resultado viene de IA, muestra de forma discreta de dónde (`source`: modelo, caché o respaldo).
- Fuentes e iconos por npm, nunca por CDN. Iconos en SVG en línea con `currentColor`.

## 6. Proyector
- Se ve bien a 1280x720 y a 1920x1080.
- Texto base de 16 px o más, contraste de 4.5:1 como mínimo para lo importante, sin grises claros ni detalles diminutos.

## 7. Lista final (abre la app y las capturas de `docs/shots/`)
1. El WOW se ve sin scroll y es el foco de la pantalla.
2. Hay un solo botón principal por pantalla.
3. Existen los estados vacío, de carga y de error.
4. No hay `alert()`, ni texto de relleno, ni errores en la consola.
5. Todas las fuentes e iconos funcionan sin internet.
6. Se ve bien a 1280x720.
7. El foco con teclado es visible y los campos tienen etiqueta.
8. Los textos están en español natural y sin faltas.
9. Pasa la prueba del vecino y la revisión anti-genérico de `docs/DESIGN.md`.
10. `?demo=before` y `?demo=after` abren cada estado del WOW directamente.
