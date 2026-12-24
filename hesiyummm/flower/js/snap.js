// snap.js
// Finds a finger snap, changes the lights and throws the petals.
'use strict';

// ───────────── the snap ─────────────
// thumb tip and middle finger tip touch, then come apart fast. In a real snap the middle finger lands on the palm.
// a middle finger that is only folded in (as when you point) stays near the wrist and does not count.
let look = 'normal', lookBefore = 'normal', lookAge = 9, spot = [.5, .5], snapWait = 0;
const LOOKS = ['normal', 'lights off', 'line drawing', 'black water'], flying = [];
function watchSnap(now) {                 // now = seconds; looks at every new camera picture
  for (const h of hands) {
    const p = h.raw; if (!p) continue;
    const size = palm(p), mid = dist(p[4], p[12]) / size, index = dist(p[4], p[8]) / size;
    const high = dist(p[12], p[0]) / size, gone = now - h.touch;
    if (mid < .3 * MY.snapEasy && index > mid + .1 && high > .75) {
      if (gone > .3) h.touchFrom = now;
      h.touch = now; h.high = high;
    } else if (h.touch && gone < .25 * MY.snapEasy && ((mid > .62 / MY.snapEasy && high < h.high - .25) || mid > .9 / MY.snapEasy)) {
      if (now > snapWait) { h.held = now + .35; snapWait = now + .8; nextLook((p[4].x + p[12].x) / 2, (p[4].y + p[12].y) / 2); }
      h.touch = 0;
    }
    // while the fingers get ready and snap, the flowers stay as they are
    h.still = MY.snap && ((h.touch && now - h.touch < .15 && now - h.touchFrom < .9) || now < h.held);
  }
}
function nextLook(x = .5, y = .45) {      // x, y: 0..1 of the camera picture
  const list = MY.snapLooks.filter(l => LOOKS.includes(l)), [px, py] = toScreen({ x, y });
  spot = [clamp(px / W), clamp(py / H)]; lookBefore = look; lookAge = 0;
  if (list.length) look = list[(list.indexOf(look) + 1) % list.length];
  const U = unit(), pink = mixColor(red, [1, .55, .65], .35);
  for (let i = 0; i < MY.snapPetals; i++) {
    const a = Math.random() * 6.283, v = U * (.12 + Math.random() * .5);
    flying.push({ x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v - U * .12, size: U * (.018 + Math.random() * .022), turn: a, spin: (Math.random() - .5) * 5, life: 2.6 + Math.random() * 2.4, col: Math.random() < .3 ? pink : red, seed: a });
  }
  for (let i = 0; i < 26; i++) {
    const a = Math.random() * 6.283, v = U * (.1 + Math.random() * .9);
    flying.push({ x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v, size: -U * (.005 + Math.random() * .008), turn: 0, spin: 0, life: .5 + Math.random() * 1.1, col: [1, .62, .36], seed: a });
  }
  if (flying.length > 500) flying.splice(0, flying.length - 500);
}
const mixColor = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
function flyBits(dt) {
  const U = unit(); bits.n = 0;
  for (let i = flying.length - 1; i >= 0; i--) {
    const f = flying[i], petal = f.size > 0; f.life -= dt; if (f.life <= 0) { flying.splice(i, 1); continue; }
    const k = Math.exp(-dt * (petal ? 2.6 : 3.4)); f.vx *= k; f.vy = f.vy * k + (petal ? U * .24 * dt : 0);
    f.x += (f.vx + (petal ? Math.sin(time * 3 + f.seed * 5) * U * .06 : 0)) * dt; f.y += f.vy * dt; f.turn += f.spin * dt; f.spin *= Math.exp(-dt * .7);
    bits.put(f.x, f.y, f.size * (petal ? 1 : 1.6), f.turn, ...f.col, clamp(f.life * (petal ? 1.6 : 2.5)));
  }
}
