/* SHADIA — exhibition engine: loader, collage assembly, drag, clock, radio, record scratch, singing puppet, projector, curtain, Flip lightbox. */
{
const D = window.SHADIA;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const G = window.gsap, ST = window.ScrollTrigger, DR = window.Draggable, FL = window.Flip, SPL = window.SplitText;
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine = matchMedia("(hover:hover) and (pointer:fine)").matches;
if (G) G.registerPlugin(...[ST, DR, FL, SPL, window.DrawSVGPlugin, window.MotionPathPlugin].filter(Boolean));
const rnd = (a, b) => a + Math.random() * (b - a);

/* ---------- build collage pieces ---------- */
const mkPiece = ([src, x, y, w, r, d, cls = ""]) => {
  const im = new Image(); im.src = src; im.alt = ""; im.className = "pc " + cls; im.draggable = false;
  im.style.cssText = `--x:${x};--y:${y};--w:${w};--r:${r}`; im.dataset.d = d;
  const key = src.split("/").pop().replace(/\.\w+$/, "");
  if (D.memories[key]) { im.dataset.mem = key; im.alt = D.memories[key][1]; }
  return im;
};
D.rooms.enter.forEach(p => $("#enter").append(mkPiece(p)));
D.rooms.mahfouz.forEach(p => $("#mahfouz").insertBefore(mkPiece(p), $("#dark")));
D.rooms.voice.forEach(p => { const el = mkPiece(p); if (p[6] && p[6].includes("radio")) { el.id = "radio"; el.alt = "A radio: press it to play the song"; el.tabIndex = 0; el.setAttribute("role", "button"); } $("#voice").insertBefore(el, $("#puppet")); });

// coquette: each cover in time order, and Shadia steps out of it as it reaches the centre
D.rooms.coquette.forEach(([cover, cut, box, [W, H], yr], i) => {
  const key = cover.replace(/\.\w+$/, ""), m = D.memories[key] || ["", ""];
  const it = document.createElement("div"); it.className = "item pair"; it.style.setProperty("--w", W > H ? 30 : 17);
  it.innerHTML = `<img class="pc print cover" data-mem="${key}" src="assets/shadia/${cover}" alt="${m[1]}" style="--x:0;--y:0;--w:0;--r:0">
    ${cut ? `<img class="step" src="assets/cutouts/${cut}.webp" alt="" style="left:${box[0] / W * 100}%;top:${box[1] / H * 100}%;width:${(box[2] - box[0]) / W * 100}%">` : ""}
    <img class="tape" src="assets/collage/tape.webp" alt="">
    <span class="tag${i % 2 ? " y" : ""}">${m[0]}</span><span class="yr">${yr}</span><i class="knot"></i>`;
  $("#track").append(it);
});

// stage stars, later quotes, Mahfouz quote, songs, archive board
$("#stars").innerHTML = [[8, 20, -10], [30, 70, 14], [70, 18, 8], [88, 46, -6], [60, 80, 20]].map(([x, y, r]) => `<img src="assets/collage/star-gold.webp" alt="" style="left:${x}%;top:${y}%;rotate:${r}deg">`).join("");
$("#later").innerHTML = D.quotes.slice(0, 2).map(q => `<div class="q"><div class="ar">${q.ar}</div><p>${q.en}</p><small>${q.who}</small></div>`).join("");
{ const q = D.quotes[2]; $("#mq").textContent = q.ar; $("#mqe").textContent = q.en; $("#mqw").textContent = q.who; }
$("#songs").innerHTML = D.songs.map(s => `<span class="tag${s[2] ? " on" : ""}">${s[0]}<small>${s[1]}</small></span>`).join("");
$("#board").innerHTML = D.archive.map(([f, t]) => `<figure data-mem="${f.replace(/\.\w+$/, "")}" data-src="assets/shadia/${f}"><img class="t" src="assets/collage/tape.webp" alt=""><img class="a" src="assets/shadia/${f}" alt="${t}" loading="lazy"><figcaption>${t}</figcaption></figure>`).join("");

// scenes band: two film strips of real stills, crossing like an X
{
  const A = ["still-train.jpg", "dance.jpg", "posters/liss.jpg", "still-pink-scarf.jpg", "oud-radio.jpg", "posters/khawf.jpg", "portrait-bw.jpg", "posters/miramar.jpg"];
  const B = ["usbu-arabi-1960.jpg", "posters/tilmiza.jpg", "portrait-necklace.jpg", "kawakib-violets-page.jpg", "posters/dawama.jpg", "kawakib-flowers.jpg", "posters/lawet.jpg", "kawakib-1970s.jpg"];
  const strip = l => [...l, ...l].map(f => `<img src="assets/shadia/${f}" alt="" loading="lazy">`).join("");
  $("#stripA").innerHTML = strip(A); $("#stripB").innerHTML = strip(B);
  $("#bub1").innerHTML = `<span class="ar">أكتر من ١١٠ فيلم</span>More than 110 films, from the musicals of the 1950s to the dramas of the 1960s.<small>Al Jazeera encyclopedia; elcinema</small>`;
}

/* ---------- lightbox with Flip ---------- */
const lb = $("#lb"), lbImg = $("#lbImg");
let lbFrom = null;
function openMem(el) {
  const key = el.dataset.mem, m = D.memories[key] || [el.querySelector("figcaption")?.textContent || "", ""];
  const src = el.dataset.src || el.currentSrc || el.src || el.querySelector("img.a")?.src;
  lbImg.src = src; lbImg.alt = m[1] || m[0];
  $("#lbAr").textContent = m[0]; $("#lbT").textContent = m[1];
  lbFrom = el.tagName === "IMG" ? el : el.querySelector("img.a");
  lb.classList.add("on");
  if (FL && !reduce && lbFrom) {
    const st = FL.getState(lbFrom);
    FL.from(st, { targets: lbImg, duration: .75, ease: "expo.inOut", absolute: true, scale: true });
    G.from("#lb .box>div", { x: 40, opacity: 0, duration: .5, delay: .35 });
  }
}
function closeMem() { lb.classList.remove("on"); }
lb.addEventListener("click", closeMem);
addEventListener("keydown", e => { if (e.key === "Escape") closeMem(); });
let downAt = 0;
document.addEventListener("pointerdown", () => downAt = Date.now());
document.addEventListener("click", e => {
  const t = e.target.closest("[data-mem]"); if (!t || Date.now() - downAt > 250) return;
  if (t.classList.contains("pc") && !t.classList.contains("print") && !t.dataset.mem) return;
  openMem(t);
});

/* ---------- drag the cut-outs (pauses ambient drift cleanly) ---------- */
function makeDraggable(els) {
  if (!DR || !fine) return;
  els.forEach(el => DR.create(el, {
    type: "x,y", zIndexBoost: true,
    onPress() {
      el._dragging = true;
      G.killTweensOf(el, "y,rotation,scale");
      G.to(el, { scale: 1.06, rotation: "+=" + rnd(-5, 5), duration: .25 });
    },
    onRelease() {
      el._dragging = false;
      G.to(el, { scale: 1, duration: .4, ease: "back.out(2)" });
    }
  }));
}

/* ---------- audio: one element for the whole visit (low volume + mute) ---------- */
const audio = new Audio(D.audio); audio.preload = "auto"; audio.volume = 0.35;
let actx, analyser, data, spinTw;
const st = $("#sndState"), stat = $("#sndStatus"), soundBox = $("#sound"), muteBtn = $("#muteBtn");
const fmt = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;
function ensureAnalyser() {
  if (actx) return;
  try {
    actx = new (window.AudioContext || window.webkitAudioContext)();
    const srcN = actx.createMediaElementSource(audio); analyser = actx.createAnalyser(); analyser.fftSize = 256;
    srcN.connect(analyser); analyser.connect(actx.destination); data = new Uint8Array(analyser.frequencyBinCount);
  } catch { analyser = null; }
}
function toggle() {
  ensureAnalyser(); actx && actx.resume && actx.resume();
  if (audio.paused) audio.play().catch(() => stat.textContent = "The browser blocked playback. Press again."); else audio.pause();
}
function toggleMute() {
  audio.muted = !audio.muted;
  if (muteBtn) {
    muteBtn.classList.toggle("muted", audio.muted);
    muteBtn.setAttribute("aria-pressed", String(audio.muted));
    muteBtn.textContent = audio.muted ? "OFF" : "VOL";
  }
}
function ui() {
  const on = !audio.paused;
  $("#radio")?.classList.toggle("on", on);
  soundBox?.classList.toggle("playing", on && !audio.muted);
  $("#recBtn").setAttribute("aria-label", on ? "Pause وحياة عينيك" : "Play وحياة عينيك");
  if (spinTw) G.to(spinTw, { timeScale: on ? 1 : 0, duration: on ? .8 : 1.4 });
  if (!on && audio.currentTime) st.textContent = "PAUSED " + fmt(audio.currentTime);
}
["play", "pause", "ended"].forEach(e => audio.addEventListener(e, ui));
audio.addEventListener("timeupdate", () => { if (!audio.paused && audio.duration) st.textContent = `${fmt(audio.currentTime)} / ${fmt(audio.duration)}`; });
audio.addEventListener("error", () => { st.textContent = "SONG FILE MISSING"; stat.textContent = "The recording did not load: check assets/audio/wahyat-einik.mp3."; });
$("#recBtn").addEventListener("click", toggle);
muteBtn && muteBtn.addEventListener("click", toggleMute);
document.addEventListener("click", e => { if (e.target.closest("#radio")) toggle(); });
document.addEventListener("keydown", e => { if (e.target.id === "radio" && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); toggle(); } });
if (G) spinTw = G.to("#recBtn img, #vinyl", { rotation: "+=360", duration: 1.8, ease: "none", repeat: -1 }), spinTw.timeScale(0);

