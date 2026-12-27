/* Things that make the page quick without changing how it looks. */

/* 1. Many small still pieces -> one piece per kind of material. Colours move into the corners, so pieces that only differ in colour join too.
      The big groups (shed, Monu's house ...) stay separate, so they can still be switched on and off. */
export function join(T, roots) {
  const tex = t => t ? [t.source.uuid, t.repeat.x, t.repeat.y, t.offset.x, t.offset.y, t.rotation, t.wrapS, t.wrapT, t.channel, t.flipY].join() : '', plain = T.Material.prototype.onBeforeCompile;
  const near = v => Math.round(v * 10) / 10;      // a roughness of .87 or .9 looks the same
  let before = 0, after = 0; const inv = new T.Matrix4(), rel = new T.Matrix4(), nm = new T.Matrix3(), v = new T.Vector3();
  for (const root of roots) {
    root.updateMatrixWorld(true); inv.copy(root.matrixWorld).invert(); const groups = new Map(), gone = [], made = [];
    const visit = o => { if (o !== root && !o.visible) { if (o.isMesh && !o.children.length) gone.push(o); return; }      // the invisible blocks were only needed for walking
      if (o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && o.geometry.attributes.normal && !Object.keys(o.geometry.morphAttributes).length) {
        const g = o.geometry, total = g.index ? g.index.count : g.attributes.position.count, parts = Array.isArray(o.material) ? g.groups.map(q => [o.material[q.materialIndex], q.start, Math.min(q.count, total - q.start)]) : [[o.material, 0, total]];      // a box can have another material on every side
        if (parts.every(([m]) => m && !m.transparent && !m.wireframe)) { for (const [m, from, n] of parts) {
          const own = m.type !== 'MeshStandardMaterial' || m.onBeforeCompile !== plain || m.emissive.getHex() || m.vertexColors || m.roughnessMap || m.metalnessMap || m.aoMap || m.emissiveMap || m.envMap || m.alphaMap;
          const k = [own ? m.uuid : [tex(m.map), tex(m.normalMap), tex(m.bumpMap), m.bumpScale, m.normalScale.x, m.normalScale.y, near(m.roughness), near(m.metalness), m.side, m.shadowSide, m.alphaTest, m.flatShading, m.polygonOffset, m.polygonOffsetFactor, m.polygonOffsetUnits, m.fog, m.depthWrite].join('|'), o.castShadow, o.receiveShadow, o.renderOrder].join('~');
          if (!groups.has(k)) groups.set(k, { own, m0: m, one: o, list: [] }); groups.get(k).list.push({ o, m, from, n }); } before += parts.length; gone.push(o); } }
      for (const c of o.children) visit(c); };
    visit(root);
    for (const { own, m0, one, list } of groups.values()) { after++;
      let ni = 0; for (const q of list) ni += q.n; const uv = list.some(q => q.o.geometry.attributes.uv), P = new Float32Array(ni * 3), N = new Float32Array(ni * 3), U = uv && new Float32Array(ni * 2), C = (!own || m0.vertexColors) && new Float32Array(ni * 3), I = new Uint32Array(ni); let a = 0, b = 0;
      for (const { o, m, from, n: count } of list) { const g = o.geometry, p = g.attributes.position, n = g.attributes.normal, t = g.attributes.uv, c = g.attributes.color, q = m.color, used = new Map(); rel.multiplyMatrices(inv, o.matrixWorld); nm.getNormalMatrix(rel); const flip = rel.determinant() < 0;
        const at = e => { const i = g.index ? g.index.getX(e) : e; let k = used.get(i); if (k !== undefined) return k; k = a++; used.set(i, k);
          v.fromBufferAttribute(p, i).applyMatrix4(rel).toArray(P, k * 3); v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize().toArray(N, k * 3); if (t) { U[k * 2] = t.getX(i); U[k * 2 + 1] = t.getY(i); }
          if (C) { C[k * 3] = own ? c.getX(i) : q.r; C[k * 3 + 1] = own ? c.getY(i) : q.g; C[k * 3 + 2] = own ? c.getZ(i) : q.b; } return k; };
        for (let i = from; i < from + count; i += 3) { I[b++] = at(i); I[b++] = at(i + (flip ? 2 : 1)); I[b++] = at(i + (flip ? 1 : 2)); } }
      const g = new T.BufferGeometry(), put = (name, A, k) => A && g.setAttribute(name, new T.BufferAttribute(A.slice(0, a * k), k)); put('position', P, 3); put('normal', N, 3); put('uv', U, 2); put('color', C, 3); g.setIndex(new T.BufferAttribute(I, 1));
      let mat = m0; if (!own) { mat = m0.clone(); mat.color.set('#fff'); mat.vertexColors = true; }
      const big = new T.Mesh(g, mat); big.castShadow = one.castShadow; big.receiveShadow = one.receiveShadow; big.renderOrder = one.renderOrder; big.raycast = () => {}; big.isJoined = 1; made.push(big); }
    for (const o of gone) for (const c of [...o.children]) if (!gone.includes(c)) root.attach(c);
    for (const big of made) root.add(big);
    for (const o of gone) o.removeFromParent();
  }
  return { before, after };
}

