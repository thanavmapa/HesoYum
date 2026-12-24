// plant.js
// Builds the plant: stem, branches and flowers. Every plant is different.
'use strict';

// ───────────── the plant ─────────────
// every time the plant goes back to zero, a new one with a different shape is made
let plan = null, wantNew = true;
function newPlan(seed = Math.random() * 1e6) {
  let n = seed | 0;
  const r = (a = 0, b = 1) => { n = (n + 0x6D2B79F5) | 0; let x = Math.imul(n ^ n >>> 15, 1 | n); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return a + ((x ^ x >>> 14) >>> 0) / 4294967296 * (b - a); };
  const N = MY.branches, F = MY.flowersPerBranch, lean = r(-.12, .12);
  plan = { x: r(-.05, .05), branches: Array.from({ length: N }, (_, i) => {
    const f = N > 1 ? i / (N - 1) * 2 - 1 : 0, way = Math.abs(f) < .2 ? (r() < .5 ? -1 : 1) : Math.sign(f), mid = Math.abs(f) < .2;
    const angles = mid ? [lean + r(-.16, .16), lean + way * r(-.05, .22), way * r(.5, 1.2)] : [f * r(.5, .68) + lean, f * r(.72, 1.05), f * r(1.2, 1.55)];
    const lens = mid ? [r(.22, .28), r(.14, .19), r(.04, .07)] : [r(.24, .3), r(.17, .22), r(.08, .13)];
    const turn = r(0, 6.28);
    return { angles, lens, deep: (i % 2 ? -1 : 1) * r(.3, .5), late: r(0, .1), sway: r(0, 6), flowers: Array.from({ length: F }, (_, j) => {
      const around = turn + j / F * 6.283 + r(-.3, .3), wide = r(.75, 1.2);
      // look outward in a ring around the branch tip, always a little towards the camera
      return { dx: Math.cos(around) * wide, dy: Math.sin(around) * wide * .8 - .3, dz: j === 0 ? r(1.1, 1.7) : r(.05, .6), size: r(.84, 1.12), late: r(0, .1), stalk: r(.05, .08), seed: r(0, 40) };
    }) };
  }) };
}
function strip(pts, width) {                     // pts: [x, y, z, light]; a flat green band with neat corners
  let L = null;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(i - 1, 0)], b = pts[Math.min(i + 1, pts.length - 1)], p = pts[i];
    const u = [p[0] - a[0], p[1] - a[1]], v = [b[0] - p[0], b[1] - p[1]], lu = Math.hypot(...u) || 1, lv = Math.hypot(...v) || 1;
    let nx = -(u[1] / lu + v[1] / lv), ny = u[0] / lu + v[0] / lv; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
    const w = width(i / (pts.length - 1)) * (i && i < pts.length - 1 ? Math.min(2 / l, 1.5) : 1);
    const now = [[p[0] + nx * w, p[1] + ny * w, p[2], -1, p[3]], [p[0] - nx * w, p[1] - ny * w, p[2], 1, p[3]]];
    if (L) for (const q of [L[0], L[1], now[0], L[1], now[1], now[0]]) stems.put(...q);
    L = now;
  }
}
const spinY = ([x, y, z], a) => [x * Math.cos(a) + z * Math.sin(a), y, z * Math.cos(a) - x * Math.sin(a)];
const spinZ = ([x, y, z], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a), z];
const unitOf = v => { const l = Math.hypot(...v) || 1; return v.map(q => q / l); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const project = (x, y, z) => { const k = 1 / (1 - z / (H * 3.4)); return [W / 2 + (x - W / 2) * k, H / 2 + (y - H / 2) * k, z]; };
function plant(t) {
  if (grow < .015) { wantNew = true; return; }
  if (wantNew || !plan) { newPlan(); wantNew = false; faceFront(); for (const k in turn) turn[k] = 0; }
  const U = unit(), S = U * MY.plantSize, x0 = W * (.5 + plan.x), y0 = H + 4, trunk = (S * .17 + (H - U) * .22) * ease(0, .24, grow);
  const thick = Math.max(U * .0052, 1.3);
  strip([[x0, y0, 0, .92], [x0, y0 - trunk, 0, .92]], () => thick * 1.15);
  for (const b of plan.branches) {
    const total = b.lens.reduce((p, q) => p + q), g = clamp((grow - .2 - b.late) / (.86 - .2 - .1));
    if (g <= 0) continue;
    let left = total * (1 - (1 - g) * (1 - g) * .35 - (1 - g) * .65), x = x0, y = y0 - trunk, a = 0;
    const pts = [[x, y, 0, .95]];
    // branches also go a little forward or back, so the plant has depth when it swings around the stem
    const ca = Math.cos(turn.plant), sa = Math.sin(turn.plant), swing = (d, e) => [x0 + d * ca + e * sa, e * ca - d * sa];
    let tip = [x, y, 0], gone = 0;
    for (let i = 0; i < 3 && left > 0; i++) {
      a = b.angles[i] + Math.sin(t * .9 + b.sway + i) * .018 * (i + 1);
      const l = Math.min(left, b.lens[i]); left -= l; gone += l * S * b.deep; x += Math.sin(a) * l * S; y -= Math.cos(a) * l * S; const [px, pz] = swing(x - x0, gone); tip = [px, y, pz]; pts.push([...project(px, y, pz), 1]);
    }
    strip(pts, v => thick * (1 - v * .3));
    for (const f of b.flowers) {
      const born = ease(.8 + f.late, .9 + f.late * .9, grow); if (born <= .005) continue;
      const bob = Math.sin(t * 1.05 + f.seed) * .05, spin = v => spinY(spinZ(spinY(v, turn.twist), turn.roll), turn.plant);
      const Z0 = unitOf([f.dx + bob, f.dy, f.dz]), still = Math.abs(f.dy) / Math.hypot(f.dx, f.dy, f.dz) < .9;
      const X0 = unitOf(cross(Z0, still ? [0, 1, 0] : [1, 0, 0])), d = spin(Z0), X = spin(X0), Y = cross(d, X);
      const st = f.stalk * U * born, base = tip.map((q, i) => q + d[i] * st), z = U * .195 * MY.flowerSize * f.size * born;
      const point = a => X.map((q, i) => q * Math.cos(a) + Y[i] * Math.sin(a));            // the way one petal points
      strip([[...project(...tip), 1.05], [...project(...base), 1.15]], () => thick * .75);
      const open = clamp(bloom * 1.12 - f.late * 1.2) * (.98 + .02 * Math.sin(t * 1.4 + f.seed));
      for (let i = 0; i < 6; i++) petals.put(...base, z, ...d, open, ...point(i * 1.0472 + f.seed + Math.sin(f.seed * 3 + i * 2) * .1), f.seed + i * 1.37);
      if (open > .36) for (let i = 0; i < 7; i++) threads.put(...base, z, ...d, open, ...point(i * .8976 + f.seed * 2), f.seed + i * 2.11);
    }
  }
}