// spin the record by hand = scrub the song
if (DR && G) DR.create("#vinyl", {
  type: "rotation", inertia: false,
  onPress() { this.startRot = this.rotation; this.startT = audio.currentTime; spinTw && spinTw.pause(); },
  onDrag() { if (audio.duration) audio.currentTime = Math.max(0, Math.min(audio.duration - 1, this.startT + (this.rotation - this.startRot) / 360 * 6)); G.set("#vlabel", { rotation: this.rotation }); },
  onRelease() { spinTw && spinTw.resume(); }
});

// sheet music flies out of the gramophone horn while the record plays
setInterval(() => {
  if (!G || reduce || audio.paused) return;
  const horn = $("#voice .horn"); if (!horn) return;
  const r = horn.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
  const v = $("#voice").getBoundingClientRect();
  const n = new Image(); n.src = Math.random() > .5 ? "assets/collage/sheet-a.webp" : "assets/collage/sheet-b.webp"; n.className = "note"; n.alt = "";
  n.style.left = (r.left - v.left + r.width * .22) + "px"; n.style.top = (r.top - v.top + r.height * .14) + "px";
  $("#voice").append(n);
  const dx = rnd(-420, -120), dy = rnd(-260, -80);
  G.fromTo(n, { scale: .1, rotation: rnd(-40, 40), opacity: 1 }, { motionPath: { path: [{ x: dx * .4, y: dy - 120 }, { x: dx, y: dy }], curviness: 1.4 }, scale: rnd(.6, .95), rotation: "+=" + rnd(120, 300), duration: rnd(2.6, 3.6), ease: "power1.out", onComplete: () => n.remove() });
  G.to(n, { opacity: 0, duration: .8, delay: 2 });
}, 650);

