/* The neighbours' houses, built from the user's photos. Feet; fronts face the road (towards smaller z). Seen from the road, LEFT is the bigger x. */
import pappuURL from './tex/pappu.webp'; import redURL from './tex/redbrick.webp';

/* Weather on a wall, worked out per pixel from its place in the world: damp and mud at the foot, black mould running down from the top, stains, bare patches */
export const weather = (m, { base = 0, foot = 1.6, grime = .5, top = 11.5, mould = .3, peel = 0, moss = 0 }) => {
  const n = v => v.toFixed(3);
  m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
    { bool lying = abs(inverseTransformDirection(normalize(vNormal), viewMatrix).y) > .6; float y = vFogY; vec2 s = lying ? vFogXZ : vec2(vFogXZ.x + vFogXZ.y, y); float u = s.x;
      float a = fn(s * .45 + 3.), b = fn(s * 1.9 + 9.), c = fn(s * 8.), run = lying ? a : fn(vec2(u * 3.1, y * .25) + 5.), fine = lying ? c : fn(vec2(u * 11., y * .9));
      vec3 d = diffuseColor.rgb; d *= (.9 + .14 * a) * (.96 + .07 * c);
      float bare = smoothstep(.66, .76, .5 * a + .3 * b + .2 * c) * ${n(peel)}; d = mix(d, vec3(.33, .315, .275) * (.75 + .5 * c), bare);
      float low = 1. - smoothstep(0., ${n(foot)}, y - ${n(base)} - 1.1 * (b - .5) - .5 * (c - .5)); d = mix(d, d * mix(vec3(.6, .5, .36), vec3(.4, .44, .27), ${n(moss)}), low * ${n(grime)} * (.55 + .6 * c));
      float high = smoothstep(${n(top - 2.6)}, ${n(top)}, y + 2.6 * (run - .5) + 1.2 * (fine - .5)); d = mix(d, vec3(.055, .055, .05), high * ${n(mould)} * (.45 + .55 * fine));
      d *= 1. - ${n(mould * .35)} * smoothstep(.62, .8, run) * smoothstep(${n(base + 2)}, ${n(top)}, y); diffuseColor.rgb = d; }`); };
  m.customProgramCacheKey = () => [base, foot, grime, top, mould, peel, moss].join(); return m;
};

/* Collects many small blocks and sticks and draws them together, so detail stays cheap */
export function kit(T, parent, mat) {
  const list = { box: [], pole: [], ball: [] }, o = new T.Object3D(), c = new T.Color(), up = new T.Vector3(0, 1, 0), A = new T.Vector3(), B = new T.Vector3();
  const add = (k, color) => { o.updateMatrix(); list[k].push([o.matrix.clone(), color]); o.rotation.set(0, 0, 0); };
  return {
    bit(x0, y0, z0, x1, y1, z1, color) { o.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); o.scale.set(x1 - x0, y1 - y0, z1 - z0); add('box', color); },
    brick(x, y, z, l, h, w, turn, color, tilt = 0) { o.position.set(x, y, z); o.rotation.set(tilt, turn, tilt * .7); o.scale.set(l, h, w); add('box', color); },
    pole(a, b, r, color) { A.set(...a); B.set(...b); o.position.copy(A).add(B).multiplyScalar(.5); const L = A.distanceTo(B); o.quaternion.setFromUnitVectors(up, B.sub(A).normalize()); o.scale.set(r, L * 1.02, r); add('pole', color); },
    ball(x, y, z, a, b, d, color) { o.position.set(x, y, z); o.scale.set(a, b, d); add('ball', color); },
    done() { const geo = { box: new T.BoxGeometry(), pole: new T.CylinderGeometry(.8, 1, 1, 7), ball: new T.SphereGeometry(1, 10, 7) };
      for (const k in list) { const l = list[k]; if (!l.length) continue; const im = new T.InstancedMesh(geo[k], mat || new T.MeshStandardMaterial({ roughness: .85 }), l.length); l.forEach(([m, col], i) => { im.setMatrixAt(i, m); im.setColorAt(i, c.set(col)); }); im.castShadow = im.receiveShadow = true; im.raycast = () => {}; parent.add(im); } }
  };
}

export function homeKit({ T, M, box, photo, paint, plain, R, world }) {
  const wrap = m => { m.map.wrapS = m.map.wrapT = T.RepeatWrapping; m.bumpMap = m.map; m.bumpScale = 2.2; return m; };
  const bright = (m, k) => { m.color.setRGB(k, k * .97, k * .95); return m; };
  Object.assign(M, {
    red: weather(bright(wrap(photo(redURL, 6.6, 7.1)), 1.75), { grime: .75, moss: .8, foot: 2.4, mould: .75, top: 11.4 }),
    plaster: weather(plain('#eeece4', { roughness: .95 }), { grime: .45, foot: 1.6, mould: .12, top: 12.6 }),
    oldPlaster: weather(plain('#e9e6dc', { roughness: 1 }), { base: 1.9, foot: 3.2, grime: 1, mould: .8, top: 11.6, peel: .75 }),
    cement: weather(plain('#a9a698', { roughness: 1 }), { foot: 1.5, grime: .8, moss: .7, top: 2.6, mould: .4 }),
    coping: weather(plain('#6d6a60', { roughness: 1 }), { top: 11, mould: .8, grime: 0 }),
    yellow: weather(plain('#cdb983', { roughness: .95 }), { grime: .5, foot: 1.8, mould: .25, top: 13.2 }),
    floor: weather(plain('#8f8f88', { roughness: .55 }), { grime: .5, foot: 3, mould: 0 }),
    /* window glass that shows sky and trees, and a dim room behind an open door */
    pane: paint(256, 1, 1, (g, p) => { const l = g.createLinearGradient(0, 0, 0, p); l.addColorStop(0, '#5b6d72'); l.addColorStop(.35, '#2c3a36'); l.addColorStop(1, '#0d1212'); g.fillStyle = l; g.fillRect(0, 0, p, p);
      for (let i = 0; i < 130; i++) { g.fillStyle = `rgba(${R(20, 60) | 0},${R(50, 90) | 0},${R(30, 50) | 0},.35)`; g.beginPath(); g.ellipse(R(0, p), R(p * .2, p * .7), R(6, 26), R(5, 18), 0, 0, 7); g.fill(); } }),
    room: paint(256, 1, 1, (g, p) => { g.fillStyle = '#0c0b09'; g.fillRect(0, 0, p, p); const l = g.createLinearGradient(0, p, 0, p * .55); l.addColorStop(0, '#4a4438'); l.addColorStop(1, '#14120e'); g.fillStyle = l; g.fillRect(0, p * .8, p, p * .2);
      g.fillStyle = '#2a2822'; g.fillRect(p * .3, p * .2, p * .4, p * .62); g.fillStyle = '#6f6c62'; g.fillRect(p * .4, p * .3, p * .2, p * .5); for (const [x, y, r, c] of [[.68, .8, .1, '#8a7a2a'], [.82, .78, .12, '#6f6426'], [.76, .68, .08, '#8d8468'], [.2, .84, .09, '#3b3430']]) { g.fillStyle = c; g.beginPath(); g.ellipse(p * x, p * y, p * r, p * r * .9, 0, 0, 7); g.fill(); } })
  });
  M.pane.roughness = .15; M.room.roughness = 1;
  const B = kit(T, world);
  const put = (m, x, y, z, parent) => { m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };
  /* a front wall with real openings in it: holes are [x0, y0, x1, y1] */
  function skin(x0, x1, z, y0, y1, t, mat, holes, parent = world) {
    const box2 = (a, b, c, d, S) => { const s = new S(); s.moveTo(a, b); s.lineTo(c, b); s.lineTo(c, d); s.lineTo(a, d); s.closePath(); return s; }, s = box2(x0, y0, x1, y1, T.Shape); s.holes = holes.map(h => box2(...h, T.Path));
    return put(new T.Mesh(new T.ExtrudeGeometry(s, { depth: t, bevelEnabled: false }), mat), 0, 0, z, parent);
  }
  /* a long piece with the same outline all along it; outline points are [z, y] */
  function prism(x0, x1, pts, mat, parent = world) {
    const s = new T.Shape(pts.map(([z, y]) => new T.Vector2(z, y))), m = put(new T.Mesh(new T.ExtrudeGeometry(s, { depth: x1 - x0, bevelEnabled: false }), mat), x1, 0, 0, parent); m.rotation.y = -Math.PI / 2; return m;
  }
  const sheet = (x, y, z, w, h, mat, parent = world) => { const m = put(new T.Mesh(new T.PlaneGeometry(w, h), mat), x, y, z, parent); m.rotation.y = Math.PI; m.castShadow = false; return m; };
  const wood = '#38201a';
  /* parts keep their own small-block kit per group, so Monu's future house can be hidden */
  const kits = new Map([[world, B]]), K = p => { if (!kits.has(p)) kits.set(p, kit(T, p)); return kits.get(p); };
  function windowIn(cx, z, y, w, h, parent) {            // sits inside an opening of the wall
    const k = K(parent), x0 = cx - w / 2, x1 = cx + w / 2, top = y + h * .8, t = .2; sheet(cx, y + h / 2, z + .08, w, h, M.pane, parent);
    for (const [a, b, c, d] of [[x0, y, x0 + t, y + h], [x1 - t, y, x1, y + h], [x0, y, x1, y + t], [x0, y + h - t, x1, y + h], [x0, top - .1, x1, top + .1]]) k.bit(a, b, z - .14, c, d, z + .1, wood);
    for (const i of [1, 2]) { const x = x0 + w * i / 3; k.bit(x - .12, y, z - .12, x + .12, y + h, z + .1, wood); }
    for (let x = x0 + .3; x < x1 - .1; x += .17) k.bit(x, top, z - .02, x + .025, y + h, z + .02, '#2a211c'); for (let v = top + .2; v < y + h - .1; v += .17) k.bit(x0, v, z - .02, x1, v + .025, z + .02, '#2a211c');
    for (let x = x0 + .4; x < x1 - .2; x += .42) k.bit(x, y + .1, z - .02, x + .04, top, z + .02, '#4a4440');
  }
  const cornice = (x0, x1, z0, z1, y, parent) => { for (const [out, a, b] of [[-.1, 0, .16], [.12, .16, .42], [.26, .42, .6]]) box(x0 - out, z0 - out, x1 + out, z1, b - a, M.yellow, b > .5 ? M.roof : M.yellow, y + a, parent); };
  /* plastered front with a raised porch, like the house next to Golu */
  function entrance(x0, x1, z, h, { porch, at = .5, door = .5, wins, ww, wh, depth = 8, curtain, parent = world }) {
    const X = t => x1 - t * (x1 - x0), c = X(at), a = c - porch / 2, b = c + porch / 2, f = 1.5, k = K(parent), zf = z - .75, dx = X(door), y = f + 2;
    skin(x0, x1, zf, 0, h + .3, .75, M.plaster, [[dx - 1.9, f, dx + 1.9, f + 7], ...wins.map(t => [X(t) - ww / 2, y, X(t) + ww / 2, y + wh])], parent);
    box(x0 - .04, zf - .07, x1 + .04, zf, f + .1, M.yellow, M.yellow, 0, parent);
    prism(x0 - .5, x1 + .5, [[z, h - .15], [zf, h - .15], [zf - 1.9, h + .35], [zf - 1.9, h + .5], [z, h + .5]], M.plaster, parent); cornice(x0 - .5, x1 + .5, zf - 1.9, z, h + .3, parent);
    const pf = zf - depth;                               // porch: floor, step, two pillars, raised roof with a sloping white underside
    box(a, pf, b, zf, f, M.floor, M.floor, 0, parent); box(a - .9, pf - 1.5, b + .9, pf, f / 2, M.floor, M.floor, 0, parent);
    for (const x of [a + .3, b - 1.55]) box(x, pf + .35, x + 1.25, pf + 1.6, h - f + .3, M.plaster, M.plaster, f, parent);
    prism(a - 1.6, b + 1.6, [[z, h + .1], [pf + .1, h + .1], [pf - 1.7, h + 1], [pf - 1.7, h + 1.2], [z, h + 1.2]], M.plaster, parent); cornice(a - 1.6, b + 1.6, pf - 1.7, z, h + 1.05, parent);
    sheet(dx, f + 3.5, z - .04, 3.8, 7, M.room, parent); for (const [p, q, r, s] of [[dx - 1.9, f, dx - 1.62, f + 7], [dx + 1.62, f, dx + 1.9, f + 7], [dx - 1.9, f + 6.75, dx + 1.9, f + 7]]) k.bit(p, q, zf + .1, r, s, zf + .4, wood);
    for (let i = 0; i < 4; i++) k.bit(dx + 1.5, f + .1, zf + .3 + i * .09, dx + 1.62, f + 6.7, zf + .36 + i * .09, wood);
    if (curtain) cloth(dx + .7, f + 6.6, zf + .35, 1.7, 6.2, curtain, parent);
    for (const t of wins) { const x = X(t), top = y + wh + .75; windowIn(x, zf + .45, y, ww, wh, parent); box(x - ww / 2 - 1.1, zf - 1.5, x + ww / 2 + 1.1, zf, .22, M.plaster, M.plaster, top, parent); box(x - ww / 2 - 1.2, zf - 1.6, x + ww / 2 + 1.2, zf, .16, M.yellow, M.yellow, top + .22, parent); }
    return { f, h, a, b, pf, zf, dx, c };
  }
  /* cloth hanging from a line, with folds */
  const fabric = new Map();
  function cloth(x, y, z, w, h, look, parent = world, turn = 0) {
    if (!fabric.has(look)) { const [c1, c2, kind] = look.split(' '); const m = kind ? paint(128, 1, 1, (g, p) => { g.fillStyle = c1; g.fillRect(0, 0, p, p); g.fillStyle = c2; if (kind === 'stripe') for (let i = 0; i < p; i += 12) g.fillRect(i, 0, 4, p); else for (let i = 0; i < 70; i++) { g.beginPath(); g.ellipse(R(0, p), R(0, p), R(3, 9), R(3, 9), 0, 0, 7); g.fill(); } }) : plain(c1); m.side = T.DoubleSide; m.roughness = 1; fabric.set(look, m); }
    const g = new T.PlaneGeometry(w, h, 14, 8), p = g.attributes.position, s = R(0, 6), n = w * R(1.6, 2.4);
    for (let i = 0; i < p.count; i++) { const u = p.getX(i) / w, v = .5 - p.getY(i) / h; p.setZ(i, (.05 + .14 * v) * Math.sin(u * n * 3.1 + s) + .05 * Math.sin(v * 5 + s)); p.setY(i, p.getY(i) + (v > .9 ? .12 * Math.sin(u * 7 + s) : 0)); p.setX(i, p.getX(i) * (1 - .08 * v)); }
    g.computeVertexNormals(); const m = put(new T.Mesh(g, fabric.get(look)), x, y - h / 2, z, parent); m.rotation.y = turn; return m;
  }
  const line = (a, b, sag, color = '#d9d6c8', r = .018, parent = world) => { let q = a; for (let i = 1; i <= 8; i++) { const t = i / 8, p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]; K(parent).pole(q, p, r, color); q = p; } };
  const flag = (x, y, z, h, color) => { B.pole([x, y, z], [x + .15, y + h, z], .05, '#8a7448'); const s = new T.Shape(); s.moveTo(0, 0); s.lineTo(-1.5, -.9); s.lineTo(0, -1.9); const m = put(new T.Mesh(new T.ShapeGeometry(s), plain(color, { side: T.DoubleSide })), x + .15, y + h, z, world); m.rotation.y = .35; };
  const tones = ['#8f6354', '#966a5a', '#7d574b', '#9d7566', '#705047', '#98796b'], brickTone = () => tones[Math.floor(R(0, tones.length))];
  return { B, K, kits, skin, prism, sheet, cornice, entrance, windowIn, cloth, line, flag, brickTone, wood, put };
}

export function buildHomes(ctx, H) {
  const { T, M, box, house, photo, plain, R, world, trees, HOUSE_H } = ctx, { B, skin, sheet, entrance, cloth, line, flag, brickTone, wood, put } = H;

  /* ---------- Nikhil: raised sandy dwara with steps, white hall with a rough brick edge, brick rooms behind ---------- */
  const F = 1.9, NX0 = -18.4, NX1 = -.3;
  box(NX0, 9, NX1, 35, 1.4, M.cement, M.soil); box(NX0, 28.4, NX1, 35, .5, M.red, M.soil, 1.4);
  box(NX0, 9, NX1, 9.9, .28, M.cement, M.cement, 1.4); box(NX0, 9.9, NX0 + .95, 28.4, .28, M.cement, M.cement, 1.4);
  for (const [z, h] of [[7.7, .95], [6.4, .5]]) box(NX0 - .2, z, -6.6, z + 1.35, h, M.cement, M.cement);
  for (let x = NX0 + .4; x < NX1; x += .8) B.brick(x, 2.0, 28.35, .74, .24, .42, R(-.04, .04), brickTone());          // brick edge of the upper step
  for (let z = 10.3; z < 28; z += .8) for (const y of [.35, .62, .89, 1.16]) if (R(0, 1) < .62) B.brick(NX0 - .02, y, z + R(-.1, .1), .3, .24, .72, 0, brickTone());
  house(NX0, 35.05, NX1, 60, HOUSE_H, M.red, world, M.coping); house(NX0, 60, NX1, 76.7, HOUSE_H + 1.3, M.red, world, M.coping);
  const zf = 34.35, door = [-17, F, -13.1, F + 7.1], win = [-7.7, 4.75, -3.3, 7.9];
  skin(NX0 + 1, NX1, zf, F, HOUSE_H + .2, .7, M.oldPlaster, [door, win]);
  for (let y = F, i = 0; y < HOUSE_H + .3; y += .27, i++) { const w = i % 2 ? 1.25 : .85; B.brick(NX0 + w / 2 - .06, y + .12, zf + .3, w, .235, .95, R(-.02, .02), brickTone()); }   // rough brick edge
  for (let x = NX0 + .3; x < NX1 + .2; x += .55) B.brick(x, HOUSE_H + .42 + R(-.03, .06), zf + .25, .52, R(.3, .5), 1.1, R(-.06, .06), ['#3d3a34', '#4c463d', '#5b4b40', '#353330'][Math.floor(R(0, 4))]);
  sheet((door[0] + door[2]) / 2, (door[1] + door[3]) / 2, 35, 3.9, 7.1, M.room);
  for (const [a, b, c, d] of [[door[0], F, door[0] + .28, door[3]], [door[2] - .28, F, door[2], door[3]], [door[0], door[3] - .28, door[2], door[3]]]) B.bit(a, b, zf + .05, c, d, zf + .35, '#3a2a24');
  for (const [a, b, c, d] of [[win[0] - .25, win[1] - .25, win[0], win[3] + .25], [win[2], win[1] - .25, win[2] + .25, win[3] + .25], [win[0], win[3], win[2], win[3] + .25], [win[0], win[1] - .25, win[2], win[1]]]) B.bit(a, b, zf - .1, c, d, zf + .1, '#cfa184');
  sheet((win[0] + win[2]) / 2, (win[1] + win[3]) / 2, zf + .55, 4.4, 3.15, M.room); for (let x = win[0] + .35; x < win[2]; x += .4) B.pole([x, win[1], zf + .3], [x, win[3], zf + .3], .025, '#3b3733');
  for (const [x, h, c] of [[-4.1, .5, '#c9b13c'], [-4.5, .42, '#e8e6dd'], [-5.2, .55, '#54724e'], [-5.6, .36, '#b9b4a4'], [-6.6, .4, '#7d5b45']]) B.pole([x, win[1], zf + .16], [x, win[1] + h, zf + .16], .1, c);
  line([NX0 + 1, 10.4, zf - .06], [NX1, 9.9, zf - .06], .25, '#8e9a86'); for (const [i, c] of ['#4f7fc4', '#c44f5c', '#58a86a', '#4f7fc4', '#c79a3a'].entries()) B.ball(-15.5 + i * 3.3, 10.05, zf - .1, .09, .09, .09, c);   // little lights
  B.ball(-16.1, 8.2, zf - .02, .3, .3, .06, '#b4472e'); B.ball(-16.1, 8.2, zf - .07, .16, .16, .04, '#e6c9a0');
  B.pole([-10, HOUSE_H, 38], [-10, HOUSE_H + 1.9, 38], .75, '#807d74'); B.pole([-10, HOUSE_H + 1.9, 38], [-10, HOUSE_H + 2, 38], .82, '#5b584f'); flag(-9.7, HOUSE_H + 1.9, 38.2, 4, '#e08a2c');
  { const m = put(new T.Mesh(new T.SphereGeometry(1.3, 18, 8, 0, 7, 0, 1), plain('#34363a', { side: T.DoubleSide })), -16.6, HOUSE_H + 2.1, 57, world); m.rotation.set(-2, 0, .4); B.pole([-16.6, HOUSE_H, 57.5], [-16.6, HOUSE_H + 1.6, 57.3], .07, '#55585c'); }   // dish
  /* washing between the mango trees, a chair-high stack of odds and ends, bucket and tap by the steps */
  line([-4.9, 7.2, 12], [-4.9, 6.9, 21.5], .5); line([-4.9, 5.9, 12], [-6.9, 5.6, 33.8], .8);
  for (const [z, w, h, c] of [[13.7, 1.7, 2.1, '#d9705c'], [16, 1.6, 2.4, '#e9e6df #a9a9ad stripe'], [18, 1.5, 2.6, '#2d3a4e'], [19.8, 1.3, 1.9, '#a52a33']]) cloth(-4.9, 6.75, z, w, h, c, world, Math.PI / 2);
  for (const [t, w, h, c] of [[.14, 1.8, 3.1, '#eeece6'], [.34, 1.4, 3.2, '#d9b23a #2f7d55 spot'], [.45, .9, 3, '#3c3560 #d8d3e0 stripe'], [.55, 1, 2.7, '#d8b98a']]) cloth(-4.9 - 2 * t, 5.75 - 2.6 * t * (1 - t), 12 + 21.8 * t, w, h, c, world, Math.PI / 2 - .09);
  B.brick(-10.6, F + .35, 33, 1.3, .7, 1, .3, '#a77d58'); for (let i = 0; i < 26; i++) { const x = R(-9.8, -7.2), z = R(31.6, 33.3), a = R(-.5, .5); B.pole([x - Math.cos(a), F + R(.05, .3), z - Math.sin(a)], [x + Math.cos(a), F + R(.05, .4), z + Math.sin(a)], R(.03, .08), ['#6f5a45', '#54473a', '#8b7760'][i % 3]); }
  B.pole([-20.3, 0, 8.6], [-20.3, 1.35, 8.6], .62, '#e9e7e0'); B.pole([-20.3, .45, 8.6], [-20.3, .95, 8.6], .635, '#3f86c6'); B.pole([-20.3, 1.3, 8.6], [-20.3, 1.38, 8.6], .66, '#d6d3ca');
  B.pole([-21.6, 0, 9.2], [-21.7, 2.7, 9.2], .055, '#aeb9bf'); B.pole([-21.7, 2.7, 9.2], [-21.7, 2.7, 8.5], .055, '#dfe3e4'); box(-23.6, 6.6, -19.2, 10.6, .12, M.cement);

  /* ---------- Golu ---------- */
  house(-45, 73, -18.9, 104.5, HOUSE_H, M.red, world, M.yellow); house(-45, 105, -19.5, 136, HOUSE_H - 1, M.red, world, M.coping);
  entrance(-45, -18.9, 73, HOUSE_H, { porch: 11.5, wins: [.13, .87], ww: 4, wh: 4.6, depth: 6.5, curtain: '#3a4c74 #a8505c spot' });

  /* ---------- Pappu: the real wall from the photo, brick footing and a brick strip in front ---------- */
  house(13.4, 100.4, 33, 126, HOUSE_H, M.red, world, M.coping);
  { const m = photo(pappuURL, 1, 1); m.color.setRGB(1.9, 1.85, 1.82); m.bumpMap = m.map; m.bumpScale = 3; sheet(23.2, 6.28, 100.34, 19.6, 10.86, m); }
  for (let x = 13.55, i = 0; x < 33; x += .36, i++) { B.brick(x, .6, 100.24, .3, .56, .5, R(-.05, .05), brickTone()); B.brick(x, .17, 100.16, .32, .34, .62, R(-.05, .05), ['#75574d', '#694e46', '#80665a'][i % 3]); }
  for (let x = 20.5; x < 33.4; x += .39) for (const z of [99.45, 98.68]) H.K(ctx.old).brick(x + R(-.02, .02), .08, z, .36, .3, .74, R(-.05, .05), ['#8f7463', '#a08573', '#7f6a5c', '#94604d'][Math.floor(R(0, 4))], R(-.03, .03));
  flag(21.8, HOUSE_H + .7, 101, 2.6, '#c8322c');
  house(-18.9, 110, 13, 137, HOUSE_H - .5, M.red, world, M.coping);

  /* ---------- house next to Golu ---------- */
  house(-82, 46, -48, 90, 12.5, M.plaster, world, M.yellow); house(-84, 100, -50, 132, HOUSE_H, M.red, world, M.coping);
  const e = entrance(-82, -48, 46, 12.5, { porch: 16.5, at: .55, door: .5, wins: [.17, .87], ww: 5.2, wh: 5.4 });
  const fx = e.c + .5, fz = e.pf + 4.2; B.pole([fx, 12.5, fz], [fx, 10.6, fz], .05, '#33302c'); B.pole([fx, 10.7, fz], [fx, 10.35, fz], .3, '#3a332c'); for (let i = 0; i < 3; i++) { const a = i * 2.094 + .4; B.pole([fx + .3 * Math.cos(a), 10.5, fz + .3 * Math.sin(a)], [fx + 2.1 * Math.cos(a), 10.45, fz + 2.1 * Math.sin(a)], .13, '#3f372f'); }   // fan
  const bx = e.dx - 2.4, bz = e.zf - 2.4; B.bit(bx - 3.6, 3.1, bz - .8, bx + 3.6, 3.3, bz + .8, '#9a5230'); B.bit(bx - 3.4, 2.75, bz - .7, bx + 3.4, 3.1, bz - .6, '#8a4729'); for (const x of [-3.4, 3.1]) for (const z of [-.7, .4]) B.bit(bx + x, 1.5, bz + z, bx + x + .3, 3.1, bz + z + .3, '#8a4729');   // bench
  box(-77, 60, -64.8, 72, 7.5, M.red, M.roof, 12.5); box(-64.8, 58, -57, 59, 3.2, M.red, M.coping, 12.5); box(-82, 48, -80.9, 49.1, 3.6, M.cement, M.cement, 12.9); for (const x of [-81.7, -81.2]) for (const z of [48.3, 48.8]) B.pole([x, 16.4, z], [x + .05, 18.6, z], .04, '#6e4636');
  { const k = 12.9; B.pole([-62.6, k, 55.5], [-62.6, k + 2.9, 55.5], 1.55, '#e8dfae'); for (const y of [.7, 1.4, 2.1]) B.pole([-62.6, k + y, 55.5], [-62.6, k + y + .12, 55.5], 1.62, '#d8cd97'); B.pole([-62.6, k + 2.9, 55.5], [-62.6, k + 3.3, 55.5], .75, '#e8dfae'); }   // water tank
  line([-65, 18.4, 53], [-79, 18.2, 53], .5); for (const [x, w, h, c] of [[-66.8, 2.2, 3.1, '#e7e6df #9aa59b spot'], [-69.3, 1.8, 2.3, '#e4e1d6'], [-72, 2.6, 2.8, '#efeeea'], [-74.7, 1.9, 1.9, '#c5cfc0']]) cloth(x, 18, 53, w, h, c); flag(-76.8, 13.2, 51.6, 5.5, '#e59a35');
  B.pole([-64.9, 12.9, 53], [-64.9, 18.6, 53], .07, '#6b5c49'); B.pole([-79, 12.9, 53], [-79, 18.4, 53], .07, '#6b5c49');
  { const m = put(new T.Mesh(new T.SphereGeometry(1.4, 18, 8, 0, 7, 0, 1), plain('#3a3c40', { side: T.DoubleSide })), -79.6, 15.6, 50.5, world); m.rotation.set(-2.1, 0, -.4); }

  /* ---------- small temple in front ---------- */
  const tx = -50, tz = 17, S = (r, y, h, m) => box(tx - r, tz - r, tx + r, tz + r, h, m, M.plaster, y), org = plain('#bb5a2c');
  S(1.75, 0, 2.75, M.plaster); S(2.35, 2.75, .38, org); S(2.3, 3.13, .1, M.plaster); S(2, 6, .55, M.plaster); S(2.45, 6.55, .36, org); S(2.3, 6.91, .08, M.plaster);
  for (const x of [-1.65, 1.65]) for (const z of [-1.65, 1.65]) { B.pole([tx + x, 3.2, tz + z], [tx + x, 6, tz + z], .21, '#b98a2a'); B.pole([tx + x, 5.8, tz + z], [tx + x, 6, tz + z], .27, '#a87a22'); }
  { const g = new T.LatheGeometry([[2.95, 0], [2.72, .25], [1.95, 1.05], [1.2, 1.95], [.55, 2.75], [.16, 3.25], [0, 3.3]].map(([a, b]) => new T.Vector2(a, b)), 4).toNonIndexed(); g.computeVertexNormals(); const m = put(new T.Mesh(g, weather(plain('#eeece4', { roughness: .95, side: T.DoubleSide }), { mould: .35, top: 10.6, grime: 0 })), tx, 6.98, tz, world); m.rotation.y = Math.PI / 4; }
  B.ball(tx, 10.35, tz, .18, .16, .18, '#8d6d3a'); B.ball(tx, 10.62, tz, .12, .14, .12, '#a07c40'); B.pole([tx, 10.6, tz], [tx, 11.1, tz], .05, '#8d6d3a');
  B.pole([tx, 5.95, tz], [tx, 5.2, tz], .02, '#5d4b36'); B.ball(tx, 4.95, tz, .36, .32, .36, '#5f3b2b'); B.pole([tx, 5.15, tz], [tx, 5.3, tz], .2, '#6f4836');
  B.ball(tx, 3.42, tz, .55, .1, .45, '#2d2d2f'); B.pole([tx, 3.4, tz], [tx, 3.95, tz], .17, '#1d1d20'); B.ball(tx, 3.97, tz, .15, .15, .15, '#1d1d20');
  for (let i = 0; i < 34; i++) { const a = R(0, 6.3), r = R(.5, 1.25); B.ball(tx + r * Math.cos(a), 3.28, tz + r * Math.sin(a), R(.06, .15), R(.05, .1), R(.06, .15), ['#b3202c', '#c62f3a', '#d9a62a', '#a3182a', '#cfc9b8'][i % 5]); }

  /* ---------- yard: curved brick path, log barrier, brushwood, dung cakes ---------- */
  const lay = (pts, wide, gap = .4) => { const c = new T.CatmullRomCurve3(pts.map(([x, z]) => new T.Vector3(x, 0, z))), n = Math.floor(c.getLength() / gap); for (let i = 0; i <= n; i++) { const p = c.getPointAt(i / n), d = c.getTangentAt(i / n), t = Math.atan2(d.x, d.z); for (let k = 0; k < wide; k++) { if (R(0, 1) < .05) continue; const s = (k - (wide - 1) / 2) * .8 + (i % 2) * .16 + R(-.05, .05); B.brick(p.x + d.z * s, .07 + R(-.03, .05), p.z - d.x * s, .74, .24, .36, t + R(-.09, .09), R(0, 1) < .45 ? ['#a08a78', '#8d7a6a', '#b09c88'][k % 3] : brickTone(), R(-.05, .05)); } } };
  lay([[-59.5, 35.5], [-58.2, 28], [-59.6, 20], [-64, 13.5], [-72, 9.6], [-81, 8]], 4); lay([[-44.5, 6], [-49, 6.4], [-54, 7.2]], 6);
  { const y = [2.1, 2.5, 2.3, 2.2, 2.6, 3], x = [-40, -44.5, -49, -53.5, -58, -62.5]; for (let i = 0; i < 5; i++) B.pole([x[i], y[i], 4.2 + .2 * Math.sin(i * 2)], [x[i + 1], y[i + 1], 4.2 + .2 * Math.sin(i * 2 + 2)], .24 - .025 * i, '#5a4638'); }
  for (const x of [-41, -50.6, -60.2]) { B.pole([x, 0, 4.5], [x + .1, 3, 4.4], .15, '#6a5a48'); for (let i = 0; i < 4; i++) B.pole([x - .25, 2.2 + i * .11, 4.2], [x + .3, 2.25 + i * .11, 4.62], .035, '#e9e9ea'); }
  line([-41, 2.8, 4.45], [-50.6, 2.9, 4.45], .12, '#e6e7ea', .03); line([-50.6, 2.9, 4.45], [-60.2, 2.7, 4.45], .15, '#e6e7ea', .03);
  for (let i = 0; i < 150; i++) { let p = [R(-38.5, -25), R(.1, .5) + R(0, 1.6), R(4, 8.5)], a = R(-.5, .5) + (R(0, 1) < .5 ? Math.PI : 0), r = R(.03, .1); const c = ['#8b7560', '#75614f', '#a08a72', '#6a5a4c'][i % 4]; for (let k = 0; k < 5; k++) { a += R(-.35, .35); const L = R(.7, 1.3), q = [p[0] + L * Math.cos(a), Math.max(.05, p[1] + R(-.35, .35)), p[2] + L * Math.sin(a)]; B.pole(p, q, r, c); p = q; r *= .82; } }
  for (let i = 0; i < 150; i++) { const a = R(0, 6.3), r = 2 * Math.sqrt(R(0, 1)); B.pole([-22.5 + 1.3 * r * Math.cos(a), .06 + R(0, 1) * (1.5 - r * .7), 3.6 + .8 * r * Math.sin(a)], [-22.5 + 1.3 * r * Math.cos(a) + R(-.05, .05), .2 + R(0, 1) * (1.5 - r * .7), 3.6 + .8 * r * Math.sin(a) + R(-.05, .05)], R(.28, .45), ['#5c4532', '#6d5440', '#4c392b'][i % 3]); }

  /* ---------- the big leafless tree beside the temple ---------- */
  const W = kit(T, trees); const grow = (p, d, L, r, n) => { const q = [p[0] + d[0] * L, p[1] + d[1] * L, p[2] + d[2] * L]; W.pole(p, q, r, n > 4 ? '#51443a' : '#4a3f37'); if (!n) return; const kids = n > 6 ? 1 : R(0, 1) < .55 ? 3 : 2;
    for (let i = 0; i < kids; i++) { const s = kids === 1 ? .12 : .62, e = [d[0] + R(-s, s), d[1] + R(-s * .55, s * .42), d[2] + R(-s, s)], l = Math.hypot(...e); grow(q, e.map(v => v / l), L * R(.8, .97), r * (kids === 1 ? .86 : R(.55, .72)), n - 1); } };
  grow([-46, -.1, 20], [-.05, .99, .04], 4.1, .6, 9); W.done();
  buildYard(ctx, H);
  for (const k of H.kits.values()) k.done();
}

/* ---------- right of the house next to Golu: white store room, toilet with its ladder and tap, lean-to on wooden posts, yard things ---------- */
function buildYard({ T, M, box, plain, R, world, trees }, { B, prism, cloth, line, brickTone, put }) {
  const wash = weather(plain('#e9e8e3', { roughness: .95 }), { foot: 2.4, grime: .95, moss: .8, mould: .14, top: 9.6, peel: .12 }), grey = weather(plain('#c3c5c4', { roughness: .95 }), { foot: 2.6, grime: .9, moss: .8, mould: .22, top: 9.8, peel: .25 });
  const post = (x, z, h, r = .24) => put(new T.Mesh(new T.CylinderGeometry(r * .8, r, h, 8), plain('#5d4838', { roughness: 1 })), x, h / 2, z, world), block = (x0, z0, x1, z1, h) => { box(x0, z0, x1, z1, h, M.cement).visible = false; };
  const roofY = z => 9.85 - (z - 13) * .1;
  /* corrugated sheet: ridges run left to right, so the yard edge looks wavy */
  const tin = (x0, x1, z0, z1, y0, y1, color, tilt = 0) => { const n = Math.ceil((z1 - z0) * 10), g = new T.PlaneGeometry(1, 1, 3, n), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) + .5, v = p.getY(i) + .5; p.setXYZ(i, x0 + u * (x1 - x0), y0 + (y1 - y0) * v + tilt * u + .07 * Math.sin(v * (z1 - z0) * 9), z0 + v * (z1 - z0)); }
    g.computeVertexNormals(); return put(new T.Mesh(g, weather(plain(color, { roughness: .6, side: T.DoubleSide }), { mould: .25, top: 11, grime: 0 })), 0, 0, 0, world); };

  /* white room */
  prism(-90, -78, [[13.5, 0], [28, 0], [28, roofY(28) - .1], [13.5, roofY(13.5) - .1]], wash); box(-90, 13.4, -78.02, 13.5, 9.6, grey);
  tin(-90.7, -76.8, 12.7, 28.7, roofY(12.7) + .06, roofY(28.7) + .06, '#5fa3e2');
  for (const z of [15, 19.5, 24, 27.6]) B.pole([-90, roofY(z) - .12, z], [-76.9, roofY(z) - .14, z], .09, '#6b5644');
  for (let i = 0; i < 9; i++) B.brick(R(-86, -78.4), roofY(17) + .3 + R(0, .2), R(14, 19), .75, .25, .36, R(0, 3), brickTone());
  line([-77.85, 8.4, 14], [-77.85, 7.9, 23], .25, '#3b3733', .03); line([-77.9, 8.4, 14], [-84, 9.4, 13.2], .3, '#3b3733', .03); B.ball(-77.75, 7.1, 27.7, .2, .32, .18, '#c9c8c0');

  /* toilet: small white room, plank door towards the yard, firewood on the roof */
  box(-91, 6.6, -85.2, 13.4, 6.9, wash); box(-91.4, 6.1, -84.7, 13.4, .28, M.cement, M.cement, 6.9);
  B.bit(-85.2, .3, 8.1, -85.06, 6.35, 11.5, '#a9a392'); B.bit(-85.1, .35, 8.3, -85, 6.15, 11.3, '#e8e6de'); for (let z = 8.9; z < 11.2; z += .6) B.bit(-85, .4, z, -84.985, 6.1, z + .05, '#98937f'); for (const y of [1.3, 5.2]) B.bit(-85, y, 8.35, -84.95, y + .3, 11.25, '#dedbd1');
  B.bit(-85, 3.4, 8.55, -84.86, 3.52, 9.15, '#55504a'); B.brick(-84.7, .15, 9.8, .4, .28, .85, 0, brickTone());
  for (let i = 0; i < 170; i++) { const x = R(-91.2, -85.4), z = R(6.6, 12.8), a = R(-.6, .6) + (i % 4 ? 1.5 : 0), L = R(.8, 2.1), y = 7.25 + R(0, .85); B.pole([x - L * Math.cos(a) / 2, y + R(-.1, .2), z - L * Math.sin(a)], [x + L * Math.cos(a) / 2, y + R(-.1, .2), z + L * Math.sin(a)], R(.03, .075), ['#6b5644', '#54443a', '#836c55'][i % 3]); }
  for (let i = 0; i < 9; i++) B.ball(R(-87, -85.4), 7.7 + R(0, .4), R(11.6, 13), R(.2, .35), R(.06, .13), R(.2, .4), '#dddad2');
  /* bamboo ladder leaning on the white room */
  { const at = (s, t) => [-83.9 + s * (1.9 - .35 * t), 11.6 * t, 9.1 + 4.5 * t]; for (const s of [0, 1]) for (let i = 0; i < 6; i++) B.pole(at(s, i / 6), at(s, (i + 1) / 6), .115 - .004 * i, i % 2 ? '#b59a72' : '#a68b64'); for (let i = 0; i < 9; i++) { const t = .09 + i * .105, a = at(-.12, t), b = at(1.12, t); B.pole(a, [b[0], b[1] + R(-.1, .1), b[2]], .085, '#b89e78'); } block(-84, 10.2, -81.9, 13.4, 7); }
  /* water pipe, tap and the wet ground under it */
  const pv = '#e6e8e6'; B.pole([-78.3, 0, 13.15], [-78.3, 3.1, 13.15], .07, pv); B.pole([-78.3, 3.1, 13.15], [-85, 3.5, 13.15], .07, pv); B.pole([-78.3, .1, 13.15], [-77.6, .06, 11.2], .07, pv);
  B.pole([-81, 0, 12.9], [-81, 4.7, 13], .12, '#a88d56'); B.pole([-81, 4.6, 13], [-81, 4.6, 12.5], .05, '#d8dcdd'); B.ball(-81, 4.72, 12.7, .1, .07, .1, '#d8dcdd');
  box(-85.1, 7.9, -82, 11.7, .14, M.cement); { const m = put(new T.Mesh(new T.CircleGeometry(1, 40), plain('#5f4c34', { roughness: .12, transparent: true, opacity: .72 })), -80.6, .035, 9.9, world); m.rotation.x = -Math.PI / 2; m.scale.set(3.1, 2.3, 1); m.castShadow = false; }
  B.brick(-83, .2, 8.8, .28, .08, .75, .5, '#2f6fc0'); B.brick(-82.6, .2, 9.2, .28, .08, .75, 1, '#2f6fc0');

  /* half-full sacks: flat, creased, tied at the neck */
  const sack = (x, z, w, k) => { const g = new T.SphereGeometry(1, 22, 14), p = g.attributes.position, s = R(0, 9); for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getY(i), c = p.getZ(i), n = 1 + .1 * Math.sin(a * 6 + s) * Math.sin(c * 5 + b * 7 + s) + .05 * Math.sin(b * 17 + a * 9), neck = b > .55 ? 1 - 1.5 * (b - .55) : 1.12; p.setXYZ(i, a * n * neck, Math.max(-.62, b * (b > .55 ? 1.25 : 1)) + .62, c * n * neck); }
    g.computeVertexNormals(); const m = put(new T.Mesh(g, weather(plain(k, { roughness: 1 }), { foot: 1, grime: .9, mould: 0 })), x, 0, z, world); m.scale.set(w * .5, w * .62, w * .42); m.rotation.set(R(-.1, .1), R(0, 6), R(-.22, .22)); };
  /* lean-to between that room and the house */
  for (const [z, h] of [[30, 7.6], [34.4, 7.3], [38.6, 7], [43, 6.7]]) { post(-77.9 + R(-.15, .15), z, h); post(-89, z, h + .3, .2); B.pole([-89.6, h + .15, z], [-76.6, h - .1, z + R(-.3, .3)], .15, '#64503f'); }
  for (const x of [-77.8, -82, -86]) B.pole([x, 7.75, 28.4], [x + R(-.4, .4), 6.95, 44], .13, '#6b5644');
  tin(-89.8, -77, 28, 38.6, 8.1, 7.5, '#62a4de', -.15); tin(-89.8, -76.1, 37.8, 44.6, 7.45, 7.15, '#a4a59c', -.25); B.pole([-88, 8.1, 39], [-78.5, 7.8, 40.4], .32, '#6a5747');
  box(-90, 28, -89.3, 45.4, 7, M.red, M.coping); box(-89.3, 44.6, -82, 45.4, 7, M.red, M.coping); box(-89.3, 36, -83.6, 36.7, 4.4, M.red, M.coping);
  cloth(-77.6, 7.2, 29.2, 2, 6.6, '#ded9c9', world, 1.45); cloth(-77.5, 7.3, 28.8, 1.2, 3.6, '#c7ae4e', world, 1.6); cloth(-77.7, 6.7, 36.6, 2.6, 3.2, '#b9ab98', world, 1.6); cloth(-77.7, 6.6, 41, 2.3, 3.3, '#5c2f36 #cfc5bd stripe', world, 1.55);
  for (const [x, y, z, a, b, c, k] of [[-81.5, .7, 32, 1.1, .8, .9, '#dedbd0'], [-83, .6, 33.6, 1, .7, 1, '#c5ae55'], [-81, .55, 35, .9, .6, .8, '#d6d2c4'], [-84.6, .8, 31, 1, .9, .9, '#cfcabb'], [-82.4, .55, 41.8, 1, .6, .8, '#b8a04c']]) sack(x, z, a * 1.5, k);
  { const w = put(new T.Mesh(new T.TorusGeometry(1.5, .1, 8, 28), plain('#4a413a', { metalness: .3 })), -80.4, 2.3, 39.6, world); w.rotation.y = .5; B.pole([-80.4, 2.3, 39.6], [-81.6, 2.3, 40.3], .1, '#4a413a'); for (const d of [-.8, .8]) B.pole([-81.6, 2.4, 40.2], [-81.7 + d * .4, 0, 40.2 + d], .11, '#574638'); }   // fodder-cutting wheel
  /* cut grass on a blue sheet, a basket, a sack by the wall */
  B.pole([-74.6, 0, 32.6], [-74.6, .07, 32.6], 1.75, '#3b8ec4'); for (let i = 0; i < 260; i++) { const a = R(0, 6.3), r = 1.45 * Math.sqrt(R(0, 1)), y = .1 + R(.4, 1) * (1 - r / 1.6) * .8, t = R(0, 6.3); B.pole([-74.6 + r * Math.cos(a), y, 32.6 + r * Math.sin(a)], [-74.6 + r * Math.cos(a) + .4 * Math.cos(t), y + R(0, .12), 32.6 + r * Math.sin(a) + .4 * Math.sin(t)], .022, ['#5f8a35', '#789c44', '#4d7630'][i % 3]); }
  { const m = put(new T.Mesh(new T.SphereGeometry(.95, 18, 6, 0, 7, Math.PI * .62, Math.PI * .38), plain('#a08660', { side: T.DoubleSide })), -75.8, .95, 27.2, world); m.scale.y = .8; m.position.y = .78; }
  
  for (let i = 0; i < 42; i++) { const t = i / 41, x = -74.9 - 1.9 * t + .5 * Math.sin(t * 5), z = 31 - 12 * t; if (R(0, 1) > .08) B.brick(x, .07, z, .38, .24, .3 + .4 * R(.7, 1), R(-.15, .15), brickTone()); }

  sack(-77, 21.6, 1.9, '#cbc8bd'); sack(-76.2, 20.2, 1.2, '#cfc48f');

  /* rail beside the white wall */
  for (const [x, z, h] of [[-75.7, 16.4, 3.3], [-76, 13, 2.9]]) B.pole([x, 0, z], [x + R(-.1, .1), h, z], .13, '#77654f'); B.pole([-75.5, 2, 17.8], [-76.1, 2.8, 11.6], .13, '#7d6a53');

  /* brick stub, dry stems by the toilet, banana plants behind */
  box(-101, 24, -96, 26.5, 5.2, M.red, M.coping);
  for (let i = 0; i < 26; i++) { let p = [R(-93.4, -90.5), 0, R(4.2, 7.6)], d = [R(-.25, .3), 1, R(-.25, .2)], r = R(.035, .075); for (let k = 0; k < 7; k++) { const L = R(1, 1.7), q = [p[0] + d[0] * L, p[1] + d[1] * L, p[2] + d[2] * L]; B.pole(p, q, r, i % 2 ? '#8b7a66' : '#9c8a73'); p = q; r *= .82; d = [d[0] + R(-.25, .25), R(.6, 1), d[2] + R(-.25, .25)]; } }
  const g = new T.PlaneGeometry(1.9, 8, 4, 12), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const t = p.getY(i) / 8 + .5, x = p.getX(i) * Math.pow(Math.sin(Math.PI * Math.min(1, .07 + .93 * t)), .55); p.setXYZ(i, x, 5.6 * t - 5.4 * t * t * t + .22 * Math.abs(x), 6.6 * t); } g.computeVertexNormals();
  const at = [[-98.5, 19.5, 9], [-101.5, 21, 11], [-105, 19, 10], [-108, 23, 11.5], [-103, 27.5, 12], [-97.5, 29, 9.5], [-111, 18, 9]], N = 10, o = new T.Object3D(), c = new T.Color(), im = new T.InstancedMesh(g, new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: .6 }), at.length * N), S = kit(T, trees);
  at.forEach(([x, z, h], i) => { S.pole([x, 0, z], [x + R(-.3, .3), h, z + R(-.3, .3)], .42, '#8f9a58'); for (let k = 0; k < N; k++) { const s = R(.75, 1.15); o.position.set(x, h - R(0, 1), z); o.rotation.set(R(-.5, .35), k * 2.4 + R(-.3, .3), R(-.15, .15), 'YXZ'); o.scale.set(s, s, s); o.updateMatrix(); im.setMatrixAt(i * N + k, o.matrix); im.setColorAt(i * N + k, c.setHSL(R(.24, .29), R(.4, .55), R(.2, .32))); } });
  im.castShadow = im.receiveShadow = true; im.raycast = () => {}; trees.add(im); S.done();
}

/* Hedge with yellow flowers along the field fence, shrubs by the temple and the dwara. Runs after the trees, which make the leaf picture. */
export function buildGarden({ T, R, trees, leaf }) {
  const L = [], F = [], bush = (x, y, z, rx, ry, rz, n, hue) => { for (let i = 0; i < n; i++) { const a = R(0, 6.28), b = Math.acos(R(-.5, 1)), k = R(.72, 1.05); L.push([x + rx * k * Math.sin(b) * Math.cos(a), Math.max(.15, y + ry * k * Math.cos(b)), z + rz * k * Math.sin(b) * Math.sin(a), R(.5, 1), hue + R(-.02, .03), R(.35, .55), R(.27, .5) * (.65 + .35 * Math.cos(b))]); if (F.flowers && R(0, 1) < .075) F.push([L.at(-1), 0]); } };
  F.flowers = true; for (let x = -46; x < -3; x += R(1.6, 2.6)) bush(x, R(.2, .9), -11.6 + R(-.6, .4), R(1.4, 2.3), R(1.7, 3.1), R(1, 1.6), 95, .25);
  F.flowers = false; for (const [x, z, r, h] of [[-52.6, 14.4, 1.4, 2.4], [-48.5, 13.8, 1.2, 2], [-47.6, 21.4, 1.3, 3.4], [-1.6, 25, 1.4, 2.6], [-2.2, 9.6, 1.5, 2.8], [-12.5, -.9, 1, 1.4], [-25, 11, 1, 1.5], [-83.4, 12.7, .6, 1.5], [-88, 4.9, 2.2, 1.3], [-92.2, 6, 1.5, 2.6], [-93, 11, 1.4, 2], [-79.6, 12.7, .6, 1]]) bush(x, h * .4, z, r, h, r, 120, .24);
  const o = new T.Object3D(), c = new T.Color(), im = new T.InstancedMesh(new T.PlaneGeometry(1, 1), leaf, L.length); L.forEach(([x, y, z, s, h, sat, l], i) => { o.position.set(x, y, z); o.rotation.set(R(-1, 1), R(0, 6.3), R(-1, 1)); o.scale.setScalar(s); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, c.setHSL(h, sat, l)); });
  im.castShadow = im.receiveShadow = true; im.raycast = () => {}; trees.add(im);
  const fl = new T.InstancedMesh(new T.IcosahedronGeometry(.13, 0), new T.MeshStandardMaterial({ roughness: .8 }), F.length); F.forEach(([[x, y, z]], i) => { o.position.set(x, y + .1, z + (z > -11.6 ? .15 : -.15)); o.rotation.set(0, 0, 0); o.scale.set(1.2, .7, 1.2); o.updateMatrix(); fl.setMatrixAt(i, o.matrix); fl.setColorAt(i, c.set(i % 4 ? '#f0c022' : '#f3d65a')); }); fl.raycast = () => {}; trees.add(fl);
}
