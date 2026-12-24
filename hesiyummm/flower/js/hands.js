// hands.js
// Turns the points of your two hands into numbers: grow, bloom and turn.
'use strict';

// ───────────── hands ─────────────
// two places: 0 is the hand on the left of the screen, 1 the one on the right. Points are 0..1 of the camera picture.
const hands = [0, 1].map(() => ({ seen: false, lost: 9, pts: null, raw: null, fade: 0, pinch: 0, roll: null, twist: null, start: {}, touch: 0, touchFrom: 0, held: 0 }));
let swap = false, grow = 0, bloom = 0;
const growHand = () => hands[swap ? 1 : 0], bloomHand = () => hands[swap ? 0 : 1];
const aspect = () => mode === 'camera' ? (video.videoWidth || 16) / (video.videoHeight || 9) : W / H;
const dist = (a, b) => Math.hypot((a.x - b.x) * aspect(), a.y - b.y);
const palm = p => Math.max(dist(p[0], p[9]), dist(p[5], p[17]) * 1.35, .001);

// a hand seen from the side looks narrow, so then the depth of the points is used too and the plant keeps its size
function openness(p) {
  const n = palmFacing(p), k = ease(.35, .85, 1 - Math.abs(n[2])), d = (a, b) => Math.hypot(dist(a, b), (a.z - b.z) * k);
  return clamp((d(p[4], p[8]) / Math.max(d(p[0], p[9]), d(p[5], p[17]) * 1.35, .001) - .2) / (MY.fullOpen - .2));
}
function palmFacing(p) {                  // the direction the palm looks: x right, y down, z towards you
  const a = aspect(), v = q => [(q.x - p[0].x) * a, q.y - p[0].y, q.z - p[0].z], [x, y, z] = v(p[5]), [X, Y, Z] = v(p[17]);
  const n = [y * Z - z * Y, z * X - x * Z, x * Y - y * X], l = Math.hypot(...n) || 1; return n.map(q => q / l);
}
// the angles of a hand: roll = like a clock hand, twist = like a door handle or key.
// they are counted from how you held the hand when the plant began, so small mistakes of the tracker never add up
const turned = (now, before) => { const d = now - before; return Math.atan2(Math.sin(d), Math.cos(d)); };
let turning = true;
const want = { roll: 0, twist: 0, plant: 0 }, turn = { roll: 0, twist: 0, plant: 0 };
function readTurn(h) {
  const p = h.pts, a = aspect(), n = palmFacing(p), dx = (p[9].x - p[0].x) * a, dy = p[9].y - p[0].y;
  // when the fingers point straight at the camera, or the palm looks up or down, the angle means nothing: skip it
  const roll = Math.hypot(dx, dy) > dist(p[5], p[17]) * .5 ? Math.atan2(dy, dx) : null, twist = Math.hypot(n[0], n[2]) > .4 ? Math.atan2(n[0], n[2]) : null;
  for (const [k, v] of [['roll', roll], ['twist', twist]]) {
    if (v !== null) { h[k] = h[k] === null ? v : h[k] + turned(v, h[k]); h.start[k] ??= h[k]; }
  }
  return { roll: h.roll === null ? 0 : h.roll - h.start.roll, twist: h.twist === null ? 0 : h.twist - h.start.twist };
}
function faceFront() { for (const h of hands) { h.roll = h.twist = null; h.start = {}; } for (const k in want) want[k] = 0; }

function giveHands(list) {
  if (list.length > 1 && dist(list[0][9], list[1][9]) < palm(list[0]) * .5) list = [list[0]];     // one hand found twice
  const cost = (p, i) => {
    const h = hands[i], side = i === 0 ? p[9].x : 1 - p[9].x;
    return h.pts && h.lost < .8 ? dist(p[9], h.pts[9]) * .8 : side + .15;            // same hand as before, or the side it is on
  };
  const got = [null, null];
  if (list.length === 1) got[cost(list[0], 0) <= cost(list[0], 1) ? 0 : 1] = list[0];
  else if (list.length > 1) {
    const [a, b] = list;
    if (cost(a, 0) + cost(b, 1) <= cost(b, 0) + cost(a, 1)) got[0] = a, got[1] = b; else got[0] = b, got[1] = a;
  }
  got.forEach((p, i) => { hands[i].raw = p; });
}
function updateHands(dt) {
  for (const h of hands) {
    h.seen = !!h.raw;
    if (h.raw) {
      const jump = !h.pts || h.lost > .5;
      if (jump) h.pts = h.raw.map(p => ({ ...p }));
      const size = palm(h.raw);
      h.pts.forEach((p, i) => {                                // still hand: very steady. fast hand: no delay
        const q = h.raw[i], k = follow(dt, 9 + 75 * dist(p, q) / size); p.x = mix(p.x, q.x, k); p.y = mix(p.y, q.y, k); p.z = mix(p.z, q.z, k * .6);
      });
      h.lost = 0;
      h.pinch = openness(h.pts);
      const d = readTurn(h);
      if (!turning) { /* keep the plant as it is */ }
      else if (h === bloomHand()) { want.roll = d.roll * MY.turnFlowers; want.twist = d.twist * MY.turnFlowers; }
      else want.plant = (d.roll + d.twist) * MY.turnPlant;
    } else h.lost += dt;
    h.fade = mix(h.fade, h.seen || h.lost < .2 ? 1 : 0, follow(dt, 10));
  }
  for (const k in turn) turn[k] = mix(turn[k], want[k], follow(dt, 14));
  const g = growHand(), b = bloomHand();
  // a hand that is gone for a moment changes nothing; gone for longer, the flowers close and the plant goes back down
  if (g.seen && g.still) { /* snapping */ } else if (g.seen) grow = mix(grow, g.pinch, follow(dt, 9)); else if (g.lost > .45) grow = Math.max(0, grow - dt * .9);
  if (b.seen && b.still) { /* snapping */ } else if (b.seen) bloom = mix(bloom, b.pinch, follow(dt, 9)); else if (b.lost > .45) bloom = Math.max(0, bloom - dt * 1.3);
}
function toScreen(p) {                    // the camera picture is mirrored and cut to fill the screen
  const a = aspect(), k = Math.max(W / a, H);
  return [W / 2 + (p.x - .5) * a * k, H / 2 + (p.y - .5) * k];
}
function crop() { const a = aspect(), k = Math.max(W / a, H), w = W / (a * k), h = H / k; return [(1 - w) / 2, (1 - h) / 2, w, h]; }
