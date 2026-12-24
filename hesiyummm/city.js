// Top of the city: the video fills a skyline. The towers rise with the music and under your finger,
// and each tower shows the video a moment later than the one before, so every turn ripples across.
{
  const canvas = $("city"), ctx = canvas.getContext("2d");
  const film = clip(ME.city);
  film.controls = false; film.preload = "auto"; film.className = "source"; film.setAttribute("aria-hidden", "true");
  canvas.after(film);
  const still = make("img", { src: ME.city.poster, onload: () => draw() });
  const KEEP = 36; // how many past pictures are remembered
  const past = Array.from({ length: KEEP }, () => make("canvas", { width: 270, height: 480 }));
  let saved = 0, W, H, towers = [], up = 0, seen = false;
  const mouse = { x: -9999 };

  function resize() {
    const r = canvas.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
    if (!r.width || (W === Math.round(r.width * dpr) && H === Math.round(r.height * dpr))) return;
    W = canvas.width = Math.round(r.width * dpr); H = canvas.height = Math.round(r.height * dpr);
    const many = Math.max(9, Math.round(r.width / 62));
    // The same skyline every time: tall in the middle, uneven like a real city.
    towers = Array.from({ length: many }, (_, i) => {
      const mid = 1 - Math.abs(i / (many - 1) - .5) * 2, rough = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;
      return { base: .3 + mid * .3 + rough * .24, beat: .08 + (rough * 7 % 1) * .2, tall: 0 };
    });
    draw();
  }

  function remember() {
    if (film.readyState < 2) return;
    past[saved % KEEP].getContext("2d").drawImage(film, 0, 0, 270, 480);
    saved++;
  }

  function draw() {
    if (!W) return;
    ctx.clearRect(0, 0, W, H);
    const step = W / towers.length, gap = Math.max(3, step * .07), tile = H * 9 / 16;
    towers.forEach((t, i) => {
      const tall = (calm ? t.base : t.tall) * H, x = i * step + gap / 2, w = step - gap, y = H - tall;
      const ago = Math.round(Math.abs(i - (towers.length - 1) / 2) * 1.6);
      const from = saved ? past[(saved - 1 - Math.min(ago, saved - 1, KEEP - 1) + KEEP) % KEEP] : still;
      const fw = from.naturalWidth || from.width, fh = from.naturalHeight || from.height;
      if (!fw) return;
      // The video is repeated and mirrored side by side, which makes one wide city.
      const flip = Math.floor((x + w / 2) / tile) % 2, left = ((x + w / 2) % tile) / tile;
      const share = w / tile, sx = Math.min(1 - share, Math.max(0, (flip ? 1 - left : left) - share / 2));
      ctx.save();
      if (flip) { ctx.translate(x * 2 + w, 0); ctx.scale(-1, 1); }
      ctx.drawImage(from, sx * fw, (y / H) * fh, share * fw, (tall / H) * fh, x, y, w, tall);
      ctx.restore();
    });
    ctx.globalCompositeOperation = "source-atop";
    const css = getComputedStyle(document.documentElement), main = css.getPropertyValue("--c").trim(), deep = css.getPropertyValue("--deep").trim();
    ctx.globalAlpha = .26; ctx.fillStyle = main; ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 1;
    const fog = ctx.createLinearGradient(0, H * .45, 0, H);
    fog.addColorStop(0, `color-mix(in srgb, ${deep} 0%, transparent)`); fog.addColorStop(1, deep);
    ctx.fillStyle = fog; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = "source-over";
  }

  function move() {
    const beat = Number(document.documentElement.style.getPropertyValue("--beat")) || 0;
    up += ((seen ? 1 : 0) - up) * .035;
    towers.forEach((t, i) => {
      const near = Math.max(0, 1 - Math.abs((i + .5) / towers.length - mouse.x) * 7);
      const goal = Math.min(.99, (t.base + beat * t.beat) * up + near * .32);
      t.tall += (goal - t.tall) * .13;
    });
  }

  let frame = 0, last = 0, spare = 0, half = 0;
  function loop(now) {
    spare = Math.min(spare + now - last, 50); last = now;
    for (; spare >= 16; spare -= 16.6) { move(); if (++half % 2) remember(); }
    draw();
    frame = requestAnimationFrame(loop);
  }
  const point = e => { const r = canvas.getBoundingClientRect(); mouse.x = (e.clientX - r.left) / r.width; };
  canvas.onpointermove = canvas.onpointerdown = point;
  canvas.onpointerleave = canvas.onpointercancel = () => { mouse.x = -9999; };

  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([e]) => {
    cancelAnimationFrame(frame);
    seen = e.isIntersecting;
    if (calm) return;
    if (seen) { last = performance.now(); film.play().catch(() => {}); frame = requestAnimationFrame(loop); }
    else film.pause();
  }, { threshold: .12 }).observe(canvas);

  // The whole video, with sound.
  const full = clip(ME.city);
  $("cityFull").append(full);
  $("cityTitle").textContent = ME.city.title;
  $("cityLine").textContent = ME.city.line;
  $("watch").textContent = ME.city.button;
  let songWasOn = false;
  canvas.onclick = $("watch").onclick = () => {
    songWasOn = isPlaying();
    pause();
    $("watching").showModal();
    full.currentTime = 0; full.muted = false; full.play().catch(() => {});
  };
  $("watching").addEventListener("close", () => { full.pause(); if (songWasOn) play(); });
}
