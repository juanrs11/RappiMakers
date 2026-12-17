---
name: debug-protocol
description: Use whenever something fails - a bug, an error, a wrong number, a failing check, a blank screen, a demo glitch, or when the AI silently falls back. Gives the reproduce-isolate-fix-verify loop, the bug brief format, the escalation ladder for core-flow bugs and the Windows commands to run servers with logs and probe the API.
---

# Protocolo de depuración

Un bug se resuelve con evidencia, no con intuición. Sigue el ciclo en orden; cada paso tiene una salida concreta.

## Brief de bug (lo que el orchestrator entrega al agente)
- Pasos para reproducir (comando, URL o `?demo=...`).
- Esperado y obtenido.
- Evidencia: línea de `.run/server.log`, error del navegador, captura.
- Capa sospechosa: UI, API, IA, datos o entorno.
- Qué prueba de regresión añadir.
Si falta evidencia, pídela antes de tocar código. Al usuario: una captura, la consola del navegador (F12) y la hora aproximada del fallo.

## Ciclo
1. **Reproducir.** Consigue el fallo con un comando o una URL exacta. Si no se reproduce, no se arregla: busca qué cambia entre un intento y otro (datos, orden de pasos, `.env`, caché, hora).
2. **Aislar la capa**, de afuera hacia adentro y de lo barato a lo caro:
   - `GET /api/health`: modo de IA, clave presente, último error y si los datos cargaron.
   - `.run/server.log`: qué registró el servidor al fallar (incluye los errores del navegador, que llegan por `/api/client-error`).
   - Llamar al API directamente con `Invoke-RestMethod`: si responde bien, el bug está en la UI; si responde mal, está en API, IA o datos.
   - `?demo=before` y `?demo=after`: ¿falla con los datos de ejemplo o solo con datos nuevos?
   - IA: mira `source` y `fallbackReason`. Una caída silenciosa al respaldo con clave presente es un bug.
3. **Hipótesis.** Escribe de una a tres, ordenadas por lo barato que es comprobarlas. Compruébalas con sondas (un log, una petición, un `git diff`), no con cambios de código.
4. **Arreglo mínimo** en la capa dueña y sobre la causa raíz. Prohibido: tragar la excepción, devolver a mano el valor esperado, editar los datos de ejemplo para que pase, o cambiar de capa para esquivar el problema.
5. **Regresión.** Añade el caso que habría detectado el bug: una prueba en el smoke test, un caso en `ai:eval` o una captura base nueva.
6. **Verificar.** Repite el paso 1 y ejecuta `npm run check`. Si pasa, commit `fix: <qué>`, y si el bug enseña algo, una línea en `docs/DECISIONS.md`.
7. **Anotar.** Lo que quedó sin arreglar va a `docs/BACKLOG.md` como bug conocido, con cómo evitarlo en la demo.

## Escalera para bugs del flujo central
Un bug del flujo central nunca se resuelve recortando alcance.
- **10 minutos sin hipótesis confirmada:** cambia de enfoque. Compara con el último punto bueno (`git diff core-ok`, o la etiqueta del sprint; con `git stash` y `git switch --detach <etiqueta>` comprueba si allí funciona). Reduce el fallo a un caso mínimo. Pide al usuario la evidencia que falta.
- **20 minutos:** vuelve al último punto bueno de ese módulo (`git revert` del commit sospechoso, o `git restore --source <etiqueta> -- <archivo>`), cuéntale al usuario las opciones con su coste y decidan juntos.
- Los problemas fuera del flujo central siguen la regla de 5 minutos: se recortan según el `Orden de recortes` de PLAN.md.

## Servidor con logs (PowerShell)
```powershell
New-Item -ItemType Directory -Force .run | Out-Null
$p = Start-Process node -ArgumentList "--env-file-if-exists=.env","server.js" -PassThru -WindowStyle Hidden -RedirectStandardOutput .run\server.log -RedirectStandardError .run\server.err
$p.Id | Out-File .run\server.pid
Start-Sleep 2
Invoke-RestMethod http://localhost:3000/api/health
Get-Content .run\server.log -Tail 40
Stop-Process -Id (Get-Content .run\server.pid)
```
Si el servidor no arranca, lee `.run\server.err`. Detén siempre el proceso al terminar.

## Problemas típicos en Windows
- **`EADDRINUSE`:** quedó un servidor anterior. `Get-NetTCPConnection -LocalPort 3000 -State Listen` y `Stop-Process -Id <OwningProcess>`.
- **`npm.ps1 cannot be loaded`:** usa `npm.cmd`, o `Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass`.
- **Pantalla en blanco:** Edge headless con `--dump-dom` imprime lo que se pintó. Si falta contenido, el error de JavaScript debería estar en `.run\server.log` gracias a `/api/client-error`.
- **Funciona en un computador y en otro no:** clona a una carpeta nueva, `npm ci` y arranca sin `.env`. Casi siempre es una variable de entorno, un puerto o un archivo no versionado.
- **Los cambios no se ven:** caché del navegador (Ctrl + F5) o un servidor viejo todavía corriendo.
