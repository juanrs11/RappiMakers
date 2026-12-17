---
name: design-direction
description: Use BEFORE writing any UI code (HTML, CSS, React) and again for each critique pass. Produces docs/DESIGN.md - a visual plan grounded in the product's subject matter, with the WOW MOMENT drawn as a picture, a token system, a wireframe, and a check against generic "AI-looking" defaults. Also holds the headless-screenshot commands used to critique the UI.
---

El objetivo es una interfaz que nadie confunda con otra. La distinción sale del tema del producto, no de efectos. Sigue los pasos en orden y no escribas CSS hasta terminar el paso 4.

Si `docs/DESIGN.md` aún no tiene una dirección elegida, ejecuta primero `creative-direction` y parte de ella.

## 1. Ancla en el tema (3 líneas)
- **Sujeto:** quién usa esto, dónde, con qué pantalla y bajo qué presión (una cocina en hora pico no es una oficina).
- **Trabajo de la pantalla:** qué decisión o acción debe resolver en segundos.
- **Vocabulario visual de ese mundo:** objetos, materiales, instrumentos y jerga del oficio (comanda, pase, reloj, ruta, libro contable, historia clínica...). De ahí salen la forma, el color y el texto.
Si el enunciado nombra una empresa, toma su tono, no sus logos.

## 2. Dibuja el MOMENTO WOW (la imagen del antes y el después)
El WOW no puede ser "dos números que cambian". Pregunta: *¿cómo lo dibujaría en una pizarra alguien del oficio?* Esa imagen es el protagonista:
- Ocupa al menos la mitad de la primera pantalla, sin scroll.
- Las cifras son secundarias: explican la imagen, no la reemplazan.
- El antes y el después se ven en la misma imagen (lo que se mueve, se acorta, cambia de color o se resuelve).
- Pide al architect los datos que esa imagen necesita. Si el API no los trae, avisa al orchestrator.
Ejemplo de razonamiento (no lo copies): para una cola de cocina, la imagen nativa es una línea de tiempo de comandas con la marca de la hora prometida; el retraso es el tramo que pasa de la marca y el reorden se ve como las comandas deslizándose. Una cuadrícula de tarjetas iguales no dice nada del oficio.

## 3. Plan compacto en `docs/DESIGN.md` (máximo 1 página)
- **Color:** 4 a 6 valores hex con nombre y rol. Decide claro u oscuro por el contexto de uso, no por reflejo (en un proyector, un fondo claro con contraste alto suele leerse mejor).
- **Tipografía:** una o dos familias con roles claros. Elige con intención; instala con npm (`@fontsource/...`) y verifica con `npm view` que el paquete existe. Candidatos con carácter: Fraunces, Instrument Serif, DM Serif Display, Bricolage Grotesque, Schibsted Grotesk, Familjen Grotesk, Archivo (con ejes de ancho), Barlow Condensed, IBM Plex Sans/Mono, JetBrains Mono. Evita Inter, Roboto, Poppins y `system-ui` como única familia. Define una escala tipográfica (tamaños y pesos), no valores sueltos.
- **Layout:** el concepto en una frase, un boceto ASCII a 1280x720 y la alineación (izquierda, centro, justificado) con su razón.
- **Principios:** tres reglas propias de este diseño (por ejemplo "todo lo que se mueve es información").
- **Dónde gasto la audacia:** un solo elemento memorable (el WOW). Todo lo demás, quieto y disciplinado.

## 4. Revisión anti-genérico (obligatoria antes del código)
Para cada ítem, responde si lo usas y por qué es una decisión de este caso y no un valor por defecto. Si no puedes justificarlo, cámbialo y escribe en DESIGN.md una línea "Cambié: ...".
- Fondo azul marino o casi negro con un único acento brillante (coral, verde ácido, vermellón). Lo contrario por reflejo (crema + serif + terracota) también es un tell.
- Cuadrícula de tarjetas idénticas con el mismo radio, el mismo degradado y la misma sombra; degradados como decoración; resplandores (glow) en sombras.
- Una sola familia por defecto (Inter o similar).
- Etiquetas en MAYÚSCULAS con interletraje, una "etiqueta pequeña" sobre cada título, textos unidos con "·", flechas "→" en botones, "PALABRA — fragmento".
- Un icono al lado de cada etiqueta; logo en un cuadrado con degradado.
- Un título técnico ("Cola de pedidos") donde debería ir el valor.
- Entrada fade + slide en cada sección y hover que levanta cada tarjeta.
- Una cifra enorme con un delta verde como único héroe.
**Prueba del vecino:** si al cambiar el nombre del producto la pantalla serviría igual para otro caso, no está anclada en el tema. Reescribe el paso 1 y 2.

## 5. Construcción
- Tokens en `:root` (color, escala tipográfica, espaciado). Usa dos o tres radios con rol, no uno para todo. Crea jerarquía con tamaño, peso y espacio antes que con cajas: no todo va en tarjeta.
- Iconos solo si aportan información. Usa SVG en línea con `currentColor`; no uses `<img>` con filtros para teñirlos. Para el WOW, dibuja SVG propio.
- Movimiento: un solo momento orquestado (el WOW). Lo demás responde a acciones y muestra qué cambió (FLIP, estelas, deltas). Sin animación de entrada en cada bloque. Respeta `prefers-reduced-motion`.
- Texto: mayúscula solo en la primera palabra (sentence case), verbos claros en los botones ("Reordenar la cola", no "Enviar"), la misma palabra en botón y aviso, títulos que dicen el valor, errores que explican qué pasó y cómo seguir, sin disculpas ni relleno.

## 6. Crítica con capturas (después de cada tramo y antes de reportar)
La app debe abrir directo en los dos estados del WOW con `?demo=before` y `?demo=after` (ejecuta las mismas acciones que el usuario). Desde la raíz del proyecto, con un solo comando:
```powershell
node .kiro/skills/design-direction/shots.mjs http://localhost:3000 server/index.js
```
El segundo argumento es opcional: el archivo que arranca el servidor (omítelo si ya está corriendo). El script guarda `docs/shots/before.png` y `after.png`.
Ajusta el puerto si cambia. Si no existe Edge, usa Chrome. Abre las imágenes y escribe 3 defectos concretos (jerarquía, contraste, ruido, el WOW poco protagonista). Arregla los dos principales. Luego aplica la regla de Chanel: quita un elemento decorativo. Si no puedes ver imágenes, dilo al orchestrator para que el usuario pegue la captura en el chat.