// the puppet sings: jaw follows the music, eyes drift
let lastLevel = 0, base = 0, prev = 0;
G && G.ticker.add(() => {
  let open = 0;
  if (!audio.paused) {
    let lv;
    if (analyser) { analyser.getByteFrequencyData(data); let s = 0; for (let i = 3; i < 14; i++) s += data[i]; lv = s / (11 * 255); }
    else lv = .5 + .25 * Math.sin(performance.now() / 110) * Math.sin(performance.now() / 290);
    base += (lv - base) * .04;                 // slow average of the voice band
    const rise = Math.max(0, lv - prev); prev = lv; // syllable onsets
    open = Math.max(0, (lv - base * .92) * 90 + rise * 160);
  }
  lastLevel += (open - lastLevel) * .45;
  G.set("#jaw", { y: Math.min(13, lastLevel) });
  if (window.SHADIA_GL) window.SHADIA_GL.audioLevel = Math.min(1, lastLevel / 14);
});
if (G && !reduce) {
  const look = () => G.to("#eyeL, #eyeR", { x: rnd(-3, 3), y: rnd(-1.2, 1.2), duration: rnd(.5, 1.0), ease: "power2.inOut", onComplete: () => G.delayedCall(rnd(.9, 2.4), look) });
  look();
  const lids = { "#eyeL": ["inset(34.3% 49% 57.8% 34%)", "inset(38.2% 49% 61.7% 34%)"], "#eyeR": ["inset(33.5% 27% 58.5% 55.5%)", "inset(37.5% 27% 62.4% 55.5%)"] };
  const blink = () => { const tl = G.timeline({ onComplete: () => G.delayedCall(rnd(1.8, 4.5), blink) }); Object.entries(lids).forEach(([e, [open, shut]], i) => tl.to(e, { clipPath: shut, duration: .08, ease: "power2.in" }, i * .03).to(e, { clipPath: open, duration: .14, ease: "power2.out" }, .15 + i * .03)); };
  blink();
}

/* ---------- the clock: drag to travel through her years ---------- */
const C = D.clock, seg = 360 / C.length;
let ci = -1;
function setYear(i) {
  i = (i + C.length) % C.length; if (i === ci) return; ci = i; const c = C[i];
  $("#yr").textContent = c.y; $("#capAr").textContent = c.ar; $("#capT").textContent = c.t;
  const pic = $("#pic"); const im = new Image(); im.src = c.img; im.alt = `Shadia, ${c.y}: ${c.ar}`;
  if (G && !reduce) { pic.children.length && G.to([...pic.children], { y: -40, opacity: 0, rotation: rnd(-8, 8), duration: .3, onComplete() { this.targets().forEach(n => n.remove()); } }); pic.append(im); G.from(im, { y: 60, opacity: 0, rotation: rnd(-10, 10), duration: .6, ease: "back.out(1.6)" }); G.from("#yr", { yPercent: 30, opacity: .3, duration: .4 }); }
  else { pic.replaceChildren(im); }
}
setYear(0);
let clockRot = 0;
const onRot = r => { clockRot = r; G && G.set("#gears", { rotation: -r * 1.6 }); setYear(Math.floor((((r % 360) + 360) % 360) / seg)); };
if (DR) DR.create("#clock", { type: "rotation", onDrag() { onRot(this.rotation); }, onPress() { G.to("#clock", { scale: 1.04, duration: .2 }); }, onRelease() { G.to("#clock", { scale: 1, duration: .3 }); } });
$("#clock").addEventListener("keydown", e => {
  if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return; e.preventDefault();
  const r = clockRot + (e.key === "ArrowRight" ? seg : -seg); G ? G.to("#clock", { rotation: r, duration: .5, ease: "back.out(1.5)", onUpdate() { onRot(G.getProperty("#clock", "rotation")); } }) : onRot(r);
});

/* ---------- curtain: pull it open ---------- */
if (DR && G) {
  const open = p => { G.set("#cl", { xPercent: -p * 92 }); G.set("#cr", { xPercent: p * 92 }); G.set("#pull", { opacity: 1 - p * 1.5 }); };
  const proxy = document.createElement("div");
  DR.create(proxy, { trigger: "#cl, #cr", type: "x", onDrag() { const w = innerWidth / 2; open(Math.min(1, Math.max(0, Math.abs(this.x) / w))); }, onRelease() { const w = innerWidth / 2, p = Math.abs(this.x) / w; G.to({ p }, { p: p > .3 ? 1 : 0, duration: .9, ease: "power3.out", onUpdate() { open(this.targets()[0].p); } }); } });
}

