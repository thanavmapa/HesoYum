// The playful parts: name, first screen, falling pictures, music pulse.
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---------- The name: the "th" and the "m" trade places ----------
const nameButton = $("name");
nameButton.setAttribute("aria-label", ME.name);
const swaps = ME.name.toLowerCase() === "thanavmapa";
const letters = [...ME.name].map(ch => make("span", {}, make("i", { textContent: ch })));
nameButton.append(...letters);
let swapped = false;

function swapName() {
  if (!swaps) return;
  const before = letters.map(l => l.getBoundingClientRect().left);
  swapped = !swapped;
  const [t, h, a1, n, a2, v, m, ...rest] = letters;
  const order = swapped ? [m, a1, n, a2, v, make("span", { className: "gap" }), t, h, ...rest] : letters;
  nameButton.replaceChildren(...order);
  nameButton.setAttribute("aria-label", swapped ? "manav thapa" : ME.name);
  if (calm) return;
  letters.forEach((l, i) => {
    const dx = before[i] - l.getBoundingClientRect().left;
    const far = l === t || l === h || l === m;
    l.animate([
      { transform: `translateX(${dx}px)` },
      { transform: `translate(${dx / 2}px, ${far ? (l === m ? 60 : -60) : 0}%) rotate(${far ? 180 : 0}deg)`, offset: .5 },
      { transform: `rotate(${far ? 360 : 0}deg)` },
    ], { duration: 700, easing: "ease-in-out" });
  });
}
nameButton.onclick = swapName;

// Letters jump away from the mouse.
if (!calm) document.querySelector(".hero").addEventListener("pointermove", e => {
  if (e.pointerType !== "mouse") return;
  for (const l of letters) {
    const r = l.getBoundingClientRect();
    const near = Math.max(0, 1 - Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2) / 130);
    l.firstChild.style.transform = near ? `translateY(${-near * 22}px) scale(${1 + near * .25})` : "";
    l.firstChild.style.color = near > .5 ? "var(--c)" : "";
  }
});
document.querySelector(".hero").addEventListener("pointerleave", () => letters.forEach(l => l.firstChild.style = ""));

$("shout").textContent = ME.shout;

// ---------- First screen ----------
const gate = $("gate"), page = $("page");
gate.hidden = false;
page.inert = true;
document.documentElement.classList.add("asleep");
$("enter").onclick = () => {
  gate.classList.add("out");
  page.inert = false;
  document.documentElement.classList.remove("asleep");
  wake(); // the flower grows (flower.js)
  if (songs.length) play();
  setTimeout(() => {
    gate.remove();
    setTimeout(swapName, 1400);                             // shows manav thapa...
    setTimeout(() => { if (swapped) swapName(); }, 3500); // ...and turns back into thanavmapa
  }, 600);
};

// ---------- "i hate marquees": the pictures fall and can be thrown ----------
const box = $("box"), breaker = $("breaker");
breaker.textContent = ME.middleText;
let things = [], held = null, falling = 0;

