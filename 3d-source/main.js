import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import brickURL from './tex/brick.jpg'; import roofURL from './tex/roof.jpg';
import barkURL from './tex/bark.jpg'; import barkNormalURL from './tex/barkn.jpg'; import leavesURL from './tex/leaves.webp';
import treeA from './tex/treeA.bin'; import treeB from './tex/treeB.bin'; import TREES from './tex/trees.json';
import precastURL from './tex/precast.jpg'; import sandURL from './tex/sand.webp'; import sandNormalURL from './tex/sandn.webp';

/* All sizes are in FEET. Stand on the road facing the land: the road is at z = 0,
   z grows towards the back. x = 0 is Nikhil's side, x = 39 is Monu's side. */
const LAND = [[0,0],[39,0],[39,100],[13,100],[13,109.5],[-18.5,109.5],[-18.5,77],[0,77]];
const GHUR = 10, WALL_H = 7, HOUSE_H = 11;
const WATER = -1.3;                    // the fields lie a little lower than the road and the land
const FRONT_BEARING = 34;              // the front looks 34 degrees east of true north

const $ = s => document.querySelector(s);
const canvas = $('#c');
const renderer = new T.WebGLRenderer({ canvas, antialias: true });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.02;
/* Smoky haze measured from the middle of the neighbourhood (not from the camera), so it looks right from the top too */
Object.assign(T.ShaderChunk, {
  fog_pars_vertex: '#ifdef USE_FOG\n varying vec2 vFogXZ; varying float vFogY;\n#endif', fog_vertex: '#ifdef USE_FOG\n vec3 fogP = (inverse(viewMatrix) * mvPosition).xyz; vFogXZ = fogP.xz; vFogY = fogP.y;\n#endif',
  fog_pars_fragment: `#ifdef USE_FOG
    uniform vec3 fogColor; uniform float fogNear; uniform float fogFar; varying vec2 vFogXZ; varying float vFogY;
    float fh(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    float fn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(fh(i), fh(i + vec2(1, 0)), f.x), mix(fh(i + vec2(0, 1)), fh(i + vec2(1, 1)), f.x), f.y); }
    float inner(float a, float b) { float k = 22., h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * .25; }   // how deep inside a corner, with the corner rounded off
  #endif`,
  fog_fragment: `#ifdef USE_FOG
    vec2 q = vFogXZ; float fogD = length(q - vec2(10., 54.));
    fogD += 4.5 * sin(q.x * .05 + 2. * sin(q.y * .031)) + 4. * sin(q.y * .043 + 1.7 * sin(q.x * .027)) + 2. * sin((q.x + q.y) * .11);
    gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, smoothstep(fogNear, fogFar, fogD));
    /* mist lying behind Monu's plot, behind the house next to Golu and along that house's right side: it thickens slowly, in uneven patches,
       is thinner higher up, and never hides things completely */
    float puff = .6 * fn(q * .045 + 5.) + .28 * fn(q * .11) + .12 * fn(q * .27); vec2 w = q + 16. * (vec2(puff, fn(q * .05 + 30.)) - .5);
    float deepM = inner(w.x - 39., w.y - 97.), deepG = inner(-42. - w.x, w.y - 89.), deepR = -82. - w.x;
    float mist = 1. - exp(-max(0., deepM) / 11. - max(0., deepG) / 7.5 - max(0., deepR) / 13.);
    gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, mist * (.66 + .3 * puff) * (1. - .3 * smoothstep(3., 22., vFogY)));
  #endif` });
const scene = new T.Scene();
scene.background = new T.Color('#d3d8d7'); scene.fog = new T.Fog('#d3d8d7', 74, 155);
const cam = new T.PerspectiveCamera(42, 1, 1, 1500);
const ctl = new OrbitControls(cam, canvas);
ctl.maxPolarAngle = Math.PI / 2 - 0.02; ctl.minDistance = 4; ctl.maxDistance = 420;

/* ---------- repeatable random, so the scene is the same every time ---------- */
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const R = (a, b) => a + rnd() * (b - a);

/* ---------- materials ---------- */
/* Real sand: a scanned photo + bump scan (dense_sand, Poly Haven, CC0). Two turned copies are mixed in soft patches so no repeat shows,
   and gentle unevenness is added on top. */
const sand = (r, g, b) => {
  const m = photo(sandURL, 5.9, 5.9); m.color.setRGB(r, g, b); m.map.wrapS = m.map.wrapT = T.RepeatWrapping; pending++;
  m.normalMap = new T.TextureLoader().load(sandNormalURL, () => { pending--; draw(); }); m.normalMap.wrapS = m.normalMap.wrapT = T.RepeatWrapping; m.normalMap.anisotropy = aniso; m.normalScale.set(1.5, 1.5);
  m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader
    .replace('void main() {', `float h2(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float sn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6. - 15.) + 10.); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
      float bumps(vec2 p) { return .62 * sn(p * 1.5) + .27 * sn(p * 3.7 + 9.) + .9 * sn(p * .5 + 4.); }
      const mat2 TURN = mat2(.8, .6, -.6, .8);
      void main() {`)
    .replace('#include <map_fragment>', `vec2 pA = vMapUv, pB = TURN * vMapUv * .83 + vec2(.37, .61); float mx = smoothstep(.36, .64, sn(vMapUv * .6 + 3.));
      vec3 sandC = mix(texture2D(map, pA).rgb, texture2D(map, pB).rgb, mx);
      sandC *= .86 + .16 * sn(vMapUv * .22) + .12 * sn(vMapUv * .8 + 7.); sandC = mix(sandC, sandC * vec3(1.05, 1., .92), sn(vMapUv * .3 + 20.));
      diffuseColor.rgb *= sandC;`)
    .replace('#include <normal_fragment_maps>', `vec3 nA = texture2D(normalMap, pA).xyz * 2. - 1., nB = texture2D(normalMap, pB).xyz * 2. - 1.; nB.xy = nB.xy * TURN;
      vec3 mapN = mix(nA, nB, mx); mapN.xy *= normalScale; float e = .03, b0 = bumps(vMapUv);
      mapN.xy -= .1 * vec2(bumps(vMapUv + vec2(e, 0.)) - b0, bumps(vMapUv + vec2(0., e)) - b0) / e; normal = normalize(tbn * mapN);`); };
  return m;
};
/* Flooded field: real mud (same scan) that shows through in raised patches, muddy water elsewhere that mirrors the sky */
const paddy = () => {
  const m = photo(sandURL, 5.9, 5.9); m.map.wrapS = m.map.wrapT = T.RepeatWrapping;
  m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader
    .replace('void main() {', `float h2(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float sn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
      float mudH(vec2 p) { return .55 * sn(p * .06 + 3.) + .27 * sn(p * .21 + 8.) + .18 * sn(p * .8); }
      void main() {`)
    .replace('#include <map_fragment>', `vec2 wp = vFogXZ; float mh = mudH(wp), wet = 1. - smoothstep(.6, .66, mh), damp = 1. - smoothstep(.62, .8, mh);
      vec3 mud = texture2D(map, vMapUv).rgb * mix(vec3(.72, .76, .82), vec3(.4, .43, .46), damp);
      vec3 deep = mix(vec3(.12, .118, .07), vec3(.2, .178, .118), smoothstep(.3, .6, mh));
      float bare = 1. - smoothstep(.75, 1.05, min(length((wp - vec2(33., -19.)) / vec2(10., 7.5)), length((wp - vec2(60., -20.)) / vec2(8., 6.))));   // open water
      deep = mix(vec3(.05, .085, .025), deep, bare); mud = mix(mud * vec3(.55, .75, .45), mud, bare);   // shaded green under the rice
      diffuseColor.rgb = mix(mud, deep, wet);`)
    .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(mix(.95, .5, damp), .16, wet);')
    .replace('#include <normal_fragment_maps>', `vec2 rp = wp * 2.2 + 1.5 * sn(wp * .35); float r0 = sn(rp), e = .15; vec2 rip = vec2(sn(rp + vec2(e, 0.)) - r0, sn(rp + vec2(0., e)) - r0) / e * .022;
      vec3 wn = normalize(vec3(-rip.x, 1., -rip.y)); normal = normalize((viewMatrix * vec4(mix(vec3(0., 1., 0.), wn, wet), 0.)).xyz);`)
    .replace('#include <opaque_fragment>', `vec3 look = normalize(vec3(wp.x, ${WATER.toFixed(2)}, wp.y) - cameraPosition), back = reflect(look, wn); back.y = abs(back.y);
      vec2 cl = back.xz / (back.y + .25) * 1.6 + wp * .012; float cloud = smoothstep(.35, .75, .65 * sn(cl) + .35 * sn(cl * 2.7));
      vec3 sky = mix(mix(vec3(.62, .68, .68), vec3(.3, .46, .62), smoothstep(.05, .8, back.y)), vec3(.78, .8, .8), .75 * cloud);
      float mirror = .13 + .8 * pow(1. - max(dot(-look, wn), 0.), 3.);
      float strands = smoothstep(.3, .7, sn(wp * vec2(5., 2.5) + wn.xz * 30.)); sky = mix(sky, vec3(.13, .2, .06), (1. - bare) * (.25 + .4 * strands));   // rice mirrored in the water
      outgoingLight = mix(outgoingLight, sky, wet * mirror * (.55 + .45 * bare));
      #include <opaque_fragment>`); };
  return m;
};
const aniso = renderer.capabilities.getMaxAnisotropy();
const setup = (t, wrap = T.MirroredRepeatWrapping) => { t.wrapS = t.wrapT = wrap; t.colorSpace = T.SRGBColorSpace; t.anisotropy = aniso; return t; };
let pending = 0;
const photo = (url, w, h, color = '#fff') => {
  pending++; const t = setup(new T.TextureLoader().load(url, () => { pending--; draw(); }));
  const m = new T.MeshStandardMaterial({ map: t, roughness: 1, color }); m.userData.size = [w, h]; return m;
};
const paint = (px, w, h, fn) => {
  const c = document.createElement('canvas'); c.width = c.height = px; fn(c.getContext('2d'), px);
  const m = new T.MeshStandardMaterial({ map: setup(new T.CanvasTexture(c), T.RepeatWrapping), roughness: 1 }); m.userData.size = [w, h]; return m;
};
const speckle = (g, px, n, cols, a, b) => { for (let i = 0; i < n; i++) { g.fillStyle = cols[i % cols.length]; const s = R(a, b); g.fillRect(R(0, px), R(0, px), s, s); } };
const plain = (color, o = {}) => { const m = new T.MeshStandardMaterial({ color, roughness: .9, ...o }); m.userData.size = [1, 1]; return m; };

