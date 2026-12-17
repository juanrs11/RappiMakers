// Uso: node build-data.mjs <carpeta_csv> <carpeta_salida>   (sin dependencias)
import fs from 'node:fs';
import path from 'node:path';
const [src = 'data/raw', out = 'data/processed'] = process.argv.slice(2);
const M = { Jan:0, Feb:1, Mar:2, Apr:3, May:4, Jun:5, Jul:6, Aug:7, Sep:8, Oct:9, Nov:10, Dec:11 };
const re = /^\w{3} (\w{3}) (\d{2}) (\d{4}) (\d{2}):(\d{2}):(\d{2}) GMT([+-])(\d{2})(\d{2})/;
function parseTs(h) {
  const m = re.exec(h.trim().replace(/^"|"$/g, ''));
  if (!m) return null;
  const off = (m[7] === '-' ? -1 : 1) * (+m[8] * 60 + +m[9]) * 60000;
  return Date.UTC(+m[3], M[m[1]], +m[2], +m[4], +m[5], +m[6]) - off;
}
const files = fs.readdirSync(src, { recursive: true }).filter(f => /\.csv$/i.test(f)).sort();
const pts = new Map(); let conflicts = 0; const skipped = [];
for (const f of files) {
  const lines = fs.readFileSync(path.join(src, f), 'utf8').replace(/^\uFEFF/, '').split(/\r?\n/).filter(Boolean);
  if (lines.length < 2) { skipped.push(f); continue; }
  const head = lines[0].split(',').map(parseTs);
  let used = 0;
  for (const line of lines.slice(1)) {
    const cells = line.split(',');
    if (!line.includes('synthetic_monitoring_visible_stores')) continue;
    head.forEach((t, i) => {
      const raw = (cells[i] ?? '').trim().replace(/^"|"$/g, '');
      if (t === null || raw === '') return;
      const v = Number(raw);
      if (!Number.isFinite(v)) return;
      if (pts.has(t) && pts.get(t) !== v) conflicts++;
      pts.set(t, v); used++;
    });
  }
  if (!used) skipped.push(f);
}
const series = [...pts].sort((a, b) => a[0] - b[0]);
if (!series.length) { console.error('No se encontraron datos en ' + src); process.exit(1); }
const local = t => new Date(t - 5 * 3600000).toISOString().slice(0, 19) + '-05:00';
const gaps = [];
for (let i = 1; i < series.length; i++) {
  const d = series[i][0] - series[i - 1][0];
  if (d > 60000) gaps.push({ after: local(series[i-1][0]), before: local(series[i][0]), minutes: Math.round(d / 60000), valueBefore: series[i-1][1] });
}
const agg = ms => {
  const b = new Map();
  for (const [t, v] of series) {
    const k = Math.floor(t / ms) * ms, e = b.get(k) ?? [0, 0];
    e[0] += v; e[1]++; b.set(k, e);
  }
  return [...b].map(([k, [s, n]]) => [k, Math.round(s / n)]);
};
fs.mkdirSync(out, { recursive: true });
const write = (n, x) => fs.writeFileSync(path.join(out, n), JSON.stringify(x));
write('series-10s.json', series);
write('series-1m.json', agg(60000));
write('series-5m.json', agg(300000));
write('series-1h.json', agg(3600000));
const q = { files: files.length, skipped, points: series.length, conflicts,
  from: local(series[0][0]), to: local(series.at(-1)[0]), gaps };
fs.writeFileSync(path.join(out, 'quality.json'), JSON.stringify(q, null, 2));
console.log({ ...q, gaps: gaps.length + ' huecos (ver quality.json)' });
