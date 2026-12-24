// tracker.js
// Loads Google MediaPipe, which finds 21 points on each hand in the camera picture.
'use strict';

// ───────────── hand tracker (Google MediaPipe, runs in the browser, your video is not sent anywhere) ─────────────
const VERSION = '1.3.0';
const PLACES = ['https://cdn.jsdelivr.net/npm/', 'https://unpkg.com/'].map(u => `${u}@mediapipe/tasks-vision@${VERSION}/`);
const MODEL = 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';
let tracker = null, mode = 'intro', lastVideo = -1;
async function loadTracker() {
  let problem;
  for (const code of PLACES) {
    try {
      const { FilesetResolver, HandLandmarker } = await import(code + 'vision_bundle.mjs');
      const files = await FilesetResolver.forVisionTasks(code + 'wasm');
      const res = await fetch(MODEL);
      if (!res.ok) throw new Error('model ' + res.status);
      const bytes = new Uint8Array(await res.arrayBuffer());
      for (const delegate of ['GPU', 'CPU']) {
        try {
          return await HandLandmarker.createFromOptions(files, { baseOptions: { modelAssetBuffer: bytes.slice(), delegate },
            runningMode: 'VIDEO', numHands: 2, minHandDetectionConfidence: .5, minHandPresenceConfidence: .5, minTrackingConfidence: .5 });
        } catch (e) { problem = e; }
      }
    } catch (e) { problem = e; }
  }
  throw problem;
}
function track(now) {
  if (!tracker || video.readyState < 2 || video.currentTime === lastVideo) return;
  lastVideo = video.currentTime;
  giveHands((tracker.detectForVideo(video, now).landmarks || []).map(h => h.map(p => ({ x: 1 - p.x, y: p.y, z: -p.z * aspect() }))));
  if (MY.snap) watchSnap(now / 1000);
}
