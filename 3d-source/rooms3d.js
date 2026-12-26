/* Puts the house on the screen: materials, stored daylight, doors that open by themselves, the courtyard tree. Sizes live in house.js. */
import { houseMeshes } from './housemesh.js'; import { FL, CE, PIT, AXIS, ROOMS } from './house.js';
import light from './tex/light.bin'; import teakURL from './tex/teak.webp'; import floorURL from './tex/floor.webp'; import floorNURL from './tex/floorn.webp'; import oxideURL from './tex/oxide.webp'; import graniteURL from './tex/granite.webp';

export const LIFT = { value: 0 };                 // 1 = roof taken off: the rooms get open-air light
export function buildRooms({ T, load, plain, parent, roof, few, leafMat, many, R, o, c }) {
  const tex = (url, w, h, color = true) => { const t = load(url, color); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(1 / w, 1 / h); return t; };
  const teak = tex(teakURL, 3.3, 3.3), stone = tex(graniteURL, 5, 5), M = {}, add = (n, o) => { const m = new T.MeshStandardMaterial({ roughness: .9, shadowSide: T.DoubleSide, ...o }); M[n] = m; return m; };
  add('white', { color: '#fbfaf6', roughness: .92 }); add('roofwhite', { color: '#dcdad3', roughness: .95 }); add('frame', { color: '#f3f3f0', roughness: .45 });
  add('teak', { map: teak, color: '#e2b98f', roughness: .46 }); add('rafter', { map: teak, color: '#6b3a22', roughness: .55 }); add('fret', { color: '#5b2f1b', roughness: .6, side: T.DoubleSide }); add('plank', { map: teak, color: '#c4552a', roughness: .7 });
  const fm = tex(floorURL, 8, 8), fn = tex(floorNURL, 8, 8, false); for (const t of [fm, fn]) t.offset.set(-(AXIS % 2) / 8, -(42.75 % 2) / 8);      // joints meet the brass dots
  add('dark', { map: fm, color: '#c9c9c4', normalMap: fn, normalScale: new T.Vector2(.24, .24), roughness: .27 }); add('oxide', { map: tex(oxideURL, 8, 8), roughness: .3 });
  add('stone', { map: stone, color: '#6f7070', roughness: .5 }); add('granite', { color: '#1b1c1d', roughness: .28 }); add('plinth', { color: '#7d7e7c', roughness: .8 }); add('slab', { map: stone, color: '#a9b0b2', roughness: .7 }); add('pitwall', { color: '#a9aca8', roughness: .85 });
  add('marble', { color: '#efece4', roughness: .16 }); add('wash', { color: '#c9cbc8', roughness: .35 }); add('steel', { color: '#c8cacb', roughness: .28, metalness: .9 }); add('iron', { color: '#1c1c1d', roughness: .5, metalness: .4 }); add('brass', { color: '#b98d45', roughness: .35, metalness: .75 });
  add('tile', { color: '#b9532f', roughness: .8, side: T.DoubleSide }); add('lamp', { color: '#fff', emissive: '#fff4dc', emissiveIntensity: .9 });
  add('glass', { color: '#cfe0e2', roughness: .04, metalness: 0, transparent: true, opacity: .2, depthWrite: false }); add('milk', { color: '#eef2f1', roughness: .5, transparent: true, opacity: .82 });
  M.slab.color.setRGB(1.25, 1.32, 1.34); M.plank.color.setRGB(.95, .4, .2);
  const SHINY = ['dark', 'oxide', 'marble', 'granite', 'stone', 'wash', 'teak', 'steel', 'brass', 'glass', 'frame', 'slab'];

  /* the stored light replaces the flat sky light of the scene; sun and shadows stay live */
  const bake = sh => { sh.uniforms.lift = LIFT;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 bake; attribute float shade; varying float vSun; varying vec3 vBake; varying float vShade;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vBake = bake.rgb * bake.rgb * 2.; vSun = bake.a; vShade = shade;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float lift; varying float vSun; varying vec3 vBake; varying float vShade;').replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb *= vShade;')
      .replace('#include <lights_fragment_begin>', T.ShaderChunk.lights_fragment_begin.replace(/vec3 irradiance = getAmbientLightIrradiance\([^;]*;/, 'vec3 irradiance = vBake * (1. + .8 * lift) + vec3(.42, .43, .42) * lift;').replace(/irradiance \+= getHemisphereLightIrradiance\([^;]*;/, '').replace('getDirectionalLightInfo( directionalLight, directLight );', 'getDirectionalLightInfo( directionalLight, directLight ); directLight.color *= max(smoothstep(0., .6, vSun), lift);'))
      .replace('#include <lights_fragment_maps>', T.ShaderChunk.lights_fragment_maps.replace('irradiance += getIBLIrradiance( geometryNormal );', '').replace('radiance += iblRadiance;', 'radiance += iblRadiance * smoothstep(0., .3, max(vBake.g, .5 * lift));')); };
  for (const m of Object.values(M)) { m.onBeforeCompile = bake; m.customProgramCacheKey = () => 'house'; }

  const { H, sets } = houseMeshes(T, false), doors = H.doors.map(d => { const g = new T.Group(); g.position.set(...d.pivot); (d.roof ? roof : parent).add(g); return { ...d, g, now: 0, sign: d.side * (d.alongX ? -d.turn : d.turn) }; }); let at = 0;
  for (const s of sets) { const n = s.pos.length / 3, [name, door] = s.key.split('@'), top = name.endsWith('^'), mat = M[name.replace('^', '')], g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(s.pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(s.nrm, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(s.uv, 2)); g.setAttribute('shade', new T.Float32BufferAttribute(s.shade, 1));
    g.setAttribute('bake', new T.BufferAttribute(light.slice(at * 4, (at + n) * 4), 4, true)); at += n; g.setIndex(s.idx); const m = new T.Mesh(g, mat); m.receiveShadow = true; m.castShadow = !['glass', 'milk', 'lamp', 'brass'].includes(name.replace('^', '')) && !mat.transparent; m.raycast = () => {};
    if (mat.transparent) m.renderOrder = 2; if (door) { g.translate(...doors[door].pivot.map(x => -x)); doors[door].g.add(m); } else (top ? roof : parent).add(m); }
  if (at * 4 !== light.length) console.error('stored light does not fit the house: run bake.mjs again', at * 4, light.length);

  /* courtyard: pebbles, a ring and a small shaped tree */
  const [x0, z0, x1, z1] = PIT, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, Y = .3, ring = .95;
  { const g = new T.IcosahedronGeometry(1, 1), mat = new T.MeshStandardMaterial({ roughness: .75 }), n = few ? 1500 : 3000, im = new T.InstancedMesh(g, mat, n);
    for (let i = 0; i < n; i++) { let x, z; do { x = R(x0 + 1.95, x1 - 1.95); z = R(z0 + .12, z1 - .12); } while (Math.hypot(x - cx, z - cz) < ring); const s = R(.05, .105) * (few ? 1.35 : 1); o.position.set(x, Y + R(0, .05), z); o.rotation.set(R(-.3, .3), R(0, 6.3), R(-.3, .3)); o.scale.set(s * R(1, 1.6), s * R(.5, .75), s * R(.8, 1.1)); o.updateMatrix(); im.setMatrixAt(i, o.matrix); const v = R(.36, .8); c.setRGB(v, v * R(.9, .97), v * R(.76, .92)); im.setColorAt(i, c); }
    im.receiveShadow = true; im.raycast = () => {}; parent.add(im);
    const bed = new T.Mesh(new T.PlaneGeometry(x1 - x0 - 3.6, z1 - z0), plain('#8f8676')); bed.rotation.x = -Math.PI / 2; bed.position.set(cx, .27, cz); bed.receiveShadow = true; parent.add(bed);
    const pot = new T.Mesh(new T.LatheGeometry([[ring - .16, 0], [ring, 0], [ring, .62], [ring - .14, .62], [ring - .16, .4]].map(p => new T.Vector2(...p)), 30), new T.MeshStandardMaterial({ map: stone, color: '#c4c4bd', roughness: .9, side: T.DoubleSide })); pot.position.set(cx, .25, cz); pot.castShadow = pot.receiveShadow = true; parent.add(pot);
    const soil = new T.Mesh(new T.CircleGeometry(ring - .14, 20), plain('#4b3a29')); soil.rotation.x = -Math.PI / 2; soil.position.set(cx, .72, cz); parent.add(soil); }
  { const bark = new T.MeshStandardMaterial({ color: '#6f5b45', roughness: .95 }), limb = (pts, r0, r1) => { const cv = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(cx + p[0], .7 + p[1], cz + p[2]))), g = new T.TubeGeometry(cv, 24, 1, 8), P = g.attributes.position, v = new T.Vector3(); for (let i = 0; i <= 24; i++) { const q = cv.getPointAt(i / 24), r = r0 + (r1 - r0) * i / 24; for (let k = 0; k <= 8; k++) { const j = i * 9 + k; v.fromBufferAttribute(P, j).sub(q).multiplyScalar(r * (1 + .12 * Math.sin(k * 2 + i * .7))).add(q); P.setXYZ(j, v.x, v.y, v.z); } } g.computeVertexNormals(); const m = new T.Mesh(g, bark); m.castShadow = m.receiveShadow = true; m.raycast = () => {}; parent.add(m); };
    limb([[.05, 0, 0], [-.12, .7, .05], [.12, 1.6, -.05], [-.05, 2.8, .05], [.08, 4.4, 0], [0, 6.2, .02]], .2, .05); limb([[.02, .5, 0], [.5, .75, .3], [1.05, 1.5, .5], [1.0, 2.5, .45]], .11, .045); limb([[0, 1.2, 0], [-.5, 1.7, -.3], [-.8, 2.1, -.5]], .08, .03); limb([[.05, 3, 0], [-.5, 3.4, .35], [-.8, 3.7, .5]], .06, .025);
    const puffs = [[0, 6, 0, .95, 1.35], [-.75, 4.1, .4, .78, .5], [.45, 3.7, -.3, .72, .45], [-.85, 2.45, -.5, .8, .5], [1.0, 3.0, .45, .72, .5], [.35, 1.9, -.75, .55, .36], [0, 4.9, 0, .62, .6]], leaf = new T.BufferGeometry(); leaf.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0, -.35, .02, .5, 0, .1, 1, 0, 0, 0, 0, .1, 1, .35, .02, .5], 3)); leaf.setAttribute('normal', new T.Float32BufferAttribute([-.3, 1, 0, -.3, 1, 0, -.3, 1, 0, .3, 1, 0, .3, 1, 0, .3, 1, 0], 3));
    const per = few ? 700 : 1500, L = []; for (const [x, y, z, r, h] of puffs) for (let i = 0; i < per * r; i++) { const u = R(-1, 1), a = R(0, 6.283), q = Math.sqrt(1 - u * u), k = R(.62, 1.06) ** .6; L.push([cx + x + r * q * Math.cos(a) * k, .7 + y + h * u * k, cz + z + r * q * Math.sin(a) * k, a, u, k]); }
    many(leaf, leafMat, L.length, i => { const [x, y, z, a, u, k] = L[i]; o.position.set(x, y, z); o.rotation.set(R(-.9, .5) - u * .5, Math.PI / 2 - a + R(-.7, .7), R(-.5, .5), 'YXZ'); o.scale.setScalar(R(.13, .21)); c.setHSL(R(.24, .29), R(.42, .58), (.085 + .11 * k + .06 * u) * R(.8, 1.15)); }); }

  /* how light it is at a place in the house, from the stored light on the floors: 1 = open air */
  const cells = new Map(), key = (x, y, z) => Math.round(x / 2) + ',' + Math.round(y / 3) + ',' + Math.round(z / 2); { let a = 0; for (const s of sets) { const n = s.pos.length / 3; if (/^(dark|oxide|stone|marble|wash|granite|slab)\^?$/.test(s.key)) for (let i = 0; i < n; i++) if (s.nrm[i * 3 + 1] > .9) { const j = (a + i) * 4, l = [0, 1, 2].reduce((t, k) => t + 2 * (light[j + k] / 255) ** 2 / 3, 0), q = key(s.pos[i * 3], s.pos[i * 3 + 1], s.pos[i * 3 + 2]), c = cells.get(q) || [0, 0]; c[0] += l; c[1]++; cells.set(q, c); } a += n; } }
  const probe = (x, y, z) => { if (!parent.visible || LIFT.value) return 1; let l = 0, n = 0; for (const dx of [-1.4, 0, 1.4]) for (const dz of [-1.4, 0, 1.4]) { const c = cells.get(key(x + dx, y, z + dz)); if (c) { l += c[0]; n += c[1]; } } return n ? Math.min(1, l / n / 1.28) : 1; };
  return { H, doors, M, SHINY, ROOMS, probe };
}
