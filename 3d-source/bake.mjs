import * as T from 'three'; import fs from 'fs'; import { execFileSync } from 'child_process'; import { houseMeshes } from './housemesh.js'; import { ALBEDO } from './house.js';
const night = process.argv.includes('night') ? 'night' : '', rays = +(process.argv[2] || 512), passes = +(process.argv[3] || 5), wide = process.argv[4] === 'two' ? 2 : 1, tag = wide === 2 ? 2 : '', { H, sets, grids } = houseMeshes(T, false, wide); let n = 0; for (const s of sets) { s.at = n; n += s.pos.length / 3; }
/* bake-only faces for the walls and ground around the house, so they bounce light too */
const extra = { pos: [], nrm: [], smp: [] }; const boxes = [...H.boxes, ...H.cast];
for (const b of H.cast) { b.faces = []; for (const a of [0, 1, 2]) for (const s of [-1, 1]) { const [u, v] = H.UV[a], step = b.flat ? 5 : 3, L = k => { const c = Math.max(1, Math.ceil((b.hi[k] - b.lo[k]) / step)); return Array.from({ length: c + 1 }, (_, i) => b.lo[k] + (b.hi[k] - b.lo[k]) * i / c); }, U = L(u), V = L(v), nm = [0, 0, 0]; nm[a] = s;
  if (b.flat && !(a === 1 && s > 0)) { b.faces.push(-1); continue; } const g = { global: n + extra.pos.length / 3, U, V }; for (const y of V) for (const x of U) { const q = [0, 0, 0]; q[a] = (s > 0 ? b.hi : b.lo)[a] + s * .03; q[u] = Math.min(b.hi[u] - .05, Math.max(b.lo[u] + .05, x)); q[v] = Math.min(b.hi[v] - .05, Math.max(b.lo[v] + .05, y)); extra.pos.push(...q); extra.nrm.push(...nm); } grids.push(g); b.faces.push(grids.length - 1); } }
const NV = n + extra.pos.length / 3, lin = c => new T.Color(c), mul = (c, k) => [c.r * k, c.g * k, c.b * k];
/* the same morning sun and sky as in main.js */
const a = (104 - 34) * Math.PI / 180, sun = new T.Vector3(Math.sin(a) * 170, 130, -Math.cos(a) * 170).normalize();
const lines = [], G = []; for (const g of grids) { G.push(g.global ?? g.S.at + g.base, g.U.length, g.V.length, lines.length, lines.length + g.U.length); lines.push(...g.U, ...g.V); }
const buf = [], f = x => buf.push(Buffer.from(new Float32Array(x).buffer)), i = x => buf.push(Buffer.from(new Int32Array(x).buffer));
i([boxes.length, H.tris.length, grids.length, NV, lines.length, rays, passes, H.lamps.length]); const lit = night ? 0 : 1;      // at night only the lamps
f([...sun.toArray(), ...mul(lin('#fff0d6'), 3 * lit), ...mul(lin('#dfeaf2'), 1.55 * lit), ...mul(lin('#a39576'), 1.55 * lit)]);
for (const b of boxes) { f([...b.lo, ...b.hi, ...(ALBEDO[b.mat] || [.5, .5, .5])]); i(b.faces.map((x, k) => x)); }
for (const t of H.tris) { const v = t.map(p => new T.Vector3(...p)), m = v[1].clone().sub(v[0]).cross(v[2].clone().sub(v[0])).normalize(); if (m.y < 0) m.negate(); f([...t.flat(), ...m.toArray(), ...ALBEDO.tile, ...ALBEDO.plank]); }
f(H.lamps.flatMap(([x, y, z]) => [x, y - .02, z])); f([15, 13.2, 10.6]);
i(G); f(lines); f([...sets.flatMap(s => s.smp), ...extra.pos]); f([...sets.flatMap(s => s.nrm), ...extra.nrm]);
const io = [`bake${tag}${night}.in`, `bake${tag}${night}.out`]; fs.writeFileSync(io[0], Buffer.concat(buf)); execFileSync('./bake', io, { stdio: 'inherit' });
const E = new Float32Array(fs.readFileSync(io[1]).buffer.slice(0)), top = 2, out = new Uint8Array(n * 4); for (let k = 0; k < n; k++) { const c = [E[k * 3], E[k * 3 + 1], E[k * 3 + 2]], l = c[0] * .3 + c[1] * .59 + c[2] * .11;      // an eye sees shade brighter and less coloured than a meter does
  for (let q = 0; q < 3; q++) out[k * 4 + q] = Math.round(255 * Math.sqrt(Math.min(1, 1.12 * Math.pow(Math.max(l, 1e-4), .52) * (.6 + .4 * c[q] / Math.max(l, 1e-4)) / top))); out[k * 4 + 3] = E[NV * 3 + k] * 255; }
fs.writeFileSync(`tex/${night || 'light'}${tag}.bin`, out); console.log('stored', out.length, 'bytes;', sets.length, 'sets;', (sets.reduce((s, x) => s + x.idx.length, 0) / 3) | 0, 'triangles');
const mean = {}; for (const s of sets) { let m = 0, c = s.pos.length / 3; for (let k = 0; k < c; k++) m += E[(s.at + k) * 3 + 1]; mean[s.key] = +(m / c).toFixed(2); } console.log(JSON.stringify(mean));
