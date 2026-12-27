/* Works out the light for a house of new sizes, in helpers beside the page, a few seconds at most.
   relight(data) gives { day, night } in the same form as the stored files. A newer call makes an older one give up (null). */
import { tracer } from './tracer.js'; import { pack } from './bakedata.js';

let helpers = null, latest = 0, queue = Promise.resolve();
const start = () => { const n = Math.max(1, Math.min(8, (navigator.hardwareConcurrency || 4) - 1)), url = URL.createObjectURL(new Blob([`(${tracer.toString()})(self)`], { type: 'text/javascript' }));
  return Array.from({ length: n }, () => new Worker(url)); };
const ask = (w, m) => new Promise((ok, no) => { w.onmessage = e => ok(e.data); w.onerror = e => no(new Error('light helper: ' + e.message)); w.postMessage(m); });

export function relight(D, { rays = 96, passes = 3, gaveUp = () => false } = {}) {
  const me = ++latest, old = () => me !== latest || gaveUp();
  const run = async () => {
    if (old()) return null; helpers ??= start(); const { NV } = D, scene = { NV, boxes: D.boxes, faces: D.faces, grids: D.grids, lines: D.lines, P: D.P, N: D.N, sun: D.sun, sunColor: D.sunColor, sky: D.sky, ground: D.ground, lamps: D.lamps, lampColor: D.lampColor };
    const [{ bad }] = await Promise.all(helpers.map(w => ask(w, { scene, rays })));
    /* small pieces of work, handed out as helpers come free */
    const spread = async (job, extra, width) => { const out = new Float32Array(NV * width), size = 2048; let next = 0;
      await Promise.all(helpers.map(async w => { while (next < NV && !old()) { const from = next, to = Math.min(NV, from + size); next = to; const r = await ask(w, { job, from, to, ...extra }); out.set(r.data, r.from * width); } })); return out; };
    /* a corner hidden inside a block borrows from its neighbours on the same face */
    const borrow = list => { const G = D.grids, dx = [1, -1, 0, 0, 1, 1, -1, -1], dy = [0, 0, 1, -1, 1, -1, 1, -1];
      for (let g = 0; g < G.length; g += 5) { const base = G[g], nu = G[g + 1], nv = G[g + 2]; for (let it = 0; it < 3; it++) for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = base + j * nu + i; if (!bad[a]) continue;
        for (const F of list) { let s0 = 0, s1 = 0, s2 = 0, m = 0; for (let q = 0; q < 8; q++) { const I = i + dx[q], J = j + dy[q]; if (I < 0 || J < 0 || I >= nu || J >= nv) continue; const b = base + J * nu + I; if (bad[b] && F[b * 3] === 0) continue; m++; s0 += F[b * 3]; s1 += F[b * 3 + 1]; s2 += F[b * 3 + 2]; } if (m) { F[a * 3] = s0 / m; F[a * 3 + 1] = s1 / m; F[a * 3 + 2] = s2 / m; } } } } };
    const two = six => { const A = new Float32Array(NV * 3), B = new Float32Array(NV * 3); for (let v = 0; v < NV; v++) for (let k = 0; k < 3; k++) { A[v * 3 + k] = six[v * 6 + k]; B[v * 3 + k] = six[v * 6 + 3 + k]; } return [A, B]; };
    const [DS, DL] = two(await spread('direct', {}, 6)); if (old()) return null; borrow([DS, DL]);
    let EA = new Float32Array(NV * 3), EB = new Float32Array(NV * 3);
    for (let p = 0; p < passes; p++) { const six = await spread('bounce', { EA, EB, DS, DL }, 6); if (old()) return null; [EA, EB] = two(six); borrow([EA, EB]); }
    const Q = await spread('sunny', {}, 1); if (old()) return null;
    const all = EA.map((x, i) => x + EB[i]);
    return { day: pack(all, Q, D.n), night: pack(EB, Q, D.n) };
  };
  const job = queue.then(run); queue = job.catch(() => {}); return job;
}
