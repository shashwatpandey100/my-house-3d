/* My house: our own walls on our own land, the house (house.js, rooms3d.js), the bamboo in front, tall plants along the back garden wall, the stone paths in grass and the car space.
   Feet; road at z = 0, x = 0 is Nikhil's side, x = 39 is Monu's side. Everything goes in one group, so the "My house" tick shows or hides all of it. */
import { weather } from './homes.js'; import { squares } from './fast.js'; import { buildRooms } from './rooms3d.js'; import graniteURL from './tex/granite.webp'; import graniteNURL from './tex/graniten.webp'; import { G, TREE, PORCH, START, plan } from './house.js';

const T0 = .75, TALL = 15, LOW = 6.78, SIDE = 12.85;          // wall thickness; height beside the neighbours' houses; the wall beside Monu, 7 ft with its top; the wall beside Nikhil, just higher than his house so it hides it
export const GHUR = 33;                      // from the road up to just before Nikhil's front wall, so our wall covers his whole house: nothing permanent may be built there
const BED = 2;                               // width of the bamboo strip

export function buildMyHouse({ T, R, box, paint, plain, parent, screen, roof, load }) {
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
  for (const m of [white, cap, brick]) m.shadowSide = T.DoubleSide;          // shadow starts right at the wall, so no line of sun shows in the corners
  const wall = (x0, z0, x1, z1, h, m) => { box(x0, z0, x1, z1, h, m, m, 0, parent); box(x0, z0, x1, z1, .22, cap, cap, h, parent); };
  wall(0, GHUR + 1.3, T0, 77, SIDE, brick);                                                   // Nikhil's side
  wall(39 - T0, GHUR + 1.3, 39, 99.25, LOW, brick);                                     // Monu's side
  for (const x of [0, 37.7]) { const h = (x ? LOW : SIDE) - .03; box(x, GHUR, x + 1.3, GHUR + 1.3, h, brick, brick, 0, parent); box(x, GHUR, x + 1.3, GHUR + 1.3, .25, cap, cap, h, parent); }   // the wall ends in a pillar where the ghur gadda begins
  wall(13 - T0, 100 - T0, 13, 109.5, TALL, white); wall(13, 100 - T0, 39, 100, TALL, white);      // step, Pappu; the walls round the courtyard are in house.js

  /* ---------- lawns, planting beds, paving ---------- */
  const flat = (x0, z0, x1, z1, y, m) => { const g = new T.PlaneGeometry(x1 - x0, z1 - z0), uv = g.attributes.uv, [a, b] = m.userData.size || [1, 1]; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (x1 - x0) / a, uv.getY(i) * (z1 - z0) / b); const o = put(new T.Mesh(g, m), (x0 + x1) / 2, y, (z0 + z1) / 2); o.rotation.x = -Math.PI / 2; return o; };
  const turf = paint(512, 6, 6, (g, p) => { g.fillStyle = '#4c6b25'; g.fillRect(0, 0, p, p); for (let i = 0; i < 26000; i++) { const x = R(0, p), y = R(0, p), a = R(0, 6.3), l = R(4, 12); g.strokeStyle = `hsla(${R(74, 100)},${R(38, 58)}%,${R(18, 42)}%,.7)`; g.lineWidth = R(.8, 1.8); g.beginPath(); g.moveTo(x, y); g.lineTo(x + l * Math.cos(a), y + l * Math.sin(a)); g.stroke(); } });
  const mulch = paint(512, 3, 3, (g, p) => { g.fillStyle = '#4a3826'; g.fillRect(0, 0, p, p); for (let i = 0; i < 9000; i++) { const x = R(0, p), y = R(0, p), a = R(0, 6.3), l = R(3, 16), dry = i % 5 < 3; g.strokeStyle = dry ? `rgba(${R(150, 200) | 0},${R(122, 165) | 0},${R(76, 112) | 0},.75)` : `rgba(${R(30, 85) | 0},${R(22, 62) | 0},${R(14, 42) | 0},.8)`; g.lineWidth = R(1, 3.5); g.beginPath(); g.moveTo(x, y); g.lineTo(x + l * Math.cos(a), y + l * Math.sin(a)); g.stroke(); } });
  const kerb = plain('#a9a397', { roughness: 1 });

  const slabs = [], LITE = matchMedia('(pointer:coarse)').matches ? .6 : 1;      // phones draw fewer leaves
  const tufts = [];                                      // grass: [x, z, height, shade]
  const grow = (x0, z0, x1, z1, per, tall = .2) => { for (let i = 0, n = (x1 - x0) * (z1 - z0) * per * LITE; i < n; i++) tufts.push([R(x0, x1), R(z0, z1), tall * R(.6, 1.3), R(0, 1)]); };
  const lawn = (x0, z0, x1, z1) => { flat(x0, z0, x1, z1, .09, turf); grow(x0, z0, x1, z1, 52); };
  /* paths after the last photo: long old granite slabs of different sizes laid in rows, with grass growing between them.
     Rows lie across the direction of walking. */
  const pave = (x0, z0, x1, z1, { along = 'z', piece = [1.7, 4.6], deep = [.78, 1.3], gap = .17, edge = .22 } = {}) => { flat(x0, z0, x1, z1, .085, turf); const Z = along === 'z', p0 = Z ? z0 : x0, p1 = Z ? z1 : x1, w0 = Z ? x0 : z0, w1 = Z ? x1 : z1, W = w1 - w0, sizes = []; let sum = 0;
    while (sum < p1 - p0) { const d = R(...deep); sizes.push(d); sum += d + gap; } const k = (p1 - p0 + gap) / sum; let p = p0;
    for (const d0 of sizes) { const d = d0 * k; let n = Math.max(1, Math.round(W / R(...piece))), cuts = [0]; for (let i = 1; i < n; i++) cuts.push(i / n + R(-.28, .28) / n); cuts.push(1);
      for (let i = 0; i < n; i++) { const a = w0 + cuts[i] * W + (i ? gap / 2 : R(0, edge)), b = w0 + cuts[i + 1] * W - (i < n - 1 ? gap / 2 : R(0, edge)), j = () => R(-.035, .035), q = [[a + j(), p + j()], [b + j(), p + j()], [b + j(), p + d - gap * k * .2 + j()], [a + j(), p + d - gap * k * .2 + j()]];
        slabs.push({ q: Z ? q : q.map(([u, v]) => [v, u]).reverse(), h: R(.145, .185), v: R(.8, 1.12), warm: R(-.03, .05) }); if (i) (Z ? grow(a - gap, p, a, p + d, 34, .13) : grow(p, a - gap, p + d, a, 34, .13)); }
      Z ? grow(w0, p + d - .02, w1, p + d + gap * k, 34, .13) : grow(p + d - .02, w0, p + d + gap * k, w1, 34, .13); p += d + gap * k; } };
  const a = T0 + BED, L = 39 - T0 - BED, CAR = [a + .15, .15, 13.4, 23], F = 47.25;       // F = front of the house
  /* ---------- decorative bamboo, after the user's photo: separate stems with bare feet, and loose crowns that hang from about waist height ---------- */
  const TOP = 8.5;                                         // height of the hedge in feet
  const rows = [[T0, .4, a, GHUR], [L, .4, 39 - T0, GHUR], [CAR[2] + .1, .4, L, .4 + BED]];      // both sides of the ghur gadda and the front beside the car space
  const stemMap = paint(64, 1, 1, (g, p) => { g.fillStyle = '#fff'; g.fillRect(0, 0, p, p); g.fillStyle = 'rgba(70,60,30,.75)'; g.fillRect(0, 0, p, 3); g.fillStyle = 'rgba(255,255,240,1)'; g.fillRect(0, 3, p, 4); g.fillStyle = 'rgba(60,70,20,.2)'; g.fillRect(0, 7, p, 10); }); stemMap.map.wrapS = stemMap.map.wrapT = T.RepeatWrapping; stemMap.roughness = .55;
  const stem = new T.CylinderGeometry(.14, 1, 1, 6, 9, true); { const p = stem.attributes.position, uv = stem.attributes.uv; for (let i = 0; i < p.count; i++) { const t = p.getY(i) + .5; p.setY(i, t); p.setX(i, p.getX(i) + 6 * t * t * t); uv.setY(i, t * 13); } stem.computeVertexNormals(); }
  /* one spray: a fan of long folded leaves that hang from a twig */
  const spray = (n = 12, fat = 1) => { const P = [], N = []; const v = new T.Vector3(), d = new T.Vector3(), s = new T.Vector3(), u = new T.Vector3(), at = new T.Vector3();
    for (let i = 0; i < n; i++) { const t = i / (n - 1), yaw = (i % 2 ? 1 : -1) * R(.25, 1.25) * (1 - .5 * t), drop = R(-.75, .12), len = R(.42, .72), w = len * R(.07, .095) * fat; at.set(R(-.05, .05), -.12 * t, t * .62); d.set(Math.sin(yaw) * Math.cos(drop), Math.sin(drop), Math.cos(yaw) * Math.cos(drop)); s.crossVectors(d, v.set(0, 1, 0)).normalize(); u.crossVectors(s, d);
      const pt = (f, k, up) => [at.x + d.x * len * f + s.x * w * k + u.x * up, at.y + d.y * len * f + s.y * w * k + u.y * up - .18 * len * f * f, at.z + d.z * len * f + s.z * w * k + u.z * up], A = pt(0, 0, 0), B = pt(.34, -1, .025), C = pt(1, 0, 0), D = pt(.34, 1, .025);
      for (const [q, side] of [[[A, B, C], -.35], [[A, C, D], .35]]) for (const c of q) { P.push(...c); v.set(s.x * side, 1, s.z * side).addScaledVector(d, .25).normalize(); N.push(v.x, v.y, v.z); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); return g; };
  const sprays = [spray(), spray(), spray()], plants = [], keepR = R; { let s = 5; R = (a, b) => a + (s = s * 16807 % 2147483647) / 2147483647 * (b - a); } const lean = [spray(5, 1.9), spray(5, 1.9), spray(5, 1.9)]; R = keepR; const leafMat = new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: .8 });
  /* leaves are lit from both sides alike, so the hedge has no black patches */
  leafMat.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal = normalize(vNormal);'); };
  const o = new T.Object3D(), c = new T.Color(); o.rotation.order = 'YXZ';
  const many = (geo, mat, n, each) => { const im = new T.InstancedMesh(geo, mat, n); for (let i = 0; i < n; i++) { each(i); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, c); } im.castShadow = im.receiveShadow = true; im.raycast = () => {}; im.computeBoundingSphere(); parent.add(im); return im; };
  /* a list of slabs as one piece: uneven corners, worn edges */
  let slabMat = null; const lay = (slabs, look) => { const P = [], N = [], U = [], C = [], tint = (s, k) => [s.v * k * (1 + s.warm), s.v * k, s.v * k * (1 - s.warm)]; const tri = (a, b, d, n, s, k) => { for (const p of [a, b, d]) { P.push(...p); N.push(...n); U.push(p[0] / 4 + s.h * 40, p[2] / 4 + s.v * 9); C.push(...tint(s, k)); } };
    for (const s of slabs) { const mx = s.q.reduce((t, p) => t + p[0], 0) / 4, mz = s.q.reduce((t, p) => t + p[1], 0) / 4, inn = s.q.map(([x, z]) => { const dx = x - mx, dz = z - mz; return [x - Math.sign(dx) * .045, s.h, z - Math.sign(dz) * .045]; }), out = s.q.map(([x, z]) => [x, s.h - .04, z]), low = s.q.map(([x, z]) => [x, .05, z]);
      tri(inn[0], inn[2], inn[1], [0, 1, 0], s, 1); tri(inn[0], inn[3], inn[2], [0, 1, 0], s, 1);
      for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, ex = s.q[j][0] - s.q[i][0], ez = s.q[j][1] - s.q[i][1], l = Math.hypot(ex, ez), n = [ez / l, 0, -ex / l], b = [n[0] * .7, .7, n[2] * .7]; tri(inn[i], inn[j], out[j], b, s, .96); tri(inn[i], out[j], out[i], b, s, .96); tri(out[i], out[j], low[j], n, s, .8); tri(out[i], low[j], low[i], n, s, .8); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3));
    const wrap = t => { t.wrapS = t.wrapT = T.RepeatWrapping; return t; }; slabMat ||= new T.MeshStandardMaterial({ map: wrap(load(graniteURL, true)), normalMap: wrap(load(graniteNURL, false)), vertexColors: true, side: T.DoubleSide, roughness: .92, ...look }); const m = new T.Mesh(g, slabMat); m.castShadow = m.receiveShadow = true; m.raycast = () => {}; parent.add(m); return m; };
  const look = { normalScale: new T.Vector2(.9, .9), color: '#e8e2d6' };

  const rooms = buildRooms({ T, R, load, paint, parent, roof });
  let bedsAt;

  /* plants at the front, as in the photo: big heart-shaped leaves in a bed, and clay pots beside the steps */
  {
    const S = 7, P = [], N = [], I = []; for (let i = 0; i <= S; i++) for (const k of [-1, 0, 1]) { const t = i / S, w = .5 * Math.pow(Math.sin(Math.PI * Math.min(1, t * .93 + .07)), .7) * (1 - .25 * t); P.push(k * w, .1 * Math.abs(k) - .32 * t * t + (i % 2 ? .02 : 0), t - .16 * Math.abs(k) * (1 - t)); N.push(-k * .3, 1, .25 * t); if (i < S && k < 1) { const a = i * 3 + k + 1; I.push(a, a + 3, a + 1, a + 1, a + 3, a + 4); } }
    const big = new T.BufferGeometry(); big.setAttribute('position', new T.Float32BufferAttribute(P, 3)); big.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); big.setIndex(I);
    const leaves = [], stems = [], bush = (x, z, h, n, b = 0) => { for (let i = 0; i < n; i++) { const a = R(0, 6.283), u = R(.45, 1), r = R(.1, .55); leaves.push([x + r * Math.cos(a), b + h * u, z + r * Math.sin(a) * .7, a, R(.55, 1.05) * (h / 2.2), u]); stems.push([x, z, x + r * Math.cos(a), h * u, z + r * Math.sin(a) * .7, b]); } };
    const bed = (x0, z0, x1, z1, y, lo, hi, per = .85) => { flat(x0, z0, x1, z1, y, mulch); const X = x1 - x0 > z1 - z0, W = X ? z1 - z0 : x1 - x0; for (let t = (X ? x0 : z0) + .4; t < (X ? x1 : z1) - .3; t += R(per * .8, per * 1.25)) for (let k = 0, n = Math.max(1, Math.round(W / 1.3)); k < n; k++) { const w = W * (k + .5) / n + R(-.2, .2); X ? bush(t, z0 + w, R(lo, hi) * (1.15 - .3 * k / n), 9, y) : bush(x0 + w, t, R(lo, hi) * (1.15 - .3 * k / n), 9, y); } };
    bed(-12.8, 106.5, -4.7, 108.7, G + .45, 1.5, 2.9);                                                                   // under the upper stairs
    const round = (x, z, r, y, n, stones) => { const m = new T.Mesh(new T.CircleGeometry(r, 28), mulch); m.rotation.x = -Math.PI / 2; put(m, x, y + .03, z); for (let i = 0; i < n + 2; i++) { const t = i * 6.3 / (n + 2) + R(-.15, .15), q = R(.4, .77) * r; bush(x + q * Math.cos(t), z + q * Math.sin(t), R(.9, 1.9), 8, y); }
      stones = Math.round(r * 8.5); for (let i = 0; i < stones; i++) { const t = i / stones * 6.283, k = R(.22, .42), b = new T.Mesh(new T.DodecahedronGeometry(k, 0), kerb); b.scale.y = .7; b.rotation.set(R(0, 3), R(0, 3), 0); b.castShadow = true; put(b, x + r * Math.cos(t), y + .1, z + r * Math.sin(t)); } };
    const [tx, tz] = TREE; round(tx, tz, 1.75, G, 7);
    /* the tree in the courtyard: slim, with a bare forked trunk and bunches of long leaves at the tips, so the stairs behind it stay in view */
    { const wood = [], tips = [], V = (x, y, z) => new T.Vector3(x, y, z), up = V(0, 1, 0); const branch = (p, d, len, r, k) => { let q = p; for (let i = 0; i < 3; i++) { const e = q.clone().addScaledVector(d, len / 3); wood.push([q, e, r * (1 - .1 * i)]); q = e; d = d.clone().add(V(R(-.12, .12), .07, R(-.12, .12))).normalize(); }
        if (!k) { tips.push([q, d]); return; } if (k < 3 && R(0, 1) < .5) tips.push([q, d]); const n = k === 4 ? 3 : 2, t0 = R(0, 6.283); for (let i = 0; i < n; i++) { const t = t0 + i * 6.283 / n + R(-.35, .35), w = R(.42, .72); branch(q, d.clone().addScaledVector(V(Math.cos(t), .12, Math.sin(t)), w).normalize(), len * R(.68, .84), r * .7, k - 1); } };
      branch(V(tx, G, tz), V(.07, 1, -.04).normalize(), 4.6, .2, 4); block(tx - .3, tz - .3, tx + .3, tz + .3, 7);
      many(new T.CylinderGeometry(.92, 1, 1, 7), new T.MeshStandardMaterial({ roughness: .95 }), wood.length, i => { const [p, q, r] = wood[i], l = p.distanceTo(q); o.position.copy(p).add(q).multiplyScalar(.5); o.quaternion.setFromUnitVectors(up, q.clone().sub(p).normalize()); o.scale.set(r, l * 1.03, r); c.setHSL(.07, .16, R(.3, .38)); });
      const lf = []; for (const [p, d] of tips) for (let i = 0, n = Math.round(15 * LITE); i < n; i++) lf.push([p, i * 2.4 + R(-.3, .3), R(-.75, .5), R(.75, 1.25), R(0, 1)]);
      many(big, leafMat, lf.length, i => { const [p, t, tilt, l, k] = lf[i]; o.position.set(p.x, p.y + R(-.12, .1), p.z); o.rotation.set(tilt, t, R(-.25, .25)); o.scale.set(l * .5, l, l); c.setHSL(R(.24, .29), R(.45, .62), .15 + .13 * k + .06 * Math.max(0, -tilt)); }); }
    const clay = plain('#a6593a'), pots = [[-5, 99.9, G, .5, 1, 'snake'], [-16.8, 107.8, G, .5, 1, 'fern'], [-16.7, 78.9, G, .62, 1.1, 'snake'], [-15.2, 78.7, G, .45, .85, 'fern'], [-.4, 78.7, G, .5, .95, 'fern'], [4.8, 98.4, G, .45, .9, 'snake'], [7.95, 88.5, G, .4, .8, 'fern']];
    const potted = list => { const fern = [], blade = [];
    for (const [x, z, y, r, h, k] of list) { const m = new T.Mesh(new T.LatheGeometry([[0, .02], [r * .68, 0], [r * .92, h * .8], [r * 1.06, h * .8], [r * 1.06, h], [r * .9, h], [r * .86, h * .86], [0, h * .86]].map(p => new T.Vector2(...p)), 18), clay); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m);
      if (k === 'fern') for (let i = 0; i < 34; i++) { const t = R(0, 6.283); fern.push([x + r * .5 * Math.cos(t), y + h * .95 + R(0, .3), z + r * .5 * Math.sin(t), t, r * 2.3]); } else for (let i = 0; i < 13; i++) { const t = R(0, 6.283), q = R(0, r * .6); blade.push([x + q * Math.cos(t), y + h * .85, z + q * Math.sin(t), t, R(1.1, 2.1)]); } }
    many(sprays[0], leafMat, fern.length, i => { const [x, y, z, t, s] = fern[i]; o.position.set(x, y, z); o.rotation.set(R(-.7, .1), Math.PI / 2 - t + R(-.3, .3), 0); o.scale.setScalar(s * R(.8, 1.2)); c.setHSL(R(.25, .29), R(.45, .6), R(.18, .3)); });
    const sword = new T.BufferGeometry(); sword.setAttribute('position', new T.Float32BufferAttribute([-.07, 0, 0, .07, 0, 0, .1, .5, .02, -.07, 0, 0, .1, .5, .02, -.1, .5, .02, -.1, .5, .02, .1, .5, .02, 0, 1, .07], 3)); sword.setAttribute('normal', new T.Float32BufferAttribute(new Array(9).fill([0, .5, .87]).flat(), 3));
    many(sword, leafMat, blade.length, i => { const [x, y, z, t, h] = blade[i]; o.position.set(x, y, z); o.rotation.set(R(.02, .16), Math.PI / 2 - t, 0); o.scale.set(1.1, h, 1); c.setHSL(R(.25, .32), .38, R(.2, .32)); }); };
    potted(pots);
    const beds = leaves.length;                      // what is planted so far stays the same in both widths
    many(big, leafMat, beds, i => { const [x, y, z, t, s, u] = leaves[i]; o.position.set(x, y, z); o.rotation.set(R(.1, .55), Math.PI / 2 - t + R(-.4, .4), R(-.2, .2)); o.scale.setScalar(s); c.setHSL(R(.23, .28), R(.5, .65), R(.17, .27) + .07 * u); });
    many(new T.CylinderGeometry(.018, .028, 1, 5), new T.MeshStandardMaterial({ roughness: .8 }), stems.length, i => { const [x, z, X, y, Z, b] = stems[i], h = Math.hypot(X - x, y, Z - z); o.position.set((x + X) / 2, b + y / 2, (z + Z) / 2); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(X - x, y, Z - z).normalize()); o.scale.set(1, h, 1); c.setHSL(.24, .4, .25); });
    /* along the verandah: a bed on both sides of the steps and a pot beside each end of them. The low edge is made so that it does not stop anyone */
    bedsAt = ({ X1, MID, D, E }) => { leaves.length = stems.length = 0; const step = D / 2 + 1;
      const long = Math.min(MID - step - .1 - E - .35, X1 - .05 - MID - step - .1, L - MID - step - .2), side = Math.min(MID - E - .35, L - .1 - MID) - .85;
      round(MID, 9.8, 1.9, .1, 7, 9); bed(L, GHUR + 1.4, 38.2, PORCH - 1.1, .1, 1.2, 2.3); flat(L, GHUR, 37.7, GHUR + 1.4, .1, mulch); { const m = new T.Mesh(new T.BoxGeometry(.18, .24, PORCH - 1.1 - GHUR).toNonIndexed(), kerb); m.castShadow = true; put(m, L + .09, .12, (GHUR + PORCH - 1.1) / 2); }      // the hedge's bed goes on to the verandah, so both sides of the garden end in a straight line
      for (const [p, q] of [[MID - step - .1 - long, MID - step - .1], [MID + step + .1, MID + step + .1 + long]]) if (q - p > 1) { bed(p, PORCH - 1, q, PORCH - .06, .13, 1.1, 1.8); put(new T.Mesh(new T.BoxGeometry(q - p, .3, .1).toNonIndexed(), kerb), (p + q) / 2, .15, PORCH - 1.01); }
      many(big, leafMat, leaves.length, n => { const [x, y, z, t, s, u] = leaves[n]; o.position.set(x, y, z); o.rotation.set(R(.1, .55), Math.PI / 2 - t + R(-.4, .4), R(-.2, .2)); o.scale.setScalar(s); c.setHSL(R(.23, .28), R(.5, .65), R(.17, .27) + .07 * u); });
      potted([[MID + step + .75, 38.4, .1, .62, .85, 'fern'], [MID - step - .75, 38.4, .1, .62, .85, 'fern'], ...(side > step + 2 ? [[MID - side, 34.6, .1, .5, 1, 'snake'], [MID + side, 34.6, .1, .5, 1, 'snake']] : [])]); }; }
  const house = parent; parent = screen;                 // the bamboo and its beds go in their own group, with their own tick
  for (const [x0, z0, x1, z1] of rows) {
    const alongZ = z1 - z0 > x1 - x0, len = alongZ ? z1 - z0 : x1 - x0, path = x0 > 20 ? -1 : 1, mid = alongZ ? (x0 + x1) / 2 : (z0 + z1) / 2, from = alongZ ? z0 : x0;
    flat(x0, z0, x1, z1, .1, mulch); block(x0, z0, x1, z1, TOP);
    if (!alongZ) { box(x0, z1 - .18, x1, z1, .24, kerb, kerb, 0, parent); box(x0, z0, x0 + .18, z1 - .18, .24, kerb, kerb, 0, parent); }
    else box(x1 > 20 ? x0 : x1 - .18, x1 > 20 ? z0 + BED : z0, x1 > 20 ? x0 + .18 : x1, z1, .24, kerb, kerb, 0, parent);
    if (z1 === GHUR) box(x1 > 20 ? x0 + .18 : 1.3, z1 - .18, x1 > 20 ? 37.7 : x1 - .18, z1, .24, kerb, kerb, 0, parent);
    const n = Math.ceil(len / 20), at = (s, w, y) => alongZ ? o.position.set(mid + w, y, s) : o.position.set(s, y, mid + w);
    for (let k = 0; k < n; k++) { const s0 = from + len * k / n, s1 = from + len * (k + 1) / n, stems = [], tuft = [];
      for (let t = s0 + R(.2, .7); t < s1 - .1; t += R(.75, 1.35)) { stems.push([t, R(-.3, .3), TOP * R(.8, 1.06)]); if (R(0, 1) < .3) stems.push([t + R(.12, .26), R(-.3, .3), TOP * R(.7, .95)]); }      // now and then two stems from one root
      for (const [t, w, h] of stems) { const foot = h * R(.3, .43);                        // where the crown begins; below it the stem is bare
        const add = (y, rad) => { const a = R(0, 6.28), q = rad * Math.sqrt(R(.05, 1)); tuft.push([t + 1.25 * q * Math.cos(a), Math.max(-.6, Math.min(.85, path * (w + .75 * q * Math.sin(a)) + .1)) * path, y, a, q / rad, Math.max(0, Math.min(1, (y / TOP - .62) / .33))]); };
        for (let i = 0, m = Math.round(44 * LITE); i < m; i++) { const u = R(0, 1); add(foot + (h - foot) * u, .35 + .75 * Math.sin(Math.PI * Math.min(1, .18 + .8 * u))); }
        for (let i = 0; i < 6; i++) add(h + R(-.35, .12), .22);                           // the tip is leafy too
        if (R(0, 1) < .28) { const y = R(1.5, foot - .3); for (let i = 0; i < 7; i++) add(y + R(-.3, .3), .5); } }                  // a small low branch on some stems
      many(stem, stemMap, stems.length, i => { const [t, w, h] = stems[i], r = R(.045, .075); at(t, w, .08); o.rotation.set(R(-.03, .03), R(0, 6.3), R(-.03, .03)); o.scale.set(r, h, r); c.setHSL(R(.14, .24), R(.3, .45), R(.2, .36)); });
      for (const [j, g] of sprays.entries()) { const mine = tuft.filter((_, i) => i % 3 === j); if (mine.length) plants.push(many(g, leafMat, mine.length, i => { const [t, w, y, a, out, high] = mine[i], ds = Math.cos(a), dw = Math.sin(a);
        at(t, w, y); o.rotation.set(R(.05, .85), (alongZ ? Math.atan2(dw, ds) : Math.atan2(ds, dw)) + R(-.5, .5), R(-.35, .35)); o.scale.setScalar(R(.7, 1.1));
        c.setHSL(.285 - .06 * high + R(-.02, .02), R(.55, .74), (.15 + .13 * high + R(-.03, .06)) * (.62 + .38 * out)); })), plants.at(-1).userData.steps = [[34, g], [1e9, lean[j]]]; } }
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

  /* ---------- everything that moves when the house changes size: the front path, lawns, beds, pots, the paving of the lane beside Monu ---------- */
  const blade = (() => { const P = [], N = []; for (let i = 0; i < 4; i++) { const t = i * 1.6 + .4, dx = Math.cos(t), dz = Math.sin(t), l = .35 + .12 * i; P.push(dx * .1 - dz * .035, 0, dz * .1 + dx * .035, dx * .1 + dz * .035, 0, dz * .1 - dx * .035, dx * l, 1 - .12 * i, dz * l); for (let k = 0; k < 3; k++) N.push(0, 1, 0); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); return g; })();
  let garden = null;
  rooms.front = cfg => { const p = plan(cfg), { X0, X1, MID, D, E } = p, step = D / 2 + 1, S0 = PORCH - 2.25, F = 47.25, keep = R, was = parent;
    let seed = 99; R = (a, b) => a + (seed = seed * 16807 % 2147483647) / 2147483647 * (b - a);      // the same grass every time
    if (garden) { garden.traverse(m => { if (m.isInstancedMesh) m.dispose(); else m.geometry?.dispose(); }); garden.removeFromParent(); }
    garden = new T.Group(); house.add(garden); parent = garden; slabs.length = tufts.length = 0;
    /* the same on both sides of the main door: a path straight to the steps, a path across from edge to edge, lawns left and right, a round bed in the middle of the front lawn */
    pave(13.5, 17.2, L - .1, 22.4, { along: 'x' }); pave(MID - 3, 22.45, MID + 3, S0);
    for (const q of [[13.5, .4 + BED + .05, L - .1, 17.15], [MID + 3.05, 22.45, L - .1, GHUR], [13.5, 22.45, MID - 3.05, 23.1], [E + .1, 23.1, MID - 3.05, GHUR], [E + .35, GHUR, MID - 3.05, S0], [MID + 3.05, GHUR, L - .1, S0], [E + .35, S0, MID - step - .05, PORCH - 1.05], [MID + step + .05, S0, L - .1, PORCH - 1.05]]) if (q[2] - q[0] > .2) lawn(...q);
    if (X1 < 37.9) lawn(X1 + .05, PORCH - 1.05, 38.23, F - 1.05);
    if (p.R >= 1) pave(X1 + .02, F - 1, 38.23, 99.2);                                   // the lane beside Monu
    lay(slabs, look); bedsAt(p);
    for (let i = tufts.length; i--;) { const [x, z] = tufts[i]; if (z > 22.9 && x < E + (z > 33 ? .4 : .12)) { tufts[i] = tufts[tufts.length - 1]; tufts.pop(); } }      // no grass on the lane
    rooms.plants = [...plants];
    for (const some of squares(tufts.map(([x, z, h, s]) => [x, h, z, s]), 13)) { some.sort((a, b) => (a[3] * 97 % 1) - (b[3] * 97 % 1)); rooms.plants.push(many(blade, leafMat, some.length, i => { const [x, h, z, s] = some[i]; o.position.set(x, .07, z); o.rotation.set(0, s * 6.3, 0); o.scale.set(.32, h, .32); c.setHSL(.215 + .055 * s, .5, .17 + .15 * ((s * 7.3) % 1)); })); const g = rooms.plants.at(-1); g.castShadow = false; g.userData.share = [[26, 1], [55, .55], [1e9, .25]]; g.userData.all = some.length; }      // mixed order, so any part of the list is spread over the whole square
    parent = was; R = keep; };
  rooms.front(START);
  return rooms;
}
