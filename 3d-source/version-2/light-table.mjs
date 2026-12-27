/* how much daylight reaches table height inside the house, for every size in half-foot steps: % of what an open spot outside gets, cloudy sky (no direct sun) */
import * as T from 'three'; import fs from 'fs'; import { spawn } from 'child_process'; import { bakeData } from './bakedata.js'; import { tracer } from './tracer.js'; import { FL, plan } from './house.js';
/* run it with no arguments: it starts eight copies of itself (about 4 minutes) and writes light-table.json.
   192 sizes are really worked out; the half feet in between are averages. Nothing is averaged across a jump: windows instead of roof glass (R = 2), and the short roofed way (L = 8.5) */
const LS = [4, 6, 8, 8.5, 10, 12], RS = [0, 1, 1.5, 2, 4, 6, 8, 10];
const fill = all => { const out = {}, spot = (A, v) => { if (A.includes(v)) return [v, v, 0]; const b = A.findIndex(q => q > v); return [A[b - 1], A[b], (v - A[b - 1]) / (A[b] - A[b - 1])]; };
  for (const C of [0, 1]) for (const B of [1, 0]) for (let L = 4; L <= 12; L += .5) for (let R = 0; R <= 10; R += .5) { const [a, b, s] = spot(LS, L), [c, d, t] = spot(RS, R), v = (l, r, k) => all[`${l}_${r}_${B}_${C}`][k]; out[`${L}_${R}_${B}_${C}`] = [0, 1].map(k => +((v(a, c, k) * (1 - s) + v(b, c, k) * s) * (1 - t) + (v(a, d, k) * (1 - s) + v(b, d, k) * s) * t).toFixed(1)); } return out; };
if (!process.argv[2]) { const all = {}; await Promise.all([0, 1, 2, 3, 4, 5, 6, 7].map(i => new Promise((ok, no) => spawn(process.execPath, [process.argv[1], i, 8, `light-part${i}.json`], { stdio: 'inherit' }).on('exit', code => code ? no(new Error('part ' + i + ' failed')) : ok()))));
  for (let i = 0; i < 8; i++) { Object.assign(all, JSON.parse(fs.readFileSync(`light-part${i}.json`))); fs.unlinkSync(`light-part${i}.json`); } fs.writeFileSync('light-table.json', JSON.stringify(fill(all))); process.exit(0); }
const [part, parts, out] = [+process.argv[2], +process.argv[3], process.argv[4]], RAYS = 96;
const sizes = []; for (const C of [0, 1]) for (const B of [1, 0]) for (const L of LS) for (const R of RS) sizes.push({ L, R, B, C });
let got; const self = { postMessage: m => { got = m; } }; tracer(self); const ask = m => { self.onmessage({ data: m }); return got; };
const result = {};
for (let n = part; n < sizes.length; n += parts) { const cfg = sizes[n]; if (process.argv[5] && `${cfg.L}_${cfg.R}_${cfg.B}_${cfg.C}` !== process.argv[5]) continue;
  const D = bakeData(T, cfg), NV = D.NV, scene = { ...D, sunColor: new Float32Array(3) }; ask({ scene, rays: RAYS });
  const two = six => { const A = new Float32Array(NV * 3), B = new Float32Array(NV * 3); for (let v = 0; v < NV; v++) for (let k = 0; k < 3; k++) { A[v * 3 + k] = six[v * 6 + k]; B[v * 3 + k] = six[v * 6 + 3 + k]; } return [A, B]; };
  const zero = new Float32Array(NV * 3); let EA = zero, EB = zero;
  for (let p = 0; p < 2; p++) [EA, EB] = two(ask({ job: 'bounce', from: 0, to: NV, EA, EB, DS: zero, DL: zero }).data);
  const { X0, X1, MID } = plan(cfg), P = [], N = [], side = [];
  for (let x = X0 + 1.25; x < X1 - 1; x += 1) for (let z = 49; z < 98; z += 1.5) { P.push(x, FL + 2.5, z); N.push(0, 1, 0); side.push(x > MID); }
  const m = side.length; ask({ scene: { ...scene, P: new Float32Array(P), N: new Float32Array(N), NV: m }, rays: 256 });
  const at = ask({ job: 'bounce', from: 0, to: m, EA, EB, DS: zero, DL: zero }).data;
  /* the same measure for an open spot with nothing around it */
  ask({ scene: { ...scene, boxes: new Float32Array([1e6, 1e6, 1e6, 1e6 + 1, 1e6 + 1, 1e6 + 1, 0, 0, 0]), faces: new Int32Array(6).fill(-1), P: new Float32Array([0, 5, 0]), N: new Float32Array([0, 1, 0]), NV: 1 }, rays: 256 });
  const open = ask({ job: 'bounce', from: 0, to: 1, EA: zero, EB: zero, DS: zero, DL: zero }).data[1];
  let all = 0, monu = 0, k = 0, used = 0; for (let i = 0; i < m; i++) { const v = at[i * 6 + 1]; all += v; used++; if (side[i]) { monu += v; k++; } }
  result[`${cfg.L}_${cfg.R}_${cfg.B}_${cfg.C}`] = [+(100 * all / used / open).toFixed(1), +(100 * monu / k / open).toFixed(1)]; }
fs.writeFileSync(out, JSON.stringify(result));
