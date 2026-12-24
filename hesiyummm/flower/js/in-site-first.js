// in-site-first.js
// Only for the flower inside the homepage: drawing stops while nobody can see it.
'use strict';
const drawing = { on: false, waiting: null, next: window.requestAnimationFrame.bind(window) };
window.requestAnimationFrame = f => { if (drawing.on) return drawing.next(f); drawing.waiting = f; return 0; };
function setDrawing(on) {
  drawing.on = on;
  if (on && drawing.waiting) { const f = drawing.waiting; drawing.waiting = null; drawing.next(f); }
}
