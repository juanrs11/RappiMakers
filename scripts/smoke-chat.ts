// Smoke de /api/chat sin levantar servidor: invoca el handler con req/res falsos.
// Demuestra el flujo respaldo-por-reglas end-to-end (sin GEMINI_API_KEY).
import handler from "../api/chat.ts";

function fakeReq(body: unknown) {
  return { method: "POST", body: JSON.stringify(body), on: () => {} } as any;
}
function fakeRes() {
  const r: any = { statusCode: 0, headers: {}, body: "" };
  r.setHeader = (k: string, v: string) => (r.headers[k] = v);
  r.end = (s: string) => (r.body = s);
  return r;
}

async function run(message: string) {
  const res = fakeRes();
  await handler(fakeReq({ message }), res);
  const out = JSON.parse(res.body);
  console.log(`\nQ: ${message}`);
  console.log(`  status   : ${res.statusCode}`);
  console.log(`  fuente   : ${out.fuente}`);
  console.log(`  texto    : ${out.texto}`);
  console.log(`  evidencia: ${JSON.stringify(out.evidencia?.[0] ?? null)}`);
  console.log(`  acción   : ${JSON.stringify(out.accionVista ?? null)}`);
  return out;
}

console.log("=== Pulso · smoke de /api/chat (respaldo por reglas) ===");
const a = await run("¿Cuál fue el pico del 2026-02-08?");
const b = await run("compara el 2026-02-07 con el 2026-02-08");
console.log(`\nResultado: ${a.fuente === "respaldo" && a.evidencia?.length ? "OK" : "revisar"}`);
process.exit(0);
