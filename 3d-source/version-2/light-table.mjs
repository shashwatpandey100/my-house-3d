/* how much daylight reaches table height inside the house, room by room: % of what an open spot outside gets, cloudy sky (no direct sun) */
import * as T from 'three'; import fs from 'fs'; import { spawn } from 'child_process'; import { bakeData } from './bakedata.js'; import { tracer } from './tracer.js'; import { FL, plan } from './house.js'; import { LS, RS } from './daylight.js';
/* run it with no arguments: it starts eight copies of itself (a few minutes) and writes light-table.json; daylight.js fills in the sizes in between */
if (!process.argv[2]) { const all = {}; await Promise.all([0, 1, 2, 3, 4, 5, 6, 7].map(i => new Promise((ok, no) => spawn(process.execPath, [process.argv[1], i, 8, `light-part${i}.json`], { stdio: 'inherit' }).on('exit', code => code ? no(new Error('part ' + i + ' failed')) : ok()))));
  for (let i = 0; i < 8; i++) { Object.assign(all, JSON.parse(fs.readFileSync(`light-part${i}.json`))); fs.unlinkSync(`light-part${i}.json`); } fs.writeFileSync('light-table.json', JSON.stringify(all)); process.exit(0); }
const [part, parts, out] = [+process.argv[2], +process.argv[3], process.argv[4]], RAYS = 96;
const sizes = []; for (const C of [0, 1]) for (const B of [1, 0]) for (const L of LS) for (const R of RS) for (const K of [1, 0]) sizes.push({ L, R, B, C, K });
let got; const self = { postMessage: m => { got = m; } }; tracer(self); const ask = m => { self.onmessage({ data: m }); return got; };
const result = {};
for (let n = part; n < sizes.length; n += parts) { const cfg = sizes[n]; if (process.argv[5] && `${cfg.L}_${cfg.R}_${cfg.B}_${cfg.C}_${cfg.K}` !== process.argv[5]) continue;
  const D = bakeData(T, cfg), NV = D.NV, scene = { ...D, sunColor: new Float32Array(3) }; ask({ scene, rays: RAYS });
  const two = six => { const A = new Float32Array(NV * 3), B = new Float32Array(NV * 3); for (let v = 0; v < NV; v++) for (let k = 0; k < 3; k++) { A[v * 3 + k] = six[v * 6 + k]; B[v * 3 + k] = six[v * 6 + 3 + k]; } return [A, B]; };
  const zero = new Float32Array(NV * 3); let EA = zero, EB = zero;
  for (let p = 0; p < 2; p++) [EA, EB] = two(ask({ job: 'bounce', from: 0, to: NV, EA, EB, DS: zero, DL: zero }).data);
  const { XI, HR, SX, XP, S } = plan(cfg), P = [], N = [], side = [], room = (k, x0, x1, z0, z1) => { const n = Math.max(3, Math.round((x1 - x0) / 1.2)), m = Math.round((z1 - z0) / 1.4); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { P.push(x0 + (i + .5) * (x1 - x0) / n, FL + 2.5, z0 + (j + .5) * (z1 - z0) / m); N.push(0, 1, 0); side.push(k); } };
  room(0, XI + .5, SX - .5, 48.5 + S, 83.5); room(1, SX + .5, HR - 2.4, 63.5, 71.5); room(2, XI + .5, XP - .5, 85, 96); room(3, XP + 1, HR - .5, 85, 96);
  const m = side.length; ask({ scene: { ...scene, P: new Float32Array(P), N: new Float32Array(N), NV: m }, rays: 256 });
  const at = ask({ job: 'bounce', from: 0, to: m, EA, EB, DS: zero, DL: zero }).data;
  /* the same measure for an open spot with nothing around it */
  ask({ scene: { ...scene, boxes: new Float32Array([1e6, 1e6, 1e6, 1e6 + 1, 1e6 + 1, 1e6 + 1, 0, 0, 0]), faces: new Int32Array(6).fill(-1), P: new Float32Array([0, 5, 0]), N: new Float32Array([0, 1, 0]), NV: 1 }, rays: 256 });
  const open = ask({ job: 'bounce', from: 0, to: 1, EA: zero, EB: zero, DS: zero, DL: zero }).data[1];
  result[`${cfg.L}_${cfg.R}_${cfg.B}_${cfg.C}_${cfg.K}`] = [0, 1, 2, 3].map(k => { let t = 0, n = 0; for (let i = 0; i < m; i++) if (side[i] === k) { t += at[i * 6 + 1]; n++; } return +(100 * t / n / open).toFixed(1); }); }
fs.writeFileSync(out, JSON.stringify(result));
