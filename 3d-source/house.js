/* The house itself, in feet. This one file is the only place with sizes: the 3D, the light calculation and the walking
   all read from here, so they can never disagree. Every number is the one in house-plan.png.
   x = 0 is Nikhil's side, x = 39 Monu's side; z = 0 the road, growing to the back; y is height. */
export const FL = 1.5, CE = 13.5, RT = 14;                  // floor, ceiling, top of the roof
export const AXIS = 12, ROW = 58;                        // the main door stands on this line; floor tiles are counted from here

/* Two forms are shown: wide = 1, and wide = 2 with a first floor on it. (wide = 0, the older one with a 6 ft lane beside Monu, is kept here but not shown.) wide = 1: no lane; stairs, kitchen and
   washroom 2 move over to Monu's side (X), and hall and verandah get that width. Then those rooms and bedroom 2 have no window of their own,
   so each gets a sheet of glass in the roof (SKY). wide = 2: the same with a first floor, which stays 6 ft back from Monu; that strip is the
   balcony, and the roof glass lies in it, so the light below is never built over. */
export const SKY = [[33.3, 63.5, 36, 71.5], [33.3, 77, 36, 80.5], [33.3, 88.9, 36, 98.2]], TOP2 = 26, T2 = 26.5, HEAD = 34.5;      // x0, z0, x1, z1 over kitchen, washroom, bedroom 2; ceiling of the first floor, the terrace, and the top of the stair room on it
/* walls of the first floor, same order as WALLS below; heights are counted from the upper floor */
export const UPPER = [
  [6.75, 57.25, 24, 58, [[13.25, 18.75, 0, 9, 'main']]],
  [6.75, 58, 7.5, 83.75, [[59.5, 67, 2.5, 8.5, 'win'], [70.25, 77.75, 2.5, 8.5, 'win']]],
  [32.25, 58, 33, 83.75, [[59, 62.5, 0, 8.5, 'door', { hinge: 0, into: -1 }], [64.5, 71.5, 3, 8.5, 'win'], [77.25, 80.25, 8, 9.5, 'win', { milk: 1 }]]],
  [22.75, 58, 23.25, 83.75, [[68.6, 72.6, 0, 8.5, 'arch']]],
  [23.25, 73, 32.25, 73.75],
  [-2, 83.75, 33, 84.5, [[2, 4, 2.5, 8.5, 'win'], [9, 13, 0, 8.5, 'door', { hinge: 0, into: 1 }], [17.8, 21.8, 0, 8.5, 'door', { hinge: 1, into: 1 }], [24, 27, 0, 8.5, 'door', { hinge: 0, into: -1 }]]],
  [-2, 84.5, -1.25, 99.25, [[86.25, 93.75, 2.5, 8.5, 'win'], [95, 98.5, 0, 8.5, 'door', { hinge: 1, into: 1 }]]],
  [16.75, 84.5, 17.25, 99.25],
  [32.25, 84.5, 33, 99.25, [[84.85, 88.35, 0, 8.5, 'door', { hinge: 0, into: -1 }], [89.6, 96.6, 2.5, 8.5, 'win']]],
  [12.2, 99.2, 33, 100.02],
  [-2, 99.2, 12.2, 99.75, [[8.75, 11.75, 0, 8.5, 'door', { hinge: 1, into: 1 }]]],
  [-2, 99.75, -1.25, 108.75, [[102.75, 105.75, 8, 9.5, 'win', { milk: 1 }]]],
  [12.2, 100.02, 13.02, 109.52],
  [-2, 108.7, 12.2, 109.52],
];
export const plan = wide => { const X = wide ? 6.75 : 0, M = wide ? 4 : 0, HR = 22 + X;      // X = how far the right-hand rooms move, M = the main door, HR = right edge of the hall
/* name, x0, z0, x1, z1, floor */
const ROOMS = [
  ['VERANDAH', 6.75, 47.25, 17.25 + X, 57.25, 'stone'], ['HALL', 7.5, 58, HR, 83.75, 'dark'], ['STAIRS', 17.75 + X, 48, 31.5 + X, 57.25, 'stone'],
  ['KITCHEN', 22.5 + X, 58, 31.5 + X, 73, 'dark'], ['WASHROOM', 22.5 + X, 73.75, 31.5 + X, 83.75, 'wash'], ...(wide ? [] : [['GALI', 32.25, 48, 38.25, 83.75, 'grass']]),
  ['BEDROOM 1', -1.25, 84.5, 16.75, 99.25, 'oxide'], ['BEDROOM 2', 17.25, 84.5, 38.25, 99.25, 'oxide'], ['WASHROOM', -1.25, 99.75, 12.25, 108.75, 'wash'],
];
/* walls: x0, z0, x1, z1 and the openings along them: [from, to, height above floor from, to, kind, options].
   The wall beside Monu and the back walls are the boundary walls themselves (myhouse.js); the rooms only get a smooth lining there. */
const WALLS = [
  [6.75, 57.25, 32.25 + X, 58, [[9.25 + M, 14.75 + M, 0, 9, 'main'], [17.9 + X, 21.9 + X, 0, 8.5, 'door', { hinge: 1, into: 1 }]]],
  [17.25 + X, 47.25, 32.25 + X, 48, [[21 + X, 28.25 + X, 1.75, 8.25, 'win']]],
  [17.25 + X, 48, 17.75 + X, 57.25, [[48.35, 51.85, 0, 8.5, 'door', { hinge: 0, into: 1 }]]],
  [31.5 + X, 48, 32.25 + X, 57.25, []],
  [6.75, 58, 7.5, 83.75, [[59.5, 67, 2.5, 8.5, 'win'], [70.25, 77.75, 2.5, 8.5, 'win'], [79.5, 83.5, 0, 8.5, 'door', { hinge: 0, into: 1 }]]],
  [31.5 + X, 58, 32.25 + X, 83.75, wide ? [] : [[59.25, 67.75, 3, 8.5, 'win'], [69, 72.5, 0, 8.5, 'door', { hinge: 1, into: -1 }], [77.25, 80.25, 8, 9.5, 'win', { milk: 1 }]]],
  [HR, 58, HR + .5, 83.75, [[68.6, 72.6, 0, 8.5, 'arch']]],
  [22.5 + X, 73, 31.5 + X, 73.75, []],
  [-2, 83.75, 39, 84.5, [[2, 4, 2.5, 8.5, 'win'], [9, 13, 0, 8.5, 'door', { hinge: 0, into: 1 }], [17.8, 21.8, 0, 8.5, 'door', { hinge: 1, into: 1 }], [23.25 + X, 26.25 + X, 0, 8.5, 'door', { hinge: 0, into: -1 }], ...(wide ? [] : [[32.65, 35.95, 2.5, 8.5, 'win']])]],
  [-2, 84.5, -1.25, 99.25, [[86.25, 93.75, 2.5, 8.5, 'win'], [95, 98.5, 0, 8.5, 'door', { hinge: 1, into: 1 }]]],
  [16.75, 84.5, 17.25, 99.25, []],
  [38.25, 84.5, 39, 100, []],
  [-2, 99.25, 12.25, 99.75, [[8.75, 11.75, 0, 8.5, 'door', { hinge: 1, into: 1 }]]],
  [-2, 99.75, -1.25, 108.75, [[102.75, 105.75, 8, 9.5, 'win', { milk: 1 }]]],
];
return { ROOMS, WALLS, X, M, HR }; };

