/* The person seen from behind: a 5 ft 8 in man who stands, walks, runs and jumps. Where he is comes from walk.js; this file only shows him.
   The model is Remy with four movements from mixamo.com, packed small. Its file may not be handed out on its own, so it is not in the public code. */
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'; import data from './tex/person.glb';

const TALL = 5 + 8 / 12, MODEL = 368, UNIT = TALL / MODEL;                          // height in feet, and in the units of the model (standing relaxed, hair included)
const STRIDE = { walk: 339.96 * UNIT, run: 655.42 * UNIT };                          // feet of ground covered by one left-right pair of steps
const AIR = [.5, 1.1], LAND = 1.55;                                                  // seconds of the jump clip: feet off the ground, back on it, upright again
export const GAIT = [7, 20];                                                         // feet per second, walking and running: brisk, but the steps still look right

import { LIGHT } from './daytime.js';
export function makePerson({ T, scene, shadow, probe, ready }) {
  const body = new T.Group(); body.visible = false; scene.add(body);
  const glow = { value: 1 }; let mix = null, act = {}, phase = 0, run = 0, go = 0, air = 0, jump = 0, dir = 0, tilt = 0, seen = 1;
  /* soft dark patch under the feet, so he stands on the ground and does not float */
  const c = document.createElement('canvas'); c.width = c.height = 64; { const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, 'rgba(0,0,0,.62)'); g.addColorStop(.45, 'rgba(0,0,0,.3)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); }
  const patch = new T.Mesh(new T.PlaneGeometry(2.5, 2.5), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, fog: false })); patch.rotation.x = -Math.PI / 2; patch.renderOrder = 1; patch.visible = false; scene.add(patch);
  new GLTFLoader().parse(data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength), '', g => {
    const m = g.scene; m.scale.multiplyScalar(UNIT); body.add(m); mix = new T.AnimationMixer(m);
    m.traverse(o => { if (!o.isMesh) return; o.frustumCulled = false; o.castShadow = shadow; o.receiveShadow = true; o.raycast = () => {}; const q = o.material; q.roughness = o.material.name === 'Shoes' ? .6 : .88; q.metalness = 0; if (q.map) q.map.anisotropy = 4; q.shadowSide = T.FrontSide;
      if (q.name === 'Hair') { q.alphaTest = .45; q.transparent = false; q.side = T.DoubleSide; }
      q.onBeforeCompile = s => { s.uniforms.glow = glow; s.uniforms.fill = LIGHT.fill; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float glow; uniform vec3 fill;').replace('#include <lights_fragment_begin>', T.ShaderChunk.lights_fragment_begin.replace(/(irradiance \+= getHemisphereLightIrradiance\([^;]*);/, '$1 * glow + fill;')); }; q.customProgramCacheKey = () => 'person'; });
    for (const a of g.animations) { const x = act[a.name] = mix.clipAction(a); x.play(); x.paused = true; x.setEffectiveWeight(a.name === 'idle' ? 1 : 0); } mix.update(0); ready();
  }, e => console.error('person did not load', e));

  const near = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b)), soft = t => t * t * (3 - 2 * t), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  return {
    body, get loaded() { return !!mix; }, face(a) { dir = a; go = run = air = 0; jump = 0; phase = 0; },
    show(on) { body.visible = on && !!mix; patch.visible = on && !!mix; },
    /* one moment: x, y, z = where the feet are, under = height of the ground below, vx, vz = real speed over the ground, flying = in the air (0..1 = how far through the jump) */
    move(dt, { x, y, z, under, vx, vz, flying }) {
      const v = Math.hypot(vx, vz), ease = k => 1 - Math.exp(-k * dt);
      if (v > .6) { const turn = near(Math.atan2(vx, vz), dir), step = turn * ease(11); dir += step; tilt += (clamp(dt ? -step / dt * .035 : 0, -.12, .12) * clamp(v / GAIT[1], 0, 1) - tilt) * ease(8); } else tilt += (0 - tilt) * ease(8);
      go += (clamp(v / 2.4, 0, 1) - go) * ease(12); run += (soft(clamp((v - GAIT[0] - 1) / (GAIT[1] - GAIT[0] - 5), 0, 1)) - run) * ease(9);
      phase = (phase + v * dt / (STRIDE.walk + (STRIDE.run - STRIDE.walk) * run)) % 1;
      if (flying !== null) { jump = AIR[0] + (AIR[1] - AIR[0]) * clamp(flying, 0, 1); air += (1 - air) * ease(18); } else if (air > 0) { jump = Math.min(LAND, jump + dt * 1.3); if (jump >= LAND || v > 3) air = Math.max(0, air - dt * (v > 3 ? 7 : 5)); }
      if (mix) { const ground = 1 - air, w = { idle: ground * (1 - go), walk: ground * go * (1 - run), run: ground * go * run, jump: air };
        for (const k in w) if (act[k]) { const a = act[k], L = a.getClip().duration; a.setEffectiveWeight(w[k]); a.time = k === 'idle' ? (a.time + dt) % L : k === 'jump' ? jump : ((phase + (k === 'run' ? .08 : 0)) % 1) * L; } mix.update(0); }
      body.position.set(x, y, z); body.rotation.set(0, dir, 0); body.rotateZ(tilt); patch.position.set(x, under + .035, z); const lift = Math.max(0, y - under); patch.material.opacity = clamp(1 - lift / 3.2, .15, 1); patch.scale.setScalar(1 + lift * .12);
      const want = probe(x, y, z); seen += (want - seen) * (dt ? ease(5) : 1); glow.value = seen;
      return { busy: v > .05 || air > 0 || go > .01, v };
    }
  };
}
