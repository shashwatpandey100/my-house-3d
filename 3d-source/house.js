/* The house itself, in feet. This one file is the only place with sizes: the floor plan picture, the 3D, the light
   calculation and the walking all read from here, so they can never disagree. Every number sits on a 1.5 inch grid.
   x = 0 is Nikhil's side, x = 39 Monu's side; z = 0 the road, growing to the back; y is height. */
export const FL = 1.5, CE = 13.5, RT = 14;                  // floor, ceiling, top of the roof
export const PIT = [10, 67.5, 19.25, 78.25];                // the open courtyard (x0, z0, x1, z1)
const RING = [6, 63.5, 23.25, 82.25];                       // the opening in the flat roof; the tiled slopes run from here down over the pillars
export const AXIS = 14.625;                                 // main door, courtyard and tree stand on this line

/* name, x0, z0, x1, z1, floor */
export const ROOMS = [
  ['VERANDAH', 5.25, 34, 33.75, 42, 'stone'], ['HALL', 6, 42.75, 25.5, 58.75, 'dark'], ['DINING', 6, 58.75, 25.5, 67.5, 'dark'],
  ['STAIRS', 26, 42.75, 33, 56.75, 'stone'], ['PUJA', 26, 57.25, 33, 63.75, 'marble'], ['KITCHEN', 23.75, 64.25, 33, 75.5, 'dark'],
  ['AANGAN', ...PIT, 'pit'], ['WASHROOM', 23.75, 76.25, 33, 82.25, 'wash'],
  ['BEDROOM 1', .75, 83, 16.625, 99.25, 'oxide'], ['BEDROOM 2', 17.125, 83, 33, 99.25, 'oxide'],
  ['WARDROBE', .75, 99.25, 9, 101.5, 'teak'], ['WASHROOM', .75, 102, 12.25, 108.75, 'wash'],
];
/* walls: x0, z0, x1, z1 and the openings along them: [from, to, height above floor from, to, kind, options] */
const W = FL + .001;
export const WALLS = [
  [5.25, 42, 33.75, 42.75, [[6.75, 10.75, 1.75, 8.25, 'win', { n: 4, white: 1 }], [11.875, 17.375, 0, 8.25, 'main'], [18.75, 23.75, 1.75, 8.25, 'win', { n: 5, white: 1 }], [26.5, 28.5, 1.75, 8.25, 'win', { n: 2, white: 1 }], [29.5, 32.5, 0, 7.5, 'door', { hinge: 1, into: 1 }]]],
  [5.25, 42.75, 6, 82.25, [[45.5, 50.5, 2.5, 8, 'win', { n: 3 }], [53, 57, 2.5, 8, 'win', { n: 2 }], [60.75, 65.25, 2.5, 8, 'win', { n: 3 }], [69.875, 75.875, 2.5, 8, 'win', { n: 4 }], [78.75, 81.75, 0, 7.5, 'door', { hinge: 1, into: 1, glass: 1 }]]],
  [33, 42.75, 33.75, 82.25, [[53.75, 56.25, 8.75, 11.5, 'win', { n: 2 }], [58.75, 62.25, 3.5, 8, 'win', { n: 2 }], [66.375, 71.375, 3.5, 8, 'win', { n: 3 }], [77.875, 80.625, 5, 8, 'win', { n: 2, milk: 1 }]]],
  [25.5, 42.75, 26, 63.75, [[43.125, 46.125, 0, 7.5, 'door', { hinge: 0, into: 1 }], [59, 62, 0, 7.5, 'door', { hinge: 0, into: 1, glass: 1 }]]],
  [26, 56.75, 33, 57.25, []],
  [23.25, 63.75, 33, 64.25, []],
  [23.25, 64.25, 23.75, 82.25, [[64.875, 67.875, 0, 7.5, 'arch'], [68.75, 72.75, 3.5, 7.5, 'win', { n: 2 }]]],
  [23.75, 75.5, 33, 76.25, []],
  [0, 82.25, 33.75, 83, [[1.5, 4.5, 2.5, 8, 'win', { n: 2 }], [6.25, 8, 2.5, 8, 'win', { n: 1 }], [8.5, 11.5, 0, 7.5, 'door', { hinge: 0, into: 1 }], [17.75, 20.75, 0, 7.5, 'door', { hinge: 1, into: 1 }], [21.25, 23, 2.5, 8, 'win', { n: 1 }], [24.5, 27, 0, 6.75, 'door', { hinge: 0, into: -1 }]]],
  [0, 83, .75, 108.75, [[85, 91, 1.75, 8, 'win', { n: 4 }], [93, 96.5, 0, 8, 'door', { hinge: 1, into: 1, glass: 1 }], [104, 107, 5, 8, 'win', { n: 2, milk: 1 }]]],
  [16.625, 83, 17.125, 99.25, []],
  [33, 83, 33.75, 99.25, [[86, 95, 1.75, 8, 'win', { n: 6 }]]],
  [.75, 99.25, 12.25, 99.75, [[.75, 9, 0, 8.5, 'wardrobe'], [9.25, 12.25, 0, 8.5, 'open']]],
  [.75, 101.5, 12.25, 102, [[9.5, 12, 0, 6.75, 'door', { hinge: 1, into: 1 }]]],
  [9, 99.75, 9.25, 101.5, []],
];