/* what light the surfaces throw back, for the light calculation */
export const ALBEDO = { white: [.84, .835, .82], roofwhite: [.8, .8, .78], teak: [.4, .22, .1], dark: [.085, .085, .08], stone: [.2, .2, .2], granite: [.04, .04, .042], marble: [.78, .77, .74], oxide: [.27, .29, .23], wash: [.62, .63, .62], plinth: [.3, .3, .3], frame: [.85, .85, .84], iron: [.03, .03, .03], steel: [.5, .5, .5], brass: [.5, .36, .15], tile: [.5, .17, .07], plank: [.42, .16, .07], pitwall: [.42, .43, .42], slab: [.4, .43, .44], land: [.34, .33, .22], leaf: [.09, .15, .05], pave: [.52, .51, .47], pebble: [.6, .57, .5], outside: [.75, .74, .72], glass: [0, 0, 0], lamp: [.9, .9, .9] };

/* ---------- geometry ---------- */
export function buildHouse(T, wide = false) {
  const { ROOMS, WALLS, X, M, HR } = plan(wide), two = wide === 2, sky = wide ? SKY : [], EDGE = wide ? 39.02 : 39, OUT = wide ? 39.02 : 32.25;      // OUT = outer face on Monu's side (a hair outside our 7 ft wall, which it then replaces)
  let seed = 90210; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, R = (a, b) => a + rnd() * (b - a);
  const panels = [], boxes = [], solids = [], loose = [], doors = [], lathes = [], tris = [];
  const isRoof = o => o.roof ? 1 : 0;
  /* a flat panel, standing or lying, with square holes. a = the thin axis (0 x, 1 y, 2 z); u and v are the other two axes in order */
  const UV = [[2, 1], [0, 2], [0, 1]];
  const panel = (mat, a, lo, hi, holes = [], o = {}) => { const p = { mat, a, lo, hi, holes, ...o }; if (!p.ghost) panels.push(p);
    const [u, v] = UV[a], cuts = [...new Set([lo[u], hi[u], ...holes.flatMap(h => [h[0], h[1]])])].filter(c => c >= lo[u] && c <= hi[u]).sort((x, y) => x - y); let row = [];
    for (let i = 0; i + 1 < cuts.length; i++) { const m = (cuts[i] + cuts[i + 1]) / 2; let free = [[lo[v], hi[v]]];
      for (const h of holes) if (h[0] < m && h[1] > m) free = free.flatMap(([s, e]) => [[s, Math.min(e, h[2])], [Math.max(s, h[3]), e]].filter(([x, y]) => y > x + 1e-6));
      for (const [s, e] of free) { const same = row.find(b => b.hi[u] === cuts[i] && b.lo[v] === s && b.hi[v] === e); if (same) { same.hi[u] = cuts[i + 1]; continue; }
        const b = { lo: [...lo], hi: [...hi], p, mat, roof: isRoof(o) }; b.lo[u] = cuts[i]; b.hi[u] = cuts[i + 1]; b.lo[v] = s; b.hi[v] = e; row.push(b); } }
    if (!o.thin) boxes.push(...row); if (!o.free) for (const b of row) solids.push({ x0: b.lo[0], y0: b.lo[1], z0: b.lo[2], x1: b.hi[0], y1: b.hi[1], z1: b.hi[2], roof: isRoof(o) }); return p; };
  /* a plain block; small ones are detail: they stop nobody and throw no light back */
  const block = (mat, x0, y0, z0, x1, y1, z1, o = {}) => { const d = [x1 - x0, y1 - y0, z1 - z0], a = d.indexOf(Math.min(...d)); return panel(mat, a, [x0, y0, z0], [x1, y1, z1], [], o); };
  const trim = (mat, x0, y0, z0, x1, y1, z1, o = {}) => block(mat, x0, y0, z0, x1, y1, z1, { thin: 1, free: 1, detail: 1, grain: 1, ...o });

  /* ----- base and floors ----- */
  const B = FL - .012;
  panel('plinth', 1, [6.75, 0, 47.25], [OUT, B, 83.75], [], { top: 'granite' }); panel('plinth', 1, [-2, 0, 83.75], [EDGE, B, 99.25], [], { top: 'granite' }); panel('plinth', 1, [-2, 0, 99.25], [12.25, B, 108.75], [], { top: 'granite' });
  const floor = (mat, x0, z0, x1, z1) => panel(mat, 1, [x0, FL - .05, z0], [x1, FL, z1], [], { sides: 0 });
  floor('stone', 6.75, 47.25, 17.25 + X, 57.25); floor('stone', 17.75 + X, 48, 31.5 + X, 57.25); floor('dark', 7.5, 58, HR, 83.75); floor('dark', 22.5 + X, 58, 31.5 + X, 73); floor('wash', 22.5 + X, 73.75, 31.5 + X, 83.75);
  floor('oxide', -1.25, 84.5, 16.75, 99.25); floor('oxide', 17.25, 84.5, 38.25, 99.25); floor('wash', -1.25, 99.75, 12.25, 108.75);

  /* ----- walls with their doors and windows ----- */
  for (const [x0, z0, x1, z1, open] of WALLS) { const alongX = x1 - x0 > z1 - z0, a = alongX ? 2 : 0;
    panel('white', a, [x0, B, z0], [x1 === 39 ? EDGE : x1, CE, z1], open.map(([s, e, lo, hi]) => [s, e, lo ? FL + lo : B, FL + hi]), {});
    for (const [s, e, lo, hi, kind, o = {}] of open) fit(alongX, x0, z0, x1, z1, s, e, FL + lo, FL + hi, kind, o); }
  /* one plain face over the whole outside beside Monu, so the joints between the wall pieces never show as thin lines */
  if (wide) for (const [z0, z1, top] of [[47.25, 58, two ? HEAD : 23], [58, 100, two ? 15 : 15.2]]) { panel('white', 0, [EDGE, B, z0], [EDGE + .015, CE, z1], [], { free: 1, thin: 1 }); panel('white', 0, [EDGE + .015, CE - .3, z0], [EDGE + .03, top, z1], [], { free: 1, thin: 1, roof: 1 }); }
  /* smooth lining on our own boundary walls where they close the rooms */
  for (const [a, lo, hi] of [...(wide ? [[0, [38.22, B, 48], [38.25, CE, 57.25]], [0, [38.22, B, 58], [38.25, CE, 73]], [0, [38.22, B, 73.75], [38.25, CE, 83.75]]] : []), [2, [12.25, B, 99.2], [16.75, CE, 99.25]], [2, [17.25, B, 99.2], [38.25, CE, 99.25]], [0, [12.2, B, 99.75], [12.25, CE, 108.75]], [2, [-1.25, B, 108.7], [12.2, CE, 108.75]]]) panel('white', a, lo, hi, [], { free: 1 });

  function fit(alongX, x0, z0, x1, z1, s, e, lo, hi, kind, o) {
    const t0 = alongX ? z0 : x0, t1 = alongX ? z1 : x1, mid = (t0 + t1) / 2;
    const put = (fn, mat, a, b, y0, y1, c, d, q) => alongX ? fn(mat, a, y0, c, b, y1, d, q) : fn(mat, c, y0, a, d, y1, b, q);      // a..b along the wall, c..d through it
    const F = 'teak';
    /* windows after the bedroom photo: a deep teak frame in panels, upright black rods 5 inches apart (nobody fits between them), glass
       behind the rods, and a low band of turned-wood uprights along the foot of the big ones. One kind for the whole house. */
    if (kind === 'win') { const f = .26, k = .2, W = e - s, H = hi - lo, bays = Math.max(1, Math.round(W / 2.9)), post = .3, d = (W - 2 * f - (bays - 1) * post) / bays, band = H > 4.4 ? 1.05 : 0, inn = alongX || x0 < 7 ? 1 : -1;
      solids.push(alongX ? { x0: s, y0: lo, z0: t0, x1: e, y1: hi, z1: t1, roof: 0, pane: 1 } : { x0: t0, y0: lo, z0: s, x1: t1, y1: hi, z1: e, roof: 0, pane: 1 });      // nobody walks or looks round a corner through glass
      const bar = (m, a, b, y0, y1, c, q, up) => put(trim, m, a, b, y0, y1, mid + c, mid + q, m === F ? { upright: up, tint: a } : { grain: 0 });
      bar(F, s, s + f, lo, hi, -k, k, 1); bar(F, e - f, e, lo, hi, -k, k, 1); bar(F, s + f, e - f, lo, lo + f, -k, k); bar(F, s + f, e - f, hi - f, hi, -k, k);
      if (H > 3) put(trim, F, s - .12, e + .12, lo - .1, lo + .02, t0 - .1, t1 + .1);      // sill, a little proud of the wall on both sides
      for (let i = 0; i < bays; i++) { const a = s + f + i * (d + post), b = a + d, y0 = lo + f + band; if (i) bar(F, a - post, a, lo + f, hi - f, -k, k, 1);
        put(trim, o.milk ? 'milk' : 'glass', a, b, lo + f, hi - f, mid - inn * .1 - .012, mid - inn * .1 + .012, { grain: 0 });
        const n = Math.max(2, Math.round(d / .42)); for (let j = 1; j < n; j++) { const x = a + d * j / n; bar('iron', x - .022, x + .022, y0, hi - f, inn * .06 - .022, inn * .06 + .022); }
        if (band) { bar(F, a, b, y0 - .2, y0, -.12, .16); const m = Math.round(d / .33); for (let j = 0; j < m; j++) { const x = a + d * (j + .5) / m; bar(F, x - .055, x + .055, lo + f, y0 - .2, inn * .05 - .05, inn * .05 + .05, 1); } } }
      return; }
    /* doors: frame, then the leaf, which the 3D swings open when somebody comes near */
    const proud = .07, fr = (a, b, y0, y1, q) => put(trim, o.glass ? 'iron' : F, a, b, y0, y1, o.glass ? mid - .14 : t0 - proud, o.glass ? mid + .14 : t1 + proud, q);
    const j = o.glass ? .13 : .3; fr(s, s + j, lo, hi, { upright: 1 }); fr(e - j, e, lo, hi, { upright: 1 }); fr(s + j, e - j, hi - j, hi); if (kind === 'arch') return;
    let a = s + j, b = e - j;
    /* the entrance: two tall teak leaves that open together */
    if (kind === 'main') { const L = (b - a) / 2 - .012, H = hi - j - lo, n = 8, h = H / n; for (const [at, turn] of [[a, 1], [b, -1]]) { const leaf = [], p = (mat, x0, x1, y0, y1, c, d, k = {}) => leaf.push([mat, x0, y0, c, x1, y1, d, k]);
        for (let i = 0; i < n; i++) p('teak', 0, L, i * h + (i ? .025 : 0), i * h + h, -.09, .09, { tint: i + (turn > 0 ? 0 : 5) }); p('granite', .01, L - .01, .01, H - .01, -.06, .06);
        for (const [c, q, w] of [[-.27, -.2, -.09], [.2, .27, .09]]) { p('steel', L - .4, L - .32, 2, 6, c, q); for (const y of [2.4, 5.5]) p('steel', L - .39, L - .33, y, y + .08, Math.min(q, w), Math.max(c, w)); }
        doors.push({ alongX, at, turn, mid: t1 - .1, side: 1, y: lo, leaf, L, cx: (a + b) / 2, cz: mid }); } return; }
    const L = b - a, top = hi - j, th = .16, leaf = []; const piece = (mat, p, q, y0, y1, c = -th / 2, d = th / 2, k = {}) => leaf.push([mat, p, y0, c, q, y1, d, k]);
    if (o.glass) { const g = .16, H = top - lo, cols = Math.ceil(L / .7), rows = 6; const p = (a, b, y0, y1, k) => piece('iron', a, b, y0, y1, -k, k, { grain: 0 }); p(0, g, 0, H, .07); p(L - g, L, 0, H, .07); p(g, L - g, 0, g * 1.6, .07); p(g, L - g, H - g, H, .07);
      for (let i = 1; i < cols; i++) p(g + (L - 2 * g) * i / cols - .022, g + (L - 2 * g) * i / cols + .022, g, H - g, .035); for (let i = 1; i < rows; i++) p(g, L - g, H * i / rows - .022, H * i / rows + .022, .04);
      piece('glass', g, L - g, g, H - g, -.012, .012); for (const c of [-.2, .16]) { piece('iron', L - .13, L - .06, 2.9, 4.3, c, c + .04, { grain: 0 }); } }
    else if (kind === 'gate') { const n = 5, d = L / n, H = top - lo; for (let i = 0; i < n; i++) piece('teak', i * d + (i ? .018 : 0), i * d + d, 0, H, undefined, undefined, { upright: 1, tint: i }); piece('granite', .01, L - .01, .01, H - .01, -.05, .05);
      for (const [c, q] of [[-.17, -.08], [.08, .17]]) { for (const y of [.35, 2.6, 4.9, H - .75]) { piece('teak', 0, L, y, y + .42, c, q, { tint: y }); const m = c < 0 ? c - .035 : q; for (let i = 0; i < n; i++) piece('brass', i * d + d / 2 - .05, i * d + d / 2 + .05, y + .16, y + .26, m, m + .035); }
        const m = c < 0 ? c - .09 : q; piece('iron', L - .95, L - .02, 3.98, 4.12, m, m + .09); piece('iron', L - .4, L - .16, 3.62, 3.98, m, m + .09); piece('brass', L - .36, L - .2, 3.3, 3.6, m, m + .09); piece('brass', L - .46, L - .38, 2.05 + 1.1, 3.55, m, m + .09); } }
    else { const n = Math.round(L / .55), d = L / n; for (let i = 0; i < n; i++) piece('teak', i * d + (i ? .018 : 0), i * d + d, 0, top - lo, undefined, undefined, { upright: 1, tint: i }); piece('granite', .01, L - .01, .01, top - lo - .01, -.05, .05);
      for (const [c, q, w] of [[-.22, -.16, -.08], [.16, .22, .08]]) { piece('brass', L - .3, L - .24, 2.7, 4.3, c, q); for (const y of [2.9, 4.04]) piece('brass', L - .295, L - .245, y, y + .06, Math.min(q, w), Math.max(c, w)); } }
    const hinge = o.hinge ?? 0, side = o.into ?? 1; doors.push({ alongX, at: hinge ? b : a, turn: hinge ? -1 : 1, mid: side > 0 ? t1 - .1 : t0 + .1, side, y: lo, leaf, L, cx: alongX ? (a + b) / 2 : mid, cz: alongX ? mid : (a + b) / 2 }); }


  /* built-in almirahs, one wall of each bedroom: shutters up to 8.5 ft, closed above */
  const almirah = (x0, x1, face, dir, n, z0, FL = 1.5, CE = FL + 12) => { const z1 = 99.2, d = (z1 - z0) / n, sh = (m, y0, y1, a, b, c, e, q) => { const u = face + dir * c, v = face + dir * e; trim(m, Math.min(u, v), FL + y0, a, Math.max(u, v), FL + y1, b, q); };
    sh('granite', 0, .3, z0, z1, .105, .2); for (let i = 0; i < n; i++) { const a = z0 + i * d; sh('teak', .3, 6.75, a + .015, a + d - .015, .01, .1, { upright: 1, tint: i }); sh('teak', 6.78, 8.47, a + .015, a + d - .015, .01, .1, { upright: 1, tint: i + 9 }); const h = i % 2 ? a + .12 : a + d - .16; sh('iron', 2.9, 4.1, h, h + .04, -.06, -.02, { grain: 0 }); sh('iron', 6.95, 7.45, h, h + .04, -.06, -.02, { grain: 0 }); }
    block('teak', dir > 0 ? x0 + .12 : x0, FL, z0, dir > 0 ? x1 : x1 - .12, FL + 8.5, z1, { free: 1, detail: 1 }); block('white', x0, FL + 8.5, z0, x1, CE, z1, { free: 1 }); solids.push({ x0, y0: FL, z0, x1, y1: CE, z1, roof: 0 }); };
  almirah(14.75, 16.75, 14.75, 1, 8, 84.5); almirah(36.25, 38.25, 36.25, 1, 8, 84.5);

  /* skirting, and the wooden line under the ceiling of the bedrooms */
  const around = (x0, z0, x1, z1, gaps, y0, y1, t, mat) => { for (const [a, p0, p1, w, s] of [['x', x0, x1, z0, 1], ['x', x0, x1, z1, -1], ['z', z0, z1, x0, 1], ['z', z0, z1, x1, -1]]) { let run = [[p0, p1]]; for (const [ga, gw, g0, g1] of gaps) if (ga === a && Math.abs(gw - w) < .01) run = run.flatMap(([s0, e0]) => [[s0, Math.min(e0, g0)], [Math.max(s0, g1), e0]].filter(([q, r]) => r > q));
    for (const [q, r] of run) a === 'x' ? trim(mat, q, y0, Math.min(w, w + s * t), r, y1, Math.max(w, w + s * t)) : trim(mat, Math.min(w, w + s * t), y0, q, Math.max(w, w + s * t), y1, r); } };
  const D1 = [['x', 84.5, 9, 13], ['x', 99.25, 8.75, 11.75], ['z', -1.25, 95, 98.5], ['z', 14.75, 84, 100]], D2 = [['x', 84.5, 17.8, 21.8], ['x', 84.5, 23.25 + X, 26.25 + X], ['x', 84.5, 36.25, 38.25], ['z', 38.25, 84, 100], ['x', 99.2, 36.25, 38.25]];
  around(-1.25, 84.5, 14.75, 99.25, D1, FL, FL + .28, .06, 'teak'); around(17.25, 84.5, 38.25, 99.2, D2, FL, FL + .28, .06, 'teak');
  around(-1.25, 84.5, 14.75, 99.25, [], CE - 1.25, CE - .95, .1, 'teak'); around(17.25, 84.5, 38.25, 99.2, [['x', 84.5, 36.25, 38.25], ['z', 38.25, 84, 100], ['x', 99.2, 36.25, 38.25]], CE - 1.25, CE - .95, .1, 'teak');
  around(7.5, 58, HR, 83.75, [['x', 58, 9.25 + M, 14.75 + M], ['x', 58, 17.9 + X, 21.9 + X], ['z', 7.5, 79.5, 83.5], ['z', HR, 68.6, 72.6], ['x', 83.75, 9, 13], ['x', 83.75, 17.8, 21.8]], FL, FL + .28, .05, 'granite');
  around(22.5 + X, 58, 31.5 + X, 73, [['z', 22.5 + X, 68.6, 72.6], ...(wide ? [] : [['z', 31.5, 69, 72.5]])], FL, FL + .28, .05, 'granite');

  /* ----- stairs, lying across behind the verandah wall: 20 steps of 7.5 inch, turning once. The next storey has the same stairs right
     above, starting where the railing now stands, so nothing here has to be broken when the first floor is built. ----- */
  const stairs = (B0, first, last) => { const n = 10, rise = (RT - FL) / (2 * n), go = .8, S0 = 21.025 + X, SL = S0 + 9 * go, SE = 31.5 + X, A0 = 48, A1 = 52.375, C0 = 52.875, C1 = 57.25, TOP = B0 + RT - FL;
    for (let i = 0; i < 9; i++) block('stone', S0 + i * go, first ? B0 : B0 + rise * (i + 1) - 1.15, A0, S0 + i * go + go, B0 + rise * (i + 1), A1, { nose: 1 });
    block('stone', SL, B0 + 5.45, A0, SE, B0 + 6.25, C1); if (first) block('stone', SL, B0, A0, SE, B0 + 5.45, A1);
    for (let i = 0; i < 9; i++) { const y = B0 + 6.25 + rise * (i + 1), x = SL - i * go; block('stone', x - go, y - 1.15, C0, x, y, C1); }
    block('stone', 17.75 + X, TOP - .5, A0, S0, TOP, C1);
    for (let i = 0; i < 9; i++) { const x = S0 + i * go, y = B0 + rise * (i + 1), Y = B0 + 6.25 + rise * (9 - i); for (const [z, h] of [[52.44, y], [52.75, Y]]) trim('iron', x + go / 2 - .03, h, z, x + go / 2 + .03, h + 2.8, z + .06, { upright: 1 }); solids.push({ x0: x, y0: first ? B0 : y - 1.1, z0: 52.425, x1: x + go, y1: y + 2.8, z1: 52.825, roof: 0 }, { x0: x, y0: Y - 1.1, z0: 52.425, x1: x + go, y1: Y + 2.8, z1: 52.825, roof: 0 }); }
    for (const [z, ya, yb] of [[52.47, B0 + rise, B0 + rise * 9], [52.78, B0 + 6.25 + rise * 9, B0 + 6.25 + rise]]) loose.push({ mat: 'teak', bar: [[S0 + .1, ya + 2.85, z], [SL - .1, yb + 2.85, z], .12] });
    /* railing at the very top, above the first flight */
    if (last) { solids.push({ x0: S0 - .2, y0: TOP, z0: A0, x1: S0, y1: TOP + 3, z1: 52.85, roof: 0 }); trim('teak', S0 - .17, TOP + 2.85, A0, S0 - .05, TOP + 2.97, 52.83); for (let z = A0 + .3; z < 52.85; z += .4) trim('iron', S0 - .14, TOP, z, S0 - .08, TOP + 2.85, z + .06, { upright: 1 }); } };
  stairs(FL, true, !two);

  /* ----- roof: one flat slab with a small eave over the garden side; with raised glass over the rooms that have no window ----- */
  const up = { roof: 1 }, OV = .75, XL = 6.75 - OV, slab = (x0, z0, x1, z1, holes = []) => panel('white', 1, [x0, CE, z0], [x1, RT, z1], holes, { ...up, top: 'roofwhite' });
  slab(XL, 46.45, 17.25 + X, 57.25); slab(17.25 + X, 47.25, OUT, 57.25, [[48, 57.25, 17.75 + X, 31.5 + X]].map(([a, b, c, d]) => [c, d, a, b])); slab(XL, 57.25, OUT, 83.75, sky.slice(0, 2).map(([a, c, b, d]) => [a, b, c, d])); slab(-2 - OV, 83.75 - OV, XL, 83.75); block('white', 38.25, CE, 99.25, EDGE, 15.2, 100); slab(-2 - OV, 83.75, EDGE, 99.25, sky.slice(2).map(([a, c, b, d]) => [a, b, c, d])); slab(-2 - OV, 99.25, 12.25, 108.75);
  /* double edge of the roofs, as in the front photo */
  const lip = (x0, z0, x1, z1, y0, y1) => { const h = y1 - y0; for (const [k, a, b] of [[0, 0, .62], [.1, .62, 1]]) { const f = (x, z, X, Z) => block('white', x, y0 + a * h, z, X, y0 + b * h, Z, { ...up, thin: 1, free: 1 }); const alongX = x1 - x0 > z1 - z0; alongX ? f(x0 - k, z0 - k, x1 + k, z1 + k) : f(x0 - k, z0, x1 + k, z1); } };
  const e = .16, y0 = CE - .15, y1 = RT + .5, XB = -2 - OV, ZB = 83.75 - OV;
  lip(XL - e, 46.45 - e, 17.15 + X, 46.55, y0 - .1, y1 + .1); lip(XL - e, 46.55, XL + .1, ZB, y0, y1); lip(XB - e, ZB - e, XL + .1, ZB + .1, y0, y1); if (two) { lip(XB - e, ZB + .1, XB + .1, 89.4, y0, y1); lip(XB - e, 99.4, XB + .1, 108.75, y0, y1); } else lip(XB - e, ZB + .1, XB + .1, 108.75, y0, y1); if (!wide) { lip(32.15, 58.85, 32.25 + e, 83.65, y0, y1); lip(32.45, 83.75 - e, 39, 83.85, y0, y1); }
  /* two square pillars carry the verandah roof */
  for (const x of [6.75, 16.35 + X]) block('white', x, FL, 47.25, x + .9, CE, 48.15);
  /* low wall around the roof; in front of it is the later balcony */
  const guard = (x0, z0, x1, z1, b = RT, y = b + 2.6) => { block('white', x0, b, z0, x1, y, z1, up); trim('frame', x0 - .06, y, z0 - .06, x1 + .06, y + .12, z1 + .06, up); solids.push({ x0, y0: b, z0, x1, y1: b + 6.5, z1, roof: 1 }); };      // nobody can jump off the roof
  /* metal railing: posts, a rail above and below, thin upright bars 4 inches apart */
  const rail = (mat, x0, z0, x1, z1, y, h) => { const ax = x1 - x0 > z1 - z0, L = ax ? x1 - x0 : z1 - z0, q = { ...up, grain: 0 }, m = ax ? z0 : x0, s0 = ax ? x0 : z0, put = (a, b, lo, hi, t) => ax ? trim(mat, a, lo, m - t, b, hi, m + t, q) : trim(mat, m - t, lo, a, m + t, hi, b, q);
    put(s0, s0 + L, y + h - .1, y + h, .09); put(s0, s0 + L, y + .16, y + .23, .035); const n = Math.max(1, Math.round(L / 4.5)), k = Math.round(L / .36); for (let i = 0; i <= n; i++) { const p = s0 + (L - .13) * i / n; put(p, p + .13, y, y + h - .1, .065); } for (let i = 1; i < k; i++) { const p = s0 + L * i / k; put(p - .022, p + .022, y + .23, y + h - .1, .022); }
    solids.push({ x0: Math.min(x0, x1) - .1, y0: y - 1, z0: Math.min(z0, z1) - .1, x1: Math.max(x0, x1) + .1, y1: y + 6.5, z1: Math.max(z0, z1) + .1, roof: 1, pane: 1 }); };
  guard(6.75, 47.25, 7.15, two ? 57.25 : 84.15); guard(7.15, 47.25, 17.25 + X, 47.65); if (!two) guard(OUT - .4, 58, OUT, 84.15); if (!wide) guard(32.25, 83.75, 39, 84.15); if (!two) { guard(38.6, 84.15, EDGE, 99.25); guard(12.25, 98.85, 38.6, 99.25); guard(11.85, 98.85, 12.25, 108.75); guard(-2, 108.35, 11.85, 108.75); guard(-2, 83.75, -1.6, 108.35); guard(-1.6, 83.75, 6.75, 84.15); }
  /* roof glass over the rooms without a window: a low white wall that keeps the rain out, and one closed sheet of glass on it. Nothing opens, so no snake or insect gets in */
  for (const [x0, z0, x1, z1] of sky) { const K = .24, y = RT + 1, g = .07;
    for (const [a, c, b, e] of [[x0 - K, z0 - K, x0, z1 + K], [x1, z0 - K, x1 + K, z1 + K], [x0, z0 - K, x1, z0], [x0, z1, x1, z1 + K]]) block('white', a, RT, c, b, y, e, up);
    trim('skyglass', x0 - K + g, y + .03, z0 - K + g, x1 + K - g, y + .07, z1 + K - g, { ...up, grain: 0 }); const n = Math.ceil((z1 - z0) / 4); for (let i = 1; i < n; i++) { const z = z0 + (z1 - z0) * i / n; trim('iron', x0 - K + g, y + .02, z - .03, x1 + K - g, y + .09, z + .03, { ...up, grain: 0 }); }      // tinted a little, so it is seen; long ones are two or three sheets
    for (const [a, c, b, e] of [[x0 - K, z0 - K, x0 - K + g, z1 + K], [x1 + K - g, z0 - K, x1 + K, z1 + K], [x0 - K + g, z0 - K, x1 + K - g, z0 - K + g], [x0 - K + g, z1 + K - g, x1 + K - g, z1 + K]]) trim('iron', a, y, c, b, y + .09, e, { ...up, grain: 0 });      // thin metal edge that holds it down
    solids.push({ x0: x0 - K, y0: RT, z0: z0 - K, x1: x1 + K, y1: RT + 2, z1: z1 + K, roof: 1, pane: 1 }); }      // nobody walks on it
  /* the first floor: the same rooms once more, but only as wide as the house with the lane, so 6 ft along Monu stay open as a balcony, with
     doors from the kitchen and bedroom 2. You come in from the front balcony. w = wall with openings, heights from the upper floor */
  function upstairs(w, upper) { const C2 = TOP2, R2 = 33, fl = (mat, x0, z0, x1, z1, holes = []) => panel(mat, 1, [x0, RT - .02, z0], [x1, RT + .02, z1], holes, { sides: 0 });
    for (const q of UPPER) w(...q);
    upper(() => { for (const [x0, z0, x1, z1, open = []] of UPPER) for (const [p, q, lo] of open) if (!lo) x1 - x0 > z1 - z0 ? fl('granite', p, z0, q, z1) : fl('granite', x0, p, x1, q); fl('granite', 24, 53, 24.5, 56.8); });      // stone sill under every door
    upper(() => { fl('dark', 7.5, 58, 22.75, 83.75); fl('dark', 23.25, 58, 32.25, 73); fl('wash', 23.25, 73.75, 32.25, 83.75); fl('oxide', -1.25, 84.5, 16.75, 99.25); fl('oxide', 17.25, 84.5, 32.25, 99.25); fl('wash', -1.25, 99.75, 12.25, 108.75);
      fl('stone', 7.15, 47.65, 24, 57.25); fl('stone', -5.9, 89.5, -2, 99.3); fl('stone', R2, 58, 38.62, 98.85, sky.map(([a, c, b, d]) => [a, b, c, d]));
      almirah(14.75, 16.75, 14.75, 1, 8, 84.5, RT); almirah(17.25, 19.25, 19.25, -1, 6, 88.75, RT);
      const E1 = [['x', 84.5, 9, 13], ['x', 99.2, 8.75, 11.75], ['z', -1.25, 95, 98.5], ['z', 14.75, 84, 100]], E2 = [['x', 84.5, 17.8, 21.8], ['x', 84.5, 24, 27], ['z', 17.25, 88.75, 100], ['x', 99.2, 17.25, 19.25], ['z', 32.25, 84.85, 88.35]];
      around(-1.25, 84.5, 14.75, 99.2, E1, RT, RT + .28, .06, 'teak'); around(17.25, 84.5, 32.25, 99.2, E2, RT, RT + .28, .06, 'teak'); around(-1.25, 84.5, 14.75, 99.2, [], C2 - 1.25, C2 - .95, .1, 'teak'); around(17.25, 84.5, 32.25, 99.2, E2.slice(2, 4), C2 - 1.25, C2 - .95, .1, 'teak');
      around(7.5, 58, 22.75, 83.75, [['x', 58, 13.25, 18.75], ['z', 22.75, 68.6, 72.6], ['x', 83.75, 9, 13], ['x', 83.75, 17.8, 21.8]], RT, RT + .28, .05, 'granite'); around(23.25, 58, 32.25, 73, [['z', 23.25, 68.6, 72.6], ['z', 32.25, 59, 62.5]], RT, RT + .28, .05, 'granite'); });
    /* balcony beside Monu: a low wall with an aluminium railing on it. Small balcony of bedroom 1 over the back garden: black metal railing */
    block('white', 38.6, RT, 58, OUT, RT + 1, 99.25, up); block('white', R2, RT, 98.85, 38.6, RT + 1, 99.25, up); rail('alu', 38.81, 58, 38.81, 99.05, RT + 1, 2.6); rail('alu', R2, 99.05, 38.81, 99.05, RT + 1, 2.6);
    block('white', -6, RT - .5, 89.4, -2.75, RT, 99.4, up); rail('iron', -5.88, 89.52, -5.88, 99.28, RT, 3.3); rail('iron', -5.88, 89.52, -2, 89.52, RT, 3.3); rail('iron', -5.88, 99.28, -2, 99.28, RT, 3.3);
    /* its roof is the terrace: 3 ft forward over the front balcony, a low wall all round, and the stairs come up inside the tower */
    const r = (x0, z0, x1, z1, holes = []) => panel('white', 1, [x0, C2, z0], [x1, T2, z1], holes, { ...up, top: 'roofwhite' }), a = C2 - .15, b = T2 + .5;
    r(24, 47.25, OUT, 57.25, [[24.5, 38.25, 48, 57.25]]); r(33.75, 57.25, OUT, 58.35); r(6, 54.25, 24, 57.25); r(6, 57.25, 33.75, 83); r(-2.75, 83, 33.75, 100.02); r(-2.75, 100.02, 13.02, 109.52);
    lip(6 - e, 54.25 - e, 23.95, 54.35, a, b); lip(6 - e, 54.35, 6.1, 83 - e, a, b); lip(-2.75 - e, 83 - e, 6.1, 83.1, a, b); lip(-2.75 - e, 83.1, -2.65, 109.52, a, b); lip(33.65, 58.35, 33.75 + e, 100.02, a, b); lip(33.65, 58.25, OUT, 58.35 + e, a - .1, b + .1);
    for (const q of [[6.75, 54.8, 24, 55.2], [6.75, 55.2, 7.15, 84.15], [-2, 83.75, 6.75, 84.15], [-2, 84.15, -1.6, 109.1], [-1.6, 108.7, 12.6, 109.1], [12.2, 99.6, 12.6, 108.7], [12.6, 99.6, 33, 100], [32.6, 58, 33, 99.6]]) guard(...q, T2); }
  /* the room over the stairs: today the way to the roof, later the locked entrance of the first floor */
  { const count = () => [panels.length, boxes.length, solids.length, doors.length], upper = f => { const c = count(); f(); [panels, boxes, solids, doors].forEach((l, i) => { for (const x of l.slice(c[i])) x.roof = 1; }); };
    const level = (b, Y) => (x0, z0, x1, z1, open = []) => { const alongX = x1 - x0 > z1 - z0; panel('white', alongX ? 2 : 0, [x0, b, z0], [x1, Y, z1], open.map(([a, c, lo, hi]) => [a, c, b + lo, b + hi]), up); upper(() => { for (const [a, c, lo, hi, kind, o = {}] of open) fit(alongX, x0, z0, x1, z1, a, c, b + lo, b + hi, kind, o); }); };
    const w = level(RT, two ? TOP2 : 23), Y = two ? HEAD : 23, side = wide ? [] : [[50.25, 55.25, 3, 6.5, 'win']];
    /* with a first floor the locked door leads from the stairs to the front balcony, and the main door of that floor is there */
    w(17.25 + X, 47.25, OUT, 48, [[21 + X, 28.25 + X, 1.75, 7.5, 'win']]); w(17.25 + X, 57.25, OUT, 58, two ? [] : [[17.8 + X, 21 + X, 0, 8.5, 'gate', { hinge: 1, into: 1 }]]); w(17.25 + X, 48, 17.75 + X, 57.25, two ? [[53, 56.8, 0, 8.5, 'gate', { hinge: 1, into: -1 }]] : []); w(31.5 + X, 48, OUT, 57.25, side);
    if (two) { upstairs(w, upper); upper(() => stairs(RT, false, true)); const t = level(T2, HEAD); t(24, 47.25, OUT, 48, [[27.75, 35, 1.75, 6.2, 'win']]); t(24, 57.25, OUT, 58, [[24.55, 27.75, 0, 7.2, 'door', { hinge: 1, into: 1 }]]); t(24, 48, 24.5, 57.25); t(38.25, 48, OUT, 57.25); }
    { const o = .7, RO = wide ? OUT : OUT + o, RE = RO + (wide ? 0 : e); panel('white', 1, [17.25 + X - o, Y, 47.25 - o], [RO, Y + .45, 58 + o], [], { ...up, top: 'roofwhite' }); lip(17.25 + X - o - e, 47.25 - o - e, RE, 47.25 - o + .1, Y - .1, Y + .85); lip(17.25 + X - o - e, 58 + o - .1, RE, 58 + o + e, Y - .1, Y + .85); lip(17.25 + X - o - e, 47.25 - o + .1, 17.25 + X - o + .1, 58 + o - .1, Y - .1, Y + .85); lip(RE - .26, 47.25 - o + .1, RE, 58 + o - .1, Y - .1, Y + .85); }
    /* front of the stairs: the windows stand in one tall white frame, with grey stone between them */
    const t0 = 20.45 + X, t1 = 28.8 + X, b0 = FL + 1.2, b1 = two ? T2 + 6.75 : RT + 8.05, out = 46.6, col = (x0, x1, y0, y1, q) => block('white', x0, y0, out, x1, y1, 47.25, { free: 1, thin: 1, ...q });
    col(t0, t1, b0, b0 + .3); for (const [a, b] of [[t0, t0 + .3], [t1 - .3, t1]]) { col(a, b, b0 + .3, CE); col(a, b, CE, b1 - .3, up); } col(t0, t1, b1 - .3, b1, up);
    for (const [lo, hi, q] of [[FL + 8.25, CE, {}], [CE, RT + 1.75, up], ...(two ? [[RT + 7.5, T2 + 1.75, up]] : [])]) { const n = Math.round((hi - lo) / .75), h = (hi - lo) / n; for (let i = 0; i < n; i++) trim('stone', t0 + .3, lo + i * h + .02, 47.15, t1 - .3, lo + i * h + h, 47.25, { ...q, grain: 0, tint: i }); } }

  /* steps outside the doors */
  block('stone', 7.8 + M, 0, 46.3, 16.2 + M, .5, 47.25); block('stone', 8.3 + M, .5, 46.8, 15.7 + M, 1, 47.25); block('stone', 5.6, 0, 79.2, 6.75, .75, 83.7); if (!wide) block('stone', 32.25, 0, 68.7, 33.4, .75, 72.8); block('stone', -3.15, 0, 94.7, -2, .75, 98.8);

  /* ceiling lights, small and flat */
  const lamps = [], light = (x0, z0, x1, z1, nx, nz, y = CE, r = 0) => { for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const x = x0 + (x1 - x0) * (i + .5) / nx, z = z0 + (z1 - z0) * (j + .5) / nz; if (r || !sky.some(q => x > q[0] - .5 && x < q[2] + .5 && z > q[1] - .5 && z < q[3] + .5)) lamps.push([x, y - .01, z, r]); } };
  for (const [x0, z0, x1, z1, nx, nz] of [[7.5, 58, HR, 83.75, wide ? 3 : 2, 4], [22.5 + X, 58, 31.5 + X, 73, 2, 3], [22.5 + X, 73.75, 31.5 + X, 83.75, 2, 1], [-1.25, 84.5, 14.75, 99.25, 3, 2], [17.25, 84.5, 36.25, 99.25, 3, 2], [-1.25, 99.75, 12.25, 108.75, 3, 1]]) light(x0, z0, x1, z1, nx, nz);
  if (two) for (const q of [[7.5, 58, 22.75, 83.75, 2, 4], [23.25, 58, 32.25, 73, 2, 3], [23.25, 73.75, 32.25, 83.75, 2, 1], [-1.25, 84.5, 14.75, 99.25, 3, 2], [19.25, 84.5, 32.25, 99.25, 3, 2], [-1.25, 99.75, 12.25, 108.75, 3, 1]]) light(...q, TOP2, 1);
  for (const x of [20, 24.6, 29.2]) for (const z of [50.25, 55.25]) lamps.push([x + X, two ? HEAD - .01 : 22.99, z, 1]); lamps.push([19.4 + X, RT - .51, 50.25], [19.4 + X, RT - .51, 55.25]);

  /* things around the house that block or throw light, only for the light calculation */
  const env = [[0, 34, .75, 77, 13], [38.25, 34, 39, 83.75, 7], [-18.5, 77, .75, 77.75, 15], [-18.5, 77.75, -17.75, 109.5, 15], [-17.75, 108.75, 13, 109.5, 15], [12.25, 99.25, 13, 108.75, 15], [13, 99.25, 39, 100, 15], [-20, 36, -.3, 76.5, 12.5], [14, 101, 45, 130, 12], [-45, 78, -19, 112, 12], [-17.75, 77.75, .75, 79.75, 9.5, 'leaf'], [-17.75, 79.75, -14.75, 108.75, 9.5, 'leaf']];
  const ground = [[-60, -60, 90, 33, 'land'], [.75, 33, 38.25, 43.4, 'land'], [3.5, 43.4, 36, 47.25, 'pave'], [.75, 43.4, 3.5, 83.75, 'land'], [-17.75, 77.75, .75, 79.25, 'land'], [-17.75, 79.25, -5.5, 108.75, 'land'], [-5.5, 99.75, -2, 108.75, 'land'], [3.5, 47.25, 6.75, 83.75, 'pave'], [-5.5, 79.25, 3.5, 83.75, 'pave'], [-5.5, 83.75, -2, 99.75, 'pave'], [36, 43.4, 38.25, 47.25, 'land']];
  const cast = [...env.map(([x0, z0, x1, z1, h, mat = 'outside']) => ({ lo: [x0, 0, z0], hi: [x1, h, z1], mat })), ...ground.map(([x0, z0, x1, z1, mat]) => ({ lo: [x0, -1, z0], hi: [x1, .02, z1], mat, flat: 1 }))];
  return { panels, boxes, solids, loose, doors, lathes, lamps, cast, tris, UV };
}