const M = {
  brick: photo(brickURL, 7.5, 8), oldBrick: photo(brickURL, 7.5, 8, '#b59a90'),
  roof: photo(roofURL, 16, 16), precast: photo(precastURL, 7.3, 6.3), 
  white: paint(512, 12, 12, (g, p) => { g.fillStyle = '#ebe8df'; g.fillRect(0, 0, p, p); speckle(g, p, 3000, ['#e6e2d8', '#efece4', '#e2ded3'], 1, 5); }),
  paver: paint(512, 6, 6, (g, p) => {
    g.fillStyle = '#7f7a6f'; g.fillRect(0, 0, p, p); const w = p / 8, h = p / 16;
    for (let y = 0; y < 16; y++) for (let x = -1; x < 8; x++) { const v = 158 + R(-13, 13); g.fillStyle = `rgb(${v},${v - 4},${v - 14})`; g.fillRect(x * w + (y % 2) * w / 2 + 1.5, y * h + 1.5, w - 3, h - 3); }
  }),
  grass: paint(512, 14, 14, (g, p) => { g.fillStyle = '#7d9550'; g.fillRect(0, 0, p, p); speckle(g, p, 9000, ['#6a8541', '#8ea65c', '#5d7838', '#a3b06a'], 1, 5); }),
  verge: paint(512, 18, 18, (g, p) => { g.fillStyle = '#a49b72'; g.fillRect(0, 0, p, p); speckle(g, p, 6000, ['#7f8f54', '#b3a67c', '#94995f', '#8a8258'], 2, 8); }),
  tin: paint(256, 5, 5, (g, p) => {
    for (let x = 0; x < p; x++) { const v = 160 + 32 * Math.sin(x / p * Math.PI * 20); g.fillStyle = `rgb(${v},${v + 4},${v + 7})`; g.fillRect(x, 0, 1, p); }
    for (let i = 0; i < 24; i++) { g.fillStyle = 'rgba(135,78,44,.22)'; g.fillRect(R(0, p), R(0, p), R(6, 40), R(3, 9)); }
  }),
  concrete: plain('#b9b6ab'), rust: plain('#7a4a34'), wood: plain('#7d5a3a'), green: plain('#1f6f64'), dark: plain('#2c2723'),
  bark: plain('#6d5a47'), orange: plain('#c8652f'), cream: plain('#dcc88c'), peach: plain('#d2a184'), frame: plain('#46291d'), glass: plain('#1d2a2c', { roughness: .25 }), gold: plain('#b78a2c')
};

M.soil = sand(1.5, 1.6, 1.92); M.myLand = sand(1.7, 1.77, 2.05);

M.paddy = paddy(); M.ridge = paint(512, 18, 18, (g, p) => { g.fillStyle = '#7c7650'; g.fillRect(0, 0, p, p); speckle(g, p, 9000, ['#77684a', '#8f8260', '#6f7d42', '#62743a', '#75804a'], 1, 6); });
seed = 770346755;                      // keeps the shed, poles and trees exactly as they are

/* ---------- building blocks ---------- */
const group = n => { const g = new T.Group(); g.name = n; scene.add(g); return g; };
const world = group('world'), trees = group('trees'), names = group('names'), sizes = group('sizes'), monuNow = group('monuNow'), monuLater = group('monuLater'), shed = group('shed');
monuLater.visible = false;

let into = world;                      // where new blocks go unless told otherwise
function box(x0, z0, x1, z1, h, side, top = side, y = 0, parent = into) {
  const w = x1 - x0, d = z1 - z0, g = new T.BoxGeometry(w, h, d), uv = g.attributes.uv;
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  dims.forEach(([a, b], f) => { const s = (f === 2 || f === 3 ? top : side).userData.size || [1, 1]; for (let i = f * 4; i < f * 4 + 4; i++) uv.setXY(i, uv.getX(i) * a / s[0], uv.getY(i) * b / s[1]); });
  const m = new T.Mesh(g, [side, side, top, top, side, side]);
  m.position.set((x0 + x1) / 2, y + h / 2, (z0 + z1) / 2); m.castShadow = m.receiveShadow = true; parent.add(m); return m;
}
function flat(pts, mat, y) {
  const g = new T.ShapeGeometry(new T.Shape(pts.map(([x, z]) => new T.Vector2(x, -z)))), uv = g.attributes.uv, [a, b] = mat.userData.size;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / a, uv.getY(i) / b);
  const m = new T.Mesh(g, mat); m.rotation.x = -Math.PI / 2; m.position.y = y; m.receiveShadow = true; world.add(m); return m;
}
const rect = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
function house(x0, z0, x1, z1, h, wall, parent = world, lip = M.oldBrick) {   // plain block, concrete roof, brick lip around the roof
  box(x0, z0, x1, z1, h, wall, M.roof, 0, parent);
  const t = .75, l = .7, L = (a, b, c, d) => box(a, b, c, d, l, lip, lip, h, parent);
  L(x0, z0, x1, z0 + t); L(x0, z1 - t, x1, z1); L(x0, z0 + t, x0 + t, z1 - t); L(x1 - t, z0 + t, x1, z1 - t);
}
function rod(a, b, r, mat, parent = world) {
  const A = new T.Vector3(...a), B = new T.Vector3(...b), m = new T.Mesh(new T.CylinderGeometry(r, r, A.distanceTo(B), 7), mat);
  m.position.copy(A).add(B).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), B.clone().sub(A).normalize()); m.castShadow = true; parent.add(m); return m;
}

