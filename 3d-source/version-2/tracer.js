/* The same light calculation as bake.c, small enough to run in the page: rays go out in all directions, light bounces from wall to wall.
   It runs beside the page in several helpers (web workers), so the whole function must stand on its own: nothing from outside is used.
   Two kinds of light are kept apart: from the sun and sky (A) and from the lamps (B), so one run gives both day and night. */
export function tracer(self) {
  let S, nodes, order, bad, dirs;
  const build = () => { const { boxes } = S, NB = boxes.length / 9; order = new Int32Array(NB); for (let i = 0; i < NB; i++) order[i] = i; nodes = [];
    const make = (a, n) => { const k = { lo: [1e9, 1e9, 1e9], hi: [-1e9, -1e9, -1e9], l: -1, r: -1, a, n }, id = nodes.push(k) - 1;
      for (let j = a; j < a + n; j++) for (let i = 0; i < 3; i++) { k.lo[i] = Math.min(k.lo[i], boxes[order[j] * 9 + i]); k.hi[i] = Math.max(k.hi[i], boxes[order[j] * 9 + 3 + i]); }
      if (n <= 3) return id; let x = 0; for (let i = 1; i < 3; i++) if (k.hi[i] - k.lo[i] > k.hi[x] - k.lo[x]) x = i;
      order.set(Array.from(order.subarray(a, a + n)).sort((p, q) => boxes[p * 9 + x] + boxes[p * 9 + 3 + x] - boxes[q * 9 + x] - boxes[q * 9 + 3 + x]), a);
      k.l = make(a, n >> 1); k.r = make(a + (n >> 1), n - (n >> 1)); k.n = 0; return id; };
    make(0, NB);
    const flat = new Float32Array(nodes.length * 6), kids = new Int32Array(nodes.length * 4); nodes.forEach((k, i) => { flat.set([...k.lo, ...k.hi], i * 6); kids.set([k.l, k.r, k.a, k.n], i * 4); }); nodes = { flat, kids }; };
  /* the first box a ray meets: distance in T, the face in F. With any = true the first one found will do. */
  let T = 0, F = 0; const stack = new Int32Array(64);
  const hit = (ox, oy, oz, dx, dy, dz, any) => { const { boxes } = S, { flat, kids } = nodes, ix = 1 / (Math.abs(dx) < 1e-7 ? (dx < 0 ? -1e-7 : 1e-7) : dx), iy = 1 / (Math.abs(dy) < 1e-7 ? (dy < 0 ? -1e-7 : 1e-7) : dy), iz = 1 / (Math.abs(dz) < 1e-7 ? (dz < 0 ? -1e-7 : 1e-7) : dz);
    let best = 1e8, id = -1, s = 0; stack[s++] = 0;
    while (s) { const k = stack[--s], f = k * 6;
      let t0 = -1e9, t1 = 1e9, x = (flat[f] - ox) * ix, y = (flat[f + 3] - ox) * ix; if (x > y) { const q = x; x = y; y = q; } if (x > t0) t0 = x; if (y < t1) t1 = y;
      x = (flat[f + 1] - oy) * iy; y = (flat[f + 4] - oy) * iy; if (x > y) { const q = x; x = y; y = q; } if (x > t0) t0 = x; if (y < t1) t1 = y;
      x = (flat[f + 2] - oz) * iz; y = (flat[f + 5] - oz) * iz; if (x > y) { const q = x; x = y; y = q; } if (x > t0) t0 = x; if (y < t1) t1 = y;
      if (!(t0 <= t1 && t1 > 1e-5 && t0 < best)) continue;
      const c = k * 4; if (kids[c] >= 0) { stack[s++] = kids[c]; stack[s++] = kids[c + 1]; continue; }
      for (let j = kids[c + 2], end = j + kids[c + 3]; j < end; j++) { const b = order[j] * 9; let a = 0; t0 = -1e9; t1 = 1e9;
        x = (boxes[b] - ox) * ix; y = (boxes[b + 3] - ox) * ix; if (x > y) { const q = x; x = y; y = q; } if (x > t0) t0 = x; if (y < t1) t1 = y;
        x = (boxes[b + 1] - oy) * iy; y = (boxes[b + 4] - oy) * iy; if (x > y) { const q = x; x = y; y = q; } if (x > t0) { t0 = x; a = 1; } if (y < t1) t1 = y;
        x = (boxes[b + 2] - oz) * iz; y = (boxes[b + 5] - oz) * iz; if (x > y) { const q = x; x = y; y = q; } if (x > t0) { t0 = x; a = 2; } if (y < t1) t1 = y;
        if (t0 <= t1 && t1 > 1e-5 && t0 < best && t0 > 1e-4) { best = t0; id = order[j]; F = a * 2 + ((a === 0 ? dx : a === 1 ? dy : dz) < 0 ? 1 : 0); if (any) return id; } } }
    T = best; return id; };
  /* what reaches a corner straight from the sun and straight from the lamps */
  const direct = (from, to) => { const { P, N, sun, sunColor, lamps, lampColor } = S, D = new Float32Array((to - from) * 6);
    for (let v = from; v < to; v++) { if (bad[v]) continue; const px = P[v * 3], py = P[v * 3 + 1], pz = P[v * 3 + 2], nx = N[v * 3], ny = N[v * 3 + 1], nz = N[v * 3 + 2], o = (v - from) * 6, qx = px + nx * .02, qy = py + ny * .02, qz = pz + nz * .02;
      const ns = nx * sun[0] + ny * sun[1] + nz * sun[2]; if (ns > 0 && hit(qx, qy, qz, sun[0], sun[1], sun[2], true) < 0) for (let k = 0; k < 3; k++) D[o + k] = sunColor[k] * ns;
      if (py >= 26.2) continue;
      for (let i = 0; i < lamps.length; i += 3) { let dx = lamps[i] - px, dy = lamps[i + 1] - py, dz = lamps[i + 2] - pz; const l = dx * dx + dy * dy + dz * dz; if (l > 700) continue; const r = Math.sqrt(l); dx /= r; dy /= r; dz /= r; const a = dx * nx + dy * ny + dz * nz; if (a <= 0 || dy <= .05) continue;
        if (hit(qx, qy, qz, dx, dy, dz, false) >= 0 && T < r - .15) continue; const e = a * dy / Math.max(l, 4); for (let k = 0; k < 3; k++) D[o + 3 + k] += lampColor[k] * e; } }
    return D; };
  /* one bounce: A = sun and sky, B = lamps; EA, EB = what the last bounce left on every corner, DS, DL = the direct light */
  const bounce = (from, to, EA, EB, DS, DL) => { const { P, N, sky, ground, boxes, faces, grids, lines } = S, NR = dirs.length / 3, out = new Float32Array((to - from) * 6), UV = [2, 1, 0, 2, 0, 1];
    for (let v = from; v < to; v++) { if (bad[v]) continue; const ox = P[v * 3], oy = P[v * 3 + 1], oz = P[v * 3 + 2], nx = N[v * 3], ny = N[v * 3 + 1], nz = N[v * 3 + 2];
      const ux = Math.abs(ny) > .9 ? 1 : 0, uy = 1 - ux; let tx = uy * nz, ty = -ux * nz, tz = ux * ny - uy * nx; const l = 1 / Math.hypot(tx, ty, tz); tx *= l; ty *= l; tz *= l; const bx = ny * tz - nz * ty, by = nz * tx - nx * tz, bz = nx * ty - ny * tx;
      let a0 = 0, a1 = 0, a2 = 0, b0 = 0, b1 = 0, b2 = 0;
      for (let r = 0; r < NR; r++) { const w0 = dirs[r * 3], w1 = dirs[r * 3 + 1], w2 = dirs[r * 3 + 2], dx = tx * w0 + nx * w1 + bx * w2, dy = ty * w0 + ny * w1 + by * w2, dz = tz * w0 + nz * w1 + bz * w2, id = hit(ox, oy, oz, dx, dy, dz, false);
        if (id < 0) { const t = .5 + .5 * dy; a0 += ground[0] * (1 - t) + sky[0] * t; a1 += ground[1] * (1 - t) + sky[1] * t; a2 += ground[2] * (1 - t) + sky[2] * t; continue; }
        const g = faces[id * 6 + F], al = id * 9 + 6; if (g < 0) { a0 += .35 * sky[0] * boxes[al]; a1 += .35 * sky[1] * boxes[al + 1]; a2 += .35 * sky[2] * boxes[al + 2]; continue; }
        const axis = F >> 1, ua = UV[axis * 2], va = UV[axis * 2 + 1], x = ua === 0 ? ox + dx * T : ua === 1 ? oy + dy * T : oz + dz * T, y = va === 0 ? ox + dx * T : va === 1 ? oy + dy * T : oz + dz * T;
        const gb = grids[g * 5], nu = grids[g * 5 + 1], nv = grids[g * 5 + 2], ou = grids[g * 5 + 3], ov = grids[g * 5 + 4];
        let i = 0, h = nu - 1; while (h - i > 1) { const m = (i + h) >> 1; if (lines[ou + m] <= x) i = m; else h = m; } let j = 0; h = nv - 1; while (h - j > 1) { const m = (j + h) >> 1; if (lines[ov + m] <= y) j = m; else h = m; }
        let s = (x - lines[ou + i]) / (lines[ou + i + 1] - lines[ou + i]), t = (y - lines[ov + j]) / (lines[ov + j + 1] - lines[ov + j]); s = s > 1 ? 1 : s > 0 ? s : 0; t = t > 1 ? 1 : t > 0 ? t : 0;
        const c0 = (gb + j * nu + i) * 3, c1 = c0 + 3, c2 = c0 + nu * 3, c3 = c2 + 3, w00 = (1 - s) * (1 - t), w10 = s * (1 - t), w01 = (1 - s) * t, w11 = s * t;
        a0 += boxes[al] * ((EA[c0] + DS[c0]) * w00 + (EA[c1] + DS[c1]) * w10 + (EA[c2] + DS[c2]) * w01 + (EA[c3] + DS[c3]) * w11);
        a1 += boxes[al + 1] * ((EA[c0 + 1] + DS[c0 + 1]) * w00 + (EA[c1 + 1] + DS[c1 + 1]) * w10 + (EA[c2 + 1] + DS[c2 + 1]) * w01 + (EA[c3 + 1] + DS[c3 + 1]) * w11);
        a2 += boxes[al + 2] * ((EA[c0 + 2] + DS[c0 + 2]) * w00 + (EA[c1 + 2] + DS[c1 + 2]) * w10 + (EA[c2 + 2] + DS[c2 + 2]) * w01 + (EA[c3 + 2] + DS[c3 + 2]) * w11);
        b0 += boxes[al] * ((EB[c0] + DL[c0]) * w00 + (EB[c1] + DL[c1]) * w10 + (EB[c2] + DL[c2]) * w01 + (EB[c3] + DL[c3]) * w11);
        b1 += boxes[al + 1] * ((EB[c0 + 1] + DL[c0 + 1]) * w00 + (EB[c1 + 1] + DL[c1 + 1]) * w10 + (EB[c2 + 1] + DL[c2 + 1]) * w01 + (EB[c3 + 1] + DL[c3 + 1]) * w11);
        b2 += boxes[al + 2] * ((EB[c0 + 2] + DL[c0 + 2]) * w00 + (EB[c1 + 2] + DL[c1 + 2]) * w10 + (EB[c2 + 2] + DL[c2 + 2]) * w01 + (EB[c3 + 2] + DL[c3 + 2]) * w11); }
      const o = (v - from) * 6; out[o] = a0 / NR; out[o + 1] = a1 / NR; out[o + 2] = a2 / NR; out[o + 3] = b0 / NR + DL[v * 3]; out[o + 4] = b1 / NR + DL[v * 3 + 1]; out[o + 5] = b2 / NR + DL[v * 3 + 2]; }
    return out; };
  /* does the sun reach this corner, or any spot close to it on the same wall? */
  const sunny = (from, to) => { const { P, N, sun } = S, Q = new Float32Array(to - from);
    for (let v = from; v < to; v++) { if (bad[v]) { Q[v - from] = 1; continue; } const px = P[v * 3], py = P[v * 3 + 1], pz = P[v * 3 + 2], nx = N[v * 3], ny = N[v * 3 + 1], nz = N[v * 3 + 2]; if (nx * sun[0] + ny * sun[1] + nz * sun[2] <= 0) continue;
      const ux = Math.abs(ny) > .9 ? 1 : 0, uy = 1 - ux; let tx = uy * nz, ty = -ux * nz, tz = ux * ny - uy * nx; const bx = ny * tz - nz * ty, by = nz * tx - nx * tz, bz = nx * ty - ny * tx;
      for (let k = 0; k < 25; k++) { const r = 1.5 * Math.sqrt(k / 24), w = k * 2.39996, dx = tx * Math.cos(w) + bx * Math.sin(w), dy = ty * Math.cos(w) + by * Math.sin(w), dz = tz * Math.cos(w) + bz * Math.sin(w);
        if (k && hit(px, py, pz, dx, dy, dz, false) >= 0 && T < r + .02) continue; if (hit(px + dx * r, py + dy * r, pz + dz * r, sun[0], sun[1], sun[2], true) < 0) { Q[v - from] = 1; break; } } }
    return Q; };
  self.onmessage = ({ data: m }) => {
    if (m.scene) { S = m.scene; build(); const { P, boxes } = S; bad = new Uint8Array(S.NV);
      for (let v = 0; v < S.NV; v++) for (let b = 0; b < boxes.length; b += 9) if (P[v * 3] > boxes[b] && P[v * 3] < boxes[b + 3] && P[v * 3 + 1] > boxes[b + 1] && P[v * 3 + 1] < boxes[b + 4] && P[v * 3 + 2] > boxes[b + 2] && P[v * 3 + 2] < boxes[b + 5]) { bad[v] = 1; break; }
      dirs = new Float32Array(m.rays * 3); for (let i = 0; i < m.rays; i++) { const r = Math.sqrt((i + .5) / m.rays), a = i * 2.39996323; dirs.set([r * Math.cos(a), Math.sqrt(Math.max(0, 1 - r * r)), r * Math.sin(a)], i * 3); }
      return self.postMessage({ bad }); }
    const data = m.job === 'direct' ? direct(m.from, m.to) : m.job === 'sunny' ? sunny(m.from, m.to) : bounce(m.from, m.to, m.EA, m.EB, m.DS, m.DL);
    self.postMessage({ from: m.from, data }, [data.buffer]);
  };
}
