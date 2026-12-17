---
name: deploy
description: Use to deploy the dashboard and chatbot to Vercel and verify the public URL, first with a skeleton at about minute 20-35 and again before delivery.
---

# Deploy en Vercel

Desplegar y hacer push requieren autorización explícita del usuario en el momento.

## Antes
- `.env` en `.gitignore`; `.env.example` solo con nombres de variables.
- La clave del LLM se lee solo en `api/`. Nunca con prefijo `VITE_` (Vite la metería en el bundle público). La carga el usuario en Vercel > Project Settings > Environment Variables.
- `vercel.json` construye `frontend/` y expone `api/`. `data/processed/` debe ir incluido en lo que leen las funciones (`includeFiles`) o importarse.

## `/api/chat` es público
- Solo POST, mensaje de máximo ~500 caracteres, historial acotado.
- `max_tokens` acotado, máximo 4 llamadas a herramientas por pregunta, timeout.
- Límite de tasa por IP (en memoria es aproximado en serverless; poner además un tope de gasto en la consola del proveedor).

## Verificar la URL desplegada, no localhost
1. Carga en ventana privada y en móvil.
2. Una pregunta con respuesta conocida devuelve la cifra correcta.
3. Una pregunta imposible ("¿qué tienda de Medellín falló más?") responde que ese dato no está.
4. La clave no aparece en el bundle ni en la pestaña Network.
5. Con la clave quitada o inválida, el respaldo por reglas responde y la UI lo indica.
