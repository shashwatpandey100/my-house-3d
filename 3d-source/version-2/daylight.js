/* How much daylight each room gets, worked out beforehand (light-table.mjs) for the sizes below; sizes in between are averages.
   Nothing is averaged between 1.5 and 2 ft beside Monu: from there on the rooms beside Monu have windows as well. */
export const LS = [4, 6, 8, 12], RS = [0, 1.5, 2, 3, 4, 7, 10], ROOMS = ['hall', 'kitchen', 'bedroom 1', 'bedroom 2', 'washroom 2'];
const spot = (A, v) => { if (A.includes(v)) return [v, v, 0]; const b = A.findIndex(q => q > v); return [A[b - 1], A[b], (v - A[b - 1]) / (A[b] - A[b - 1])]; };
export const daylight = (TABLE, { L, R, B, C }) => { const [a, b, s] = spot(LS, L), [c, d, t] = spot(RS, R), v = (l, r) => TABLE[`${l}_${r}_${B}_${C}`], q = [v(a, c), v(b, c), v(a, d), v(b, d)]; if (q.some(x => !x)) return null;
  return Object.fromEntries(ROOMS.map((n, k) => [n, (q[0][k] * (1 - s) + q[1][k] * s) * (1 - t) + (q[2][k] * (1 - s) + q[3][k] * s) * t])); };