/* Fronts face the road. Seen from the road, LEFT is the bigger x and RIGHT is the smaller x. */
function windowAt(cx, z, y, w, h, shade) {
  box(cx - w / 2, z - .22, cx + w / 2, z, h, M.frame, M.frame, y);
  const pw = (w - .8) / 3, top = h * .2; for (let i = 0; i < 3; i++) { const x = cx - w / 2 + .2 + i * (pw + .2); box(x, z - .27, x + pw, z - .2, h - top - .6, M.glass, M.glass, y + .2); box(x, z - .27, x + pw, z - .2, top, M.glass, M.glass, y + h - top - .2); }
  if (shade) box(cx - w / 2 - 1.2, z - 1.7, cx + w / 2 + 1.2, z, .35, M.cream, M.cream, y + h + .7);
}
function doorAt(cx, z, y, w, h) { box(cx - w / 2 - .3, z - .24, cx + w / 2 + .3, z, h + .3, M.frame, M.frame, y); box(cx - w / 2, z - .3, cx + w / 2, z - .2, h, M.dark, M.dark, y); }
function entrance(x0, x1, z, h, { porch, at = .5, door = .5, wins, ww, wh, depth = 8 }) {
  const X = t => x1 - t * (x1 - x0), c = X(at), a = c - porch / 2, b = c + porch / 2, f = 1.5;
  box(x0, z - .14, x1, z, h + .7, M.white); box(x0, z - .24, x1, z - .1, f + .1, M.cream);         // white front, cream base
  box(x0, z - 2, a, z, .7, M.cream, M.roof, h - .1); box(b, z - 2, x1, z, .7, M.cream, M.roof, h - .1);   // cream band under the roof
  box(a, z - depth, b, z, f, M.concrete); box(a - .8, z - depth - 1.5, b + .8, z - depth, f / 2, M.concrete); // porch floor and step
  for (const x of [a + .3, b - 1.5]) box(x, z - depth + .3, x + 1.2, z - depth + 1.5, h - f + .5, M.white, M.white, f);
  box(a - 1, z - depth - .8, b + 1, z, .35, M.white, M.white, h + .5); box(a - 1.3, z - depth - 1.1, b + 1.3, z, .75, M.cream, M.roof, h + .85);
  doorAt(X(door), z - .14, f, 3.8, 7); for (const t of wins) windowAt(X(t), z - .14, f + 2, ww, wh, true);
}

/* ---------- ground, road and farms ---------- */
flat(rect(-125, -1, 89, 400), M.soil, -.06);
/* the road runs straight along the front and on past Monu's plot; at his corner a second road branches off to the back */
const arc = (cx, cz, rad, a0, a1) => Array.from({ length: 13 }, (_, i) => { const t = (a0 + (a1 - a0) * i / 12) * Math.PI / 180; return [cx + rad * Math.cos(t), cz + rad * Math.sin(t)]; });
flat([[-700, -12.3], [700, -12.3], [700, 3], ...arc(104.6, 7, 4, -90, -180), [100.6, 700], [88.3, 700], ...arc(86, 2.3, 2.3, 0, -90), [-700, 0]], M.verge, -.04);
flat([[-700, -7.7], [700, -7.7], [700, -1.6], ...arc(99.9, 2.3, 3.9, -90, -180), [96, 700], [89.9, 700], ...arc(86, 2.3, 3.9, 0, -90), [-700, -1.6]], M.paver, .02);
/* ---------- rice fields: flooded mud, low earth ridges between the fields, young rice in rows ---------- */
{ const keep = seed; seed = 4242;      // own random numbers, so nothing else in the scene moves
  const FAR = 150;
  flat(rect(-700, -700, 700, 700), M.paddy, WATER);
  /* rounded earth ridges with grass on them */
  const ridges = [[[-160, -12.3], [175, -12.3]], [[175, 3], ...arc(104.6, 7, 4, -90, -180), [100.6, 190]], [[-160, -62], [170, -62]], [[-160, -118], [170, -118]], [[-66, -130], [-66, -12.3]], [[48, -130], [48, -12.3]], [[128, -130], [128, -12.3]], [[128, 3], [128, 40]], [[100.6, 40], [175, 40]], [[100.6, 104], [175, 104]]];
  const tufts = [];
  for (const line of ridges) {
    const bank = ridges.indexOf(line) < 2, side = bank ? [-3.3, -2.3, -1.3, -.4, .6, 1.7] : [-1.7, -.95, -.3, .4, 1, 1.7], top = bank ? [-1.6, -1, -.38, .06, .13, -.3] : [-.26, .28, .55, .52, .26, -.26].map(h => h + WATER);
    const rise = s => { let k = 0; while (k < 4 && s > side[k + 1]) k++; return top[k] + (top[k + 1] - top[k]) * (s - side[k]) / (side[k + 1] - side[k]); };
    const path = new T.CurvePath(); line.slice(1).forEach((b, i) => path.add(new T.LineCurve(new T.Vector2(...line[i]), new T.Vector2(...b))));
    const n = Math.ceil(path.getLength() / 1.3), pos = [], uv = [], idx = [];
    for (let i = 0; i <= n; i++) {
      const p = path.getPointAt(i / n), d = path.getTangentAt(i / n), lift = R(-.07, .09), wide = R(.86, 1.2);
      side.forEach((s, k) => { const x = p.x - d.y * s * wide + R(-.1, .1), z = p.y + d.x * s * wide + R(-.1, .1); pos.push(x, top[k] + (k % 5 ? lift + R(-.05, .05) : 0), z); uv.push(x / 18, z / 18); });
      if (i) for (let k = 0; k < 5; k++) { const a = i * 6 + k, b = a - 6; idx.push(b, b + 1, a, b + 1, a + 1, a); }
      for (let k = 0; k < (bank ? 15 : 11); k++) { const s = R(bank ? -2.6 : -1.3, 1.3); tufts.push([p.x - d.y * s + R(-.6, .6) * d.x, p.y + d.x * s + R(-.6, .6) * d.y, rise(s) - .04]); }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const m = new T.Mesh(g, M.ridge); m.receiveShadow = true; world.add(m);
  }
  /* one bunch of rice = a few thin leaves that bend outwards */
  const bunch = (leaves, wide) => {
    const pos = [], nor = [], col = [], idx = [];
    for (let i = 0; i < leaves; i++) {
      const a = i / leaves * 6.283 + R(-.5, .5), dx = Math.cos(a), dz = Math.sin(a), H = R(.68, 1), out = R(.15, .72), w = wide * R(.8, 1.2), b = pos.length / 3;
      [[0, .7], [.55, 1], [1, 0]].forEach(([t, k]) => { const o = .05 + out * t * t, y = H * t * (1 - .12 * out * t), s = .55 + .5 * t;
        for (const e of k ? [-1, 1] : [0]) { pos.push(dx * o - dz * e * w * k, y, dz * o + dx * e * w * k); nor.push(dx * .45, 1, dz * .45); col.push(s * (.92 + .1 * t), s, s * (.95 - .15 * t)); } });
      idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2, b + 2, b + 3, b + 4);
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx); return g;
  };
  const leafy = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: .75 });
  leafy.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal = normalize(vNormal);'); };
  const near = bunch(19, .028), far = bunch(9, .055), weed = bunch(9, .03), o = new T.Object3D(), c = new T.Color();
  const plant = (geo, list, shadow) => { if (!list.length) return; const im = new T.InstancedMesh(geo, leafy, list.length);
    list.forEach(([x, y, z, h, w, hue, sat, lit], i) => { o.position.set(x, y, z); o.rotation.set(R(-.1, .1), R(0, 6.3), R(-.1, .1)); o.scale.set(w, h, w); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, c.setHSL(hue, sat, lit)); });
    im.castShadow = shadow; im.receiveShadow = true; im.raycast = () => {}; world.add(im); };
  const away = (x, z) => Math.hypot(x - 10, z - 54);
  const inField = (x, z) => z < -15.2 || (x > 103.5 && z > 5.9);
  /* x0, z0, x1, z1, height of the rice, colour */
  const gap = (x, z) => Math.min(Math.hypot((x - 33) / 10, (z + 19) / 7.5), Math.hypot((x - 60) / 8, (z + 20) / 6)) + .2 * Math.sin(x * .62 + 1) + .16 * Math.sin(z * .8 + x * .35) + .1;   // under 1 = open water
  for (const [x0, z0, x1, z1, tall, hue] of [[-150, -62, -66, -12, 2.7, .25], [-66, -62, 48, -12, 2.4, .26], [48, -62, 128, 40, 2.3, .25], [128, -62, 170, 40, 2.7, .26], [100, 40, 170, 104, 2.6, .255], [100, 104, 170, 180, 2.3, .262], [-66, -118, 48, -62, 2.7, .25], [48, -118, 128, -62, 2.5, .262]]) {
    const a = [], b = [];
    for (let z = z0 + 2.7; z < z1 - 1.6; z += 1.18) for (let x = x0 + 2.7 + R(0, .4); x < x1 - 1.6; x += .98) {
      const px = x + R(-.13, .13), pz = z + R(-.12, .12) + .35 * Math.sin(x * .07 + z * .02), d = away(px, pz);
      if (d > FAR || !inField(px, pz) || rnd() < .015) continue;
      const edge = gap(px, pz); if (edge < 1) continue;
      const patch = .5 + .5 * Math.sin(px * .09 + 1.3 * Math.sin(pz * .07)) * Math.sin(pz * .11 + x0), h = tall * (.86 + .2 * patch) * R(.86, 1.14) * Math.min(1, .55 + (edge - 1) * .9);   // shorter beside open water
      (d < 122 ? a : b).push([px, WATER - .05, pz, h, h * R(.72, .95), hue + .02 * patch + R(-.012, .012), R(.64, .78), R(.23, .32)]);
    }
    plant(near, a, true); plant(far, b, false);
  }
  plant(weed, tufts.filter(([x, z]) => away(x, z) < 140).map(([x, z, y]) => [x, y, z, R(.35, 1.1), R(.45, .95), R(.22, .29), R(.45, .62), R(.18, .29)]), false);
  seed = keep;
}
{ const front = [], side = []; for (let x = -140; x <= 172; x += 12) front.push([x, -10.5]);
  for (let x = 172; x > 105; x -= 12) side.push([x, 1.2]); side.push([99, 1.6]); for (let z = 13; z <= 190; z += 12) side.push([99, z]);
  for (const p of [front, side]) p.forEach(([x, z], i) => { rod([x, -.4, z], [x + R(-.3, .3), 3.6, z], .13, M.wood); const b = p[i + 1]; if (b) for (const y of [1.5, 2.9]) rod([x, y, z], [b[0], y, b[1]], .025, M.concrete); });
  seed = 200438068; }                 // the stones and shed after this stay exactly as they are

