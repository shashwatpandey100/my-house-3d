/* Works out the light of the house in the sizes the page starts with, with the fast program bake.c, and stores it.
   node bake.mjs [rays] [passes] [night] */
import * as T from 'three'; import fs from 'fs'; import { execFileSync } from 'child_process'; import { bakeData, pack } from './bakedata.js'; import { START } from './house.js';
const night = process.argv.includes('night') ? 'night' : '', rays = +(process.argv[2] || 512), passes = +(process.argv[3] || 5), D = bakeData(T, START);
if (D.H.tris.length) throw new Error('slopes are not handled');
const buf = [], f = x => buf.push(Buffer.from(Float32Array.from(x).buffer)), i = x => buf.push(Buffer.from(Int32Array.from(x).buffer)), NB = D.boxes.length / 9, lit = night ? 0 : 1;      // at night only the lamps
i([NB, 0, D.grids.length / 5, D.NV, D.lines.length, rays, passes, D.lamps.length / 3]);
f([...D.sun, ...D.sunColor.map(x => x * lit), ...D.sky.map(x => x * lit), ...D.ground.map(x => x * lit)]);
for (let b = 0; b < NB; b++) { f(D.boxes.subarray(b * 9, b * 9 + 9)); i(D.faces.subarray(b * 6, b * 6 + 6)); }
f(D.lamps); f(D.lampColor); i(D.grids); f(D.lines); f(D.P); f(D.N);
const io = [`bake${night}.in`, `bake${night}.out`]; fs.writeFileSync(io[0], Buffer.concat(buf)); execFileSync('./bake', io, { stdio: 'inherit' });
const E = new Float32Array(fs.readFileSync(io[1]).buffer.slice(0)), out = pack(E, E.subarray(D.NV * 3), D.n);
fs.writeFileSync(`tex/${night || 'light'}.bin`, out); console.log('stored', out.length, 'bytes');
