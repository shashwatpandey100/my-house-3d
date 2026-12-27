/* Puts the house on the screen: materials, stored daylight, doors that open by themselves. Sizes live in house.js. */
import { houseMeshes } from './housemesh.js'; import { AXIS, ROW, plan } from './house.js';
import lightOne from './tex/light.bin'; import lightTwo from './tex/light2.bin'; import nightOne from './tex/night.bin'; import nightTwo from './tex/night2.bin'; import { LIGHT } from './daytime.js'; import teakURL from './tex/teak.webp'; import floorURL from './tex/floor.webp'; import floorNURL from './tex/floorn.webp'; import oxideURL from './tex/oxide.webp'; import graniteURL from './tex/granite.webp';

export function buildRooms({ T, load, parent, roof }) {
  const tex = (url, w, h, color = true) => { const t = load(url, color); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(1 / w, 1 / h); return t; };
  const teak = tex(teakURL, 3.3, 3.3), stone = tex(graniteURL, 5, 5), M = {}, add = (n, o) => { const m = new T.MeshStandardMaterial({ roughness: .9, shadowSide: T.DoubleSide, ...o }); M[n] = m; return m; };
  add('white', { color: '#fbfaf6', roughness: .92 }); add('roofwhite', { color: '#dcdad3', roughness: .95 }); add('frame', { color: '#f3f3f0', roughness: .45 });
  add('teak', { map: teak, color: '#e2b98f', roughness: .46 });
  const fm = tex(floorURL, 8, 8), fn = tex(floorNURL, 8, 8, false); for (const t of [fm, fn]) t.offset.set(-(AXIS % 2) / 8, -(ROW % 2) / 8);      // joints meet the brass dots
  add('dark', { map: fm, color: '#c9c9c4', normalMap: fn, normalScale: new T.Vector2(.24, .24), roughness: .27 }); add('oxide', { map: tex(oxideURL, 8, 8), roughness: .3 });
  add('stone', { map: stone, color: '#6f7070', roughness: .5 }); add('granite', { color: '#1b1c1d', roughness: .28 }); add('plinth', { color: '#7d7e7c', roughness: .8 });
  add('wash', { color: '#c9cbc8', roughness: .35 }); add('steel', { color: '#c8cacb', roughness: .28, metalness: .9 }); add('alu', { color: '#d3d8db', roughness: .42, metalness: .3 }); add('iron', { color: '#1c1c1d', roughness: .5, metalness: .4 }); add('brass', { color: '#b98d45', roughness: .35, metalness: .75 });
  add('lamp', { color: '#fff', emissive: '#fff4dc', emissiveIntensity: .9 });
  add('glass', { color: '#cfe0e2', roughness: .04, metalness: 0, transparent: true, opacity: .2, depthWrite: false }); add('skyglass', { color: '#8fb9c9', roughness: .06, metalness: 0, transparent: true, opacity: .5, depthWrite: false }); add('milk', { color: '#eef2f1', roughness: .5, transparent: true, opacity: .93 });
  const SHINY = ['dark', 'oxide', 'granite', 'stone', 'wash', 'teak', 'steel', 'alu', 'brass', 'glass', 'skyglass', 'frame', 'iron'];

  /* the stored light replaces the flat sky light of the scene; sun and shadows stay live */
  const bake = sh => { Object.assign(sh.uniforms, { uDay: LIGHT.day, uNight: LIGHT.night, uMoved: LIGHT.moved });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 bake; attribute vec4 night; attribute float shade; varying vec3 vLamp; varying float vSun; varying vec3 vBake; varying float vShade;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vBake = bake.rgb * bake.rgb * 2.; vLamp = night.rgb * night.rgb * 2.; vSun = bake.a; vShade = shade;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uDay; uniform float uNight; uniform float uMoved; varying vec3 vLamp; varying float vSun; varying vec3 vBake; varying float vShade;').replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb *= vShade;')
      .replace('#include <lights_fragment_begin>', T.ShaderChunk.lights_fragment_begin.replace(/vec3 irradiance = getAmbientLightIrradiance\([^;]*;/, 'vec3 irradiance = vBake * uDay + vLamp * uNight;').replace(/irradiance \+= getHemisphereLightIrradiance\([^;]*;/, '').replace('getDirectionalLightInfo( directionalLight, directLight );', 'getDirectionalLightInfo( directionalLight, directLight ); directLight.color *= mix(smoothstep(0., .6, vSun), 1., uMoved);'))
      .replace('#include <lights_fragment_maps>', T.ShaderChunk.lights_fragment_maps.replace('irradiance += getIBLIrradiance( geometryNormal );', '').replace('radiance += iblRadiance;', 'radiance += iblRadiance * smoothstep(0., .3, max(vBake.g * uDay.g, vLamp.g * uNight));')); };
  for (const m of Object.values(M)) { m.onBeforeCompile = bake; m.customProgramCacheKey = () => 'house'; }

  /* the house in one of its two forms (see plan in house.js): as it is now, and with a first floor. Each has its own stored light */
  const make = (wide, light, lamps) => { const here = new T.Group(), above = new T.Group(); parent.add(here); roof.add(above); const { H, sets } = houseMeshes(T, false, wide), doors = H.doors.map(d => { const g = new T.Group(); g.position.set(...d.pivot); (d.roof ? above : here).add(g); return { ...d, g, now: 0, sign: d.side * (d.alongX ? -d.turn : d.turn) }; }); let at = 0;
  for (const s of sets) { const n = s.pos.length / 3, [name, door] = s.key.split('@'), top = name.endsWith('^'), mat = M[name.replace('^', '')], g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(s.pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(s.nrm, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(s.uv, 2)); g.setAttribute('shade', new T.Float32BufferAttribute(s.shade, 1));
    g.setAttribute('bake', new T.BufferAttribute(light.slice(at * 4, (at + n) * 4), 4, true)); g.setAttribute('night', new T.BufferAttribute(lamps.slice(at * 4, (at + n) * 4), 4, true)); at += n; g.setIndex(s.idx); const m = new T.Mesh(g, mat); m.receiveShadow = true; m.castShadow = !['glass', 'skyglass', 'milk', 'lamp', 'brass'].includes(name.replace('^', '')) && !mat.transparent; m.raycast = () => {};
    if (mat.transparent) m.renderOrder = 2; if (door) { g.translate(...doors[door].pivot.map(x => -x)); doors[door].g.add(m); } else (top ? above : here).add(m); }
  if (at * 4 !== light.length) console.error('stored light does not fit the house: run bake.mjs again', at * 4, light.length);

  /* how light it is at a place in the house, from the stored light on the floors: 1 = open air */
  const cells = new Map(), key = (x, y, z) => Math.round(x / 2) + ',' + Math.round(y / 3) + ',' + Math.round(z / 2); { let a = 0; for (const s of sets) { const n = s.pos.length / 3; if (/^(dark|oxide|stone|wash|granite)\^?$/.test(s.key)) for (let i = 0; i < n; i++) if (s.nrm[i * 3 + 1] > .9) { const j = (a + i) * 4, l = [0, 1, 2].reduce((t, k) => t + 2 * (light[j + k] / 255) ** 2 / 3, 0), q = key(s.pos[i * 3], s.pos[i * 3 + 1], s.pos[i * 3 + 2]), c = cells.get(q) || [0, 0]; c[0] += l; c[1]++; cells.set(q, c); } a += n; } }
  const probe = (x, y, z) => { if (!parent.visible) return 1; let l = 0, n = 0; for (const dx of [-1.4, 0, 1.4]) for (const dz of [-1.4, 0, 1.4]) { const c = cells.get(key(x + dx, y, z + dz)); if (c) { l += c[0]; n += c[1]; } } return n ? Math.min(1, l / n / 1.28) : 1; };
  return { H, doors, probe, here, ...plan(wide), on: () => here.visible, show: v => { here.visible = above.visible = v; } }; };
  const all = [make(1, lightOne, nightOne), make(2, lightTwo, nightTwo)], rooms = { all, now: all[0], upper: false, M, SHINY, probe: (...p) => rooms.now.probe(...p), pick: upper => { rooms.upper = upper; rooms.now = all[+upper]; all.forEach((h, i) => h.show(i === +upper)); } }; rooms.pick(false); return rooms;
}
