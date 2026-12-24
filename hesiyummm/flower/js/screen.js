// screen.js
// The size of the picture: whole window, or a 9:16 reel.
'use strict';

// ───────────── the picture size ─────────────
// wide = whole window; strip = 9:16 reel with black above and below, like the video; tall = 9:16 reel, camera fills it
const SHAPES = ['wide', 'strip', 'tall'];
let shape = 'wide', W = 1280, H = 720, offY = 0, quality = 1, recording = null, counting = false;
function resize() {
  const ww = innerWidth, wh = innerHeight; let cw = ww, ch = wh, CW, CH;
  if (shape === 'wide') {
    const k = Math.min(Math.min(devicePixelRatio || 1, 1.5), 1920 / Math.max(ww, wh)) * quality;
    CW = W = Math.max(8, Math.round(ww * k)); CH = H = Math.max(8, Math.round(wh * k)); offY = 0;
  } else {
    ch = Math.min(wh, ww * 16 / 9); cw = ch * 9 / 16; CW = 1080; CH = 1920;
    W = 1080; H = shape === 'strip' ? 608 : 1920; offY = (CH - H) / 2;
  }
  canvas.style.width = cw + 'px'; canvas.style.height = ch + 'px';
  if (canvas.width !== CW || canvas.height !== CH) { canvas.width = CW; canvas.height = CH; }
}
addEventListener('resize', resize); resize();
const unit = () => Math.min(H, W * .84);
