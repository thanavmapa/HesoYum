// The opening: the hand flower project (folder "flower") grows behind the name. This file only talks to it.
let wake;
{
  const hero = $("top"), frame = $("flower"), button = $("hands"), tip = $("tip");
  let awake = false, ready = false, seen = true, x = null;
  const send = (site, more) => ready && frame.contentWindow.postMessage({ site, ...more }, "*");
  const rest = (text = "") => { hero.classList.remove("filming"); button.disabled = false; button.textContent = ME.handButton; tip.textContent = text; };

  wake = () => { awake = true; send("wake"); };
  addEventListener("message", ({ source, data }) => {
    if (source !== frame.contentWindow || !data?.flower) return;
    if (data.flower === "ready") { ready = true; button.hidden = false; if (awake) send("wake"); }
    if (data.flower === "filming") { hero.classList.add("filming"); tip.textContent = ""; frame.focus(); }
    if (data.flower === "stopped") rest(data.text);
  });
  rest();
  button.hidden = true; // until the flower has loaded
  button.onclick = () => {
    button.disabled = true;
    tip.textContent = "Allow the camera. The picture stays on your device.";
    send("hands");
  };

  // The plant turns with the mouse, moves with the music, and a tap throws petals.
  hero.addEventListener("pointermove", e => { x = e.clientX / innerWidth * 2 - 1; });
  hero.addEventListener("pointerleave", () => { x = null; });
  const tap = (px, py) => { const r = frame.getBoundingClientRect(); send("tap", { x: (px - r.left) / r.width, y: (py - r.top) / r.height }); };
  hero.addEventListener("click", e => { if (!e.target.closest(".bar, #hands") && e.clientX) tap(e.clientX, e.clientY); });
  if (!calm) setInterval(() => {
    if (awake && seen && !hero.classList.contains("filming")) send("move", { x, beat: Number(document.documentElement.style.getPropertyValue("--beat")) || 0 });
  }, 40);
  // Nobody is looking: stop drawing, and turn the camera off.
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (awake) send(seen ? "show" : "hide"); }).observe(hero);
  frame.src = "flower/index.html"; // last, so nothing it says is missed
}