/* ---------- my land ---------- */
flat(LAND, M.myLand, .03);
{ const n = 1500, im = new T.InstancedMesh(new T.IcosahedronGeometry(1, 0), new T.MeshStandardMaterial({ roughness: 1 }), n), o = new T.Object3D(), c = new T.Color();   // a few small stones
  for (let i = 0; i < n; i++) { const k = Math.pow(rnd(), 3); o.position.set(i % 3 ? R(-.2, 38.4) : R(-60, 88), .04, i % 3 ? R(.5, 99.5) : R(0, 108)); o.rotation.set(R(0, 6), R(0, 6), 0); o.scale.set(.025 + .1 * k, .02 + .06 * k, .025 + .09 * k); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, c.setHSL(R(.05, .11), R(.12, .28), R(.28, .48))); }
  im.castShadow = im.receiveShadow = true; im.raycast = () => {}; world.add(im); }

/* ---------- our grey cement wall on Monu's side ---------- */
{ const z0 = 38, n = 8, step = (100 - z0) / n;
  for (let i = 0; i <= n; i++) box(38.45, z0 + i * step - .25, 39, z0 + i * step + .25, WALL_H, M.concrete);
  for (let i = 0; i < n; i++) {
    const a = z0 + i * step + .25, w = step - .5; box(38.62, a, 38.84, a + w, 6.05, M.precast, M.concrete);
    const s = new T.Shape(); s.moveTo(0, 0); for (let k = 0; k <= 30; k++) s.lineTo(w * k / 30, .52 + .24 * Math.cos(k / 30 * Math.PI * 6)); s.lineTo(w, 0);
    const m = new T.Mesh(new T.ExtrudeGeometry(s, { depth: .22, bevelEnabled: false }), M.concrete); m.rotation.y = -Math.PI / 2; m.position.set(38.84, 6.05, a); m.castShadow = true; world.add(m);
  } }

/* ---------- Monu: plot under construction (his old shed is further down) ---------- */
for (const w of [[40, 73, 87.5, 73.8], [40, 97.2, 87.5, 98], [86.7, 73.8, 87.5, 97.2]]) box(...w, 2.2, M.brick, M.brick, 0, monuNow);
for (const x of [41.6, 56, 70.5, 85]) for (const z of [75.2, 85.5, 95.8]) {
  for (const [a, b] of [[-.35, -.35], [.35, -.35], [.35, .35], [-.35, .35]]) rod([x + a, 0, z + b], [x + a + R(-.25, .25), R(12.5, 14.5), z + b + R(-.25, .25)], .055, M.rust, monuNow);
  for (let y = 1; y < 12; y += 1.6) box(x - .4, z - .4, x + .4, z + .4, .06, M.rust, M.rust, y, monuNow);
}
house(39.05, 73, 87.5, 98, HOUSE_H, M.white, monuLater, M.cream);   // 25 ft deep, at the back of his plot
into = monuLater; entrance(39.05, 87.5, 73, HOUSE_H, { porch: 17, wins: [.16, .84], ww: 5.5, wh: 4.8 }); into = world;

