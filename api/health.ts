// GET /api/health — diagnóstico mínimo, sin imports a src/. Si esto responde 200
// y /api/series no, el problema es la resolución de imports .ts hacia src/.
export default function handler(_req: any, res: any) {
  res.statusCode = 200;
  res.setHeader("content-type", "application/json");
  res.end(JSON.stringify({ ok: true, ts: Date.now() }));
}
