// buffers.js
// Memory on the graphics card: where the petal shapes and pictures are kept.
'use strict';

// ───────────── buffers ─────────────
function grid(ns, nv) {
  const v = [], ix = [];
  for (let i = 0; i <= ns; i++) for (let j = 0; j <= nv; j++) v.push(i / ns, j / nv * 2 - 1);
  for (let i = 0; i < ns; i++) for (let j = 0; j < nv; j++) { const p = i * (nv + 1) + j; ix.push(p, p + 1, p + nv + 1, p + 1, p + nv + 2, p + nv + 1); }
  const vb = gl.createBuffer(), ib = gl.createBuffer();
  gl.bindVertexArray(null);
  gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW);
  return { vb, ib, n: ix.length };
}
function stream(parts, max, mesh, kind = gl.TRIANGLES) {
  const stride = parts.reduce((a, b) => a + b), data = new Float32Array(stride * max), vao = gl.createVertexArray(), buf = gl.createBuffer();
  gl.bindVertexArray(vao);
  if (mesh) { gl.bindBuffer(gl.ARRAY_BUFFER, mesh.vb); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.ib); }
  gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
  let off = 0;
  parts.forEach((n, i) => { const l = i + (mesh ? 1 : 0); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, stride * 4, off * 4); if (mesh) gl.vertexAttribDivisor(l, 1); off += n; });
  gl.bindVertexArray(null);
  return { n: 0, put(...v) { if (this.n < max) data.set(v, this.n++ * stride); },
    draw() {
      if (!this.n) return;
      gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, this.n * stride);
      if (mesh) gl.drawElementsInstanced(gl.TRIANGLES, mesh.n, gl.UNSIGNED_SHORT, 0, this.n); else gl.drawArrays(kind, 0, this.n);
      gl.bindVertexArray(null);
    } };
}
const petals = stream([4, 4, 4], 600, grid(30, 6)), threads = stream([4, 4, 4], 800, grid(48, 2));
const stems = stream([4, 1], 20000), marks = stream([4, 1], 200), bits = stream([4, 4], 600, null, gl.POINTS), empty = gl.createVertexArray();

const texture = () => {
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  return t;
};
const camTex = texture();
gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
const targets = {};
function target(name, w, h) {
  const t = targets[name] ||= { tex: texture(), fb: gl.createFramebuffer() };
  if (t.w === w && t.h === h) return t;
  gl.bindTexture(gl.TEXTURE_2D, t.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  gl.bindFramebuffer(gl.FRAMEBUFFER, t.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t.tex, 0);
  return Object.assign(t, { w, h });
}
const soft = { fb: gl.createFramebuffer(), color: gl.createRenderbuffer(), depth: gl.createRenderbuffer() };   // smooth edges
function softTarget(w, h) {
  if (soft.w !== w || soft.h !== h) {
    const n = Math.min(4, gl.getParameter(gl.MAX_SAMPLES));
    gl.bindFramebuffer(gl.FRAMEBUFFER, soft.fb);
    for (const [rb, fmt, at] of [[soft.color, gl.RGBA8, gl.COLOR_ATTACHMENT0], [soft.depth, gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT]]) {
      gl.bindRenderbuffer(gl.RENDERBUFFER, rb); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, fmt, w, h);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, at, gl.RENDERBUFFER, rb);
    }
    soft.w = w; soft.h = h;
  }
  return soft;
}