/* ---------- Nikhil: open dwara, hall, then bedroom and kitchen ---------- */
box(-18.4, 9, -.35, 35, 1.4, M.oldBrick, M.soil); box(-18.4, 7.8, -7, 9, .95, M.concrete); box(-18.4, 6.6, -7, 7.8, .5, M.concrete);
box(-18.4, 28, -.35, 35, .5, M.oldBrick, M.soil, 1.4); box(-18.4, 9, -17.5, 28, .3, M.brick, M.brick, 1.4);
house(-18.4, 35, -.3, 60, HOUSE_H, M.white); house(-18.4, 60, -.3, 76.7, HOUSE_H + 1.3, M.brick);
box(-18.4, 34.8, -17.6, 35.1, HOUSE_H, M.brick);
box(-16.7, 34.84, -12.9, 35.02, 7.2, M.peach, M.peach, 1.9); box(-16.4, 34.78, -13.2, 34.9, 6.9, M.dark, M.dark, 1.9);   // door on the right
box(-7.3, 34.84, -2.9, 35.02, 3.9, M.peach, M.peach, 4.7); box(-7, 34.78, -3.2, 34.9, 3.3, M.dark, M.dark, 5);        // window on the left
/* ---------- Golu, Pappu and the rest: simple blocks ---------- */
house(-45, 73, -18.9, 104.5, HOUSE_H, M.brick);
entrance(-45, -18.9, 73, HOUSE_H, { porch: 11.5, wins: [.13, .87], ww: 4, wh: 4.6, depth: 6.5 });
house(-45, 105, -19.5, 136, HOUSE_H - 1, M.white);
house(13.4, 100.4, 33, 126, HOUSE_H, M.brick);
for (const x of [27.5, 17]) { box(x - .15, 100.22, x + 2.35, 100.42, 3.3, M.wood, M.wood, 4.9); box(x, 100.14, x + 2.2, 100.4, 3, M.green, M.green, 5.05); }
house(-18.9, 110, 13, 137, HOUSE_H - .5, M.oldBrick);
house(-82, 46, -48, 90, 12.5, M.white, world, M.cream);
entrance(-82, -48, 46, 12.5, { porch: 16.5, at: .55, door: .5, wins: [.17, .87], ww: 5.2, wh: 5.4 });
house(-84, 100, -50, 132, HOUSE_H, M.oldBrick);
box(-51.5, 15.5, -48.5, 18.5, 3, M.white); for (const [x, z] of [[-51.2, 15.8], [-49, 15.8], [-51.2, 18], [-49, 18]]) box(x, z, x + .25, z + .25, 2.4, M.gold, M.gold, 3);
box(-52, 15, -48, 19, .5, M.white, M.white, 5.3); box(-52.3, 14.7, -47.7, 19.3, .5, M.orange, M.orange, 5.8);
{ const m = new T.Mesh(new T.ConeGeometry(2.6, 2.6, 4), M.white); m.rotation.y = Math.PI / 4; m.position.set(-50, 7.6, 17); m.castShadow = true; world.add(m); }

/* ---------- electric poles ---------- */
{ const xs = [-120, -3, 85]; for (const x of xs) { rod([x, 0, -.9], [x, 24, -.9], .38, M.concrete); box(x - 1.6, -1, x + 1.6, -.8, .2, M.concrete, M.concrete, 22.6); }
  for (let k = 0; k < 2; k++) { const p = new T.QuadraticBezierCurve3(new T.Vector3(xs[k], 22.9, -.9), new T.Vector3((xs[k] + xs[k + 1]) / 2, 18.5, -.9), new T.Vector3(xs[k + 1], 22.9, -.9)); world.add(new T.Mesh(new T.TubeGeometry(p, 24, .07, 5), M.dark)); } }

/* ---------- trees outside my land. Tree models: "Low Poly Tree Scene Free" by Nicholas-3D (Sketchfab), CC BY 4.0 ---------- */
let leaf;
{ const bark = photo(barkURL, 1, 1); bark.side = T.DoubleSide; pending++; bark.normalMap = new T.TextureLoader().load(barkNormalURL, () => { pending--; draw(); }); bark.normalMap.wrapS = bark.normalMap.wrapT = bark.map.wrapS = bark.map.wrapT = T.RepeatWrapping; bark.normalMap.flipY = bark.map.flipY = false;
  const leaves = photo(leavesURL, 1, 1); leaves.map.flipY = false; Object.assign(leaves, { side: T.DoubleSide, alphaTest: .32, roughness: .75 });
  const unpack = (bin, m, foliage) => { const at = k => bin.byteOffset + m.o[k], g = new T.BufferGeometry(), P = new Float32Array(m.n * 3), N = new Float32Array(m.n * 3), U = new Float32Array(m.n * 2);
    const p = new Int16Array(bin.buffer, at(0), m.n * 3), q = new Int8Array(bin.buffer, at(1), m.n * 3), u = new Uint16Array(bin.buffer, at(2), m.n * 2);
    for (let i = 0; i < m.n; i++) { const v = [0, 1, 2].map(k => p[i * 3 + k] / 27000), c = [v[0], (v[1] - .55) * 1.1, v[2]], L = Math.hypot(...c) || 1;
      for (let k = 0; k < 3; k++) { P[i * 3 + k] = v[k]; N[i * 3 + k] = foliage ? .75 * c[k] / L + .25 * Math.abs(q[i * 3 + k] / 127) * Math.sign(c[k]) : q[i * 3 + k] / 127; }   // leaves lit as one round crown, so they look soft
      for (let k = 0; k < 2; k++) U[i * 2 + k] = m.lo[k] + u[i * 2 + k] / 65535 * (m.hi[k] - m.lo[k]); }
    g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('uv', new T.BufferAttribute(U, 2)); g.setIndex(new T.BufferAttribute(new Uint16Array(bin.buffer, at(3), m.i), 1)); g.normalizeNormals(); return g; };
  // x, z, height, type (a = wide old tree, b = younger rounder tree)
  const spots = [[-4.5, 12, 17, 'b'], [-4.5, 21.5, 15, 'b'], [-38, 14, 25, 'a'], [-68, 24, 18, 'b'], [70, 8, 26, 'a'], [80, 24, 19, 'b'], [24, 141, 26, 'a'], [74, 128, 21, 'b'], [-98, 60, 25, 'a'], [-100, 118, 27, 'a'], [84, -34, 28, 'a'], [97, -46, 25, 'b'], [74, -52, 23, 'a'], [-108, -36, 22, 'b'], [112, 60, 21, 'a'], [-30, 152, 26, 'b']];
  for (const [k, bin] of [['a', treeA], ['b', treeB]]) { const s = spots.filter(t => t[3] === k), o = new T.Object3D(), c = new T.Color();
    [[0, 0, 1], [1, 0, 1], [1, 1.3, .96], [1, 2.7, .92]].forEach(([j, turn, sc]) => { const m = TREES[k][j], im = new T.InstancedMesh(unpack(bin, m, j === 1), j ? leaves : bark, s.length);
      s.forEach(([x, z, h], i) => { const f = (Math.sin(x * 12.9 + z * 78.2) * 43758.5) % 1, w = 1 + .12 * f; o.position.set(x, z < -14 || x > 101 ? WATER : -.05, z); o.rotation.set(0, f * 6.28 + turn, 0); o.scale.set(h * w * sc, h * sc, h * w * sc); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, j ? c.setRGB(.95 + .2 * f, 1.12 + .08 * f, .5 + .12 * f) : c.setRGB(2.3, 2, 1.75)); });
      im.castShadow = im.receiveShadow = true; im.frustumCulled = false; im.raycast = () => {}; trees.add(im); }); }
  /* small leaf used for the creepers and weeds near the shed */
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  for (let i = 0; i < 26; i++) { g.save(); g.translate(R(24, 104), R(24, 104)); g.rotate(R(0, 6.3)); const v = R(.75, 1.15); g.fillStyle = `rgb(${200 * v},${215 * v},${175 * v})`; g.beginPath(); g.ellipse(0, 0, 20, 6, 0, 0, 7); g.fill(); g.restore(); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; leaf = new T.MeshStandardMaterial({ map: t, alphaTest: .45, side: T.DoubleSide, roughness: 1 }); }

