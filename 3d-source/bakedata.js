/* Everything the light calculation needs to know about the house: its corners and the things that block or bounce light.
   Used on the computer (bake.mjs, for the sizes the page starts with) and in the page itself, when the sliders change the sizes. */
import { houseMeshes } from './housemesh.js'; import { ALBEDO } from './house.js';

export function bakeData(T, cfg) {
  const { H, sets, grids } = houseMeshes(T, false, cfg); let n = 0; for (const s of sets) { s.at = n; n += s.pos.length / 3; }
  /* bake-only faces for the walls and ground around the house, so they bounce light too */
  const extra = { pos: [], nrm: [] }, boxes = [...H.boxes, ...H.cast];
  for (const b of H.cast) { b.faces = []; for (const a of [0, 1, 2]) for (const s of [-1, 1]) { const [u, v] = H.UV[a], step = b.flat ? 5 : 3, L = k => { const c = Math.max(1, Math.ceil((b.hi[k] - b.lo[k]) / step)); return Array.from({ length: c + 1 }, (_, i) => b.lo[k] + (b.hi[k] - b.lo[k]) * i / c); }, U = L(u), V = L(v), nm = [0, 0, 0]; nm[a] = s;
    if (b.flat && !(a === 1 && s > 0)) { b.faces.push(-1); continue; } const g = { global: n + extra.pos.length / 3, U, V }; for (const y of V) for (const x of U) { const q = [0, 0, 0]; q[a] = (s > 0 ? b.hi : b.lo)[a] + s * .03; q[u] = Math.min(b.hi[u] - .05, Math.max(b.lo[u] + .05, x)); q[v] = Math.min(b.hi[v] - .05, Math.max(b.lo[v] + .05, y)); extra.pos.push(...q); extra.nrm.push(...nm); } grids.push(g); b.faces.push(grids.length - 1); } }
  const NV = n + extra.pos.length / 3, lines = [], G = []; for (const g of grids) { G.push(g.global ?? g.S.at + g.base, g.U.length, g.V.length, lines.length, lines.length + g.U.length); lines.push(...g.U, ...g.V); }
  const P = new Float32Array(NV * 3), N = new Float32Array(NV * 3); let at = 0; for (const s of sets) { P.set(s.smp, at); N.set(s.nrm, at); at += s.smp.length; } P.set(extra.pos, at); N.set(extra.nrm, at);
  /* the same morning sun and sky as in main.js */
  const a = (104 - 34) * Math.PI / 180, sun = new T.Vector3(Math.sin(a) * 170, 130, -Math.cos(a) * 170).normalize(), col = (c, k) => { const q = new T.Color(c); return [q.r * k, q.g * k, q.b * k]; };
  return { H, sets, n, NV, boxes: new Float32Array(boxes.flatMap(b => [...b.lo, ...b.hi, ...(ALBEDO[b.mat] || [.5, .5, .5])])), faces: new Int32Array(boxes.flatMap(b => b.faces)), grids: new Int32Array(G), lines: new Float32Array(lines), P, N,
    sun: new Float32Array(sun.toArray()), sunColor: new Float32Array(col('#fff0d6', 3)), sky: new Float32Array(col('#dfeaf2', 1.55)), ground: new Float32Array(col('#a39576', 1.55)), lamps: new Float32Array(H.lamps.flatMap(([x, y, z]) => [x, y - .02, z])), lampColor: new Float32Array([15, 13.2, 10.6]) };
}

/* light values as they are stored: one byte for red, green, blue and one for "the morning sun reaches here" */
export function pack(E, Q, n) {
  const out = new Uint8Array(n * 4);
  for (let k = 0; k < n; k++) { const c = [E[k * 3], E[k * 3 + 1], E[k * 3 + 2]], l = c[0] * .3 + c[1] * .59 + c[2] * .11;      // an eye sees shade brighter and less coloured than a meter does
    for (let q = 0; q < 3; q++) out[k * 4 + q] = Math.round(255 * Math.sqrt(Math.min(1, 1.12 * Math.pow(Math.max(l, 1e-4), .52) * (.6 + .4 * c[q] / Math.max(l, 1e-4)) / 2))); out[k * 4 + 3] = Q[k] * 255; }
  return out;
}