function breakIt() {
  const b = box.getBoundingClientRect();
  const seen = new Set();
  const pics = [...box.querySelectorAll(".row img")].filter(p => p.naturalWidth && !seen.has(p.src) && seen.add(p.src));
  const limit = b.width < 500 ? 12 : 20;
  things = pics.sort(() => Math.random() - .5).slice(0, limit).map(p => {
    const w = p.offsetWidth * .92, h = w * Math.min(1.5, p.naturalHeight / p.naturalWidth);
    const r = p.getBoundingClientRect();
    const el = make("img", { src: p.src, alt: "", className: "thing", draggable: false });
    Object.assign(el.style, { width: w + "px", height: h + "px", objectFit: "cover" });
    const clamp = (n, max) => Math.min(Math.max(n, 0), max);
    const t = { el, w, h, r: (w + h) / 4,
      x: clamp(r.left - b.left, box.clientWidth - w) + w / 2, y: clamp(r.top - b.top, box.clientHeight / 2) + h / 2,
      vx: (Math.random() - .5) * 14, vy: -Math.random() * 8, a: (Math.random() - .5) * 30, va: (Math.random() - .5) * 8 };
    el.onpointerdown = e => {
      e.preventDefault();
      el.setPointerCapture(e.pointerId);
      held = t; t.px = e.clientX; t.py = e.clientY; t.vx = t.vy = 0;
      el.style.zIndex = 1;
    };
    el.onpointermove = e => {
      if (held !== t) return;
      const dx = e.clientX - t.px, dy = e.clientY - t.py;
      t.x += dx; t.y += dy; t.px = e.clientX; t.py = e.clientY;
      t.vx = t.vx * .5 + dx * .5; t.vy = t.vy * .5 + dy * .5; t.va = dx * .4;
    };
    el.onpointerup = el.onpointercancel = () => { if (held === t) held = null; el.style.zIndex = ""; };
    return t;
  });
  box.insertBefore(make("div", { id: "pile" }), box.firstChild).append(...things.map(t => t.el));
  box.classList.add("broken");
  let last = performance.now(), left = 0;
  const loop = now => {
    left = Math.min(left + now - last, 60); last = now;
    for (; left >= 16; left -= 16) step();
    for (const t of things) t.el.style.transform = `translate(${t.x - t.w / 2}px, ${t.y - t.h / 2}px) rotate(${t.a}deg)`;
    falling = requestAnimationFrame(loop);
  };
  falling = requestAnimationFrame(loop);
}
function step() {
  const W = box.clientWidth, H = box.clientHeight;
  for (const t of things) {
    if (t !== held) {
      t.vy += .7; t.vx *= .99; t.va *= .97;
      t.x += t.vx; t.y += t.vy; t.a += t.va;
    }
    const hw = t.w / 2, hh = t.h / 2;
    if (t.x < hw) { t.x = hw; t.vx = Math.abs(t.vx) * .6; }
    if (t.x > W - hw) { t.x = W - hw; t.vx = -Math.abs(t.vx) * .6; }
    if (t.y < hh) { t.y = hh; t.vy = Math.abs(t.vy) * .4; }
    if (t.y > H - hh) { t.y = H - hh; t.vy = t.vy > 3 ? -t.vy * .45 : 0; t.vx *= .88; t.va *= .7; }
  }
  // Pictures push each other apart like balls.
  for (let i = 0; i < things.length; i++) for (let j = i + 1; j < things.length; j++) {
    const p = things[i], q = things[j];
    const dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1, over = (p.r + q.r) * .92 - d;
    if (over <= 0) continue;
    const nx = dx / d, ny = dy / d, mp = p === held ? 0 : q === held ? 1 : .5;
    p.x -= nx * over * mp * .6; p.y -= ny * over * mp * .6;
    q.x += nx * over * (1 - mp) * .6; q.y += ny * over * (1 - mp) * .6;
    const hit = (p.vx - q.vx) * nx + (p.vy - q.vy) * ny;
    if (hit > 0) {
      const k = hit * .75;
      if (p !== held) { p.vx -= k * nx; p.vy -= k * ny; }
      if (q !== held) { q.vx += k * nx; q.vy += k * ny; }
    }
  }
}
breaker.onclick = () => {
  const broken = box.classList.contains("broken");
  if (broken) {
    cancelAnimationFrame(falling);
    $("pile").remove();
    things = []; held = null;
    box.classList.remove("broken");
  } else breakIt();
  breaker.textContent = broken ? ME.middleText : ME.middleTextBroken;
  breaker.setAttribute("aria-pressed", !broken);
};

// ---------- Colours ----------
{
  const c = ME.colours;
  for (const [name, value] of [["--c", c.main], ["--deep", c.deep], ["--tint", c.tint], ["--ink", c.text]]) document.documentElement.style.setProperty(name, value);
}

// ---------- Pulse with the music ----------
if (!calm) {
  let level = 0;
  (function pulse() {
    requestAnimationFrame(pulse);
    if ($("top").classList.contains("filming")) return; // leave all the power to the camera flower
    let target = 0;
    if (isPlaying()) {
      const beats = BEATS[songs[current].file];
      const at = onSpot() ? performance.now() / 1000 : audio.currentTime;
      target = beats ? (beats[Math.floor(at * 20)] || 0) / 9 : Math.max(0, Math.sin(at * 12)) * .7;
    }
    level += (target - level) * (target > level ? .5 : .14);
    document.documentElement.style.setProperty("--beat", level.toFixed(3));
  })();
}
