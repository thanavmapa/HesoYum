const $ = id => document.getElementById(id);

function make(tag, props, ...children) {
  const el = Object.assign(document.createElement(tag), props);
  el.append(...children);
  return el;
}

function clip({ video, poster }) {
  return make("video", { src: video, poster: poster || "", muted: true, loop: true, playsInline: true, controls: true, preload: "none" });
}

function shuffle(list) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

// ---------- Fill the page from my-stuff.js ----------
$("likesTitle").textContent = ME.likesTitle;
$("filmTitle").textContent = ME.bigVideo.title;
$("film").append(clip(ME.bigVideo));

// Each picture list is repeated so the loop has no gap, also on wide screens.
for (const id of ["covers", "posters"]) {
  const copies = ME[id].length < 12 ? 4 : 2;
  $(id).append(...Array(copies).fill(ME[id]).flat().map(src => make("img", { src, alt: "", onerror() { this.remove(); } })));
}

// ---------- Pop-ups ----------
document.querySelectorAll("[data-open]").forEach(b => b.onclick = () => $(b.dataset.open).showModal());
document.querySelectorAll("[data-close]").forEach(b => b.onclick = () => b.closest("dialog").close());
document.querySelectorAll("dialog").forEach(d => d.onclick = e => { if (e.target === d) d.close(); });

// ---------- Music ----------
const audio = $("audio");
const songs = shuffle([...ME.songs]); // a new random order on every visit
// The first song is a file, because it starts at once.
const opener = songs.findIndex(s => s.file);
if (opener > 0) [songs[0], songs[opener]] = [songs[opener], songs[0]];
let current = 0;
let wantsMusic = false;
audio.volume = $("volume").value;

$("listName").textContent = ME.playlistName;
$("credits").append("Free music from Wikimedia Commons. Thank you to:", make("br"));
for (const s of ME.songs.filter(s => s.credit)) {
  $("credits").append(make("a", { href: s.credit.url, target: "_blank", rel: "noopener", textContent: s.title + ": " + s.credit.text }), make("br"));
}

const clock = t => isFinite(t) ? Math.floor(t / 60) + ":" + String(Math.floor(t % 60)).padStart(2, "0") : "0:00";

// ---------- Songs from Spotify, in the small player in the corner ----------
const spot = { player: null, ready: false, on: false, id: "", at: 0, total: 0, timer: 0, blocked: false, worked: false, byHand: false };
const onSpot = () => Boolean(songs[current].spotify);
const isPlaying = () => onSpot() ? spot.on : !audio.paused;
let spotifyApi = null;

function startSpot(byHand) {
  const id = songs[current].spotify;
  clearTimeout(spot.timer);
  spot.byHand = byHand;
  // Some phones only let Spotify start when its own play button is pressed.
  // Then the queue goes on without Spotify, and a song picked by hand waits for that press.
  if (!byHand) spot.timer = setTimeout(() => { if (onSpot() && wantsMusic && !spot.on) spotStuck(); }, 10000);
  if (spot.ready) {
    if (spot.id === id && spot.at) spot.player.resume();
    else {
      if (spot.id !== id) { spot.id = id; spot.player.loadUri("spotify:track:" + id); }
      spot.player.play();
      // The first press can come too early, while the song is still loading.
      setTimeout(() => { if (songs[current].spotify === id && wantsMusic && !spot.on) spot.player.play(); }, 2000);
    }
  } else if (!spot.player && spotifyApi) {
    spot.id = id;
    spot.player = true; // being made
    spotifyApi.createController($("spotFrame"), { uri: "spotify:track:" + id, width: "100%", height: 80 }, player => {
      spot.player = player;
      player.addListener("ready", () => {
        if (spot.ready) return;
        spot.ready = true;
        if (onSpot() && wantsMusic) startSpot(spot.byHand);
      });
      player.addListener("playback_update", ({ data }) => heard(data));
    });
  }
}
// Spotify tells how far the song is.
function heard({ isPaused, isBuffering, position, duration, playingURI }) {
  if (!onSpot()) { if (!isPaused) spot.player.pause(); return; }
  if (playingURI && !playingURI.endsWith(songs[current].spotify)) return; // still about the song before
  const before = spot.at;
  spot.total = duration / 1000;
  if (isPaused && spot.on && before > 2 && (position === 0 || before > spot.total - 1.5)) {
    spot.on = false;
    spot.at = 0;
    ended();
    return;
  }
  spot.at = position / 1000;
  if (!isBuffering && spot.on === isPaused) {
    spot.on = wantsMusic = !isPaused;
    if (spot.on) { spot.worked = true; spot.blocked = false; }
    drawSongs();
  }
  showTime();
}
function spotStuck() {
  if (spot.worked) { dropSong(); return; } // Spotify works here, only this song does not
  spot.blocked = true;
  if (songs.some(s => s.file)) skip(1);
}
function dropSpotify() {
  const now = songs[current];
  for (let i = songs.length - 1; i >= 0; i--) if (songs[i].spotify && songs.length > 1) songs.splice(i, 1);
  const at = songs.indexOf(now);
  if (at >= 0) current = at;
  else { load(0); if (wantsMusic) play(); }
  drawSongs();
}
if (songs.some(s => s.spotify)) {
  window.onSpotifyIframeApiReady = api => { spotifyApi = api; if (onSpot() && wantsMusic) startSpot(spot.byHand); };
  document.head.append(make("script", { src: "https://open.spotify.com/embed/iframe-api/v1", onerror: dropSpotify }));
}

