// Uso: node shots.mjs <url-base> [archivo-del-servidor]
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, rmSync } from 'node:fs';
import { resolve, join } from 'node:path';

const [base = 'http://localhost:3000', entry] = process.argv.slice(2);
const pf = [process.env['ProgramFiles(x86)'], process.env.ProgramFiles].filter(Boolean);
const browser = [process.env.BROWSER_PATH, ...pf.flatMap(p => [
  join(p, 'Microsoft/Edge/Application/msedge.exe'),
  join(p, 'Google/Chrome/Application/chrome.exe'),
])].find(p => p && existsSync(p));
if (!browser) { console.error('No encontré Edge ni Chrome. Define BROWSER_PATH.'); process.exit(1); }

const env = existsSync('.env') ? ['--env-file=.env'] : [];
const server = entry ? spawn(process.execPath, [...env, entry], { stdio: 'inherit' }) : null;
let failed = false;
try {
  let up = false;
  for (let i = 0; i < 40 && !up; i++) {
    try { await fetch(base, { signal: AbortSignal.timeout(1000) }); up = true; }
    catch { await new Promise(r => setTimeout(r, 500)); }
  }
  if (!up) throw new Error(`Sin respuesta en ${base}`);
  mkdirSync('docs/shots', { recursive: true });
  for (const state of ['before', 'after']) {
    const out = resolve(`docs/shots/${state}.png`);
    rmSync(out, { force: true });
    const url = new URL(base);
    url.searchParams.set('demo', state);
    spawnSync(browser, ['--headless=new', '--disable-gpu', '--hide-scrollbars',
      `--user-data-dir=${resolve('.run/shots-profile')}`, '--window-size=1280,720',
      '--virtual-time-budget=6000', `--screenshot=${out}`,
      ...(process.env.BROWSER_FLAGS?.split(' ') ?? []), url.href], { timeout: 30000 });
    if (!existsSync(out)) throw new Error(`No se generó ${out}`);
    console.log('OK', out);
  }
} catch (e) { console.error(e.message); failed = true; }
finally { server?.kill(); }
process.exit(failed ? 1 : 0);