/* 2. Plants in squares, so the squares outside the picture are skipped */
export const squares = (list, size) => { const m = new Map(); for (const p of list) { const k = Math.floor(p[0] / size) + ',' + Math.floor(p[2] / size); m.has(k) ? m.get(k).push(p) : m.set(k, [p]); } return [...m.values()]; };

/* 3. Shadows: the big shadow picture holds everything that stands still and is only drawn again when something there changes. The person has a tiny
      shadow picture of his own, seen from the same sun, that follows him; every material looks at both. */
export function twoShadows({ T, renderer, light, body }) {
  const N = 192, WIDE = 13, depth = new T.DepthTexture(N, N, T.UnsignedIntType); depth.format = T.DepthFormat; depth.minFilter = depth.magFilter = T.NearestFilter; depth.clone = () => depth;      // one for all materials
  const map = new T.WebGLRenderTarget(N, N, { depthTexture: depth, generateMipmaps: false }), at = { x: 0, y: 0, z: 0, w: 0 }, alone = new T.Scene(), c = new T.Vector3(), eye = new T.OrthographicCamera(); renderer.initRenderTarget(map);
  alone.matrixWorldAutoUpdate = false; alone.children.push(body); alone.overrideMaterial = new T.MeshBasicMaterial({ colorWrite: false });
  for (const m of [T.ShaderLib.standard, T.ShaderLib.physical]) Object.assign(m.uniforms, { uMan: { value: depth }, uManAt: { value: at } });
  T.ShaderChunk.lights_physical_pars_fragment += `
#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
uniform highp sampler2D uMan; uniform vec4 uManAt;
float manShade(vec4 c) { if (uManAt.z == 0.) return 1.; vec2 p = (c.xy / c.w - uManAt.xy) * uManAt.zw + .5; if (p.x < .01 || p.y < .01 || p.x > .99 || p.y > .99) return 1.;
  float z = c.z / c.w - .0004, lit = 0.; for (int i = 0; i < 9; i++) lit += step(z, texture2D(uMan, p + (vec2(float(i % 3), float(i / 3)) - 1.) * ${(0.9 / N).toFixed(5)}).r); return lit / 9.; }
#endif
`;
  const L = T.ShaderChunk.lights_fragment_begin, want = /(directLight\.color \*= \( directLight\.visible && receiveShadow \) \? )(getShadow\( directionalShadowMap\[ i \][^;]*?vDirectionalShadowCoord\[ i \] \))( : 1\.0;)/; if (!want.test(L)) throw new Error('the shadow code of three.js has changed');
  T.ShaderChunk.lights_fragment_begin = L.replace(want, '$1$2 * manShade( vDirectionalShadowCoord[ i ] )$3');
  return (still, person) => { renderer.shadowMap.needsUpdate = still; if (!person || !body.visible) { at.z = 0; return; }
    const cam = light.shadow.camera; light.shadow.updateMatrices(light); c.copy(body.position); c.y += 3; c.project(cam); if (Math.abs(c.x) > .97 || Math.abs(c.y) > .97) { at.z = 0; return; }
    const w = cam.right - cam.left, h = cam.top - cam.bottom, x = cam.left + (c.x + 1) / 2 * w, y = cam.bottom + (c.y + 1) / 2 * h; Object.assign(eye, { left: x - WIDE / 2, right: x + WIDE / 2, bottom: y - WIDE / 2, top: y + WIDE / 2, near: cam.near, far: cam.far }); eye.updateProjectionMatrix(); eye.matrixAutoUpdate = eye.matrixWorldAutoUpdate = false; eye.matrixWorld.copy(cam.matrixWorld); eye.matrixWorldInverse.copy(cam.matrixWorldInverse);
    body.updateMatrixWorld(true); at.z = 0; const t = renderer.getRenderTarget(); renderer.setRenderTarget(map); renderer.clear(); renderer.render(alone, eye); renderer.setRenderTarget(t); at.x = (c.x + 1) / 2; at.y = (c.y + 1) / 2; at.z = w / WIDE; at.w = h / WIDE; };
}

/* 4. Sharpness follows the speed of the device: if moving pictures come too slowly, they are drawn a little coarser; as soon as nothing moves, one sharp picture is drawn */
export function sharpness({ renderer, full, redraw }) {
  let scale = 1, now = 1, mean = 16, n = 0, timer = 0; const put = s => { if (s === now) return; now = s; renderer.setPixelRatio(full() * s); };
  return { moving(gap) { clearTimeout(timer); if (gap < 150) { mean += (gap - mean) * .12; if (++n > 14 && mean > 23 && scale > .55) { scale = Math.max(.55, scale * .82); n = 0; mean = 17; } } put(scale); if (scale < 1) timer = setTimeout(() => { n = 0; put(1); redraw(); }, 160); }, still() { clearTimeout(timer); put(1); }, get scale() { return now; }, reset() { now = 1; } };
}
