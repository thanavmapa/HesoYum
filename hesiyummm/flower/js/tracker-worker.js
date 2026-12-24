// tracker-worker.js
// Finds the hands on a second processor thread, so the drawing never has to wait for it.
'use strict';
let tool, make, kind = 'CPU', times = [];

async function start({ places, model }) {
  let problem;
  for (const code of places) {
    try {
      const { FilesetResolver, HandLandmarker } = await import(code + 'vision_bundle.mjs');
      const files = await FilesetResolver.forVisionTasks(code + 'wasm');
      const res = await fetch(model);
      if (!res.ok) throw new Error('model ' + res.status);
      const bytes = new Uint8Array(await res.arrayBuffer());
      make = delegate => HandLandmarker.createFromOptions(files, { baseOptions: { modelAssetBuffer: bytes.slice(), delegate },
        runningMode: 'VIDEO', numHands: 2, minHandDetectionConfidence: .5, minHandPresenceConfidence: .5, minTrackingConfidence: .5 });
      // The processor first: that leaves the graphics card free to draw the flowers.
      try { tool = await make('CPU'); } catch { kind = 'GPU'; tool = await make('GPU'); }
      return;
    } catch (e) { problem = e; }
  }
  throw problem;
}

// A slow processor: try the graphics card once, and keep it only if it is faster.
async function choose(ms) {
  if (!times) return;
  times.push(ms);
  if (times.length < 30) return;
  const usual = times.sort((a, b) => a - b)[15];
  times = null;
  if (kind === 'GPU' || usual < 45) return;
  try {
    const other = await make('GPU'), old = tool;
    choose.test = { other, old, usual, times: [] }; tool = other;
  } catch { /* stay with the processor */ }
}
function compare(ms) {
  const t = choose.test;
  if (!t) return;
  t.times.push(ms);
  if (t.times.length < 20) return;
  const faster = t.times.slice(5).sort((a, b) => a - b)[7] < t.usual * .8;
  (faster ? t.old : t.other).close(); tool = faster ? t.other : t.old; choose.test = null;
}

onmessage = async ({ data }) => {
  if (data.places) {
    try { await start(data); postMessage({ ready: true }); } catch (e) { postMessage({ problem: String(e) }); }
    return;
  }
  const { picture, now } = data;
  let hands = [];
  const from = performance.now();
  try { hands = tool.detectForVideo(picture, now).landmarks || []; } catch (e) { console.warn(e); }
  picture.close();
  const ms = performance.now() - from;
  compare(ms); await choose(ms);
  postMessage({ hands, now, ms });
};
