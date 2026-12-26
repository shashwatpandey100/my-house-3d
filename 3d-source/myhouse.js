/* My house. For now: our own walls on our own land, a bamboo screen inside them, the walking path, the car space and the lawns.
   Feet; road at z = 0, x = 0 is Nikhil's side, x = 39 is Monu's side. Everything goes in one group, so the "My house" tick shows or hides all of it. */
import { weather } from './homes.js';

const T0 = .75, TALL = 15, LOW = 8;          // wall thickness; height beside the neighbours' houses; height where only open land lies next door
export const GHUR = 35;                      // from the road up to the line of Nikhil's front wall: nothing permanent may be built there
const BED = 2, PATH = 2.75;                  // width of the bamboo strip and of the walking path

export function buildMyHouse({ T, R, box, paint, plain, parent, screen }) {
  const put = (m, x = 0, y = 0, z = 0) => { m.position.set(x, y, z); m.receiveShadow = true; parent.add(m); return m; };
  const block = (x0, z0, x1, z1, h) => { box(x0, z0, x1, z1, h, white, white, 0, parent).visible = false; };

  /* ---------- walls ---------- */
  const fresh = m => { m.color.setRGB(1.18, 1.18, 1.18); m.emissive.set('#fffdf8'); m.emissiveIntensity = .1; return m; };      // new paint: clean and bright, also in the shade
  const white = weather(fresh(plain('#fff', { roughness: .95 })), { foot: .6, grime: .1, mould: 0, top: TALL });
  const cap = weather(plain('#d9d8d3', { roughness: .95 }), { foot: .1, grime: 0, mould: .12, top: TALL });
  const brick = weather(fresh(paint(1024, 3, 3, (g, p) => {      // brickwork painted white: 12 rows, 4 bricks to a row
    g.fillStyle = '#cfcdc6'; g.fillRect(0, 0, p, p); const h = p / 12, w = p / 4;
    for (let r = 0; r < 12; r++) for (let c = -1; c < 4; c++) { const x = c * w + (r % 2 ? w / 2 : 0), v = 236 + (Math.sin((r * 5 + ((c + 4) % 4)) * 12.9) * 43758.5 % 1) * 9;
      for (const X of c < 0 ? [x, x + p] : [x]) { g.fillStyle = `rgb(${v | 0},${v - 1 | 0},${v - 5 | 0})`; g.beginPath(); g.roundRect(X + 5, r * h + 5, w - 10, h - 10, 7); g.fill(); } }
    for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(${i % 2 ? '255,255,255' : '120,115,105'},${R(.03, .1)})`; g.fillRect(R(0, p), R(0, p), R(1, 5), R(1, 3)); } })), { foot: .7, grime: .15, mould: 0, top: TALL });
  brick.bumpMap = brick.map; brick.bumpScale = 3; brick.map.anisotropy = 8;
  const wall = (x0, z0, x1, z1, h, m) => { box(x0, z0, x1, z1, h, m, m, 0, parent); box(x0, z0, x1, z1, .22, cap, cap, h, parent); };
  wall(0, GHUR + 1.3, T0, 77, TALL, brick);                                                   // Nikhil's side
  wall(39 - T0, GHUR + 1.3, 39, 73, LOW, brick); wall(39 - T0, 73, 39, 100, TALL, brick);                                     // Monu's side
  for (const x of [0, 37.7]) { const h = (x ? LOW : TALL) + .7; box(x, GHUR, x + 1.3, GHUR + 1.3, h, brick, brick, 0, parent); box(x, GHUR, x + 1.3, GHUR + 1.3, .25, cap, cap, h, parent); }   // the wall ends in a pillar where the ghur gadda begins
  wall(-18.5, 77, T0, 77 + T0, TALL, white); wall(-18.5, 77 + T0, -18.5 + T0, 109.5, TALL, white);                      // behind Nikhil, along Golu
  wall(-18.5 + T0, 109.5 - T0, 13, 109.5, TALL, white); wall(13 - T0, 100 - T0, 13, 109.5 - T0, TALL, white); wall(13, 100 - T0, 39 - T0, 100, TALL, white);   // back, step, Pappu

  /* ---------- lawns, planting beds, paving ---------- */
  const flat = (x0, z0, x1, z1, y, m) => { const g = new T.PlaneGeometry(x1 - x0, z1 - z0), uv = g.attributes.uv, [a, b] = m.userData.size || [1, 1]; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (x1 - x0) / a, uv.getY(i) * (z1 - z0) / b); const o = put(new T.Mesh(g, m), (x0 + x1) / 2, y, (z0 + z1) / 2); o.rotation.x = -Math.PI / 2; return o; };
  const turf = paint(512, 6, 6, (g, p) => { g.fillStyle = '#4c6b25'; g.fillRect(0, 0, p, p); for (let i = 0; i < 26000; i++) { const x = R(0, p), y = R(0, p), a = R(0, 6.3), l = R(4, 12); g.strokeStyle = `hsla(${R(74, 100)},${R(38, 58)}%,${R(18, 42)}%,.7)`; g.lineWidth = R(.8, 1.8); g.beginPath(); g.moveTo(x, y); g.lineTo(x + l * Math.cos(a), y + l * Math.sin(a)); g.stroke(); } });
  const mulch = paint(512, 3, 3, (g, p) => { g.fillStyle = '#33261b'; g.fillRect(0, 0, p, p); for (let i = 0; i < 9000; i++) { const x = R(0, p), y = R(0, p), a = R(0, 6.3), l = R(3, 16), dry = i % 9 === 0; g.strokeStyle = dry ? `rgba(${R(150, 190) | 0},${R(125, 155) | 0},${R(80, 105) | 0},.8)` : `rgba(${R(30, 85) | 0},${R(22, 62) | 0},${R(14, 42) | 0},.8)`; g.lineWidth = R(1, 3.5); g.beginPath(); g.moveTo(x, y); g.lineTo(x + l * Math.cos(a), y + l * Math.sin(a)); g.stroke(); } });
  const stone = weather(paint(512, 7, 7, (g, p) => { g.fillStyle = '#dedbd2'; g.fillRect(0, 0, p, p); for (let i = 0; i < 700; i++) { const x = R(0, p), y = R(0, p), r = R(8, 60), l = g.createRadialGradient(x, y, 0, x, y, r); const c = i % 2 ? '255,253,246' : '176,168,150'; l.addColorStop(0, `rgba(${c},.09)`); l.addColorStop(1, `rgba(${c},0)`); g.fillStyle = l; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
    for (let i = 0; i < 6000; i++) { g.fillStyle = `rgba(90,84,72,${R(.04, .16)})`; g.fillRect(R(0, p), R(0, p), R(.6, 2), R(.6, 2)); } }), { foot: .1, grime: 0, mould: 0 });
  const kerb = plain('#a9a397', { roughness: 1 });

  const slabs = [], LITE = matchMedia('(pointer:coarse)').matches ? .6 : 1;      // phones draw fewer leaves
  const tufts = [];                                      // grass: [x, z, height, shade]
  const grow = (x0, z0, x1, z1, per, tall = .2) => { for (let i = 0, n = (x1 - x0) * (z1 - z0) * per * LITE; i < n; i++) tufts.push([R(x0, x1), R(z0, z1), tall * R(.6, 1.3), R(0, 1)]); };
  const lawn = (x0, z0, x1, z1) => { flat(x0, z0, x1, z1, .09, turf); grow(x0, z0, x1, z1, 52); };
  /* a run of slabs with grass growing in the joints */
  const pave = (x0, z0, x1, z1, nx, nz, gap = .2) => { flat(x0, z0, x1, z1, .08, turf); const w = (x1 - x0 + gap) / nx, d = (z1 - z0 + gap) / nz;
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const a = x0 + i * w, b = z0 + j * d; slabs.push([a + (w - gap) / 2, b + (d - gap) / 2, w - gap, d - gap]); if (i) grow(a - gap, b, a, b + d - gap, 60, .13); if (j) grow(a, b - gap, a + w - gap, b, 60, .13); } };
  const a = T0 + BED, L = 39 - T0 - BED, CAR = [a + .15, .15, a + 10.65, 22];
  pave(...CAR, 2, 5, .35);                                                                                              // car space
  const w = T0 + .15, W = w + PATH - .15, G = -18.5 + a, E = GHUR + 1.5;      // behind the ghur gadda the paths run right against the side walls; G = edge of the bamboo in the back garden
  pave(CAR[0], 22.2, a + PATH, GHUR - .1, 1, 4); pave(1.5, GHUR + .1, a + PATH, E - .2, 2, 1);                          // from the car space to the wall, on Nikhil's side
  pave(w, E, W, 80.4, 1, 14); pave(G + .15, 77.9, w - .2, 80.4, 5, 1); pave(G + .15, 80.6, G + PATH, 108.65, 1, 9);     // along Nikhil, turn, along Golu
  pave(a + PATH + .2, GHUR - 2.7, L - .15, GHUR - .1, 9, 1); pave(39 - W, GHUR + .1, 37.5, E - .2, 1, 1); pave(39 - W, E, 39 - w, 99.15, 1, 20);   // across the front of the house, and along Monu
  lawn(CAR[2] + .15, .4 + BED + .05, L - .1, GHUR - 2.8); lawn(a + PATH + .1, 22.1, CAR[2] + .15, GHUR - 2.8);          // front garden, on the whole ghur gadda
  lawn(G + PATH + .1, 80.5, 0, 108.7);                                                                                  // back-left garden
  box(0, 80.6, .3, 108.7, .2, kerb, kerb, 0, parent);

  /* ---------- decorative bamboo: a low, dense hedge with thin stems and small leaves ---------- */
  const TOP = 5;                                         // height of the hedge in feet
  const rows = [[T0, .4, a, GHUR], [L, .4, 39 - T0, GHUR], [CAR[2] + .1, .4, L, .4 + BED], [-18.5 + T0, 77 + T0, G, 109.5 - T0]];      // both sides of the ghur gadda, the front beside the car space, and a show row in the back garden
  const stemMap = paint(64, 1, 1, (g, p) => { g.fillStyle = '#fff'; g.fillRect(0, 0, p, p); g.fillStyle = 'rgba(70,60,30,.75)'; g.fillRect(0, 0, p, 3); g.fillStyle = 'rgba(255,255,240,1)'; g.fillRect(0, 3, p, 4); g.fillStyle = 'rgba(60,70,20,.2)'; g.fillRect(0, 7, p, 10); }); stemMap.map.wrapS = stemMap.map.wrapT = T.RepeatWrapping; stemMap.roughness = .55;
  const stem = new T.CylinderGeometry(.45, 1, 1, 6, 9, true); { const p = stem.attributes.position, uv = stem.attributes.uv; for (let i = 0; i < p.count; i++) { const t = p.getY(i) + .5; p.setY(i, t); p.setX(i, p.getX(i) + 13 * t * t * t); uv.setY(i, t * 13); } stem.computeVertexNormals(); }
  /* one spray: a fan of long folded leaves that hang from a twig */
  const spray = seedless => { const P = [], N = []; const v = new T.Vector3(), d = new T.Vector3(), s = new T.Vector3(), u = new T.Vector3(), at = new T.Vector3();
    for (let i = 0; i < 12; i++) { const t = i / 11, yaw = (i % 2 ? 1 : -1) * R(.25, 1.25) * (1 - .5 * t), drop = R(-.75, .12), len = R(.42, .72), w = len * R(.085, .115); at.set(R(-.05, .05), -.12 * t, t * .62); d.set(Math.sin(yaw) * Math.cos(drop), Math.sin(drop), Math.cos(yaw) * Math.cos(drop)); s.crossVectors(d, v.set(0, 1, 0)).normalize(); u.crossVectors(s, d);
      const pt = (f, k, up) => [at.x + d.x * len * f + s.x * w * k + u.x * up, at.y + d.y * len * f + s.y * w * k + u.y * up - .18 * len * f * f, at.z + d.z * len * f + s.z * w * k + u.z * up], A = pt(0, 0, 0), B = pt(.34, -1, .025), C = pt(1, 0, 0), D = pt(.34, 1, .025);
      for (const [q, side] of [[[A, B, C], -.35], [[A, C, D], .35]]) for (const c of q) { P.push(...c); v.set(s.x * side, 1, s.z * side).addScaledVector(d, .25).normalize(); N.push(v.x, v.y, v.z); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); return g; };
  const sprays = [spray(), spray(), spray()], leafMat = new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: .8 });
  /* leaves are lit from both sides alike, so the hedge has no black patches */
  leafMat.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal = normalize(vNormal);'); };
  const shade = paint(512, 5, 5, (g, p) => { g.clearRect(0, 0, p, p); for (let i = 0; i < 1500; i++) { const x = R(0, p), y = R(0, p), t = R(.5, 2.6), l = R(34, 66), w = R(4, 7); g.fillStyle = `hsl(${R(92, 112)},${R(42, 58)}%,${R(17, 31)}%)`; for (const ox of [0, -p, p]) for (const oy of [0, -p, p]) { if (x + ox < -70 || x + ox > p + 70 || y + oy < -70 || y + oy > p + 70) continue; g.save(); g.translate(x + ox, y + oy); g.rotate(t); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * .3, -w, l, 0); g.quadraticCurveTo(l * .3, w, 0, 0); g.fill(); g.restore(); } } });
  shade.map.wrapS = shade.map.wrapT = T.RepeatWrapping; shade.emissive.set('#5f8f3a'); shade.emissiveIntensity = .1; shade.alphaTest = .5; shade.side = T.DoubleSide;
  const o = new T.Object3D(), c = new T.Color(); o.rotation.order = 'YXZ';
  const many = (geo, mat, n, each) => { const im = new T.InstancedMesh(geo, mat, n); for (let i = 0; i < n; i++) { each(i); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, c); } im.castShadow = im.receiveShadow = true; im.raycast = () => {}; im.computeBoundingSphere(); parent.add(im); return im; };
  many(new T.BoxGeometry(), stone, slabs.length, i => { const [x, z, w, d] = slabs[i]; o.position.set(x, .105 + R(0, .012), z); o.rotation.set(0, 0, 0); o.scale.set(w, .13, d); c.setScalar(R(.94, 1.04)); });
  const house = parent; parent = screen;                 // the bamboo and its beds go in their own group, with their own tick
  for (const [x0, z0, x1, z1] of rows) {
    const alongZ = z1 - z0 > x1 - x0, len = alongZ ? z1 - z0 : x1 - x0, path = x0 > 20 ? -1 : 1, mid = alongZ ? (x0 + x1) / 2 : (z0 + z1) / 2, from = alongZ ? z0 : x0;
    flat(x0, z0, x1, z1, .1, mulch); block(x0, z0, x1, z1, TOP);
    if (!alongZ) { box(x0, z1 - .18, x1, z1, .24, kerb, kerb, 0, parent); box(x0, z0, x0 + .18, z1 - .18, .24, kerb, kerb, 0, parent); }
    else box(x1 > 20 ? x0 : x1 - .18, x1 > 20 ? z0 + BED : z0, x1 > 20 ? x0 + .18 : x1, z1, .24, kerb, kerb, 0, parent);
    if (z1 === GHUR) box(x1 > 20 ? x0 + .18 : 1.3, z1 - .18, x1 > 20 ? 37.7 : x1 - .18, z1, .24, kerb, kerb, 0, parent);
    const n = Math.ceil(len / 20), at = (s, w, y) => alongZ ? o.position.set(mid + w, y, s) : o.position.set(s, y, mid + w);
    for (let k = 0; k < n; k++) { const s0 = from + len * k / n, s1 = from + len * (k + 1) / n, S = s1 - s0, tops = [];
      many(stem, stemMap, Math.round(S * 5), () => { const s = R(s0, s1), h = TOP * R(.82, 1.08), r = R(.016, .03); at(s, R(-.7, .7), .08); o.rotation.set(R(-.035, .035), R(0, 6.3), R(-.035, .035)); o.scale.set(r, h, r); c.setHSL(R(.17, .27), R(.35, .5), R(.24, .42)); });
      for (const g of sprays) many(g, leafMat, Math.round(S * (alongZ ? 40 : 52) * LITE), () => {
        const y = .55 + (TOP - .55) * Math.pow(R(0, 1), .82), high = Math.max(0, Math.min(1, (y / TOP - .6) / .35)), open = R(0, 1) < .72, t = R(0, 1), face = !alongZ && R(0, 1) < .5 ? -1 : 1, w = face * (open ? .15 + (.55 + .2 * high) * t : -.6 * t), turn = face * (open ? 1 : -1);      // the front row is full on both sides, as it is seen from the road too
             // open = the side of the path, the other side is against the wall
        at(R(s0, s1), w * path, y + (y > TOP * .88 ? R(-.4, .25) : 0)); const out = alongZ ? 1.57 * path * turn : (path * turn > 0 ? 0 : 3.14), side = R(0, 1) < .5 ? -1 : 1;
        o.rotation.set(R(-.3, .7), out + side * (high > .5 && open ? R(0, 1.3) : R(.85, 1.6)), R(-.4, .4)); o.scale.setScalar(R(.42, .68)); const deep = open ? 1 - t : .6;
        c.setHSL(.275 - .05 * high + R(-.02, .02), R(.55, .72), (.17 + .1 * high + R(-.04, .06)) * (1 - .4 * deep)); });
      for (const w of [-.28, .3]) { const g = new T.PlaneGeometry(S - (n > 1 ? 0 : .5), TOP * .74), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * S + s0) / 2.6 + w, uv.getY(i) * TOP * .74 / 2.6); const m = put(new T.Mesh(g, shade), 0, 0, 0); at((s0 + s1) / 2, w, TOP * .5); m.position.copy(o.position); if (alongZ) m.rotation.y = Math.PI / 2; } }
  }

  parent = house;

  /* ghur gadda: iron posts pushed into the soil with thick wires between them, no brick or cement, so it can be taken out again.
     It runs along both sides and across the front by the road; only the car space stays open. */
  { const iron = new T.MeshStandardMaterial({ roughness: .45, metalness: .55 }), tube = new T.CylinderGeometry(1, 1, 1, 8), up = new T.Vector3(0, 1, 0), A = new T.Vector3(), B = new T.Vector3(), bars = [], knots = [];
    const bar = (p, q, w, col) => bars.push([p, q, w, col]), H = 6.4, wires = 11, X0 = .4, X1 = 38.6, Z0 = .25;
    const post = (x, z, big) => { bar([x, -.2, z], [x, H, z], big ? .12 : .085, '#6d7478'); bar([x, H, z], [x, H + .06, z], big ? .15 : .11, '#565c60'); };
    const run = (x0, z0, x1, z1, props) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 2.8)), ux = (x1 - x0) / L, uz = (z1 - z0) / L, at = t => [x0 + ux * L * t, z0 + uz * L * t];
      for (let i = 0; i <= n; i++) { const [x, z] = at(i / n); if (i && i < n) post(x, z, false); for (let k = 0; k < wires; k++) { const y = .45 + k * (H - .75) / (wires - 1); knots.push([x, y, z]); if (i < n) { const [mx, mz] = at((i + .5) / n), [ex, ez] = at((i + 1) / n); bar([x, y, z], [mx, y - .025, mz], .03, '#a9b1b5'); bar([mx, y - .025, mz], [ex, y, ez], .03, '#a9b1b5'); } } }
      if (props) for (const [t, d] of [[0, 1], [1, -1]]) { const [x, z] = at(t); bar([x, 4.8, z], [x + ux * 2 * d, 0, z + uz * 2 * d], .06, '#6d7478'); }      // slanting supports at both ends
      block(Math.min(x0, x1) - .15, Math.min(z0, z1) - .15, Math.max(x0, x1) + .15, Math.max(z0, z1) + .15, H); };
    for (const [x, z] of [[X0, Z0], [X0, GHUR - .2], [X1, Z0], [X1, GHUR - .2], [CAR[0] - .1, Z0], [CAR[2] + .1, Z0]]) post(x, z, true);
    run(X0, Z0, X0, GHUR - .2, true); run(X1, Z0, X1, GHUR - .2, true); run(X0, Z0, CAR[0] - .1, Z0, false); run(CAR[2] + .1, Z0, X1, Z0, true);
    many(tube, iron, bars.length, i => { const [p, q, w, col] = bars[i]; A.set(...p); B.set(...q); o.position.copy(A).add(B).multiplyScalar(.5); const l = A.distanceTo(B); o.quaternion.setFromUnitVectors(up, B.sub(A).normalize()); o.scale.set(w, l, w); c.set(col); });
    many(new T.TorusGeometry(.1, .022, 5, 10), iron, knots.length, i => { o.position.set(...knots[i]); o.rotation.set(Math.PI / 2, 0, 0); o.scale.setScalar(1.1); c.set('#8d9599'); }); }

  /* grass blades of the lawns and joints */
  { const P = [], N = []; for (let i = 0; i < 4; i++) { const t = i * 1.6 + .4, dx = Math.cos(t), dz = Math.sin(t), l = .35 + .12 * i; P.push(dx * .1 - dz * .035, 0, dz * .1 + dx * .035, dx * .1 + dz * .035, 0, dz * .1 - dx * .035, dx * l, 1 - .12 * i, dz * l); for (let k = 0; k < 3; k++) N.push(0, 1, 0); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); const im = many(g, leafMat, tufts.length, i => { const [x, z, h, s] = tufts[i]; o.position.set(x, .07, z); o.rotation.set(0, s * 6.3, 0); o.scale.set(.32, h, .32); c.setHSL(.215 + .055 * s, .5, .17 + .15 * ((s * 7.3) % 1)); }); im.castShadow = false; }
}