/* ---------- projector spotlight ---------- */
{
  const m = $("#mahfouz"), dark = $("#dark");
  const setL = (x, y) => { dark.style.setProperty("--mx", x + "%"); dark.style.setProperty("--my", y + "%"); };
  m.addEventListener("pointermove", e => { const r = m.getBoundingClientRect(); setL((e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100); });
  if (!fine && G && !reduce) { const o = { x: 20, y: 40 }; G.to(o, { keyframes: [{ x: 70, y: 30 }, { x: 50, y: 70 }, { x: 25, y: 40 }], duration: 9, repeat: -1, ease: "sine.inOut", onUpdate: () => setL(o.x, o.y) }); }
  $(".projector", m).addEventListener("click", () => { dark.style.display = dark.style.display === "none" ? "" : "none"; });
}

/* ---------- assemble: pieces fly in and gather every time you enter a room ---------- */
function assemble(sel, extra) {
  if (!G || reduce) return;
  const els = $$(sel).filter(el => !el._dragging);
  if (!els.length) return;
  G.killTweensOf(els, "x,y,rotation,scale,opacity");
  G.fromTo(
    els,
    {
      x: () => rnd(-0.85, 0.85) * innerWidth * 0.55,
      y: () => rnd(-0.85, 0.85) * innerHeight * 0.55,
      rotation: () => rnd(-38, 38),
      scale: () => rnd(0.55, 1.32),
      opacity: 0
    },
    {
      x: 0,
      y: 0,
      rotation: 0,
      scale: 1,
      opacity: 1,
      duration: 1.15,
      ease: "expo.out",
      stagger: { each: 0.045, from: "random" },
      overwrite: "auto",
      onComplete() {
        els.forEach(startAmbient);
      }
    }
  );
  extra && extra();
}

/* ---------- living ambient motion for every piece ---------- */
function startAmbient(el) {
  if (!G || reduce || el._dragging) return;
  // skip interactive controls whose exact transform is driven by user drag/scrub
  if (el.matches("#clock, #gears, #vinyl, #trailRose, .hero-cut, .puppet, #cl, #cr")) return;
  const ampY = el.matches(".crown, .rose, .rose-f, .rose-s, .pc") ? rnd(5, 11) : rnd(3, 7);
  const ampR = el.matches(".crown, .rose, .rose-f, .rose-s") ? rnd(2, 5) : rnd(0.8, 2.2);
  G.to(el, {
    y: "+=" + (Math.random() > 0.5 ? ampY : -ampY),
    rotation: "+=" + (Math.random() > 0.5 ? ampR : -ampR),
    duration: rnd(2.8, 4.8),
    repeat: -1,
    yoyo: true,
    ease: "sine.inOut",
    overwrite: "auto"
  });
}

/* ---------- loader: her head opens like a lid and her memories come out; then we fall into the vortex of her years ---------- */
const loader = $("#loader"), face = $("#face");
document.documentElement.style.overflow = "hidden";
const memSrc = ["assets/collage/roses.webp", "assets/collage/vinyl.webp", "assets/collage/clock-roman.webp", "assets/shadia/kawakib-1960.jpg", "assets/collage/reel.webp", "assets/collage/star-gold.webp", "assets/collage/ticket-red.webp", "assets/shadia/record-akher-leila.jpg", "assets/collage/mic-chrome.webp", "assets/collage/pearls-loop.webp", "assets/shadia/zawga-poster.jpg", "assets/collage/gramophone.webp", "assets/collage/roses-bunch.webp", "assets/shadia/kawakib-1966.jpg", "assets/collage/star-outline.webp", "assets/shadia/record-souna.jpg"];
const era = [["assets/cutouts/cut-train.webp", 1947, 1], ["assets/cutouts/cut-bw.webp", 1950, 1], ["assets/cutouts/cut-dance.webp", 1951, 1], ["assets/shadia/portrait-bw.jpg", 1953, 1], ["assets/cutouts/cut-necklace.webp", 1956, 1], ["assets/cutouts/cut-flowers.webp", 1958, 0], ["assets/cutouts/cut-fan.webp", 1960, 0], ["assets/cutouts/cut-cards.webp", 1960, 0], ["assets/cutouts/cut-redscarf.webp", 1961, 0], ["assets/shadia/zawga-poster.jpg", 1962, 0], ["assets/cutouts/cut-glasses.webp", 1966, 0], ["assets/cutouts/cut-maabouda.webp", 1967, 0], ["assets/cutouts/cut-pinkscarf.webp", 1969, 0], ["assets/cutouts/cut-1970s.webp", 1975, 0], ["assets/cutouts/cut-scarf.webp", 1981, 0], ["assets/cutouts/cut-late.webp", 2017, 0]];
const imgs = [...new Set($$("img").map(i => i.src))].concat(memSrc, era.map(e => e[0]));
const tasks = imgs.map(src => new Promise(res => { const i = new Image(); i.onload = i.onerror = res; i.src = src; }));
tasks.push(document.fonts ? document.fonts.ready : Promise.resolve());
tasks.push(new Promise(res => { audio.addEventListener("loadedmetadata", res, { once: true }); audio.addEventListener("error", res, { once: true }); setTimeout(res, 8000); }));
let done = 0, shown = 0;
const mems = $("#mems");
const showMem = () => {
  if (shown >= memSrc.length) return;
  const i = shown++, a = -Math.PI * (.08 + .84 * (i / (memSrc.length - 1))), R = 1.05 + (i % 3) * .22;
  const im = new Image(); im.src = memSrc[i]; im.alt = ""; im.style.setProperty("--s", (i % 3 ? 24 : 32) + "%");
  mems.append(im);
  const tx = () => Math.cos(a) * R * mems.offsetWidth * .95, ty = () => Math.sin(a) * R * mems.offsetHeight * .3 - mems.offsetHeight * .03;
  if (G && !reduce) {
    G.fromTo(im, { x: 0, y: 0, scale: 0, rotation: rnd(-90, 90) }, { x: tx, y: ty, scale: 1, rotation: rnd(-18, 18), duration: 1.3, ease: "back.out(1.2)" });
    G.to(im, { y: "+=" + rnd(6, 14), rotation: "+=" + rnd(-6, 6), duration: rnd(1.6, 2.6), repeat: -1, yoyo: true, ease: "sine.inOut", delay: 1.3 });
  } else im.style.transform = `translate(${tx()}px,${ty()}px)`;
};
const openLid = p => G && G.to("#sTop", { rotation: -p * 34, y: -p * 26, x: -p * 6, duration: .6, ease: "power2.out", overwrite: "auto" });
tasks.forEach(t => t.then(() => {
  done++; const p = done / tasks.length;
  $("#cnt").textContent = String(done).padStart(2, "0"); $("#cntl").textContent = `of ${tasks.length} memories coming out`;
  const fill = $("#loadFill"); if (fill) fill.style.width = Math.round(p * 100) + "%";
  openLid(p); if (p * memSrc.length > shown) showMem();
}));
if (G && !reduce) {
  G.from("#loader .sticker", { y: 120, rotation: 8, opacity: 0, duration: 1.2, ease: "expo.out" });
  G.from("#loader .halo", { scale: 0, duration: 1.2, ease: "back.out(1.5)", delay: .3 });
  G.from("#loader h1", { x: -60, opacity: 0, duration: 1, delay: .3 });
}
Promise.all(tasks).then(() => {
  while (shown < memSrc.length) showMem();
  face.disabled = false;
  const hint = $("#tearHint");
  if (hint) { hint.disabled = false; hint.addEventListener("click", () => face.click()); }
  $("#cntl").textContent = "her memories are ready";
  G ? G.to("#tearHint", { opacity: 1, y: -6, duration: .55, yoyo: true, repeat: -1, repeatDelay: .5 }) : (hint.style.opacity = 1);
});

function vortex(onDone) {
  const vx = $("#vortex"); vx.style.display = "block";
  const vy = $("#vy"), maxR = Math.hypot(innerWidth, innerHeight) * .62;
  const tl = G.timeline({ onComplete: onDone });
  era.forEach(([src, y, bw], i) => {
    const im = new Image(); im.src = src; im.alt = ""; vx.append(im);
    const a0 = i * 2.4, o = { t: 0 };
    G.set(im, { filter: bw ? "grayscale(1) contrast(1.2)" : "grayscale(0)", scale: .05, opacity: 0 });
    tl.to(o, { t: 1, duration: 2.1, ease: "power2.in", onStart: () => { vy.textContent = y; G.fromTo(vy, { scale: 1.3, color: bw ? "#f7f0e1" : "#f4c20d" }, { scale: 1, duration: .25 }); },
      onUpdate: () => { const t = o.t, a = a0 + t * 4.2, r = t * maxR; G.set(im, { x: Math.cos(a) * r, y: Math.sin(a) * r, rotation: t * 260 - 40, scale: .15 + t * 2.6, opacity: t < .08 ? t / .08 : (t > .85 ? (1 - t) / .15 : 1) }); } }, i * .19);
  });
  tl.to(vx, { backgroundColor: "rgba(5,3,3,0)", duration: .6 }, "-=.6");
  return tl;
}

let entered = false;
face.addEventListener("click", () => {
  if (entered || face.disabled) return; entered = true;
  const finish = () => { $("#vortex").remove(); document.documentElement.style.overflow = ""; ST && ST.refresh(); };
  if (!G || reduce) { loader.remove(); finish(); return; }
  G.timeline()
    .to("#tearHint, #loader h1, #loader .count", { opacity: 0, duration: .3 })
    .to("#sTop", { rotation: -95, y: -260, x: -120, duration: .9, ease: "power3.in" }, 0)
    .to("#mems img", { x: (i, el) => (G.getProperty(el, "x") || 0) * 4, y: (i, el) => (G.getProperty(el, "y") || 0) * 4 - 200, scale: 3, opacity: 0, rotation: "+=120", duration: 1.1, ease: "power2.in", stagger: .03 }, .1)
    .to("#loader .mind", { scale: 14, transformOrigin: "50% 27%", duration: 1.3, ease: "expo.in" }, .5)
    .to(loader, { backgroundColor: "#050303", duration: .5 }, 1.2)
    .add(() => { loader.remove(); vortex(finish).add(() => assemble("#enter .pc, #enter .hero-cut, #enter .note, #enter .tags .tag", () => {
      G.from("#enter .halo", { scale: 0, duration: 1.2, ease: "back.out(1.4)" });
      G.from("#enter .dl", { xPercent: -100, duration: 1.4, ease: "expo.out" }); G.from("#enter .dr", { xPercent: 100, duration: 1.4, ease: "expo.out" });
      window.__heroHead ? window.__heroHead.play(0) : G.from("#enter .head", { scale: 2, opacity: 0, duration: 1, delay: .4 });
    }), "-=.7"); }, 1.75);
});

/* ---------- portals: a magazine page or a film strip becomes the way into the next room ---------- */
function portal(el, target) {
  const t = document.querySelector(target); if (!t) return;
  if (!G || reduce) { t.scrollIntoView(); return; }
  const r = el.getBoundingClientRect(), c = el.cloneNode(); c.id = "portal"; c.removeAttribute("class");
  Object.assign(c.style, { left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px", rotate: "0deg" });
  document.body.append(c);
  G.timeline({ onComplete: () => c.remove() })
    .to(c, { left: 0, top: 0, width: innerWidth, height: innerHeight, duration: .9, ease: "expo.inOut" })
    .add(() => { t.scrollIntoView(); ST && ST.refresh(); })
    .to(c, { opacity: 0, scale: 1.4, duration: .7, ease: "power2.in" }, "+=.15");
}
document.addEventListener("click", e => {
  const p = e.target.closest("[data-portal]"); if (p && Date.now() - downAt < 250) { portal(p, p.dataset.portal); return; }
  const f = e.target.closest(".portal-coquette"); if (f && Date.now() - downAt < 250) portal(f, "#coquette");
});

/* ---------- pictures answer the cursor ---------- */
if (G && fine && !reduce) document.addEventListener("pointerover", e => {
  const el = e.target.closest(".pc, #archive figure, #fatma .page, #farewell .obit"); if (!el || el._hov) return; el._hov = 1;
  G.to(el, { y: "-=10", scale: 1.04, duration: .35, ease: "power2.out", overwrite: "auto" });
  el.addEventListener("pointerleave", () => { el._hov = 0; G.to(el, { y: "+=10", scale: 1, duration: .5, ease: "power2.out", overwrite: "auto" }); }, { once: true });
});

/* ---------- scroll choreography ---------- */
if (G && ST && !reduce) {
  // headings are slapped on like stickers, word by word (Arabic keeps its joins), letters for English
  if (SPL) (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => $$("main .head").forEach(h => {
    const ar = $(".ar", h), en = $(".en", h); if (!ar) return;
    const w = new SPL(ar, { type: "words" }), c = en ? new SPL(en, { type: "chars" }) : null;
    const tl = G.timeline({ paused: true });
    tl.from(w.words, { scale: 2.2, rotation: () => rnd(-14, 14), opacity: 0, duration: .7, ease: "back.out(2.2)", stagger: .12 });
    if (c) tl.from(c.chars, { y: -30, rotation: () => rnd(-40, 40), opacity: 0, duration: .5, ease: "back.out(2)", stagger: .015 }, "-=.3");
    if (h.closest("#enter")) { window.__heroHead = tl; return; } // the hero heading plays after the vortex
    ST.create({ trigger: h, start: "top 88%", onEnter: () => tl.restart(), onEnterBack: () => tl.restart() });
  }));

  // the red dotted trail draws itself and a rose walks along it
  if (window.DrawSVGPlugin && window.MotionPathPlugin) {
    G.set("#trailReveal", { drawSVG: "0%" });
    G.timeline({ scrollTrigger: { trigger: "#fatma", start: "top 70%", end: "bottom 40%", scrub: 1 } })
      .to("#trailReveal", { drawSVG: "100%", ease: "none" }, 0)
      .to("#trailRose", { motionPath: { path: "#trail", align: "#trail", alignOrigin: [.5, .5], autoRotate: false }, rotation: 360, ease: "none" }, 0)
      .from("#fatma .knots circle", { scale: 0, transformOrigin: "50% 50%", stagger: .2, ease: "back.out(3)" }, 0);
  }

  // scenes: the two strips slide against each other
  G.fromTo("#stripA", { xPercent: 0 }, { xPercent: -45, ease: "none", scrollTrigger: { trigger: "#scenes", start: "top bottom", end: "bottom top", scrub: true } });
  G.fromTo("#stripB", { xPercent: -45 }, { xPercent: 0, ease: "none", scrollTrigger: { trigger: "#scenes", start: "top bottom", end: "bottom top", scrub: true } });

  // speech bubbles pop like gum every time you enter
  $$(".bubble, #stage .later .q").forEach(b => ST.create({
    trigger: b, start: "top 90%",
    onEnter: () => G.fromTo(b, { scale: 0.2, rotation: -10, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, transformOrigin: "30% 100%", duration: .85, ease: "elastic.out(1,.55)", overwrite: "auto" }),
    onEnterBack: () => G.fromTo(b, { scale: 0.2, rotation: -10, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, transformOrigin: "30% 100%", duration: .85, ease: "elastic.out(1,.55)", overwrite: "auto" })
  }));

  // EVERY room re-assembles and gathers its images EVERY time you enter (scroll down OR back up!)
  const bindRoom = (trigger, sel, extra) => ST.create({
    trigger, start: "top 68%", end: "bottom 20%",
    onEnter: () => assemble(sel, extra),
    onEnterBack: () => assemble(sel, extra)
  });

  bindRoom("#enter", "#enter .pc, #enter .hero-cut, #enter .note, #enter .tags .tag", () => {
    window.__heroHead && window.__heroHead.restart();
  });
  bindRoom("#fatma", "#fatma .clock, #fatma .gears, #fatma .frame, #fatma .cap, #fatma .page, #fatma .rose-f", () => {
    G.fromTo("#fatma .yr", { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: .7, ease: "expo.out", overwrite: "auto" });
  });
  bindRoom("#voice", "#voice .pc:not(.rose), #voice .puppet, #voice .info, #voice .songs .tag", () => {
    G.fromTo("#voice .halo", { scale: 0.2, opacity: 0 }, { scale: 1, opacity: 1, duration: 1.0, ease: "back.out(1.4)", overwrite: "auto" });
    G.fromTo("#voice #vinyl, #voice #vlabel", { scale: 0.4, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.9, ease: "back.out(1.4)", overwrite: "auto" });
    G.fromTo("#voice .rose", { scale: 0.4, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.9, ease: "back.out(1.4)", overwrite: "auto" });
  });
  bindRoom("#scenes", "#scenes .film-badge, #scenes .b1");
  bindRoom("#mahfouz", "#mahfouz .pc, #mahfouz .quote, #mahfouz .projector");
  bindRoom("#stage", "#stage .frame, #stage .lantern, #stage .poster, #stage .rose-s, #stage .later .q");
  bindRoom("#farewell", "#farewell .obit, #farewell .late, #farewell .rframe, #farewell .facts p", () => {
    G.fromTo("#farewell .halo", { scale: 0.2, opacity: 0 }, { scale: 1, opacity: 1, duration: 1.0, ease: "back.out(1.4)", overwrite: "auto" });
  });
  ST.batch("#archive figure", {
    start: "top 94%",
    onEnter: els => G.fromTo(els, { y: -60, rotation: () => rnd(-10, 10), scale: 0.86, opacity: 0 }, { y: 0, rotation: 0, scale: 1, opacity: 1, stagger: .035, duration: .8, ease: "back.out(1.5)", overwrite: "auto" }),
    onEnterBack: els => G.fromTo(els, { y: 50, rotation: () => rnd(-8, 8), scale: 0.9, opacity: 0 }, { y: 0, rotation: 0, scale: 1, opacity: 1, stagger: .03, duration: .7, ease: "power3.out", overwrite: "auto" })
  });

  // gentle continuous ambient motion on static props from the start
  $$("#enter .pc, #fatma .rose-f, #voice .pc, #mahfouz .pc, #stage .rose-s, #stage .poster, #farewell .obit").forEach(startAmbient);

  // hero layers drift with the cursor
  if (fine) {
    const mv = $$("#enter .pc").map(el => ({ d: +el.dataset.d || 1, x: G.quickTo(el, "x", { duration: 1, ease: "power3" }), y: G.quickTo(el, "y", { duration: 1, ease: "power3" }) }));
    $("#enter").addEventListener("pointermove", e => { if (DR && e.buttons) return; const nx = e.clientX / innerWidth - .5, ny = e.clientY / innerHeight - .5; mv.forEach(m => { m.x(nx * 40 * m.d); m.y(ny * 28 * m.d); }); });
  }
  G.to("#enter .hero-cut", { yPercent: 12, ease: "none", scrollTrigger: { trigger: "#enter", start: "top top", end: "bottom top", scrub: true } });

  // coquette: pinned horizontal film, prints lean with speed
  const track = $("#track"), dist = () => track.scrollWidth - innerWidth;
  const lean = $$("#coquette .item").map(el => G.quickTo(el, "rotation", { duration: .5 }));
  const hz = G.to(track, { x: () => -dist(), ease: "none", scrollTrigger: { trigger: "#coquette", start: "top top", end: () => "+=" + dist(), pin: true, scrub: .7, invalidateOnRefresh: true, onUpdate: s => { const v = G.utils.clamp(-6, 6, s.getVelocity() / -400); lean.forEach(q => q(v)); } } });
  $$("#coquette .pair").forEach((it, i) => {
    const s = $(".step", it), cv = $(".cover", it);
    const out = G.timeline({ paused: true }); if (s) out.to(s, { scale: 1.22, xPercent: i % 2 ? 10 : -10, yPercent: -12, rotation: i % 2 ? 5 : -5, filter: "drop-shadow(0 30px 30px rgba(0,0,0,.45))", duration: .9, ease: "back.out(1.6)" }); out.to(cv, { filter: "brightness(.55) saturate(.6)", duration: .6 }, 0);
    ST.create({ trigger: it, containerAnimation: hz, start: "left 70%", end: "right 30%", onToggle: self => self.isActive ? out.play() : out.reverse() });
  });
  G.from("#coquette .knot", { scale: 0, stagger: .1, ease: "back.out(3)", scrollTrigger: { trigger: "#coquette", start: "top 60%" } });

  // floating sheet music when the song plays
  $$("#voice .float").forEach((el, i) => G.to(el, { y: -30, rotation: "+=10", duration: 2 + i, repeat: -1, yoyo: true, ease: "sine.inOut" }));
  G.to("#stars img", { scale: 1.2, rotation: "+=20", duration: 1.4, repeat: -1, yoyo: true, stagger: .2, ease: "sine.inOut" });
  G.to("#fatma .gears", { rotation: "+=360", duration: 40, repeat: -1, ease: "none" });
}
makeDraggable($$("#enter .pc:not(.portal-coquette), #enter .hero-cut, #voice .pc:not(#radio), #mahfouz .pc, #coquette .item .pc:not(.print), #fatma .rose-f, #stage .rose-s"));

/* ---------- nav state + Three.js room palette morphing + Chapter HUD ---------- */
const CHAPTERS = {
  enter: ["01 / 08", "المدخل"],
  fatma: ["02 / 08", "الساعة"],
  coquette: ["03 / 08", "الدلوعة"],
  voice: ["04 / 08", "الصوت"],
  scenes: ["05 / 08", "مشاهد"],
  mahfouz: ["06 / 08", "محفوظ"],
  stage: ["07 / 08", "المسرح"],
  farewell: ["08 / 08", "الوداع"],
  archive: ["08 / 08", "الأرشيف"]
};
const navs = $$(".top nav a[href^='#']"), chapNum = $("#chapNum"), chapName = $("#chapName");
$$("main > section").forEach(sec => ST && ST.create({
  trigger: sec.parentElement.classList.contains("pin-spacer") ? sec.parentElement : sec,
  start: "top 50%",
  end: "bottom 50%",
  onToggle: s => {
    if (!s.isActive) return;
    navs.forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + sec.id));
    if (window.SHADIA_GL && sec.dataset.room) window.SHADIA_GL.setRoom(sec.dataset.room);
    if (CHAPTERS[sec.id] && chapNum && chapName) {
      chapNum.textContent = CHAPTERS[sec.id][0];
      chapName.textContent = CHAPTERS[sec.id][1];
    }
  }
}));

/* ---------- interactive archive fun facts rotator ---------- */
const FACTS = [
  "Her screen name “Shadia” was inspired by a joyful singing bird — chosen when she made her debut at just sixteen years old.",
  "She turned down numerous offers after retiring in the mid-1980s, saying she wanted audiences to remember her at her brightest.",
  "Her 1980 play Raya wa Sakina with Soheir El-Bably became one of the most iconic comedy-dramas in Arab theatre history.",
  "Nobel laureate Naguib Mahfouz praised her as the actress who gave his literary heroines “body, blood, and a distinctive form.”",
  "She famously recorded the patriotic anthem Ya Habibti Ya Masr, which remains a national classic decades later."
];
let factIdx = 0;
const factText = $("#factText"), nextFactBtn = $("#nextFactBtn");
if (factText && nextFactBtn) {
  nextFactBtn.addEventListener("click", () => {
    factIdx = (factIdx + 1) % FACTS.length;
    if (G && !reduce) {
      G.to(factText, {
        opacity: 0, y: -8, duration: 0.2,
        onComplete: () => {
          factText.textContent = FACTS[factIdx];
          G.fromTo(factText, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.35, ease: "power2.out" });
        }
      });
    } else {
      factText.textContent = FACTS[factIdx];
    }
  });
}

