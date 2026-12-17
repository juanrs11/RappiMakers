// Prueba el handler autocontenido api/chat.ts simulando req/res.
import handler from "../api/chat.ts";
import { EventEmitter } from "node:events";

function fakeReq(message) {
  const req = new EventEmitter();
  req.method = "POST";
  req.body = JSON.stringify({ message });
  return req;
}
function fakeRes() {
  return {
    statusCode: 0,
    _body: "",
    setHeader() {},
    end(b) { this._body = b; },
  };
}
async function ask(message) {
  const req = fakeReq(message), res = fakeRes();
  await handler(req, res);
  console.log(`\nQ: ${message}\n  status: ${res.statusCode}\n  ${res._body}`);
}
await ask("¿Cuál fue el pico del 2026-02-08?");
await ask("compara el 2026-02-07 con el 2026-02-08");
await ask("cobertura del 2026-02-02");
await ask("¿cuántas tiendas hay?");
