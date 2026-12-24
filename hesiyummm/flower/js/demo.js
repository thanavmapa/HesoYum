// demo.js
// A pretend pair of hands, for the demo without a camera.
'use strict';

// a pretend pair of hands, for the demo and the first screen
const HAND = [[0,0],[-.32,-.18],[-.55,-.42],[-.68,-.68],[-.74,-.92],[-.24,-.95],[-.3,-1.32],[-.32,-1.55],[-.33,-1.76],[0,-1],[-.01,-1.42],[0,-1.68],[0,-1.9],[.2,-.93],[.24,-1.3],[.26,-1.55],[.28,-1.74],[.38,-.8],[.47,-1.06],[.53,-1.24],[.58,-1.4]];
let demoLast = 0;
function demoHands(t) {
  const c = t % 12, a = W / H, s = .13 * unit() / H;
  const g = mode === 'intro' ? ease(0, 2, t) : ease(.6, 2.6, c) * (1 - ease(10.2, 11.4, c));
  const b = mode === 'intro' ? ease(1.6, 3.2, t) : ease(3.4, 4.8, c) * (1 - ease(9.2, 10.2, c));
  const make = (cx, cy, open, roll = 0) => HAND.map(([x, y], i) => {
    const k = (i === 4 || i === 8) ? 1 - open : (i === 3 || i === 7) ? (1 - open) * .5 : 0;
    x = mix(x, -.58, k); y = mix(y, -1.2, k); if (i === 4) x -= open * .35;
    y += 1; [x, y] = [x * Math.cos(roll) - y * Math.sin(roll), x * Math.sin(roll) + y * Math.cos(roll)]; y -= 1;
    return { x: cx + x * s / a, y: cy + y * s, z: 0 };
  });
  if (mode === 'demo') for (const s of [4.4, 6, 7.8, 10.2]) if (c >= s && c - s < t - demoLast) nextLook(.8, .5);
  demoLast = t;
  const span = Math.min(.36, .42 * unit() / W);
  giveHands([make(.5 - span + Math.sin(t * .7) * .008, .86 + Math.sin(t * .9) * .008, g), make(.5 + span * 1.05 + Math.sin(t * .8) * .008, .72 + Math.sin(t * 1.1) * .01, b, Math.sin(clamp((c - 4.4) / 4.6) * 12.566) * .8)]);
}