/* ---------- Monu's old shed, built from the photos: open front, bent tin roof, brick pillars, firewood ---------- */
into = shed;
flat(rect(60, 1, 87.6, 33), M.verge, -.03);     // rough grass beside the shed
{ const RX = 48.5, Z0 = 10.4, Z1 = 38.6, mine = { x: 39.75, y: 3.7, sag: .35 }, far = { x: 59.2, y: 4.3, sag: .9 };
  const ridgeY = z => 10 - .35 * Math.sin((z - Z0) * .23) - .025 * (z - Z0);
  const tinSheet = rust => { const c = document.createElement('canvas'); c.width = 256; c.height = 512; const g = c.getContext('2d'); g.fillStyle = rust > .5 ? '#a9a9a3' : '#b9c0c2'; g.fillRect(0, 0, 256, 512);
    for (let i = 0; i < 260; i++) { const v = R(140, 205) | 0; g.fillStyle = `rgba(${v},${v + 3},${v + 4},.22)`; g.fillRect(R(0, 256), R(-60, 512), R(2, 9), R(40, 260)); }
    for (let i = 0; i < 70 * rust; i++) { const x = R(0, 256), y = 512 * (1 - Math.pow(rnd(), 1.6) * .85); g.fillStyle = `rgba(${R(105, 150) | 0},${R(58, 80) | 0},${R(34, 48) | 0},${R(.12, .42)})`; g.globalAlpha = .55; for (let q = 0; q < 6; q++) { g.beginPath(); g.ellipse(x + R(-12, 12), y + R(-26, 26), R(3, 13), R(8, 34), R(-.15, .15), 0, 7); g.fill(); } g.globalAlpha = 1; }
    for (let k = 0; k < 2; k++) { const y = R(230, 420); for (let x = 0; x < 256; x += 7) if (rnd() < .5 + rust * .3) { g.fillStyle = `rgba(120,62,34,${R(.25, .7)})`; g.beginPath(); g.ellipse(x, y + R(-4, 8), R(2, 5), R(4, 14), 0, 0, 7); g.fill(); } }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = aniso; return new T.MeshStandardMaterial({ map: t, side: T.DoubleSide, roughness: .55, metalness: .3 }); };
  const clean = [tinSheet(.25), tinSheet(.4)], rusty = [tinSheet(.8), tinSheet(1), tinSheet(.6)];
  function sheet(side, z0, w, mat, lift = 0, over = 0, tilt = 0) {          // one real wavy tin sheet, from the ridge down to the eave
    const nz = Math.round(w / .055), nt = 12, g = new T.PlaneGeometry(1, 1, nz, nt), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const a = p.getX(i) + .5, t = .5 - p.getY(i), z = z0 + a * w, k = t * (1 + over), curl = z < Z0 + 2.5 ? (1 - (z - Z0) / 2.5) * .5 * t * t : 0;
      p.setXYZ(i, RX + (side.x - RX) * k, ridgeY(z) + (side.y - ridgeY(z)) * k - side.sag * Math.sin(Math.PI * Math.min(1, t)) + .075 * Math.sin(z * 2 * Math.PI / .33) + lift + tilt * a * t - curl, z + .15 * Math.sin(t * 3 + z0)); }
    g.computeVertexNormals(); const m = new T.Mesh(g, mat); m.castShadow = m.receiveShadow = true; shed.add(m); return m;
  }
  for (let i = 0, z = Z0; z < Z1 - 1; i++, z += 2.85) {
    sheet(mine, z, 3.1, clean[i % 2], .05 * (i % 2), R(-.04, .03), R(-.15, .15));
    sheet(far, z, 3.1, rusty[i % 3], .05 * (i % 2), R(-.1, .02), R(-.3, .3));
  }
  sheet(far, 14.5, 3, clean[0], .22, -.32, .35);                                // newer patch lying on top
  { const m = sheet(mine, 0, 2.6, clean[1]); m.geometry.translate(-RX, -ridgeY(0), 0); m.position.set(RX + .3, 11.1, 36.4); m.rotation.set(.12, .05, .1); } // loose sheet sticking up at the back

  /* pillars and broken walls */
  const mud = plain('#5f4c3b'), wash = new T.MeshStandardMaterial({ color: '#dcd8cd', transparent: true, opacity: .4, roughness: 1 });
  box(47.2, 12, 49.8, 14, 4.3, M.brick); box(47.6, 12.15, 49.4, 13.8, 4.2, M.brick, M.brick, 4.3);
  box(47.57, 12.1, 49.43, 13.85, 2.2, wash, wash, 5.6); box(47.16, 11.96, 49.1, 14.02, 1.4, wash, wash, 2.9);
  for (const z of [24.5, 36.6]) box(47.7, z, 49.3, z + 1.5, 8.1, M.oldBrick);
  box(57.1, 12, 58.7, 13.7, 4.4, M.brick);
  for (let z = 13; z < 37.5; z += 1.5) box(40.1, z, 40.85, z + 1.5, 3.15 + R(-.15, .25), M.oldBrick);           // low wall on my side
  for (let z = 13.7, h = 3.6; z < 29; z += .75) { h = Math.min(3.7, Math.max(1.7, h + (rnd() < .5 ? -.25 : .25) * (rnd() < .3 ? 2 : 1) + (z > 25 ? .2 : 0))); box(57.7, z, 58.45, z + .75, h, M.brick); } // broken wall on the far side
  for (let i = 0; i < 9; i++) box(57.3 + .5 * Math.sin(i * .35), 29 + i, 58.2 + .5 * Math.sin(i * .35), 30 + i, 4 + R(-.2, .2), mud);
  box(40.85, 36.6, 47.7, 37.4, 4.6, M.oldBrick); box(49.3, 36.6, 57.3, 37.4, 2.3, M.oldBrick);
  /* wooden frame and props */
  for (let z = Z0 + .4; z < Z1 - 1; z += 4.5) { const e = Math.min(z + 4.5, Z1 - .4); rod([RX, ridgeY(z) - .4, z], [RX, ridgeY(e) - .4, e], .18, M.bark, shed); }
  for (const z of [11.6, 18, 24.5, 31, 37]) for (const [e, end] of [[mine, 40.3], [far, 58.4]]) { const at = k => [RX + (end - RX) * k, ridgeY(z) + (e.y - ridgeY(z)) * k - e.sag * Math.sin(Math.PI * k) - .42 - (z < 13 ? .5 * k * k * .6 : 0), z]; for (const [a, b] of [[0, .3], [.3, .65], [.65, 1]]) rod(at(a), at(b), .13, M.bark, shed); }
  rod([54.2, 0, 10.9], [56.6, 4.9, 11.6], .2, M.bark, shed); rod([59, 0, 11.1], [58.2, 4.2, 11.6], .19, M.bark, shed); rod([47.1, 0, 11.6], [47.5, 7.2, 11.8], .07, M.bark, shed);
  { const m = new T.Mesh(new T.BoxGeometry(5.5, .08, 5), plain('#484a49')); m.position.set(53, 2.6, 21); m.rotation.set(.75, .2, 0); m.castShadow = true; shed.add(m); }   // old tin lying inside

  /* many small things drawn together, so it stays fast */
  const scatter = (geo, mat, n, place) => { const im = new T.InstancedMesh(geo, mat, n), o = new T.Object3D(), c = new T.Color(); for (let i = 0; i < n; i++) { o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1); place(o, c, i); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, c); } im.castShadow = im.receiveShadow = true; im.frustumCulled = false; im.raycast = () => {}; shed.add(im); };
  const tint = () => new T.MeshStandardMaterial({ roughness: 1 }), up = new T.Vector3(0, 1, 0), v = new T.Vector3();
  const stick = (o, x, y, z, dx, dy, dz, len, r) => { o.position.set(x, y, z); o.quaternion.setFromUnitVectors(up, v.set(dx, dy, dz).normalize()); o.scale.set(r, len, r); };
  const cyl = new T.CylinderGeometry(.75, 1, 1, 5);
  const heap = (x, z) => Math.max(0, 5 * (1 - ((x - 43.8) / 4.3) ** 2) * (1 - ((z - 12) / 3.6) ** 2));
  scatter(cyl, tint(), 26, (o, c, i) => { const x = 51 + (i % 13) * .42; stick(o, x + R(-.1, .1), R(1.7, 2.1), 13 + (i > 12 ? .6 : 0) + R(-.2, .2), R(-.3, .12), 1, R(.1, .4), R(3.4, 4.4), R(.13, .22)); c.setHSL(.08, .24, R(.2, .34)); });   // standing logs
  scatter(new T.CylinderGeometry(1, 1.1, .16, 9), tint(), 170, (o, c) => { const x = R(40.6, 47), z = R(9.6, 13.6); o.position.set(x, R(.05, .5) * heap(x, z), z); o.rotation.set(R(-.35, .35), R(0, 6), R(-.35, .35)); o.scale.setScalar(R(.45, .8)); c.setHSL(.075, .2, R(.14, .24)); });  // dung cakes
  scatter(cyl, tint(), 850, (o, c) => { const x = R(40.7, 47.4), z = R(8.9, 14.2); stick(o, x, .15 + heap(x, z) * R(.3, .98), z, R(-1, 1), R(-.25, .8), R(-.7, .5), R(1.2, 3), R(.018, .05)); c.setHSL(R(.07, .1), R(.18, .34), R(.32, .55)); });   // dry brushwood
  scatter(cyl, tint(), 420, (o, c) => { const a = R(0, 6.3), r = .75 * Math.sqrt(rnd()); stick(o, 43.4 + R(-.5, .5), 3.7 + r * Math.sin(a) + R(-.2, .2), 10.9 + r * Math.cos(a), 1, .36 + R(-.12, .12), R(-.14, .14), R(3.6, 5), R(.014, .026)); c.setHSL(.115, R(.4, .55), R(.52, .68)); });   // straw bundle
  const gx = 55.3, gz = 5.6, gravel = (x, z) => 1.2 * Math.sqrt(Math.max(0, 1 - ((x - gx) / 4.9) ** 2 - ((z - gz) / 2.8) ** 2));
  { const m = new T.Mesh(new T.SphereGeometry(1, 24, 8, 0, 7, 0, Math.PI / 2), plain('#77736e')); m.scale.set(4.9, 1.2, 2.8); m.position.set(gx, -.02, gz); m.receiveShadow = true; shed.add(m); }
  scatter(new T.IcosahedronGeometry(1, 0), tint(), 4200, (o, c) => { const a = R(0, 6.3), r = Math.sqrt(rnd()) * 1.06, x = gx + 5 * r * Math.cos(a), z = gz + 2.9 * r * Math.sin(a); o.position.set(x, gravel(x, z) + .02, z); o.rotation.set(R(0, 6), R(0, 6), 0); o.scale.set(R(.09, .19), R(.06, .12), R(.09, .19)); c.setHSL(.07, .04, R(.3, .6)); });   // gravel for building work
  const cloth = (w, h, color, x, y, z, fn) => { const g = new T.PlaneGeometry(w, h, 14, 14), p = g.attributes.position; for (let i = 0; i < p.count; i++) fn(p, i, p.getX(i) / w + .5, .5 - p.getY(i) / h); g.computeVertexNormals(); const m = new T.Mesh(g, new T.MeshStandardMaterial({ color, side: T.DoubleSide, roughness: .9 })); m.position.set(x, y, z); m.castShadow = true; shed.add(m); return m; };
  cloth(1.3, 3.4, '#e4e2da', 49.3, 7.2, 11.75, (p, i, a, t) => { p.setX(i, (a - .5) * 1.3 * (.25 + t * .8) + .15 * Math.sin(t * 5)); p.setZ(i, .16 * Math.sin(a * 13 + t * 2)); });
  cloth(6, 4.5, '#2f62c4', 51.5, 5.6, 40.3, (p, i, a, t) => p.setZ(i, .3 * Math.sin(a * 9) + .5 * Math.sin(t * 3))).rotation.x = -1.2;
  for (const x of [48.8, 54.2]) rod([x, 0, 42.2], [x, 5, 42.2], .1, M.bark, shed);
  /* creepers on the back of the roof, weeds at the bottom, one small neem plant */
  const farY = (x, z) => { const k = (x - RX) / (far.x - RX); return ridgeY(z) + (far.y - ridgeY(z)) * k - far.sag * Math.sin(Math.PI * k); };
  scatter(new T.PlaneGeometry(1, 1), leaf, 520, (o, c, i) => {
    let s = R(.7, 1.3);
    if (i < 210) { const x = 59 - Math.abs(R(-1, 1) * R(0, 8)), z = R(28, 39); o.position.set(x, farY(x, z) + R(.1, .5), z); }
    else if (i < 330) { o.position.set(58.9 + R(0, .8), R(.2, 1.6), R(13, 37)); }
    else if (i < 430) { o.position.set(R(49.5, 60), R(.1, .9), R(9.8, 11.2)); s = R(.5, 1); }
    else { const a = R(0, 6.3), r = R(0, 1.7); o.position.set(46.2 + r * Math.cos(a), R(4.6, 8), 8.8 + r * .7 * Math.sin(a)); }
    o.rotation.set(R(0, 6), R(0, 6), R(0, 6)); o.scale.setScalar(s); c.setHSL(R(.22, .28), R(.35, .5), R(.26, .42)); });
  rod([46.4, 0, 8.7], [46.2, 6.8, 8.8], .09, M.bark, shed);
}
into = world;

