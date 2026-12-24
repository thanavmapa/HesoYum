// draw.js
// Draws one full picture on the screen, many times every second.
'use strict';

// ───────────── hand lines and words ─────────────
let showText = true;
const words = ['grow', 'bloom'].map(name => { const cv = Object.assign(document.createElement('canvas'), { width: 400, height: 72 }); return { name, cv, c: cv.getContext('2d'), tex: texture(), text: '' }; });
function drawHands() {
  if (!showText || mode === 'intro') return;
  const U = unit(); marks.n = 0; gl.viewport(0, offY, W, H);
  const quad = (x, y, ux, uy, vx, vy, round, al) => { for (const [i, j] of [[-1,-1],[1,-1],[-1,1],[1,-1],[1,1],[-1,1]]) marks.put(x + ux * i + vx * j, y + uy * i + vy * j, round ? i : 0, j, al); };
  for (const h of hands) {
    if (h.fade < .02 || !h.pts) continue;
    const [ax, ay] = toScreen(h.pts[4]), [bx, by] = toScreen(h.pts[8]), l = Math.hypot(bx - ax, by - ay) || 1, w = Math.max(U * .0024, 1.1), r = Math.max(U * .0085, 3);
    quad((ax + bx) / 2, (ay + by) / 2, (bx - ax) / 2, (by - ay) / 2, -(by - ay) / l * w, (bx - ax) / l * w, false, h.fade * .92);
    quad(ax, ay, r, 0, 0, r, true, h.fade); quad(bx, by, r, 0, 0, r, true, h.fade);
  }
  gl.useProgram(markProg.p); gl.uniform2f(markProg.u.size, W, H); marks.draw();
  gl.useProgram(inkProg.p); gl.bindVertexArray(empty); gl.uniform2f(inkProg.u.size, W, H); gl.uniform1i(inkProg.u.t, 0); gl.activeTexture(gl.TEXTURE0);
  words.forEach((w, i) => {
    const h = i ? bloomHand() : growHand(); if (h.fade < .02 || !h.pts) return;
    const text = `${w.name} ${(i ? bloom : grow).toFixed(2)}`;
    gl.bindTexture(gl.TEXTURE_2D, w.tex);
    if (text !== w.text) {
      const c = w.c; w.text = text; c.clearRect(0, 0, 400, 72); c.font = '46px Verdana, "DejaVu Sans", sans-serif'; c.textBaseline = 'middle';
      c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 7; c.fillStyle = '#fff'; c.fillText(text, 8, 37);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, w.cv); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    }
    const [ax, ay] = toScreen(h.pts[4]), [bx, by] = toScreen(h.pts[8]), bh = U * .062, bw = bh * 400 / 72;
    gl.uniform4f(inkProg.u.box, clamp((ax + bx) / 2 + U * .02, 4, W - bw * .84), clamp((ay + by) / 2 - bh * .7, 4, H - bh - 4), bw, bh);
    gl.uniform1f(inkProg.u.al, h.fade); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  });
}

// ───────────── draw one frame ─────────────
const red = hex(MY.petalColor), green = hex(MY.stemColor);
let time = 0, shown = -1;
function lookOf(prog) {
  const u = prog.u; gl.uniform2f(u.size, W, H); gl.uniform2f(u.spot, ...spot); gl.uniform1f(u.age, lookAge); gl.uniform1f(u.time, time % 1000);
  gl.uniform1f(u.from, LOOKS.indexOf(lookBefore)); gl.uniform1f(u.to, LOOKS.indexOf(look));
}
function pass(to, prog, inputs) {
  gl.bindFramebuffer(gl.FRAMEBUFFER, to ? to.fb : null); gl.viewport(0, to ? 0 : offY, to ? to.w : W, to ? to.h : H);
  gl.useProgram(prog.p); gl.bindVertexArray(empty);
  inputs.forEach(([name, tex], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(prog.u[name], i); });
}
function frame(dt) {
  time += dt;
  if (mode !== 'camera') demoHands(time);
  updateHands(dt);
  petals.n = threads.n = stems.n = 0; plant(time); lookAge += dt; flyBits(dt);

  const ms = softTarget(W, H), fx = target('fx', W, H);
  gl.bindFramebuffer(gl.FRAMEBUFFER, ms.fb); gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
  for (const [pr, buf] of [[stemProg, stems], [petalProg, petals], [threadProg, threads]]) {
    gl.useProgram(pr.p); gl.uniform2f(pr.u.size, W, H);
    if (pr.u.red) gl.uniform3fv(pr.u.red, red); if (pr.u.green) gl.uniform3fv(pr.u.green, green); if (pr.u.time) gl.uniform1f(pr.u.time, time);
    buf.draw();
  }
  gl.disable(gl.DEPTH_TEST);
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER, ms.fb); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, fx.fb);
  gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.NEAREST);

  const blur = (src, name, k, sizes) => {                       // makes a small soft copy
    const a = target(name, Math.ceil(W / k), Math.ceil(H / k)), b = target(name + '2', a.w, a.h);
    for (const r of sizes) {
      pass(b, blurProg, [['t', src]]); gl.uniform2f(blurProg.u.d, r / b.w, 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
      pass(a, blurProg, [['t', b.tex]]); gl.uniform2f(blurProg.u.d, 0, r / a.h); gl.drawArrays(gl.TRIANGLES, 0, 3); src = a.tex;
    }
    return a;
  };
  const uses = (...n) => n.includes(look) || (lookAge < 1.2 && n.includes(lookBefore));
  const a = blur(fx.tex, 'a', 4, [1, 1.6]);
  if (mode === 'camera' && video.readyState >= 2 && video.currentTime !== shown) {         // only when the camera has a new picture
    shown = video.currentTime;
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, camTex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video);
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
  const wide = uses('lights off', 'line drawing', 'black water') ? blur(a.tex, 'wide', 12, [1.5, 2.5, 3.5]) : a;
  const fine = mode === 'camera' && uses('line drawing') ? blur(camTex, 'fine', 2, [1]).tex : camTex;
  pass(null, backProg, [['cam', camTex], ['glow', a.tex], ['fine', fine], ['wide', wide.tex]]); lookOf(backProg);
  gl.uniform4f(backProg.u.crop, ...crop()); gl.uniform1f(backProg.u.hasCam, mode === 'camera' ? 1 : 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  drawHands();                                       // the flowers go in front of the lines and words, as in the video
  pass(null, copyProg, [['t', fx.tex]]); lookOf(copyProg); gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.useProgram(bitProg.p); gl.uniform2f(bitProg.u.size, W, H); bits.draw();
  if (lookAge < 1.6 || uses('lights off', 'line drawing', 'black water')) { pass(null, lightProg, []); lookOf(lightProg); gl.drawArrays(gl.TRIANGLES, 0, 3); }
  gl.disable(gl.BLEND);
}

let last = performance.now(), slow = 0, noHands = 0, trackerReady = false;
function loop(now) {
  requestAnimationFrame(loop);
  const real = (now - last) / 1000, dt = clamp(real, .001, .1); last = now;
  if (mode === 'camera') {
    track(now);
    noHands = hands[0].seen || hands[1].seen ? 0 : noHands + dt;
    if (trackerReady) say(noHands > 2 && !recording && !counting ? 'Show both hands to the camera' : '');
  }
  slow = real > .045 && real < .5 ? slow + real : Math.max(0, slow - real);          // slow computer: draw a smaller picture
  if (slow > 4 && quality === 1 && !recording && !counting) { quality = .66; slow = 0; resize(); }
  frame(dt);
}
