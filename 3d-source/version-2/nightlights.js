/* Version 2: where the lamps in the ground and the light strips under the edges go: round the front garden only, nothing behind the front of the house. */
import { G, CE, PORCH, plan, pillarsAt } from './house.js';

export function nightLights(cfg, parent) {
  const spots = [], strips = [], low = G + .1;
  for (let z = 5; z <= 30; z += 6.2) spots.push([2.95, low, z, 0, 1], [36.05, low, z, 0, 1]);      // both sides: at the foot of the bamboo, shining up into it
  for (const x of [16, 22.2, 28.4, 34.6]) spots.push([x, low, 2.7, 0, 1]);                          // and along the front, by the road
  for (const z of [34.6, 40.6]) spots.push([1.3, low, z], [37.75, .14, z]);                         // on along the two walls up to the house
  const { X0, X1 } = plan(cfg);
  for (const [i, x] of pillarsAt(cfg).entries()) spots.push([x + .55, i === 1 || i === 2 ? 1.05 : .24, PORCH - .5, 0, 0, 1]);      // in front of the round pillars, dimmed: white paint glares
  strips.push([X0 - .1, CE - .15, PORCH - .68, X1 + .15, PORCH - .62]);                          // under the edge of the verandah roof
  return { spots, strips, parent, span: [[4, .2, PORCH - .5], [39, .2, PORCH - .5]] };      // span: how far the pillar lamps can move
}