/* ---------- morning light ---------- */
const dir = az => { const a = (az - FRONT_BEARING) * Math.PI / 180; return [Math.sin(a), -Math.cos(a)]; };
{ const [x, z] = dir(104), s = new T.DirectionalLight('#fff0d6', 3); s.position.set(x * 170 + 5, 130, z * 170 + 60); s.target.position.set(5, 0, 60); s.castShadow = true; s.shadow.mapSize.set(4096, 4096);
  Object.assign(s.shadow.camera, { left: -125, right: 125, top: 115, bottom: -115, near: 20, far: 480 }); s.shadow.bias = -.0004; s.shadow.normalBias = .12; scene.add(s, s.target, new T.HemisphereLight('#dfeaf2', '#a39576', 1.55)); }

/* ---------- labels ---------- */
const tags = [];                       // sizes and names are page elements, so the scene behind them can be blurred like the menu
function tag(text, x, y, z, parent = sizes) { const e = document.createElement('div'); e.className = parent === names ? 'tag name' : 'tag'; e.textContent = text; $('#tags').append(e); const s = new T.Object3D(); s.position.set(x, y, z); parent.add(s); tags.push([s, e]); }
function placeTags() {
  for (const [s, e] of tags) { to.copy(s.position).project(cam); const on = s.parent.visible && s.visible && Math.abs(to.z) < 1 && Math.abs(to.x) < 1.1 && Math.abs(to.y) < 1.1; e.hidden = !on;
    if (on) e.style.transform = `translate(${((to.x + 1) / 2 * innerWidth).toFixed(1)}px,${((1 - to.y) / 2 * innerHeight).toFixed(1)}px) translate(-50%,-50%)`; }
}
const pretty = n => String(Math.round(n * 10) / 10);
LAND.forEach((a, i) => { const b = LAND[(i + 1) % LAND.length], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), out = i ? 2.6 : -2.6; tag(pretty(L) + ' ft', (a[0] + b[0]) / 2 - dz / L * out, 1.2, (a[1] + b[1]) / 2 + dx / L * out); });
[['Nikhil', -9, 14, 55], ['Nikhil\u2019s dwara', -11, 4, 20], ['Golu', -32, 15, 80], ['Pappu', 23, 14, 114], ['Monu', 63, 14, 86], ['Farms', 12, 3, -36], ['Road', -26, 1, -4.6]].forEach(([t, x, y, z]) => tag(t, x, y, z, names));
tag('Road', 93, 1, 74, names);