function load(i) {
  current = (i + songs.length) % songs.length;
  clearTimeout(spot.timer);
  spot.on = false;
  spot.at = spot.total = 0;
  $("spot").hidden = !onSpot();
  if (onSpot()) audio.pause();
  else {
    if (spot.ready) spot.player.pause();
    audio.src = songs[current].file;
  }
  $("at").textContent = $("total").textContent = "0:00";
  $("seek").value = 0;
}
function play(byHand) {
  wantsMusic = true;
  if (onSpot()) startSpot(byHand);
  else audio.play().catch(() => {});
}
function pause() {
  wantsMusic = false;
  clearTimeout(spot.timer);
  if (!onSpot()) audio.pause();
  else if (spot.ready) spot.player.pause();
}
function toggle() { isPlaying() ? pause() : play(true); }
function skip(step) {
  let i = current + step;
  if (spot.blocked && songs.some(s => s.file)) while (songs[(i + songs.length) % songs.length].spotify) i += step;
  load(i);
  play();
  drawSongs();
}

function drawSongs() {
  const playing = isPlaying();
  $("songList").replaceChildren(...songs.map((s, i) => {
    const row = make("button", { onclick: () => { if (i === current) toggle(); else { load(i); play(true); drawSongs(); } } },
      make("span", { className: "num", textContent: i === current && playing ? "\u266B" : i + 1 }),
      make("span", { className: "song" }, make("b", { textContent: s.title }), make("small", { textContent: s.artist || "" })),
      make("span", { textContent: s.length ? clock(s.length) : "" }));
    if (i === current) row.setAttribute("aria-current", "true");
    return make("li", {}, row);
  }));
  const s = songs[current];
  document.querySelectorAll(".title").forEach(t => t.textContent = s.artist ? s.title + ", " + s.artist : s.title);
  document.querySelectorAll(".round").forEach(b => b.classList.toggle("on", playing));
}

function ended() {
  // After the last song, shuffle again and keep going.
  if (current === songs.length - 1 && songs.length > 1) {
    const last = songs[current];
    do shuffle(songs); while (songs[0] === last);
    current = -1;
  }
  skip(1);
}
// If a song can't load, take it off the list and move on.
function dropSong() {
  if (songs.length < 2) { document.querySelector(".title").textContent = "Can't play this song"; return; }
  songs.splice(current, 1);
  // Behind the first screen nothing was tapped yet, and Spotify may not start before a tap.
  const file = songs.findIndex(s => s.file);
  load($("gate") && !$("gate").classList.contains("out") && file >= 0 ? file : current);
  drawSongs();
  if (wantsMusic) play();
}

const where = () => {
  if (!onSpot()) return [audio.currentTime, audio.duration];
  return [spot.at, spot.total];
};
function goTo(seconds) {
  if (!onSpot()) audio.currentTime = seconds;
  else if (spot.ready) { spot.player.seek(Math.floor(seconds)); spot.at = seconds; }
}
function showTime() {
  const [at, total] = where();
  $("at").textContent = clock(at);
  $("seek").value = total ? at / total * 1000 : 0;
  if (total) $("total").textContent = clock(total);
  if (total && !songs[current].length) { songs[current].length = total; drawSongs(); }
}

audio.onplay = audio.onpause = drawSongs;
audio.onended = ended;
audio.onloadedmetadata = audio.ontimeupdate = () => { if (!onSpot()) showTime(); };
audio.onerror = () => { if (!onSpot()) dropSong(); };

document.querySelectorAll("[data-do]").forEach(b => b.onclick = () => ({
  toggle,
  next: () => skip(1),
  // Like Spotify: back restarts the song first, then goes to the one before.
  back: () => { if (where()[0] > 3) goTo(0); else skip(-1); },
})[b.dataset.do]());
$("seek").oninput = e => { const total = where()[1]; if (total) goTo(e.target.value / 1000 * total); };
$("volume").oninput = e => { audio.volume = e.target.value; };

load(0);
drawSongs();
play(); // Most browsers block sound until the first tap. That tap is the one on the first screen (fun.js).
