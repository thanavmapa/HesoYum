// in-site.js
// Only for the flower inside the homepage. The homepage (../flower.js) sends short messages, this answers them.
'use strict';

const tell = (what, text = '') => parent.postMessage({ flower: what, text }, '*');
const site = { x: null, beat: 0, turn: 0, size: MY.flowerSize, tall: MY.plantSize, looks: MY.snapLooks };

// the first screen: dark, with glowing flowers. A tap throws petals but keeps the lights off.
function dream() { fresh(); look = lookBefore = 'lights off'; MY.snapLooks = ['lights off']; }
$('msg').textContent = '';

// without a camera the plant turns with the mouse, and the flowers move with the music
const readHands = updateHands;
updateHands = dt => {
  readHands(dt);
  if (mode !== 'intro') return;
  site.turn = mix(site.turn, site.x === null ? Math.sin(time * .35) * .5 : site.x * .9, follow(dt, 3));
  turn.plant = site.turn;
  const narrow = innerWidth < innerHeight;                 // on a phone all three branches must fit
  MY.plantSize = site.tall * (narrow ? .78 : 1);
  MY.flowerSize = site.size * (narrow ? .92 : 1) * (1 + site.beat * .07);
};

// ───────────── a smooth camera ─────────────
// The hands are found in tracker-worker.js. If a browser cannot do that, the original tracker in tracker.js is used.
const loadHere = loadTracker, trackHere = track;
let helper = null, busy = false, visit = 0;
function loadHelper() {
  return new Promise((done, fail) => {
    const w = new Worker('js/tracker-worker.js');
    w.onerror = () => { w.terminate(); fail(new Error('no helper')); };
    w.onmessage = ({ data }) => {
      if (data.problem) { w.terminate(); fail(new Error(data.problem)); }
      if (data.ready) { helper = w; done(w); }
      if (data.hands) {
        busy = false;
        if (mode !== 'camera' || data.now < visit) return;       // from before the camera was stopped
        giveHands(data.hands.map(h => h.map(p => ({ x: 1 - p.x, y: p.y, z: -p.z * aspect() }))));
        if (MY.snap) watchSnap(data.now / 1000);
      }
    };
    w.postMessage({ places: PLACES, model: MODEL });
  });
}
loadTracker = async () => tracker || loadHelper().catch(() => loadHere());
track = now => {
  if (!helper) return trackHere(now);
  if (busy || video.readyState < 2 || video.currentTime === lastVideo) return;
  lastVideo = video.currentTime; busy = true;
  const width = Math.min(640, video.videoWidth), height = Math.round(width / aspect());
  createImageBitmap(video, { resizeWidth: width, resizeHeight: height, resizeQuality: 'low' })
    .then(picture => helper.postMessage({ picture, now }, [picture])).catch(() => { busy = false; });
};

// The picture gets a little smaller on a slow computer, step by step, and never while recording.
const SIZES = [1920, 1440, 1200, 960, 760];                      // the longest side, in pixels
let step = 0, frames = 0, spent = 0, before = 0, bad = 0, settled = false;
function setStep(n) {
  step = n; frames = spent = 0;
  const side = Math.max(innerWidth, innerHeight), full = Math.min(Math.min(devicePixelRatio || 1, 1.5), 1920 / side);
  quality = Math.min(1, SIZES[n] / (side * full)); resize();
}
const drawFrame = frame;
frame = dt => {
  drawFrame(dt); slow = 0;                                       // this replaces the single step in draw.js
  if (dt >= .1 || recording || counting || shape !== 'wide') { frames = spent = 0; return; }
  frames++; spent += dt;
  if (spent < 1 || settled) return;
  const usual = spent / frames; frames = spent = 0;
  if (before && usual > before * .92) { settled = true; return setStep(step - 1); }   // smaller did not help: go back and stay
  before = 0; bad = usual > .024 ? bad + 1 : 0;                  // under about 42 pictures a second
  if (bad < 2 || step >= SIZES.length - 1) return;
  before = usual; bad = 0;
  const now = Math.max(canvas.width, canvas.height); let n = step + 1;
  while (n < SIZES.length - 1 && SIZES[n] >= now) n++;
  setStep(n);
};
addEventListener('resize', () => setStep(step));

async function startHands() {
  MY.snapLooks = site.looks;
  visit = performance.now(); busy = settled = false; before = bad = 0;
  if (step < 1) setStep(1);                                      // the camera picture itself is only 1280 wide
  const loading = $('go').onclick();
  const watch = setInterval(() => { if (mode === 'camera') { clearInterval(watch); MY.flowerSize = site.size; MY.plantSize = site.tall; tell('filming'); } }, 60);
  await loading;
  if (mode !== 'camera') {
    clearInterval(watch);
    const why = $('msg').textContent.replace('press Start again', 'try again'); say(''); MY.snapLooks = ['lights off'];
    tell('stopped', why);
  }
}
function stopHands() {
  if (mode !== 'camera') return;
  if (recording) recording.stop();
  video.srcObject?.getTracks().forEach(t => t.stop()); video.srcObject = null;
  mode = 'intro'; $('go').disabled = false; $('bar').style.display = 'none'; say('');
  shape = 'wide'; resize(); dream(); tell('stopped');
}
KEYS.q = stopHands;

addEventListener('message', ({ source, data }) => {
  if (source !== parent || !data || !data.site) return;
  if (data.site === 'wake') { dream(); setDrawing(true); }
  if (data.site === 'show') setDrawing(true);
  if (data.site === 'hide') { stopHands(); setDrawing(false); }
  if (data.site === 'hands') startHands();
  if (data.site === 'move') { site.x = data.x; site.beat = data.beat; }
  if (data.site === 'tap' && mode === 'intro') nextLook(data.x, data.y);
});
tell('ready');
