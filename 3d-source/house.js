/* The house itself (plan 4), in feet. This one file is the only place with sizes: the 3D, the light calculation and the walking
   all read from here, so they can never disagree. Every number is the one in house-plan.png.
   x = 0 is Nikhil's side, x = 39 Monu's side; z = 0 the road, growing to the back; y is height. */
export const FL = 1.5, CE = 13.5, RT = 14;                  // floor, ceiling, top of the roof
export const AXIS = 12, ROW = 44.75;                        // the main door stands on this line; floor tiles are counted from here

/* name, x0, z0, x1, z1, floor */
export const ROOMS = [
  ['VERANDAH', 6.75, 34, 17.25, 44, 'stone'], ['HALL', 7.5, 44.75, 22, 83.75, 'dark'], ['STAIRS', 17.75, 34.75, 31.5, 44, 'stone'],
  ['KHALI JAGAH', 22, 44.75, 31.5, 57.25, 'dark'], ['KITCHEN', 22.5, 58, 31.5, 73, 'dark'], ['WASHROOM', 22.5, 73.75, 31.5, 83.75, 'wash'], ['GALI', 32.25, 34.75, 38.25, 83.75, 'pebble'],
  ['BEDROOM 1', -7, 84.5, 15.25, 99.25, 'oxide'], ['BEDROOM 2', 15.75, 84.5, 38.25, 99.25, 'oxide'], ['WASHROOM', -7, 99.75, 3, 108.75, 'wash'], ['STORE', 3.5, 99.75, 12.25, 108.75, 'oxide'],
];
/* walls: x0, z0, x1, z1 and the openings along them: [from, to, height above floor from, to, kind, options].
   The wall beside Monu and the back walls are the boundary walls themselves (myhouse.js); the rooms only get a smooth lining there. */
export const WALLS = [
  [6.75, 44, 32.25, 44.75, [[7.9, 8.9, .3, 9, 'win'], [9.25, 14.75, 0, 9, 'main'], [15.1, 16.1, .3, 9, 'win'], [17.9, 21.9, 0, 8.5, 'door', { hinge: 1, into: 1 }]]],
  [17.25, 34, 32.25, 34.75, [[21, 28.25, 1.75, 8.25, 'win']]],
  [17.25, 34.75, 17.75, 44, [[35.1, 38.6, 0, 8.5, 'door', { hinge: 0, into: 1 }]]],
  [31.5, 34.75, 32.25, 44, []],
  [6.75, 44.75, 7.5, 83.75, [[46.5, 61, .3, 8.5, 'win'], [64, 73, .3, 8.5, 'win'], [74.5, 79, .3, 8.5, 'win'], [79.5, 83.5, 0, 8.5, 'door', { hinge: 0, into: 1, glass: 1 }]]],
  [31.5, 44.75, 32.25, 83.75, [[46, 56, .3, 8.5, 'win'], [59.5, 67.5, 3.5, 8, 'win'], [69, 72.5, 0, 8, 'door', { hinge: 1, into: -1, glass: 1 }], [76, 81, 4.5, 8, 'win', { milk: 1 }]]],
  [22, 57.25, 22.5, 83.75, [[68.6, 72.6, 0, 8.5, 'arch']]],
  [22.5, 57.25, 31.5, 58, []],
  [22.5, 73, 31.5, 73.75, []],
  [-7.75, 83.75, 38.25, 84.5, [[-6.5, -3.5, .3, 8.5, 'win'], [2.25, 6, .3, 8.5, 'win'], [9, 13, 0, 8.5, 'door', { hinge: 0, into: 1 }], [17.8, 21.8, 0, 8.5, 'door', { hinge: 1, into: 1 }], [23.25, 26.25, 0, 8.5, 'door', { hinge: 0, into: -1 }], [32.5, 38, .3, 11.5, 'win']]],
  [-7.75, 84.5, -7, 108.75, [[86, 97, .3, 8.5, 'win'], [102, 106.5, 5, 8, 'win', { milk: 1 }]]],
  [15.25, 84.5, 15.75, 99.25, []],
  [-7, 99.25, 12.25, 99.75, [[-.25, 2.75, 0, 8.5, 'door', { hinge: 1, into: 1 }], [4.25, 7.25, 0, 8.5, 'door', { hinge: 0, into: 1 }]]],
  [3, 99.75, 3.5, 108.75, []],
];