const area = p => Math.abs(p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) / 2);
$('#total').textContent = Math.round(area(LAND)).toLocaleString('en-IN'); $('#build').textContent = Math.round(area(LAND) - 39 * GHUR).toLocaleString('en-IN');

/* ---------- views ---------- */
const VIEWS = { corner: [[100, 82, -72], [10, 0, 52]], top: [[10, 185, 52.1], [10, 0, 52]], road: [[19.5, 5.5, -9], [19.5, 5, 40]], inside: [[17, 5.5, 97], [21, 5, 20]], around: [[19.5, 5.5, 48], [20, 5.2, 0]], back: [[-78, 78, 172], [10, 0, 58]], homes: [[-27, 38, -30], [-38, 0, 58]] };
const STAND = ['road', 'inside', 'around'];      // eye-level views: you stand still and turn your head, the other views circle around the land
let fly = null, view = 'corner', look = false, spin = false, yaw = 0, pitch = 0, last = 0;
const aim = () => { const d = ctl.target.clone().sub(cam.position).normalize(); yaw = Math.atan2(d.x, d.z); pitch = Math.asin(d.y); };
const face = () => { ctl.target.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)).multiplyScalar(20).add(cam.position); cam.lookAt(ctl.target); };
const pose = k => { const [p, t] = VIEWS[k], target = new T.Vector3(...t), pos = new T.Vector3(...p); if (k !== 'homes' && !STAND.includes(k)) pos.sub(target).multiplyScalar(Math.max(1, 1.12 / cam.aspect)).add(target); return [pos, target]; };
function go(k, jump) {
  view = k; document.querySelectorAll('[data-view]').forEach(b => b.setAttribute('aria-pressed', b.dataset.view === k));
  look = STAND.includes(k); ctl.enabled = !look;
  const [p, t] = pose(k); if (jump || matchMedia('(prefers-reduced-motion: reduce)').matches) { fly = null; cam.position.copy(p); ctl.target.copy(t); if (look) { aim(); face(); } else ctl.update(); draw(); }
  else { fly = { p0: cam.position.clone(), t0: ctl.target.clone(), p, t, s: performance.now() }; draw(); }
}
document.querySelectorAll('[data-view]').forEach(b => b.onclick = () => { go(b.dataset.view); if (innerWidth < 600) menu(false); });
const menu = open => { $('#panel').hidden = !open; $('#menu').setAttribute('aria-expanded', open); };
$('#menu').onclick = () => menu($('#panel').hidden);
canvas.addEventListener('pointerdown', () => menu(false));
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#panel').hidden) { menu(false); $('#menu').focus(); } });
const LAYERS = { sizes, names, trees, shed };
document.querySelectorAll('[data-layer]').forEach(i => i.onchange = () => { if (i.dataset.layer === 'monu') { monuLater.visible = i.checked; monuNow.visible = !i.checked; } else LAYERS[i.dataset.layer].visible = i.checked; stale = true; draw(); });
const free = () => { fly = null; view = null; document.querySelectorAll('[data-view]').forEach(b => b.setAttribute('aria-pressed', false)); };
ctl.addEventListener('start', free);
$('#spin').onchange = e => { spin = e.target.checked; last = 0; draw(); };

/* ---------- standing on the ground: drag to look all around, scroll or pinch to walk ---------- */
const fingers = new Map(); let gap = 0;
const spread = () => { const [a, b] = [...fingers.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); };
function walk(step) {
  const d = new T.Vector3(Math.sin(yaw), 0, Math.cos(yaw)).multiplyScalar(Math.sign(step)); step = Math.min(6, Math.abs(step));
  ray.set(cam.position, d); ray.far = step + 2.5; const wall = ray.intersectObjects([world, monuNow, monuLater, shed].filter(g => g.visible), true)[0];
  if (wall) step = Math.max(0, wall.distance - 2.5);
  const p = cam.position.clone().addScaledVector(d, step); if (Math.hypot(p.x - 10, p.z - 54) < 135) cam.position.copy(p);
  face(); draw();
}
canvas.addEventListener('pointerdown', e => { if (!look) return; if (fly) { fly = null; aim(); } free(); fingers.set(e.pointerId, [e.clientX, e.clientY]); canvas.setPointerCapture(e.pointerId); if (fingers.size === 2) gap = spread(); });
canvas.addEventListener('pointermove', e => {
  const o = fingers.get(e.pointerId); if (!o || !look) return; fingers.set(e.pointerId, [e.clientX, e.clientY]);
  if (fingers.size === 2) { const g = spread(); walk((g - gap) * .05); gap = g; return; }
  const k = cam.fov * Math.PI / 180 / innerHeight * 1.7; yaw += (e.clientX - o[0]) * k; pitch = Math.max(-1.45, Math.min(1.45, pitch + (e.clientY - o[1]) * k)); face(); draw();
});
for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, e => fingers.delete(e.pointerId));
canvas.addEventListener('wheel', e => { if (!look) return; e.preventDefault(); if (fly) { fly = null; aim(); } if (view) free(); walk(-e.deltaY * (e.deltaMode ? 1 : .03) * (e.ctrlKey ? 5 : 1)); }, { passive: false });
ctl.addEventListener('change', () => draw());

/* ---------- draw only when something changes ---------- */
let queued = false, stale = true;       // stale = shadows must be worked out again
function draw() { if (!queued) { queued = true; requestAnimationFrame(frame); } }
const N = dir(0), ray = new T.Raycaster(), to = new T.Vector3();
function hideBlocked() {                 // at eye level, hide labels that are behind a wall
  const low = cam.position.y < 12;
  for (const [s] of tags) { if (!low) { s.visible = true; continue; } to.copy(s.position).sub(cam.position); ray.far = to.length() - .3; ray.set(cam.position, to.normalize()); s.visible = !ray.intersectObjects([world, monuLater, shed].filter(g => g.visible), true).length; }
}
function frame(now) {
  queued = false;
  if (fly) { const k = Math.min(1, (now - fly.s) / 900), e = k * k * (3 - 2 * k); cam.position.lerpVectors(fly.p0, fly.p, e); ctl.target.lerpVectors(fly.t0, fly.t, e); if (k === 1) fly = null; if (look) { cam.lookAt(ctl.target); aim(); } else ctl.update(); draw(); }
  else if (spin) { const dt = last ? Math.min(.1, (now - last) / 1000) : 0; if (look) { if (!fingers.size) { yaw -= dt * .13; face(); } } else { ctl.autoRotate = dt > 0; ctl.autoRotateSpeed = 1.25; ctl.update(dt); ctl.autoRotate = false; } draw(); }
  last = now;
  cam.updateMatrixWorld(); hideBlocked(); placeTags();
  const f = new T.Vector3().setFromMatrixColumn(cam.matrix, 0), r = [f.x, f.z], fw = [f.z, -f.x];
  $('#needle').style.transform = `rotate(${Math.atan2(N[0] * r[0] + N[1] * r[1], N[0] * fw[0] + N[1] * fw[1])}rad)`;
  renderer.shadowMap.needsUpdate = stale; stale = !!pending;
  renderer.render(scene, cam); document.body.dataset.ready = pending ? '' : 'yes';
}
function size() {
  const w = innerWidth, h = innerHeight; renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix();
  if (view) go(view, true); draw();
}
addEventListener('resize', size); size(); go('corner', true);
window.__go = k => go(k, true);