/* what light the surfaces throw back, for the light calculation */
export const ALBEDO = { white: [.84, .835, .82], roofwhite: [.8, .8, .78], teak: [.4, .22, .1], dark: [.085, .085, .08], stone: [.2, .2, .2], granite: [.04, .04, .042], marble: [.78, .77, .74], oxide: [.27, .29, .23], wash: [.62, .63, .62], plinth: [.3, .3, .3], frame: [.85, .85, .84], iron: [.03, .03, .03], steel: [.5, .5, .5], brass: [.5, .36, .15], tile: [.5, .17, .07], plank: [.42, .16, .07], pitwall: [.42, .43, .42], slab: [.4, .43, .44], land: [.34, .33, .22], outside: [.75, .74, .72], glass: [0, 0, 0], lamp: [.9, .9, .9] };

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
  const B = FL - .012, pit = [PIT[0], PIT[2], PIT[1], PIT[3]];
  panel('plinth', 1, [5.25, 0, 34], [33.75, B, 82.25], [pit], { top: 'granite' }); panel('plinth', 1, [0, 0, 82.25], [33.75, B, 99.25], [], { top: 'granite' }); panel('plinth', 1, [0, 0, 99.25], [12.25, B, 108.75], [], { top: 'granite' });
  const floor = (mat, x0, z0, x1, z1, holes = [], o = {}) => panel(mat, 1, [x0, FL - .05, z0], [x1, FL, z1], holes, { sides: 0, ...o });
  floor('stone', 5.25, 34, 33.75, 42); floor('dark', 6, 42.75, 25.5, 63.75); floor('dark', 6, 63.75, 23.25, 82.25, [[9.25, 20, 66.75, 79]]);
  floor('stone', 26, 42.75, 33, 56.75); floor('marble', 26, 57.25, 33, 63.75); floor('dark', 23.75, 64.25, 33, 75.5); floor('wash', 23.75, 76.25, 33, 82.25);
  floor('oxide', .75, 83, 16.625, 99.25); floor('oxide', 17.125, 83, 33, 99.25); floor('wash', .75, 102, 12.25, 108.75); floor('oxide', 9.25, 99.25, 12.25, 101.5);
  panel('granite', 1, [9.25, FL - .05, 66.75], [20, FL + .02, 79], [pit], {});                                                  // black edge of the courtyard
  for (const [x, z, X, Z] of [[26.5, 57.75, 32.5, 57.95], [26.5, 63.05, 32.5, 63.25], [26.5, 57.95, 26.7, 63.05], [32.3, 57.95, 32.5, 63.05]]) trim('granite', x, FL, z, X, FL + .004, Z);
  /* courtyard, one step down: stone slabs on both sides, pebbles between them */
  const PB = .35; block('pitwall', PIT[0], 0, PIT[1], PIT[2], PB - .1, PIT[3], {});
  for (const [x0, x1] of [[PIT[0] - .06, PIT[0] + .012], [PIT[2] - .012, PIT[2] + .06]]) panel('pitwall', 0, [x0, PB - .1, PIT[1]], [x1, FL - .05, PIT[3]], [], { thin: 1, free: 1 });
  for (const [z0, z1] of [[PIT[1] - .06, PIT[1] + .012], [PIT[3] - .012, PIT[3] + .06]]) panel('pitwall', 2, [PIT[0], PB - .1, z0], [PIT[2], FL - .05, z1], [], { thin: 1, free: 1 });
  for (const x of [PIT[0] + .1, PIT[2] - 1.85]) for (let i = 0; i < 6; i++) { const d = (PIT[3] - PIT[1] - .1) / 6; trim('slab', x, PB - .1, PIT[1] + .1 + i * d, x + 1.75, PB + .06, PIT[1] + i * d + d, { grain: 0 }); }

  /* ----- walls with their doors and windows ----- */
  const wallTop = CE;
  for (const [x0, z0, x1, z1, open] of WALLS) { const alongX = x1 - x0 > z1 - z0, a = alongX ? 2 : 0;
    panel('white', a, [x0, B, z0], [x1, wallTop, z1], open.map(([s, e, lo, hi]) => alongX ? [s, e, lo ? FL + lo : B, FL + hi] : [s, e, lo ? FL + lo : B, FL + hi]), {}); 
    for (const [s, e, lo, hi, kind, o = {}] of open) fit(alongX, x0, z0, x1, z1, s, e, FL + lo, FL + hi, kind, o); }
  /* smooth lining on our own boundary walls where they close the rooms */
  for (const [a, lo, hi] of [[2, [12.25, B, 99.2], [16.625, CE, 99.25]], [2, [17.125, B, 99.2], [33, CE, 99.25]], [0, [12.2, B, 99.2], [12.25, CE, 108.75]], [2, [.75, B, 108.7], [12.2, CE, 108.75]]]) panel('white', a, lo, hi, [], { free: 1 });
  block('white', .75, FL + 8.5, 99.75, 9, CE, 101.5, { free: 1 });                                                               // closed space above the wardrobe
  block('white', 9.25, FL + 8.5, 99.75, 12.2, CE, 101.5, { free: 1 }); trim('teak', 9.25, FL, 99.25, 9.32, FL + .36, 101.5); trim('teak', 12.13, FL, 99.18, 12.26, FL + .36, 101.5);      // the washroom door stands back beside the wardrobe

  function fit(alongX, x0, z0, x1, z1, s, e, lo, hi, kind, o) {
    const t0 = alongX ? z0 : x0, t1 = alongX ? z1 : x1, mid = (t0 + t1) / 2;
    const put = (fn, mat, a, b, y0, y1, c, d, q) => alongX ? fn(mat, a, y0, c, b, y1, d, q) : fn(mat, c, y0, a, d, y1, b, q);      // a..b along the wall, c..d through it
    const F = o.white ? 'frame' : 'teak', w = o.white ? .22 : .28;
    if (kind === 'open') return;
    if (kind === 'wardrobe') { const n = 6, d = (e - s) / n; put(trim, 'teak', s, e, lo, lo + .3, t0 + .1, t0 + .2);
      for (let i = 0; i < n; i++) { put(trim, 'teak', s + i * d + .02, s + i * d + d - .02, lo + .3, lo + 6.6, t0 + .01, t0 + .1, { upright: 1, tint: i }); put(trim, 'teak', s + i * d + .02, s + i * d + d - .02, lo + 6.64, hi - .02, t0 + .01, t0 + .1, { upright: 1, tint: i + 7 });
        const h = i % 2 ? s + i * d + .12 : s + i * d + d - .16; put(trim, 'brass', h, h + .05, lo + 2.9, lo + 4.1, t0 - .06, t0 - .01); }
      put(block, 'teak', s, e, lo, hi, t0 + .12, t1 + 1.75, { free: 1, detail: 1 }); solids.push({ x0: s, y0: lo, z0: t0, x1: e, y1: hi, z1: t1 + 1.7, roof: 0 }); return; }
    const proud = .07, fr = (a, b, y0, y1, q) => put(trim, F, a, b, y0, y1, t0 - proud, t1 + proud, q);
    if (kind === 'win') { const f = w; solids.push(alongX ? { x0: s, y0: lo, z0: t0, x1: e, y1: hi, z1: t1, roof: 0, pane: 1 } : { x0: t0, y0: lo, z0: s, x1: t1, y1: hi, z1: e, roof: 0, pane: 1 });      // nobody walks or looks round a corner through glass
      fr(s, s + f, lo, hi, { upright: 1 }); fr(e - f, e, lo, hi, { upright: 1 }); fr(s + f, e - f, hi - f, hi); put(trim, F, s - .12, e + .12, lo - .14, lo + .1, t0 - .2, t1 + .2);
      const n = o.n, W0 = s + f, d = (e - s - 2 * f) / n; for (let i = 1; i < n; i++) put(trim, F, W0 + i * d - .09, W0 + i * d + .09, lo + .1, hi - f, mid - .13, mid + .13, { upright: 1 });
      for (let i = 0; i < n; i++) { const a = W0 + i * d + (i ? .09 : 0), b = W0 + i * d + d - (i < n - 1 ? .09 : 0), g = .13;           // sash and glass of each pane
        put(trim, F, a, a + g, lo + .1, hi - f, mid - .07, mid + .07, { upright: 1 }); put(trim, F, b - g, b, lo + .1, hi - f, mid - .07, mid + .07, { upright: 1 }); put(trim, F, a + g, b - g, lo + .1, lo + .1 + g, mid - .07, mid + .07); put(trim, F, a + g, b - g, hi - f - g, hi - f, mid - .07, mid + .07);
        put(trim, o.milk ? 'milk' : 'glass', a + g, b - g, lo + .1 + g, hi - f - g, mid - .012, mid + .012, { grain: 0 }); }
      if (!o.white && !o.milk) for (let y = lo + .55; y < hi - f - .2; y += .46) put(trim, 'iron', s + f, e - f, y, y + .045, mid + (t0 < 1 || t0 > 30 ? (t0 < 1 ? .2 : -.24) : .2), mid + (t0 < 1 || t0 > 30 ? (t0 < 1 ? .245 : -.195) : .245), { grain: 0 });
      return; }
    /* doors: frame, then the leaf, which the 3D swings open when somebody comes near */
    const j = .3; fr(s, s + j, lo, hi, { upright: 1 }); fr(e - j, e, lo, hi, { upright: 1 }); fr(s + j, e - j, hi - j, hi); if (kind === 'arch') return;
    let a = s + j, b = e - j;
    if (kind === 'main') { const g = .95; for (const [p, q, m] of [[a, a + g, a + g], [b - g, b, b - g - .2]]) { fr(m, m + .2, lo, hi - j, { upright: 1 }); put(trim, 'glass', p, q, lo + .25, hi - j, mid - .02, mid + .02, { grain: 0 }); put(trim, F, p, q, lo, lo + .25, mid - .1, mid + .1); solids.push(alongX ? { x0: p, y0: lo, z0: t0, x1: q, y1: hi, z1: t1, roof: 0 } : 0); } a += g + .2; b -= g + .2; }
    const L = b - a, top = hi - j, th = .16, leaf = []; const piece = (mat, p, q, y0, y1, c = -th / 2, d = th / 2, k = {}) => leaf.push([mat, p, y0, c, q, y1, d, k]);
    if (o.glass) { const g = .42; piece('teak', 0, g, 0, top - lo, undefined, undefined, { upright: 1 }); piece('teak', L - g, L, 0, top - lo, undefined, undefined, { upright: 1 }); for (const [y0, y1] of [[0, .8], [2.7, 3.1], [top - lo - g, top - lo]]) piece('teak', g, L - g, y0, y1); piece('teak', g, L - g, .8, 2.7, -.04, .04); piece('glass', g, L - g, 3.1, top - lo - g, -.012, .012); piece('brass', L - .27, L - .2, 3.3, 4, -.16, .16); }
    else if (kind === 'main') { const n = 7, h = (top - lo) / n; for (let i = 0; i < n; i++) piece('teak', 0, L, i * h + (i ? .025 : 0), i * h + h, undefined, undefined, { tint: i }); piece('granite', .01, L - .01, .01, top - lo - .01, -.05, .05); piece('steel', L - .5, L - .42, 2, 5, -.24, -.17); piece('steel', L - .5, L - .42, 2.3, 2.38, -.18, -.08); piece('steel', L - .5, L - .42, 4.6, 4.68, -.18, -.08); piece('iron', L - .56, L - .36, 3.2, 3.5, -.1, -.08); }
    else if (kind === 'gate') { const n = 5, d = L / n, H = top - lo; for (let i = 0; i < n; i++) piece('teak', i * d + (i ? .018 : 0), i * d + d, 0, H, undefined, undefined, { upright: 1, tint: i }); piece('granite', .01, L - .01, .01, H - .01, -.05, .05);
      for (const [c, q] of [[-.17, -.08], [.08, .17]]) { for (const y of [.35, 2.6, 4.9, H - .75]) { piece('teak', 0, L, y, y + .42, c, q, { tint: y }); const m = c < 0 ? c - .035 : q; for (let i = 0; i < n; i++) piece('brass', i * d + d / 2 - .05, i * d + d / 2 + .05, y + .16, y + .26, m, m + .035); }
        const m = c < 0 ? c - .09 : q; piece('iron', L - .95, L - .02, 3.98, 4.12, m, m + .09); piece('iron', L - .4, L - .16, 3.62, 3.98, m, m + .09); piece('brass', L - .36, L - .2, 3.3, 3.6, m, m + .09); piece('brass', L - .46, L - .38, 2.05 + 1.1, 3.55, m, m + .09); } }
    else { const n = 5, d = L / n; for (let i = 0; i < n; i++) piece('teak', i * d + (i ? .018 : 0), i * d + d, 0, top - lo, undefined, undefined, { upright: 1, tint: i }); piece('granite', .01, L - .01, .01, top - lo - .01, -.05, .05); piece('brass', L - .3, L - .22, 3, 3.7, -.16, .16); }
    const hinge = o.hinge ?? 0, side = o.into ?? 1; doors.push({ alongX, at: hinge ? b : a, turn: hinge ? -1 : 1, mid: side > 0 ? t1 - .1 : t0 + .1, side, y: lo, leaf, L, cx: alongX ? (a + b) / 2 : mid, cz: alongX ? mid : (a + b) / 2 }); }

  /* kitchen wall cupboard, the one built-in piece the plan asks for */
  { const n = 6, x = 23.75, d = 9.25 / n; for (let i = 0; i < n; i++) for (const [y0, y1] of [[.3, 2.9], [2.94, 8.5]]) { trim('teak', x + i * d + .02, FL + y0, 73.5, x + i * d + d - .02, FL + y1, 73.59, { upright: 1, tint: i + y0 }); const h = i % 2 ? x + i * d + .12 : x + i * d + d - .17; trim('brass', h, FL + (y0 < 1 ? 1.9 : 3.5), 73.43, h + .05, FL + (y0 < 1 ? 2.6 : 4.4), 73.48); }
    trim('teak', x, FL, 73.65, x + 9.25, FL + .3, 73.75); block('teak', x, FL, 73.61, x + 9.25, FL + 8.5, 75.5, { free: 1, detail: 1 }); block('white', x, FL + 8.5, 73.5, x + 9.25, CE, 75.5, { free: 1 }); solids.push({ x0: x, y0: FL, z0: 73.45, x1: x + 9.25, y1: CE, z1: 75.5, roof: 0 }); }

  /* skirting, and the wooden line under the ceiling of the bedrooms */
  const around = (x0, z0, x1, z1, gaps, y0, y1, t, mat) => { for (const [a, p0, p1, w, s] of [['x', x0, x1, z0, 1], ['x', x0, x1, z1, -1], ['z', z0, z1, x0, 1], ['z', z0, z1, x1, -1]]) { let run = [[p0, p1]]; for (const [ga, gw, g0, g1] of gaps) if (ga === a && Math.abs(gw - w) < .01) run = run.flatMap(([s0, e0]) => [[s0, Math.min(e0, g0)], [Math.max(s0, g1), e0]].filter(([q, r]) => r > q));
    for (const [q, r] of run) a === 'x' ? trim(mat, q, y0, Math.min(w, w + s * t), r, y1, Math.max(w, w + s * t)) : trim(mat, Math.min(w, w + s * t), y0, q, Math.max(w, w + s * t), y1, r); } };
  const D1 = [['x', 83, 8.5, 11.5], ['z', .75, 93, 96.5], ['x', 99.25, .75, 12.25]], D2 = [['x', 83, 17.75, 20.75], ['x', 83, 24.5, 27]];
  around(.75, 83, 16.625, 99.25, D1, FL, FL + .36, .07, 'teak'); around(17.125, 83, 33, 99.2, D2, FL, FL + .36, .07, 'teak');
  around(.75, 83, 16.625, 99.25, [], CE - 1.35, CE - .95, .12, 'teak'); around(17.125, 83, 33, 99.2, [], CE - 1.35, CE - .95, .12, 'teak');
  around(6, 42.75, 25.5, 63.75, [['x', 42.75, 11.875, 17.375], ['z', 25.5, 43.125, 46.125], ['z', 25.5, 59, 62], ['x', 63.75, 6, 23.25]], FL, FL + .33, .05, 'granite');
  around(6, 63.75, 23.25, 82.25, [['x', 63.75, 6, 23.25], ['z', 6, 78.75, 81.75], ['z', 23.25, 64.875, 67.875], ['x', 82.25, 8.5, 11.5], ['x', 82.25, 17.75, 20.75]], FL, FL + .33, .05, 'granite');

  /* ----- pillars and beams: turned wood, as in the courtyard photo ----- */
  const turned = (x, z, y0, y1) => { const H = y1 - y0, r = .36, prof = [[.0, 1.5], [.035, 1.5], [.04, 1.34], [.075, 1.42], [.095, 1.2], [.11, .98], [.125, 1.16], [.14, .98], [.16, .92], [.3, 1.02], [.5, 1], [.66, .9], [.68, .82], [.69, 1.02], [.705, 1.04], [.72, .84], [.75, .98], [.785, 1.22], [.82, 1.26], [.85, 1.02], [.865, .82], [.88, 1.04], [.9, 1.06], [.915, .84], [.94, 1.0], [.965, 1.26], [1, 1.32]];
    lathes.push({ mat: 'teak', x, z, y0, prof: prof.map(([t, k]) => [k * r, t * H]) }); block('teak', x - .3, y0, z - .3, x + .3, y1, z + .3, { ghost: 1 }); };
  const BY = 9.5; for (const x of [PIT[0], PIT[2]]) for (const z of [PIT[1], PIT[3]]) { trim('granite', x - .62, FL, z - .62, x + .62, FL + .12, z + .62); turned(x, z, FL + .12, BY); }
  { const h = .36, [x0, z0, x1, z1] = PIT, top = BY + .74; for (const z of [z0, z1]) block('white', x0 - h, BY, z - h, x1 + h, top, z + h, { roof: 1 }); for (const x of [x0, x1]) block('white', x - h, BY, z0 + h, x + h, top, z1 - h, { roof: 1 }); }
  { const y = 11.5; block('white', 6, y, 58.4, 25.5, CE, 59.1, { roof: 1 }); for (const x of [PIT[0], PIT[2]]) { trim('granite', x - .62, FL, 58.13, x + .62, FL + .12, 59.37); turned(x, 58.75, FL + .12, y - .5); trim('teak', x - .42, y - .5, 58.33, x + .42, y - .28, 59.17); trim('teak', x - 1.05, y - .28, 58.45, x + 1.05, y, 59.05); } }

  /* ----- stairs: 20 steps of 7.5 inch, turning once. The first floor comes later and is a copy of this one, so nothing here has to be
     broken then: the foot and the top are both 3.6 ft deep landings at the same place, the big door at the top stands exactly over the
     hall-to-stairs door below and will open into the upper hall, and the next flight starts where the railing now stands. ----- */
  const ST = 46.375;                                                                                                              // front edge of the first step and of the landing above
  { const n = 10, rise = (RT - FL) / (2 * n), go = .8, z0 = ST, zl = z0 + 9 * go, zb = 56.75;
    for (let i = 0; i < 9; i++) block('stone', 29.75, FL, z0 + i * go, 33, FL + rise * (i + 1), z0 + i * go + go, { nose: 1 });
    block('stone', 26, FL + 5.45, zl, 33, FL + 6.25, zb); block('stone', 29.75, FL, zl, 33, FL + 5.45, zb);
    for (let i = 0; i < 9; i++) { const y = FL + 6.25 + rise * (i + 1), z = zl - i * go; block('stone', 26, y - 1.15, z - go, 29.25, y, z); }
    block('stone', 26, RT - .5, 42.75, 33, RT, z0);
    for (let i = 0; i < 9; i++) { const z = z0 + i * go, y = FL + rise * (i + 1), Y = FL + 6.25 + rise * (9 - i); for (const [x, h] of [[29.62, y], [29.3, Y]]) trim('iron', x, h, z + go / 2 - .03, x + .06, h + 2.8, z + go / 2 + .03, { upright: 1 }); solids.push({ x0: 29.3, y0: FL, z0: z, x1: 29.7, y1: y + 2.8, z1: z + go, roof: 0 }, { x0: 29.3, y0: Y - 1.1, z0: z, x1: 29.7, y1: Y + 2.8, z1: z + go, roof: 0 }); }
    for (const [x, ya, yb] of [[29.65, FL + rise, FL + rise * 9], [29.33, FL + 6.25 + rise * 9, FL + 6.25 + rise]]) loose.push({ mat: 'teak', bar: [[x, ya + 2.85, z0 + .1], [x, yb + 2.85, zl - .1], .12] });
    /* railing at the top, above the first flight; it comes out when the stairs go on */
    solids.push({ x0: 29.25, y0: RT, z0: z0 - .2, x1: 33, y1: RT + 3, z1: z0, roof: 0 }); trim('teak', 29.27, RT + 2.85, z0 - .17, 33, RT + 2.97, z0 - .05); for (let x = 29.3; x < 33; x += .4) trim('iron', x, RT, z0 - .14, x + .06, RT + 2.85, z0 - .08, { upright: 1 }); }

  /* ----- roof ----- */
  const up = { roof: 1 }, OV = 1.25;
  panel('white', 1, [6 - .75 - OV, CE, 42], [33.75 + OV, RT, RING[3]], [[RING[0], RING[2], RING[1], RING[3]], [26, 33, 42.75, 56.75]], { ...up, top: 'roofwhite' });
  panel('white', 1, [-OV, CE, RING[3]], [33.75 + OV, RT, 99.25], [], { ...up, top: 'roofwhite' }); panel('white', 1, [-OV, CE, 99.25], [12.25, RT, 108.75], [], { ...up, top: 'roofwhite' });
  panel('white', 1, [22, CE, 34], [33.75 + OV, RT, 42], [], { ...up, top: 'roofwhite' }); panel('white', 1, [4, CE, 33.15], [22, RT, 42], [], { ...up, top: 'roofwhite' });
  /* double edge of the roofs, as in the front photo */
  const lip = (x0, z0, x1, z1, y0, y1) => { const h = y1 - y0; for (const [k, a, b] of [[0, 0, .62], [.1, .62, 1]]) { const f = (x, z, X, Z) => block('white', x, y0 + a * h, z, X, y0 + b * h, Z, { ...up, thin: 1, free: 1 }); const alongX = x1 - x0 > z1 - z0; alongX ? f(x0 - k, z0 - k, x1 + k, z1 + k) : f(x0 - k, z0, x1 + k, z1); } };
  const e = .16, y0 = CE - .15, y1 = RT + .5;
  lip(4 - e, 33.15 - e, 22 + e, 33.15 + .1, y0 - .25, y1 + .25); lip(22 + e, 34 - e, 35 + e, 34 + .1, y0, y1); lip(4 - e, 33.25, 4 + .1, 81.1, y0, y1); lip(35 - .1, 34.1, 35 + e, 99.25, y0, y1); lip(-OV - e, 81 - e, 4 + .1, 81 + .1, y0, y1); lip(-OV - e, 81.1, -OV + .1, 108.75, y0, y1);
  panel('white', 1, [-OV, CE, 81], [4, RT, 82.25], [], { ...up, top: 'roofwhite' });
  /* canopy over the entrance, lower and further out, on two slim columns; four more columns carry the verandah roof */
  block('white', 7.9, 10.6, 33.3, 21.35, 11.1, 42, up); lip(7.9 - e, 33.3 - e, 21.35 + e, 33.4, 10.5, 11.35); lip(7.9 - e, 33.4, 8, 42, 10.5, 11.35); lip(21.25, 33.4, 21.35 + e, 42, 10.5, 11.35);
  for (const [x, h] of [[5.25, CE], [10, 10.6], [18.35, 10.6], [25.75, CE], [32.85, CE]]) block('white', x, FL, 34.1, x + .9, h, 35);
  /* smooth grooved boards beside the entrance */
  for (let y = FL + .02, i = 0; y < 10.5; y += .82, i++) for (const [a, b] of [[10.95, 11.8], [17.45, 18.55]]) trim('white', a, y, 41.9, b, y + .79, 42, { grain: 0 });
  /* white box frame around the big hall window */
  for (const [a, b, c, d] of [[6.35, 11, 9.85, 10.2], [6.35, 11, 2.7, 3.05], [6.35, 6.7, 3.05, 9.85], [10.65, 11, 3.05, 9.85]]) trim('white', a, c, 41.45, b, d, 42, { grain: 0 });
  /* low wall around the roof, and around the courtyard opening */
  const guard = (x0, z0, x1, z1, y = RT + 2.6) => { block('white', x0, RT, z0, x1, y, z1, up); trim('frame', x0 - .06, y, z0 - .06, x1 + .06, y + .12, z1 + .06, up); solids.push({ x0, y0: RT, z0, x1, y1: RT + 6.5, z1, roof: 1 }); };      // nobody can jump off the roof
  guard(5.25, 36.5, 5.65, 81.6); guard(5.65, 36.5, 33.35, 36.9); guard(33.35, 36.5, 33.75, 99.25); guard(0, 82.4, .4, 108.75); guard(.4, 82.4, 5.65, 82.8); guard(.4, 108.35, 12.25, 108.75); guard(12.35, 98.85, 33.35, 99.25); guard(11.85, 98.85, 12.25, 108.35);
  guard(RING[0] - .4, RING[1] - .4, RING[2] + .4, RING[1]); guard(RING[0] - .35, RING[1], RING[0], RING[3]); guard(RING[2], RING[1], RING[2] + .4, RING[3]); guard(RING[0] - .35, RING[3], RING[2] + .4, RING[3] + .4);
  /* the room over the stairs: today the way to the roof, later the locked entrance of the first floor */
  { const Y = 23, count = () => [panels.length, boxes.length, solids.length, doors.length], upper = f => { const c = count(); f(); [panels, boxes, solids, doors].forEach((l, i) => { for (const x of l.slice(c[i])) x.roof = 1; }); };
    const w = (x0, z0, x1, z1, open = []) => { const alongX = x1 - x0 > z1 - z0; panel('white', alongX ? 2 : 0, [x0, RT, z0], [x1, Y, z1], open.map(([a, b, lo, hi]) => [a, b, RT + lo, RT + hi]), up); upper(() => { for (const [a, b, lo, hi, kind, o = {}] of open) fit(alongX, x0, z0, x1, z1, a, b, RT + lo, RT + hi, kind, o); }); };
    w(25.5, 42, 33.75, 42.75, [[27, 32.25, 2.5, 7.5, 'win', { n: 5, white: 1 }]]); w(25.5, 56.75, 33.75, 57.25); w(25.5, 42.75, 26, 56.75, [[42.875, 46.25, 0, 8, 'gate', { hinge: 1, into: -1 }]]); w(33, 42.75, 33.75, 56.75, [[47, 53, 3, 6.5, 'win', { n: 4 }]]);
    panel('white', 1, [23, Y, 39.2], [35.25, Y + .45, 58.7], [], { ...up, top: 'roofwhite' }); lip(23 - e, 39.2 - e, 35.25 + e, 39.3, Y - .1, Y + .85); lip(23 - e, 58.6, 35.25 + e, 58.7 + e, Y - .1, Y + .85); lip(23 - e, 39.3, 23.1, 58.6, Y - .1, Y + .85); lip(35.15, 39.3, 35.25 + e, 58.6, Y - .1, Y + .85); }

  /* steps outside the doors */
  block('stone', 9.5, 0, 33.05, 19.75, .5, 34); block('stone', 10, .5, 33.6, 19.25, 1, 34); block('stone', 4.1, 0, 78.5, 5.25, .75, 82); block('stone', -1.4, 0, 92.6, 0, .75, 96.9);

  /* ----- sloping tiled roof around the courtyard ----- */
  const YH = 13.42, SL = .7, RUN = 5, up3 = v => new T.Vector3(...v), sides = [];
  { const [x0, z0, x1, z1] = RING, y = d => YH - SL * d;       // d = distance from the wall
    /* each side: origin at the left end of the wall line, along = direction of the wall, down = direction towards the sky */
    for (const [o, along, down, len] of [[[x0, z0], [1, 0], [0, 1], x1 - x0], [[x1, z0], [0, 1], [-1, 0], z1 - z0], [[x1, z1], [-1, 0], [0, -1], x1 - x0], [[x0, z1], [0, -1], [1, 0], z1 - z0]]) sides.push({ o, along, down, len, at: (s, d, h = 0) => [o[0] + along[0] * s + down[0] * d, y(d) + h, o[1] + along[1] * s + down[1] * d] });
    for (const S of sides) {
      for (const [d0, d1] of [[0, 2.5], [2.5, 5]]) { const q = [S.at(d0, d0, -.08), S.at(S.len - d0, d0, -.08), S.at(S.len - d1, d1, -.08), S.at(d1, d1, -.08)]; tris.push([q[0], q[1], q[2]], [q[0], q[2], q[3]]); }
      loose.push({ mat: 'plank', roof: 1, slope: S });                                                                       // boards seen from below
      for (let s = .75; s < S.len; s += 1.25) { const m = Math.min(s, S.len - s, RUN); if (m > .5) loose.push({ mat: 'rafter', roof: 1, bar: [S.at(s, 0, -.22), S.at(s, m, -.22), .15, .26] }); }
      loose.push({ mat: 'rafter', roof: 1, bar: [S.at(0, 0, -.26), S.at(RUN, RUN, -.26), .2, .34] });                          // corner rafter
      loose.push({ mat: 'rafter', roof: 1, bar: [S.at(RUN - .02, RUN, -.27), S.at(S.len - RUN + .02, RUN, -.27), .1, .42] });     // board at the lower edge
      loose.push({ mat: 'rafter', roof: 1, bar: [S.at(2.6, 2.6, -.2), S.at(S.len - 2.6, 2.6, -.2), .1, .1] });
      loose.push({ mat: 'fret', roof: 1, slope: S });
      /* clay tiles */
      const tw = .82, th = 1.05; for (let r = 0; r < 5; r++) { const d1 = RUN + .12 - r * 1.0, d0 = d1 - th - .08; for (let s = (r % 2 ? 0 : tw / 2); s < S.len; s += tw) { const m = Math.min(s, S.len - s); if (m < Math.max(0, d0) + .12) continue; loose.push({ mat: 'tile', roof: 1, tile: [S, s, Math.max(.02, d0), d1, tw, R(.82, 1.12)] }); } }
      loose.push({ mat: 'tile', roof: 1, under: S });
      loose.push({ mat: 'tile', roof: 1, hip: S }); } }

  /* ceiling lights, small and flat */
  const lamps = []; for (const [x0, z0, x1, z1, nx, nz] of [[6, 42.75, 25.5, 58.4, 3, 3], [6, 59.1, 23, 63.5, 3, 1], [.75, 83, 16.6, 99.2, 2, 2], [17.1, 83, 33, 99.2, 2, 2], [23.75, 64.25, 33, 73.5, 2, 2], [26, 57.25, 33, 63.75, 1, 1], [23.75, 76.25, 33, 82.25, 2, 1], [.75, 102, 12.25, 108.7, 2, 1], [5.25, 35, 33.75, 42, 0, 0]]) for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) lamps.push([x0 + (x1 - x0) * (i + .5) / nx, CE - .01, z0 + (z1 - z0) * (j + .5) / nz]);
  for (const x of [28, 31]) for (const z of [44.5, 49.5, 54]) lamps.push([x, 22.99, z]); lamps.push([28, RT - .51, 44.6], [31.4, RT - .51, 44.6]);

  /* things around the house that block or throw light, only for the light calculation */
  const env = [[0, 34, .75, 77, 15], [38.25, 34, 39, 73, 8], [38.25, 73, 39, 100, 15], [-18.5, 77, .75, 77.75, 15], [-18.5, 77.75, -17.75, 109.5, 15], [-17.75, 108.75, 13, 109.5, 15], [12.25, 99.25, 13, 108.75, 15], [13, 99.25, 39, 100, 15], [-20, 36, -.3, 76.5, 12.5], [14, 101, 45, 130, 12], [-45, 78, -19, 112, 12]];
  const ground = [[-60, -60, 90, 33, 0], [.75, 33, 5.25, 82.25, 0], [33.75, 33, 38.25, 99.25, 0], [-17.75, 77.75, 0, 108.75, 0]];
  const cast = [...env.map(([x0, z0, x1, z1, h]) => ({ lo: [x0, 0, z0], hi: [x1, h, z1], mat: 'outside' })), ...ground.map(([x0, z0, x1, z1]) => ({ lo: [x0, -1, z0], hi: [x1, .02, z1], mat: 'land' }))];
  return { panels, boxes, solids, loose, doors, lathes, lamps, cast, tris, UV, sides };
}
