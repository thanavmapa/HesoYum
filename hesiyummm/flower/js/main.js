// main.js
// Starts everything: the camera, the buttons, the keys and the recording.
'use strict';

// ───────────── starting, keys, recording ─────────────
function say(s) { if ($('msg').textContent !== s) $('msg').textContent = s; }
function fresh() { look = lookBefore = 'normal'; lookAge = 9; flying.length = 0; demoLast = 0; grow = bloom = time = 0; wantNew = true; faceFront(); for (const k in turn) turn[k] = 0; hands.forEach(h => Object.assign(h, { raw: null, pts: null, lost: 9, fade: 0 })); }
$('demo').onclick = () => { mode = 'demo'; fresh(); $('start').style.display = 'none'; $('bar').style.display = 'flex'; };
$('go').onclick = async () => {
  $('go').disabled = true; say('Asking for the camera…');
  try {
    if (!navigator.mediaDevices) throw Object.assign(new Error(), { name: 'NoSecure' });
    video.srcObject = await navigator.mediaDevices.getUserMedia({ audio: false, video: { width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30 }, facingMode: 'user' } });
    await video.play();
  } catch (e) {
    $('go').disabled = false;
    say({ NotAllowedError: 'The camera is blocked. Click the camera icon near the address bar, choose Allow, then press Start again.',
      NotFoundError: 'No camera found. Plug one in, then press Start again.',
      NotReadableError: 'Another app is using the camera. Close it, then press Start again.',
      NoSecure: 'This browser does not allow the camera here. Open the file in Chrome.' }[e.name] || 'The camera did not start: ' + e.message);
    return;
  }
  mode = 'camera'; fresh(); $('start').style.display = 'none'; $('bar').style.display = 'flex';
  say('Loading the hand tracker (first time takes a little while)…');
  try { tracker = await loadTracker(); trackerReady = true; say(''); }
  catch (e) { console.error(e); say('The hand tracker did not load. Check the internet, then refresh the page.'); }
};

const wait = ms => new Promise(r => setTimeout(r, ms));
async function record() {
  if (counting) return;
  if (recording) { recording.stop(); return; }
  if (!window.MediaRecorder) return say('This browser cannot record. Use Chrome or Edge.');
  const before = shape; counting = true; if (shape === 'wide') shape = 'strip'; resize();
  for (const n of [3, 2, 1]) { $('count').textContent = n; await wait(800); }
  $('count').textContent = ''; counting = false;
  const type = ['video/mp4;codecs=avc1.640028', 'video/mp4;codecs=avc1.4d0028', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'].find(t => MediaRecorder.isTypeSupported(t));
  const rec = new MediaRecorder(canvas.captureStream(30), { mimeType: type, videoBitsPerSecond: 14e6 }), parts = [], from = performance.now();
  const clock = setInterval(() => {
    const s = Math.floor((performance.now() - from) / 1000); $('rec').textContent = `● ${s}s  press R to stop`;
    if (s >= MY.maxRecordSeconds && rec.state === 'recording') rec.stop();
  }, 250);
  rec.ondataavailable = e => e.data.size && parts.push(e.data);
  rec.onstop = () => {
    clearInterval(clock); $('rec').style.display = 'none'; $('bar').style.display = 'flex'; recording = null; shape = before; resize();
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob(parts, { type: type.split(';')[0] })), download: `flower-reel-${Date.now()}.${type.includes('mp4') ? 'mp4' : 'webm'}` });
    a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  };
  recording = rec; rec.start(1000); $('rec').textContent = '● 0s'; $('rec').style.display = 'block'; $('bar').style.display = 'none';
}
const KEYS = {
  r: record,
  f() { const h = bloomHand().seen ? bloomHand() : growHand(); h.seen ? nextLook(h.pts[12].x, h.pts[12].y) : nextLook(); },
  h() { showText = !showText; $('bar').style.opacity = showText ? 1 : 0; },
  s() { swap = !swap; faceFront(); },
  t() { turning = !turning; faceFront(); },     // off: turn back to the front
  n() { newPlan(); },
  v() { if (!recording && !counting) { shape = SHAPES[(SHAPES.indexOf(shape) + 1) % 3]; resize(); } },
};
addEventListener('keydown', e => { if (mode !== 'intro' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) KEYS[e.key.toLowerCase()]?.(); });
$('bar').onclick = e => { const b = e.target.closest('button'); if (b) { KEYS[b.dataset.k](); b.blur(); } };

requestAnimationFrame(loop);      // go