/* ---------- scroll progress bar & Three.js scroll velocity ---------- */
if (G && ST) {
  const bar = $("#scrollBar");
  ST.create({
    trigger: document.body,
    start: "top top",
    end: "bottom bottom",
    onUpdate: self => {
      if (bar) bar.style.transform = `scaleX(${self.progress})`;
      if (window.SHADIA_GL) window.SHADIA_GL.scrollVel = self.getVelocity() / 1200;
    }
  });

  // animated counters in #legacy (replay every time you enter!)
  if (!reduce) {
    const playLegacy = () => {
      $$("#legacy .num").forEach(el => {
        const target = +el.dataset.count || 0, suf = el.dataset.suffix || "";
        const obj = { v: 0 };
        G.killTweensOf(obj);
        G.to(obj, {
          v: target, duration: 1.35, ease: "power3.out",
          onUpdate: () => { el.textContent = Math.round(obj.v) + suf; }
        });
      });
      G.fromTo("#legacy .stat-card", { y: 42, scale: 0.92, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: .8, stagger: .08, ease: "back.out(1.5)", overwrite: "auto" });
      G.fromTo("#legacy .fact-bar", { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: .75, delay: .2, ease: "power3.out", overwrite: "auto" });
    };
    ST.create({ trigger: "#legacy", start: "top 82%", onEnter: playLegacy, onEnterBack: playLegacy });

    const playFooter = () => G.fromTo("footer.finale .finale-title, footer.finale .back-top-btn, footer.finale .finale-col", { y: 38, opacity: 0 }, { y: 0, opacity: 1, duration: .8, stagger: .09, ease: "power3.out", overwrite: "auto" });
    ST.create({ trigger: "footer.finale", start: "top 86%", onEnter: playFooter, onEnterBack: playFooter });
  }
}

