// The picture made of letters. Move over it to push the letters, tap to blow it up into the next picture.
{
  const canvas = $("letters"), ctx = canvas.getContext("2d");
  const words = ME.letterText.replace(/\s/g, "");
  const kinds = [...new Set(words)];
  const cols = FACES.columns, count = FACES.pictures[0].length, rows = count / cols;
  const x = new Float32Array(count), y = new Float32Array(count), vx = new Float32Array(count), vy = new Float32Array(count);
  const kind = Uint8Array.from({ length: count }, (_, i) => kinds.indexOf(words[i % words.length]));
  let level = new Uint8Array(count);
  let W, H, cell, left, top, sheet, size, picture = 0, frame = 0;
  const mouse = { x: -999, y: -999 };

  const read = n => Uint8Array.from(FACES.pictures[n]);
  level = read(0);

  // Every letter is drawn once in 10 brightness steps, then copied. That keeps it fast.
  function drawSheet() {
    const css = getComputedStyle(document.documentElement);
    const main = css.getPropertyValue("--c"), ink = css.getPropertyValue("--ink");
    sheet = document.createElement("canvas");
    size = Math.ceil(cell * 1.5);
    sheet.width = size * kinds.length; sheet.height = size * 10;
    const s = sheet.getContext("2d");
    s.font = `700 ${cell * 1.12}px Text, sans-serif`;
    s.textAlign = "center"; s.textBaseline = "middle";
    for (let b = 1; b < 10; b++) {
      s.fillStyle = b < 6 ? main : `color-mix(in srgb, ${ink} ${(b - 5) * 25}%, ${main})`;
      s.globalAlpha = Math.min(1, .16 + b * .16);
      kinds.forEach((k, i) => s.fillText(k, (i + .5) * size, (b + .5) * size));
    }
  }

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const r = canvas.getBoundingClientRect();
    if (!r.width || (W === Math.round(r.width * dpr) && H === Math.round(r.height * dpr))) return;
    const fresh = W === undefined;
    W = canvas.width = Math.round(r.width * dpr);
    H = canvas.height = Math.round(r.height * dpr);
    cell = Math.min(H * .96 / rows, W * .96 / (cols * .6));
    left = (W - cols * cell * .6) / 2; top = (H - rows * cell) / 2;
    drawSheet();
    for (let i = 0; i < count; i++) {
      x[i] = calm || !fresh ? homeX(i) : Math.random() * W;
      y[i] = calm || !fresh ? homeY(i) : Math.random() * H;
      vx[i] = vy[i] = 0;
    }
    draw();
  }
  const homeX = i => left + (i % cols + .5) * cell * .6;
  const homeY = i => top + (Math.floor(i / cols) + .5) * cell;

  function draw() {
    ctx.clearRect(0, 0, W, H);
    const h = size / 2;
    for (let i = 0; i < count; i++) {
      if (level[i]) ctx.drawImage(sheet, kind[i] * size, level[i] * size, size, size, x[i] - h, y[i] - h, size, size);
    }
  }

  function step() {
    const beat = Number(document.documentElement.style.getPropertyValue("--beat")) || 0;
    const grow = 1 + beat * .035, reach = cell * 11, cx = W / 2, cy = H / 2;
    for (let i = 0; i < count; i++) {
      vx[i] = (vx[i] + (cx + (homeX(i) - cx) * grow - x[i]) * .028) * .86;
      vy[i] = (vy[i] + (cy + (homeY(i) - cy) * grow - y[i]) * .028) * .86;
      const dx = x[i] - mouse.x, dy = y[i] - mouse.y, d = dx * dx + dy * dy;
      if (d < reach * reach) {
        const far = Math.sqrt(d) || 1, push = (1 - far / reach) * cell * .55;
        vx[i] += dx / far * push; vy[i] += dy / far * push;
      }
      x[i] += vx[i]; y[i] += vy[i];
    }
  }

  let last = 0, spare = 0;
  function loop(now) {
    spare = Math.min(spare + now - last, 50); last = now;
    for (; spare >= 16; spare -= 16.6) step();
    draw();
    frame = requestAnimationFrame(loop);
  }

  function next(px = W / 2, py = H / 2) {
    picture = (picture + 1) % FACES.pictures.length;
    level = read(picture);
    if (calm) return draw();
    for (let i = 0; i < count; i++) {
      const a = Math.atan2(y[i] - py, x[i] - px) + (Math.random() - .5), power = cell * (3 + Math.random() * 9);
      vx[i] += Math.cos(a) * power; vy[i] += Math.sin(a) * power;
    }
  }

  const point = e => {
    const r = canvas.getBoundingClientRect();
    return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H];
  };
  const away = () => { mouse.x = mouse.y = -9999; };
  canvas.onpointermove = canvas.onpointerdown = e => { [mouse.x, mouse.y] = point(e); };
  canvas.onpointerleave = canvas.onpointercancel = away;
  canvas.onpointerup = e => { if (e.pointerType !== "mouse") away(); };
  canvas.onclick = e => next(...point(e));
  $("nextPicture").onclick = () => next();
  $("nextPicture").textContent = ME.letterButton;

  new ResizeObserver(resize).observe(canvas);
  document.fonts?.load("700 20px Text").then(() => { if (W) { drawSheet(); draw(); } });
  // Moves only while you can see it.
  if (!calm) new IntersectionObserver(([e]) => {
    cancelAnimationFrame(frame);
    if (e.isIntersecting) { last = performance.now(); frame = requestAnimationFrame(loop); }
  }).observe(canvas);
}
