// helpers.js
// Small functions that every other file uses, and the start of WebGL (drawing with the graphics card).
'use strict';

// ───────────── small helpers ─────────────
const $ = id => document.getElementById(id);
const canvas = $('view'), video = $('cam');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const ease = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const follow = (dt, speed) => 1 - Math.exp(-dt * speed);          // smooth movement at any frame rate
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);

const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });
if (!gl) { $('start').style.display = 'none'; $('msg').textContent = 'This browser cannot draw WebGL2. Please open the page in Chrome or Edge.'; throw new Error('no WebGL2'); }