/* ---------- custom magnetic cursor + contextual labels ---------- */
if (fine && G && !reduce) {
  const ring = $("#cursorRing"), lab = $("#cursorLabel");
  if (ring && lab) {
    const qx = G.quickTo(ring, "x", { duration: .18, ease: "power3" });
    const qy = G.quickTo(ring, "y", { duration: .18, ease: "power3" });
    addEventListener("pointermove", e => { ring.classList.add("active"); qx(e.clientX); qy(e.clientY); }, { passive: true });
    addEventListener("pointerleave", () => ring.classList.remove("active"));
    document.addEventListener("pointerover", e => {
      const t = e.target;
      let txt = "";
      if (t.closest("[data-mem], .print, #archive figure")) txt = "OPEN";
      else if (t.closest("#clock")) txt = "TURN";
      else if (t.closest("#vinyl")) txt = "SPIN";
      else if (t.closest("#radio, #recBtn")) txt = "PLAY";
      else if (t.closest("#cl, #cr")) txt = "PULL";
      else if (t.closest("#backTopBtn")) txt = "TOP ↑";
      else if (t.closest(".pc, #enter .hero-cut")) txt = "DRAG";
      if (txt) { lab.textContent = txt; ring.classList.add("label"); }
      else { ring.classList.remove("label"); }
    });
  }

  // subtle 3D tilt on archive cards
  document.addEventListener("pointermove", e => {
    const card = e.target.closest("#archive figure");
    if (!card) return;
    const r = card.getBoundingClientRect();
    const rx = ((e.clientY - r.top) / r.height - 0.5) * -10;
    const ry = ((e.clientX - r.left) / r.width - 0.5) * 10;
    G.to(card, { rotateX: rx, rotateY: ry, duration: .3, ease: "power2.out" });
  }, { passive: true });
  document.addEventListener("pointerout", e => {
    const card = e.target.closest("#archive figure");
    if (card) G.to(card, { rotateX: 0, rotateY: 0, duration: .45, ease: "power2.out" });
  });
}

document.addEventListener("click", e => {
  if (window.SHADIA_GL && window.SHADIA_GL.triggerBurst) window.SHADIA_GL.triggerBurst(e.clientX, e.clientY);
  const a = e.target.closest('a[href^="#"]'); if (!a) return; const t = $(a.getAttribute("href")); if (!t) return; e.preventDefault(); t.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
});

/* ---------- interactive cinema mood switcher ---------- */
const moodBtn = $("#moodBtn"), moods = ["velvet", "noir", "ruby"];
let moodIdx = 0;
if (moodBtn) {
  moodBtn.addEventListener("click", () => {
    moodIdx = (moodIdx + 1) % moods.length;
    const m = moods[moodIdx];
    document.documentElement.dataset.mood = m;
    moodBtn.textContent = m.toUpperCase();
    if (G && !reduce) G.fromTo(moodBtn, { scale: 0.88 }, { scale: 1, duration: 0.35, ease: "back.out(2)" });
  });
}

addEventListener("load", () => ST && ST.refresh());
}
