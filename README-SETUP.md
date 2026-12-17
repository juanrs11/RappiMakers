# Kiro Hackathon Setup — v6 RappiMakers 2026

## Novedades v6
- Steering nuevos: `reto-rappimakers.md` (entregables, concepto, tiempos, propiedad) y `datos.md` (qué se puede afirmar).
- Skills nuevas: `data-pipeline` (con `build-data.mjs`, sin dependencias) y `deploy`.
- fullstack puede escribir `vercel.json`, `tsconfig*.json` y `.env.example`.
- Regla `ask` para comandos de Vercel. Compruébala en tu Kiro: en la v5 `npx *` estaba en allow, y hay que confirmar que `ask` tiene precedencia.
- `CHALLENGE-TEMPLATE.md` es el prompt inicial listo para pegar.

---
# Base: v5 Creative Direction

## Qué contiene
- 6 agentes: orchestrator, architect, designer, fullstack, ai-engineer y reviewer.
- 9 skills (nueva: `creative-direction`); kickoff, selección de concepto, reentrada y entrega adaptadas a duración variable.
- Steering compartido con reglas de seguridad, propiedad de archivos y trabajo dentro del workspace.
- Permisos V3 explícitos. El Orchestrator puede delegar a los cinco especialistas; los especialistas tienen carpetas de escritura delimitadas.

## Instalación
1. Haz una copia de tu configuración actual `.kiro/`.
2. Extrae el contenido de este ZIP en la raíz del proyecto (la carpeta que contiene `.kiro/`).
3. Si Windows pregunta si quieres combinar/reemplazar archivos, confirma solo después de haber respaldado tu versión anterior.
4. Desde la raíz del proyecto valida cada agente:

```powershell
kiro-cli agent validate --path .kiro/agents/orchestrator.json
kiro-cli agent validate --path .kiro/agents/architect.json
kiro-cli agent validate --path .kiro/agents/designer.json
kiro-cli agent validate --path .kiro/agents/fullstack.json
kiro-cli agent validate --path .kiro/agents/ai-engineer.json
kiro-cli agent validate --path .kiro/agents/reviewer.json
```

5. Lista los agentes:

```powershell
kiro-cli agent list
```

6. Inicia una sesión desde la raíz del proyecto y selecciona `orchestrator`.

## Permisos
Los permisos de shell permiten una lista de comandos habituales de desarrollo; operaciones no incluidas pueden pedir aprobación. No se recomienda `trust-all` como configuración permanente. Si necesitas menos interrupciones, usa la política interactiva `Approve for me` en Kiro CLI. No desactives protecciones ni amplíes permisos globales solo para evitar una aprobación.

Las reglas de shell y los patrones de escritura deben validarse en tu instalación concreta. Si `agent validate` rechaza un patrón, no elimines la validación ni uses `*` como solución automática: comparte el error para ajustar el patrón.

## MCP
`includeMcpJson` está desactivado por defecto en todos los agentes para evitar que servidores MCP no revisados queden disponibles automáticamente. Actívalo solo si ya configuraste y probaste un servidor MCP que realmente aporta al reto.

## Estructura por defecto
`frontend/` (designer), `server/` (fullstack), `src/ai/` (ai-engineer). Si el reto exige otra, ajusta los permisos antes de empezar a construir.

## Novedades v5
- Designer actúa como Director Creativo y tiene búsqueda web (también permitida en Orchestrator, necesario para que funcione como subagente).
- Capturas con un solo comando: `node .kiro/skills/design-direction/shots.mjs <url> [servidor]`.
- Los especialistas ya no hacen commits ni escriben archivos con cmdlets de shell. Push y reset piden confirmación.
- Los permisos son barreras contra errores, no un sandbox: `node`, `npm` y `npx` pueden ejecutar cualquier cosa.

## Antes del reto
Abre Kiro en la carpeta, acepta "Trust this workspace" y haz un ensayo de 30 minutos con un reto inventado.