/* what light the surfaces throw back, for the light calculation */
export const ALBEDO = { white: [.84, .835, .82], roofwhite: [.8, .8, .78], teak: [.4, .22, .1], dark: [.085, .085, .08], stone: [.2, .2, .2], granite: [.04, .04, .042], marble: [.78, .77, .74], oxide: [.27, .29, .23], wash: [.62, .63, .62], plinth: [.3, .3, .3], frame: [.85, .85, .84], iron: [.03, .03, .03], steel: [.5, .5, .5], brass: [.5, .36, .15], tile: [.5, .17, .07], plank: [.42, .16, .07], pitwall: [.42, .43, .42], slab: [.4, .43, .44], land: [.34, .33, .22], leaf: [.09, .15, .05], pave: [.52, .51, .47], pebble: [.6, .57, .5], outside: [.75, .74, .72], glass: [0, 0, 0], lamp: [.9, .9, .9] };

/* ---------- geometry ---------- */
export function buildHouse(T) {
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
  panel('plinth', 1, [6.75, 0, 34], [32.25, B, 83.75], [], { top: 'granite' }); panel('plinth', 1, [-7.75, 0, 83.75], [38.25, B, 99.25], [], { top: 'granite' }); panel('plinth', 1, [-7.75, 0, 99.25], [12.25, B, 108.75], [], { top: 'granite' });
  const floor = (mat, x0, z0, x1, z1) => panel(mat, 1, [x0, FL - .05, z0], [x1, FL, z1], [], { sides: 0 });
  floor('stone', 6.75, 34, 17.25, 44); floor('stone', 17.75, 34.75, 31.5, 44); floor('dark', 7.5, 44.75, 31.5, 57.25); floor('dark', 7.5, 57.25, 22, 83.75); floor('dark', 22.5, 58, 31.5, 73); floor('wash', 22.5, 73.75, 31.5, 83.75);
  floor('oxide', -7, 84.5, 15.25, 99.25); floor('oxide', 15.75, 84.5, 38.25, 99.25); floor('wash', -7, 99.75, 3, 108.75); floor('oxide', 3.5, 99.75, 12.25, 108.75);

  /* ----- walls with their doors and windows ----- */
  for (const [x0, z0, x1, z1, open] of WALLS) { const alongX = x1 - x0 > z1 - z0, a = alongX ? 2 : 0;
    panel('white', a, [x0, B, z0], [x1, CE, z1], open.map(([s, e, lo, hi]) => [s, e, lo ? FL + lo : B, FL + hi]), {});
    for (const [s, e, lo, hi, kind, o = {}] of open) fit(alongX, x0, z0, x1, z1, s, e, FL + lo, FL + hi, kind, o); }
  /* smooth lining on our own boundary walls where they close the rooms */
  for (const [a, lo, hi] of [[2, [12.25, B, 99.2], [15.25, CE, 99.25]], [2, [15.75, B, 99.2], [38.25, CE, 99.25]], [0, [38.2, B, 84.5], [38.25, CE, 99.2]], [0, [12.2, B, 99.75], [12.25, CE, 108.75]], [2, [-7, B, 108.7], [3, CE, 108.75]], [2, [3.5, B, 108.7], [12.2, CE, 108.75]]]) panel('white', a, lo, hi, [], { free: 1 });

  function fit(alongX, x0, z0, x1, z1, s, e, lo, hi, kind, o) {
    const t0 = alongX ? z0 : x0, t1 = alongX ? z1 : x1, mid = (t0 + t1) / 2;
    const put = (fn, mat, a, b, y0, y1, c, d, q) => alongX ? fn(mat, a, y0, c, b, y1, d, q) : fn(mat, c, y0, a, d, y1, b, q);      // a..b along the wall, c..d through it
    const F = 'teak';
    /* windows after the gravel-garden photo: thin black steel, small panes. No pane is wider than 8 inches, so nobody fits through a
       broken one, and no wood or rods are needed */
    if (kind === 'win') { const f = .11, W = e - s - 2 * f, H = hi - lo - 2 * f, bars = Math.max(1, Math.round(W / 3.3)), d = W / bars, rows = Math.max(1, Math.round(H / 1.4)), cols = Math.ceil((d - .1) / .7);
      solids.push(alongX ? { x0: s, y0: lo, z0: t0, x1: e, y1: hi, z1: t1, roof: 0, pane: 1 } : { x0: t0, y0: lo, z0: s, x1: t1, y1: hi, z1: e, roof: 0, pane: 1 });      // nobody walks or looks round a corner through glass
      const bar = (a, b, y0, y1, k, up) => put(trim, 'iron', a, b, y0, y1, mid - k, mid + k, { grain: 0, upright: up });
      bar(s, s + f, lo, hi, .08, 1); bar(e - f, e, lo, hi, .08, 1); bar(s + f, e - f, lo, lo + f, .08); bar(s + f, e - f, hi - f, hi, .08);
      for (let i = 0; i < bars; i++) { const a = s + f + i * d, b = a + d; if (i) bar(a - .045, a + .045, lo + f, hi - f, .055, 1);
        for (let k = 1; k < cols; k++) bar(a + d * k / cols - .017, a + d * k / cols + .017, lo + f, hi - f, .02, 1);
        put(trim, o.milk ? 'milk' : 'glass', a, b, lo + f, hi - f, mid - .012, mid + .012, { grain: 0 }); }
      for (let k = 1; k < rows; k++) { const y = lo + f + H * k / rows; bar(s + f, e - f, y - .017, y + .017, .024); }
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


  /* gate of the side lane: two leaves of black steel with upright wooden slats */
  for (const [a, b, turn] of [[32.35, 35.24, 1], [38.15, 35.26, -1]]) { const L = Math.abs(b - a), H = 6.6, leaf = [], p = (m, x0, x1, y0, y1, k, q = {}) => leaf.push([m, x0, y0, -k, x1, y1, k, q]);
    p('iron', 0, .14, 0, H, .07, { grain: 0 }); p('iron', L - .14, L, 0, H, .07, { grain: 0 }); for (const y of [0, H / 2 - .07, H - .14]) p('iron', .14, L - .14, y, y + .14, .06, { grain: 0 }); const n = 8, d = (L - .28) / n; for (let i = 0; i < n; i++) for (const [y0, y1] of [[.14, H / 2 - .07], [H / 2 + .07, H - .14]]) p('teak', .14 + i * d + .03, .14 + i * d + d - .03, y0, y1, .035, { upright: 1, tint: i });
    doors.push({ alongX: true, at: a, turn, mid: 34.4, side: 1, y: .16, leaf, L, cx: 35.25, cz: 34.4 }); }

  /* built-in almirahs, one wall of each bedroom: shutters up to 8.5 ft, closed above */
  for (const [x0, x1, face, dir] of [[13.25, 15.25, 13.25, 1], [15.75, 17.75, 17.75, -1]]) { const n = 8, z0 = 84.5, z1 = 99.2, d = (z1 - z0) / n, sh = (m, y0, y1, a, b, c, e, q) => { const u = face + dir * c, v = face + dir * e; trim(m, Math.min(u, v), FL + y0, a, Math.max(u, v), FL + y1, b, q); };
    sh('granite', 0, .3, z0, z1, .12, .2); for (let i = 0; i < n; i++) { const a = z0 + i * d; sh('teak', .3, 6.75, a + .015, a + d - .015, .01, .1, { upright: 1, tint: i }); sh('teak', 6.78, 8.47, a + .015, a + d - .015, .01, .1, { upright: 1, tint: i + 9 }); const h = i % 2 ? a + .12 : a + d - .16; sh('iron', 2.9, 4.1, h, h + .04, -.06, -.02, { grain: 0 }); sh('iron', 6.95, 7.45, h, h + .04, -.06, -.02, { grain: 0 }); }
    block('teak', dir > 0 ? x0 + .12 : x0, FL, z0, dir > 0 ? x1 : x1 - .12, FL + 8.5, z1, { free: 1, detail: 1 }); block('white', x0, FL + 8.5, z0, x1, CE, z1, { free: 1 }); solids.push({ x0, y0: FL, z0, x1, y1: CE, z1, roof: 0 }); }

  /* skirting, and the wooden line under the ceiling of the bedrooms */
  const around = (x0, z0, x1, z1, gaps, y0, y1, t, mat) => { for (const [a, p0, p1, w, s] of [['x', x0, x1, z0, 1], ['x', x0, x1, z1, -1], ['z', z0, z1, x0, 1], ['z', z0, z1, x1, -1]]) { let run = [[p0, p1]]; for (const [ga, gw, g0, g1] of gaps) if (ga === a && Math.abs(gw - w) < .01) run = run.flatMap(([s0, e0]) => [[s0, Math.min(e0, g0)], [Math.max(s0, g1), e0]].filter(([q, r]) => r > q));
    for (const [q, r] of run) a === 'x' ? trim(mat, q, y0, Math.min(w, w + s * t), r, y1, Math.max(w, w + s * t)) : trim(mat, Math.min(w, w + s * t), y0, q, Math.max(w, w + s * t), y1, r); } };
  const D1 = [['x', 84.5, 9, 13], ['x', 99.25, -.25, 2.75], ['x', 99.25, 4.25, 7.25], ['z', 13.25, 84, 100]], D2 = [['x', 84.5, 17.8, 21.8], ['x', 84.5, 23.25, 26.25], ['z', 17.75, 84, 100]];
  around(-7, 84.5, 13.25, 99.25, D1, FL, FL + .28, .06, 'teak'); around(17.75, 84.5, 38.2, 99.2, D2, FL, FL + .28, .06, 'teak');
  around(-7, 84.5, 13.25, 99.25, [], CE - 1.25, CE - .95, .1, 'teak'); around(17.75, 84.5, 38.2, 99.2, [['x', 84.5, 32.5, 38.2]], CE - 1.25, CE - .95, .1, 'teak');
  around(7.5, 44.75, 31.5, 57.25, [['x', 44.75, 9.25, 14.75], ['x', 44.75, 17.9, 21.9], ['x', 57.25, 7.5, 22]], FL, FL + .28, .05, 'granite');
  around(7.5, 57.25, 22, 83.75, [['x', 57.25, 7.5, 22], ['z', 7.5, 79.5, 83.5], ['z', 22, 68.6, 72.6], ['x', 83.75, 9, 13], ['x', 83.75, 17.8, 21.8]], FL, FL + .28, .05, 'granite');
  around(22.5, 58, 31.5, 73, [['z', 22.5, 68.6, 72.6], ['z', 31.5, 69, 72.5]], FL, FL + .28, .05, 'granite');

  /* ----- stairs, lying across behind the verandah wall: 20 steps of 7.5 inch, turning once. The first floor comes later and is a copy of
     this one, so nothing here has to be broken then: the foot and the top are landings at the same place, the big door at the top stands
     over the hall-to-stairs door below and will open into the upper hall, and the next flight starts where the railing now stands. ----- */
  { const n = 10, rise = (RT - FL) / (2 * n), go = .8, S0 = 21.025, SL = S0 + 9 * go, SE = 31.5, A0 = 34.75, A1 = 39.125, C0 = 39.625, C1 = 44;
    for (let i = 0; i < 9; i++) block('stone', S0 + i * go, FL, A0, S0 + i * go + go, FL + rise * (i + 1), A1, { nose: 1 });
    block('stone', SL, FL + 5.45, A0, SE, FL + 6.25, C1); block('stone', SL, FL, A0, SE, FL + 5.45, A1);
    for (let i = 0; i < 9; i++) { const y = FL + 6.25 + rise * (i + 1), x = SL - i * go; block('stone', x - go, y - 1.15, C0, x, y, C1); }
    block('stone', 17.75, RT - .5, A0, S0, RT, C1);
    for (let i = 0; i < 9; i++) { const x = S0 + i * go, y = FL + rise * (i + 1), Y = FL + 6.25 + rise * (9 - i); for (const [z, h] of [[39.19, y], [39.5, Y]]) trim('iron', x + go / 2 - .03, h, z, x + go / 2 + .03, h + 2.8, z + .06, { upright: 1 }); solids.push({ x0: x, y0: FL, z0: 39.175, x1: x + go, y1: y + 2.8, z1: 39.575, roof: 0 }, { x0: x, y0: Y - 1.1, z0: 39.175, x1: x + go, y1: Y + 2.8, z1: 39.575, roof: 0 }); }
    for (const [z, ya, yb] of [[39.22, FL + rise, FL + rise * 9], [39.53, FL + 6.25 + rise * 9, FL + 6.25 + rise]]) loose.push({ mat: 'teak', bar: [[S0 + .1, ya + 2.85, z], [SL - .1, yb + 2.85, z], .12] });
    /* railing at the top, above the first flight; it comes out when the stairs go on */
    solids.push({ x0: S0 - .2, y0: RT, z0: A0, x1: S0, y1: RT + 3, z1: 39.6, roof: 0 }); trim('teak', S0 - .17, RT + 2.85, A0, S0 - .05, RT + 2.97, 39.58); for (let z = A0 + .3; z < 39.6; z += .4) trim('iron', S0 - .14, RT, z, S0 - .08, RT + 2.85, z + .06, { upright: 1 }); }

  /* ----- roof: one flat slab with a small eave over the garden side; the lane beside Monu stays open to the sky ----- */
  const up = { roof: 1 }, OV = .75, slab = (x0, z0, x1, z1, holes = []) => panel('white', 1, [x0, CE, z0], [x1, RT, z1], holes, { ...up, top: 'roofwhite' });
  slab(6.75 - OV, 33.2, 17.25, 44); slab(17.25, 34, 32.25, 44, [[34.75, 44, 17.75, 31.5]].map(([a, b, c, d]) => [c, d, a, b])); slab(6.75 - OV, 44, 32.25, 83.75); slab(-7.75 - OV, 83.75 - OV, 6.75 - OV, 83.75); slab(-7.75 - OV, 83.75, 38.25, 99.25); slab(-7.75 - OV, 99.25, 12.25, 108.75);
  /* double edge of the roofs, as in the front photo */
  const lip = (x0, z0, x1, z1, y0, y1) => { const h = y1 - y0; for (const [k, a, b] of [[0, 0, .62], [.1, .62, 1]]) { const f = (x, z, X, Z) => block('white', x, y0 + a * h, z, X, y0 + b * h, Z, { ...up, thin: 1, free: 1 }); const alongX = x1 - x0 > z1 - z0; alongX ? f(x0 - k, z0 - k, x1 + k, z1 + k) : f(x0 - k, z0, x1 + k, z1); } };
  const e = .16, y0 = CE - .15, y1 = RT + .5, XL = 6.75 - OV, XB = -7.75 - OV, ZB = 83.75 - OV;
  lip(XL - e, 33.2 - e, 17.15, 33.3, y0 - .1, y1 + .1); lip(XL - e, 33.3, XL + .1, ZB, y0, y1); lip(XB - e, ZB - e, XL + .1, ZB + .1, y0, y1); lip(XB - e, ZB + .1, XB + .1, 108.75, y0, y1); lip(32.15, 45.6, 32.25 + e, 83.65, y0, y1); lip(32.45, 83.75 - e, 38.2, 83.85, y0, y1);
  /* two square pillars carry the verandah roof */
  for (const x of [6.75, 16.35]) block('white', x, FL, 34, x + .9, CE, 34.9);
  /* low wall around the roof; in front of it is the later balcony */
  const guard = (x0, z0, x1, z1, y = RT + 2.6) => { block('white', x0, RT, z0, x1, y, z1, up); trim('frame', x0 - .06, y, z0 - .06, x1 + .06, y + .12, z1 + .06, up); solids.push({ x0, y0: RT, z0, x1, y1: RT + 6.5, z1, roof: 1 }); };      // nobody can jump off the roof
  guard(6.75, 34, 7.15, 84.15); guard(7.15, 34, 17.25, 34.4); guard(31.85, 44.75, 32.25, 84.15); guard(32.25, 83.75, 38.25, 84.15); guard(37.85, 84.15, 38.25, 99.25); guard(12.25, 98.85, 37.85, 99.25); guard(11.85, 98.85, 12.25, 108.75); guard(-7.75, 108.35, 11.85, 108.75); guard(-7.75, 83.75, -7.35, 108.35); guard(-7.35, 83.75, 6.75, 84.15);
  /* the room over the stairs: today the way to the roof, later the locked entrance of the first floor */
  { const Y = 23, count = () => [panels.length, boxes.length, solids.length, doors.length], upper = f => { const c = count(); f(); [panels, boxes, solids, doors].forEach((l, i) => { for (const x of l.slice(c[i])) x.roof = 1; }); };
    const w = (x0, z0, x1, z1, open = []) => { const alongX = x1 - x0 > z1 - z0; panel('white', alongX ? 2 : 0, [x0, RT, z0], [x1, Y, z1], open.map(([a, b, lo, hi]) => [a, b, RT + lo, RT + hi]), up); upper(() => { for (const [a, b, lo, hi, kind, o = {}] of open) fit(alongX, x0, z0, x1, z1, a, b, RT + lo, RT + hi, kind, o); }); };
    w(17.25, 34, 32.25, 34.75, [[21, 28.25, 1.75, 7.5, 'win']]); w(17.25, 44, 32.25, 44.75, [[17.8, 21, 0, 8.5, 'gate', { hinge: 1, into: 1 }]]); w(17.25, 34.75, 17.75, 44); w(31.5, 34.75, 32.25, 44, [[37, 42, 3, 6.5, 'win']]);
    const o = .7; panel('white', 1, [17.25 - o, Y, 34 - o], [32.25 + o, Y + .45, 44.75 + o], [], { ...up, top: 'roofwhite' }); lip(17.25 - o - e, 34 - o - e, 32.25 + o + e, 34 - o + .1, Y - .1, Y + .85); lip(17.25 - o - e, 44.75 + o - .1, 32.25 + o + e, 44.75 + o + e, Y - .1, Y + .85); lip(17.25 - o - e, 34 - o + .1, 17.25 - o + .1, 44.75 + o - .1, Y - .1, Y + .85); lip(32.25 + o - .1, 34 - o + .1, 32.25 + o + e, 44.75 + o - .1, Y - .1, Y + .85);
    /* front of the stairs: both windows stand in one tall white frame, with grey stone between them */
    const t0 = 20.45, t1 = 28.8, b0 = FL + 1.2, b1 = RT + 8.05, out = 33.35, col = (x0, x1, y0, y1, q) => block('white', x0, y0, out, x1, y1, 34, { free: 1, thin: 1, ...q });
    col(t0, t1, b0, b0 + .3); for (const [a, b] of [[t0, t0 + .3], [t1 - .3, t1]]) { col(a, b, b0 + .3, CE); col(a, b, CE, b1 - .3, up); } col(t0, t1, b1 - .3, b1, up);
    for (const [lo, hi, q] of [[FL + 8.25, CE, {}], [CE, RT + 1.75, up]]) { const n = Math.round((hi - lo) / .75), h = (hi - lo) / n; for (let i = 0; i < n; i++) trim('stone', t0 + .3, lo + i * h + .02, 33.9, t1 - .3, lo + i * h + h, 34, { ...q, grain: 0, tint: i }); } }

  /* steps outside the doors */
  block('stone', 7.8, 0, 33.05, 16.2, .5, 34); block('stone', 8.3, .5, 33.55, 15.7, 1, 34); block('stone', 5.6, 0, 79.2, 6.75, .75, 83.7); block('stone', 32.25, 0, 68.8, 33.4, .75, 72.7);

  /* ceiling lights, small and flat */
  const lamps = []; for (const [x0, z0, x1, z1, nx, nz] of [[7.5, 44.75, 22, 83.75, 2, 6], [22, 44.75, 31.5, 57.25, 2, 2], [22.5, 58, 31.5, 73, 2, 3], [22.5, 73.75, 31.5, 83.75, 2, 1], [-7, 84.5, 13.25, 99.25, 3, 2], [17.75, 84.5, 38.25, 99.25, 3, 2], [-7, 99.75, 3, 108.75, 2, 1], [3.5, 99.75, 12.25, 108.75, 1, 1]]) for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) lamps.push([x0 + (x1 - x0) * (i + .5) / nx, CE - .01, z0 + (z1 - z0) * (j + .5) / nz]);
  for (const x of [20, 24.6, 29.2]) for (const z of [37, 42]) lamps.push([x, 22.99, z]); lamps.push([19.4, RT - .51, 37], [19.4, RT - .51, 42]);

  /* things around the house that block or throw light, only for the light calculation */
  const env = [[0, 34, .75, 77, 15], [38.25, 34, 39, 73, 8], [38.25, 73, 39, 100, 15], [-18.5, 77, .75, 77.75, 15], [-18.5, 77.75, -17.75, 109.5, 15], [-17.75, 108.75, 13, 109.5, 15], [12.25, 99.25, 13, 108.75, 15], [13, 99.25, 39, 100, 15], [-20, 36, -.3, 76.5, 12.5], [14, 101, 45, 130, 12], [-45, 78, -19, 112, 12],
    [.75, 33, 2.75, 79.75, 9.5, 'leaf'], [-17.75, 77.75, .75, 79.75, 9.5, 'leaf'], [-17.75, 79.75, -14.75, 108.75, 9.5, 'leaf']];
  const ground = [[-60, -60, 90, 33, 'land'], [6.75, 33, 38.25, 34, 'land'], [2.75, 33, 4.25, 81.25, 'land'], [-14.75, 79.75, 2.75, 81.25, 'land'], [-14.75, 81.25, -10.25, 108.75, 'land'], [4.25, 33, 6.75, 83.75, 'pave'], [-10.25, 81.25, 4.25, 83.75, 'pave'], [-10.25, 83.75, -7.75, 108.75, 'pave'], [32.25, 34, 38.25, 83.75, 'pebble']];
  const cast = [...env.map(([x0, z0, x1, z1, h, mat = 'outside']) => ({ lo: [x0, 0, z0], hi: [x1, h, z1], mat })), ...ground.map(([x0, z0, x1, z1, mat]) => ({ lo: [x0, -1, z0], hi: [x1, .02, z1], mat, flat: 1 }))];
  return { panels, boxes, solids, loose, doors, lathes, lamps, cast, tris, UV };
}
