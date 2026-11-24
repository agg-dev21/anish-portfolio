/* The concept lot: four made-up people, each in a room of their own, each name something you play with.
   None of them uses a gesture from the normal portfolios page (shape the clay, pluck the string, grow the vines, pull the cloth):
   Tolu: toss the wok.  Elena: hold to blow the glass.  Tomás: flick the flipbook.  Mei: fold the paper. */
(() => {
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const TAU = Math.PI * 2;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
// on a phone, what you hear you also feel; the phone version (garage-phone.js) drives tilt through window.LX
const coarse = matchMedia('(pointer: coarse)').matches;
const buzz = ms => { if (coarse && navigator.vibrate) try { navigator.vibrate(ms); } catch (_) {} };
const LX = window.LX = window.LX || {};

/* a stage: canvas fitted to its box, a loop that runs only while it's on screen */
function stage(id) {
  const el = document.getElementById(id); if (!el) return null;
  const cv = el.querySelector('canvas'), c = cv.getContext('2d');
  const S = { el, cv, c, w: 0, h: 0, t: 0, on: false, raf: 0, last: 0, draw: null, resized: null };
  const size = () => { const r = cv.getBoundingClientRect(), d = Math.min(coarse ? 1.5 : 2, devicePixelRatio || 1); S.w = r.width; S.h = r.height; S.d = d; cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d); c.setTransform(d, 0, 0, d, 0, 0); S.resized && S.resized(); };
  new ResizeObserver(size).observe(cv);
  const tick = now => { const dt = Math.min(.05, S.last ? (now - S.last) / 1000 : .016); S.last = now; S.t += dt; if (S.w && S.draw && fontsOk) S.draw(dt); if (S.on) S.raf = requestAnimationFrame(tick); };
  new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && !S.on) { S.on = true; S.last = 0; S.raf = requestAnimationFrame(tick); } else if (!e.isIntersecting) { S.on = false; cancelAnimationFrame(S.raf); S.away && S.away(); } }), { rootMargin: '80px' }).observe(el);
  S.local = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  S.used = () => el.classList.add('used');
  return S;
}
let fontsOk = false; (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { fontsOk = true; });
const rng = seed => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
// fit a line of text to a width: returns the font size
const fit = (c, text, font, maxW, maxSize) => { c.font = font(100); return Math.min(maxSize, 100 * maxW / c.measureText(text).width); };

/* sound: one context, made on the first touch */
let actx = null;
const audio = () => { if (!actx) { try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (_) { return null; } } if (actx.state === 'suspended') actx.resume(); return actx; };
let noiseBuf = null;
const noise = (dur, gain, hp = 800, lp = 9000, at = 0) => {
  const a = audio(); if (!a) return; const t = a.currentTime + at;
  if (!noiseBuf) { noiseBuf = a.createBuffer(1, a.sampleRate, a.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const s = a.createBufferSource(), g = a.createGain(), h = a.createBiquadFilter(), l = a.createBiquadFilter();
  s.buffer = noiseBuf; h.type = 'highpass'; h.frequency.value = hp; l.type = 'lowpass'; l.frequency.value = lp;
  g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  s.connect(h); h.connect(l); l.connect(g); g.connect(a.destination); s.start(t, Math.random() * .5); s.stop(t + dur + .02);
};
const ping = (f, dur, gain, type = 'sine', at = 0) => {
  const a = audio(); if (!a) return; const t = a.currentTime + at, o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + .02);
};


/* ── 1. Tolu Adeyemi: her name, chopped, in a wok over the flame. Flick the wok and toss it; leave it and it settles back into her name. ── */
{
  const S = stage('lWok'); if (S) {
    const NAME = 'TOLU ADEYEMI', COLS = ['#d7261e', '#f28c28', '#4caf50', '#f3e3b5', '#d7261e', '#f28c28', '#4caf50', '#f3e3b5', '#d7261e', '#f28c28', '#4caf50'];
    const font = s => `400 ${s}px "Dela Gothic One", system-ui, sans-serif`;
    let L = [], kitchen = null, wok = { x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0, tilt: 0 }, grab = null, flare = 0, calm = 0, lastSizzle = 0, steam = [], lastY = 0;
    const geo = () => { const { w, h } = S, R = Math.min(w * (w < 640 ? .42 : .3), h * .42); return { R, rl: R * .105, restX: w / 2, restY: h * .42 }; };
    // the wok is a bowl: the lower part of a circle of radius R around (wok.x, wok.y)
    const layout = () => {
      const { R, rl, restX, restY } = geo(); wok.x = wok.tx = restX; wok.y = wok.ty = restY; L = [];
      const chars = [...NAME].filter(c => c !== ' ');
      chars.forEach((ch, i) => { const hx = homeOf(i, chars.length); L.push({ ch, x: hx[0], y: hx[1], vx: 0, vy: 0, a: 0, va: 0, col: COLS[i % COLS.length], i, inAir: false }); });
      kitchen = null;
    };
    // where each letter sits when it reads: a line along the bottom of the bowl, in two rows if it must
    const homeOf = (i, n) => { const { R, rl } = geo(), per = Math.ceil(n / 2), row = i < 4 ? 0 : 1, rowN = row ? n - 4 : 4, k = row ? i - 4 : i, span = rl * 2.05 * rowN; return [wok.x - span / 2 + rl * 2.05 * (k + .5), wok.y + R * (row ? .62 : .32)]; };
    const makeKitchen = () => {
      const { w, h } = S, d = S.d; kitchen = document.createElement('canvas'); kitchen.width = Math.ceil(w * d); kitchen.height = Math.ceil(h * d);
      const g = kitchen.getContext('2d'); g.scale(d, d);
      const bg = g.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, '#231a14'); bg.addColorStop(1, '#120d0a'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
      // tiles behind the range
      const t = Math.max(34, Math.min(w, h) / 12); g.strokeStyle = 'rgba(255,240,220,.05)'; g.lineWidth = 1; for (let y = 0; y < h * .78; y += t) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } for (let x = 0; x < w; x += t) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h * .78); g.stroke(); }
      // the range top and the burner
      g.fillStyle = '#2b2b2e'; g.fillRect(0, h * .84, w, h * .16); g.fillStyle = '#3b3b40'; g.fillRect(0, h * .84, w, 5);
      const { restX } = geo(); g.fillStyle = '#18181a'; g.beginPath(); g.ellipse(restX, h * .86, w * .1, 10, 0, 0, TAU); g.fill();
    };
    S.resized = () => { L = []; };
    const sizzle = v => { const now = performance.now(); if (v < 60 || now - lastSizzle < 70) return; lastSizzle = now; const k = clamp(v / 900, .05, .45); noise(.18 + k * .3, k, 2500, 11000); buzz(Math.round(4 + k * 20)); for (let q = 0; q < 2; q++) steam.push({ x: wok.x + (Math.random() - .5) * 60, y: wok.y, l: 1, r: 10 + Math.random() * 14 }); };
    const toss = (strength = 1) => { L.forEach(l => { l.vy = -(S.h * (1.05 + Math.random() * .5)) * strength; l.vx += (Math.random() - .5) * 320 * strength; l.va += (Math.random() - .5) * 14 * strength; }); flare = 1; calm = 0; noise(.08, .25, 300, 2500); buzz(20); S.used(); };
    S.el.addEventListener('pointerdown', e => { const [x, y] = S.local(e); grab = { ox: wok.x - x, oy: wok.y - y, id: e.pointerId }; lastY = y; S.used(); audio(); try { S.el.setPointerCapture(e.pointerId); } catch (_) {} });
    S.el.addEventListener('touchstart', e => e.preventDefault(), { passive: false });
    S.el.addEventListener('pointermove', e => { if (!grab || e.pointerId !== grab.id) return; const [x, y] = S.local(e); const { R } = geo(); wok.tx = clamp(x + grab.ox, R, S.w - R); wok.ty = clamp(y + grab.oy, S.h * .3, S.h * .62); });
    ['pointerup', 'pointercancel'].forEach(t => S.el.addEventListener(t, () => { grab = null; }));
    S.el.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowUp') { e.preventDefault(); audio(); toss(1); } });
    LX.chef = { toss: k => toss(clamp(k, .5, 1.4)) };
    S.draw = dt => {
      const { c, w, h } = S; if (!L.length) layout(); if (!kitchen) makeKitchen();
      const { R, rl, restX, restY } = geo();
      // the wok: follows your hand with a little weight; left alone it rests on the flame with a cook's idle shake
      if (!grab) { wok.tx = restX + Math.sin(S.t * 3.1) * 3; wok.ty = restY; }
      const px = wok.x, py = wok.y;
      wok.x += (wok.tx - wok.x) * Math.min(1, dt * 14); wok.y += (wok.ty - wok.y) * Math.min(1, dt * 14);
      const wvx = (wok.x - px) / Math.max(dt, .001), wvy = (wok.y - py) / Math.max(dt, .001);
      wok.tilt += (clamp(wvx * .0006, -.25, .25) - wok.tilt) * Math.min(1, dt * 8);
      // the letters: gravity, the bowl, each other; a hard upward jerk of the wok sends them flying
      const sub = 3, G = h * 2.2;
      for (let s = 0; s < sub; s++) {
        const st = dt / sub;
        L.forEach(l => {
          l.vy += G * st; l.x += l.vx * st; l.y += l.vy * st; l.a += l.va * st; l.va *= Math.pow(.4, st);
          const dx = l.x - wok.x, dy = l.y - wok.y, d = Math.hypot(dx, dy), inBowl = dy > -R * .05;
          if (inBowl && d > R - rl) {
            const nx = dx / d, ny = dy / d; l.x = wok.x + nx * (R - rl); l.y = wok.y + ny * (R - rl);
            const rvx = l.vx - wvx, rvy = l.vy - wvy, vn = rvx * nx + rvy * ny;
            if (vn > 0) { l.vx -= (1.35 * vn) * nx; l.vy -= (1.35 * vn) * ny; if (l.inAir) sizzle(vn); }
            l.vx = lerp(l.vx, wvx, .04); l.vy = lerp(l.vy, wvy, .04); l.inAir = false;
            if (wvy < -500 && ny > .2) { l.vy = Math.max(-S.h * 1.6, Math.min(l.vy, wvy * 1.1)); l.vx += wvx * .3 + (Math.random() - .5) * 120; l.va += (Math.random() - .5) * 10; l.inAir = true; flare = 1; calm = 0; }   // the toss
          } else if (!inBowl || d < R - rl * 1.2) l.inAir = l.inAir || l.vy < -50;
          if (l.y > h * .84 - rl) { l.y = h * .84 - rl; l.vy *= -.3; l.vx *= .7; l.miss = (l.miss || 0) + st; if (l.miss > .6) { l.miss = 0; l.x = wok.x + (Math.random() - .5) * R; l.y = wok.y - R * 1.2; l.vx = 0; l.vy = 0; } }   // dropped on the stove: back in it goes
          l.vx *= Math.pow(.6, st);
        });
        for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const p = L[i], q = L[j], dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1, min = rl * 1.9; if (d < min) { const k = (min - d) / d / 2; p.x -= dx * k; p.y -= dy * k; q.x += dx * k; q.y += dy * k; } }
      }
      // left still a moment, the pieces shuffle back into her name
      if (grab && Math.hypot(wvx, wvy) > 80) calm = 0; else calm += dt;            // tosses reset it too
      if (calm > 1.8) L.forEach(l => { const [hx, hy] = homeOf(l.i, L.length), k = Math.min(1, dt * 4); l.x += (hx - l.x) * k; l.y += (hy - l.y) * k; l.vx = wvx; l.vy = wvy; l.va = 0; l.a += (Math.round(l.a / TAU) * TAU - l.a) * Math.min(1, dt * 5); });
      flare = Math.max(0, flare - dt * 1.6);
      c.drawImage(kitchen, 0, 0, w, h);
      // the flame, flaring when you toss
      const fy = h * .84, fx = restX;
      for (let k = 0; k < 9; k++) { const x = fx + (k - 4) * w * .018, hh = h * (.06 + .05 * Math.random() + flare * .14); const gr = c.createLinearGradient(0, fy, 0, fy - hh); gr.addColorStop(0, 'rgba(70,140,255,.9)'); gr.addColorStop(.4, 'rgba(255,150,40,.75)'); gr.addColorStop(1, 'rgba(255,200,80,0)'); c.fillStyle = gr; c.beginPath(); c.moveTo(x - 9, fy); c.quadraticCurveTo(x, fy - hh * 1.3, x + 9, fy); c.fill(); }
      const gl = c.createRadialGradient(fx, fy, 0, fx, fy, w * .35); gl.addColorStop(0, `rgba(255,140,40,${.12 + flare * .25})`); gl.addColorStop(1, 'rgba(255,140,40,0)'); c.fillStyle = gl; c.fillRect(0, 0, w, h);
      // steam
      steam.forEach(p => { p.y -= dt * 60; p.r += dt * 18; p.l -= dt * .7; c.fillStyle = `rgba(240,235,225,${Math.max(0, p.l) * .12})`; c.beginPath(); c.arc(p.x + Math.sin(p.y * .05) * 8, p.y, p.r, 0, TAU); c.fill(); });
      steam = steam.filter(p => p.l > 0); if (Math.random() < .08) steam.push({ x: wok.x + (Math.random() - .5) * R, y: wok.y - R * .1, l: .8, r: 8 });
      // the wok's back wall, the letters, then its front lip so they sit inside it
      c.save(); c.translate(wok.x, wok.y); c.rotate(wok.tilt);
      const bw = c.createRadialGradient(0, R * .2, R * .2, 0, 0, R); bw.addColorStop(0, '#3a3a3e'); bw.addColorStop(1, '#141416'); c.fillStyle = bw; c.beginPath(); c.arc(0, 0, R, 0, Math.PI); c.closePath(); c.fill();
      c.restore();
      L.forEach(l => {
        c.save(); c.translate(l.x, l.y); c.rotate(l.a); c.font = font(rl * 1.55); c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillStyle = 'rgba(0,0,0,.35)'; c.fillText(l.ch, 2, 3); c.fillStyle = l.col; c.fillText(l.ch, 0, 0);
        c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 1.5; c.strokeText(l.ch, 0, 0); c.fillStyle = 'rgba(255,255,255,.25)'; c.fillText(l.ch, -1, -1.5); c.fillStyle = l.col; c.fillText(l.ch, .5, .5);   // a sheen of oil
        c.restore();
      });
      c.save(); c.translate(wok.x, wok.y); c.rotate(wok.tilt);
      c.strokeStyle = '#4a4a50'; c.lineWidth = Math.max(5, R * .05); c.beginPath(); c.arc(0, 0, R, .02, Math.PI - .02); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, R * .985, Math.PI * .15, Math.PI * .5); c.stroke();
      c.strokeStyle = '#6a6a72'; c.lineWidth = 5; c.beginPath(); c.moveTo(-R, 0); c.lineTo(R, 0); c.stroke();
      // the handle, wood, out to the right
      c.fillStyle = '#5b3a22'; c.beginPath(); c.roundRect(R * .98, -R * .08, R * .9, R * .16, R * .08); c.fill(); c.fillStyle = '#8a8a90'; c.fillRect(R * .9, -R * .05, R * .14, R * .1);
      c.restore();
    };
  }
}

/* ── 2. Elena Moretti: her name in a gather of molten glass. Hold to blow it up; let go and it cools into a piece of its own. Too far and it pops. ── */
{
  const S = stage('lGlass'); if (S) {
    const TINTS = ['#2bb3a3', '#2a5bd7', '#e0a020', '#c2386b', '#7d4cc2', '#3fae5a'];
    const font = s => `italic 400 ${s}px "Instrument Serif", Georgia, serif`;
    let studio = null, phase = 'gather', t0 = 0, r = 0, heat = 1, piece = null, shelf = [], shards = [], blowing = false, breathT = 0, breath = null, n = 0, tinkT = 0;
    const geo = () => { const { w, h } = S, narrow = w < 640, rMax = Math.min(w * (narrow ? .3 : .2), h * .34); return { px: narrow ? w * .02 : w * .14, py: h * .5, pipe: narrow ? w * .3 : w * .28, rMax, r0: rMax * .22, narrow }; };
    const newPiece = () => { n++; const rr = rng(n * 977 + 13); piece = { tint: TINTS[n % TINTS.length], lobes: [2, 3, 4, 5].map(k => ({ k, a: rr() * .09, p: rr() * TAU })), sag: .05 + rr() * .12, neck: .3 + rr() * .3 }; };
    const shape = (R, hot, wob) => { const pts = []; for (let i = 0; i < 64; i++) { const th = i / 64 * TAU; let k = 1; piece.lobes.forEach(l => { k += l.a * Math.cos(l.k * th + l.p) * (1 - hot * .5); }); k += piece.sag * Math.max(0, Math.sin(th)) * (1 - hot * .6) + wob * Math.sin(th * 3 + S.t * 9) * .02; pts.push([Math.cos(th) * R * k * 1.06, Math.sin(th) * R * k]); } return pts; };
    const makeStudio = () => {
      const { w, h } = S, d = S.d, { px, py } = geo(); studio = document.createElement('canvas'); studio.width = Math.ceil(w * d); studio.height = Math.ceil(h * d);
      const g = studio.getContext('2d'); g.scale(d, d);
      const bg = g.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, '#20160f'); bg.addColorStop(1, '#0f0a07'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
      // brick wall, a shelf on the right for finished pieces, the bench
      const bw = Math.max(48, w / 16), bh = bw * .4; for (let y = 0, row = 0; y < h * .8; y += bh, row++) for (let x = -(row % 2) * bw / 2; x < w; x += bw) { g.fillStyle = `rgba(${90 + (x * 7 + y) % 30},${45 + (x + y * 3) % 14},${30 + (x * 3) % 10},.25)`; g.fillRect(x + 2, y + 2, bw - 4, bh - 4); }
      g.fillStyle = '#3a2618'; g.fillRect(w * (geo().narrow ? .58 : .7), h * .3, w * (geo().narrow ? .4 : .27), 10);
      g.fillStyle = '#1a120c'; g.fillRect(0, h * .82, w, h * .18); g.fillStyle = '#2c1f15'; g.fillRect(0, h * .82, w, 6);
    };
    S.resized = () => { studio = null; };
    const blowSound = on => { const a = audio(); if (!a) return;
      if (on && !breath) { if (!noiseBuf) noise(.001, .0001); const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = noiseBuf; s.loop = true; f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = .7; g.gain.value = 0; s.connect(f); f.connect(g); g.connect(a.destination); s.start(); g.gain.setTargetAtTime(.12, a.currentTime, .05); breath = { s, g, f }; }
      if (!on && breath) { const b = breath; breath = null; b.g.gain.setTargetAtTime(0, a.currentTime, .06); b.s.stop(a.currentTime + .4); } };
    const pop = () => { const { px, py, pipe } = geo(), cx = px + pipe + r; for (let k = 0; k < 40; k++) { const a = Math.random() * TAU, sp = 200 + Math.random() * 500; shards.push({ x: cx + Math.cos(a) * r * .8, y: py + Math.sin(a) * r * .8, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 150, a: Math.random() * TAU, va: (Math.random() - .5) * 20, s: 4 + Math.random() * 10, l: 1.2 }); }
      noise(.25, .5, 1500, 12000); [0, .03, .07, .12, .18].forEach(at => ping(2400 + Math.random() * 2600, .2, .05, 'sine', at)); buzz([30, 20, 50]); blowSound(false); phase = 'popped'; t0 = S.t; blowing = false; };
    const start = () => { if (phase === 'cool') { snapOff(); return; } if (phase !== 'ready' && phase !== 'blowing') return; blowing = true; phase = 'blowing'; S.used(); audio(); blowSound(true); };
    const stop = () => { if (!blowing) return; blowing = false; blowSound(false); if (phase === 'blowing') { phase = 'cooling'; t0 = S.t; } };
    const snapOff = () => { shelf.push({ pts: shape(r, 0, 0), tint: piece.tint }); if (shelf.length > 6) shelf.shift(); ping(1800, .15, .08, 'sine'); ping(2700, .12, .05, 'sine', .04); buzz(14); phase = 'gather'; t0 = S.t; };
    S.el.addEventListener('pointerdown', e => { e.preventDefault(); start(); try { S.el.setPointerCapture(e.pointerId); } catch (_) {} });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => S.el.addEventListener(t, stop));
    S.el.addEventListener('contextmenu', e => e.preventDefault());
    S.el.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); start(); } });
    S.el.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') stop(); });
    S.draw = dt => {
      const { c, w, h } = S, G = geo(); if (!studio) makeStudio(); if (!piece) newPiece();
      // the life of a piece: gather from the furnace, blow, cool, snap off; or blow too far and lose it
      if (phase === 'gather') { const k = clamp((S.t - t0) / .9, 0, 1); r = G.r0 * k; heat = 1; if (k >= 1) { phase = 'ready'; newPiece(); } }
      if (phase === 'blowing') { breathT += dt; const pulse = .55 + .45 * Math.max(0, Math.sin(breathT * 5)); r += dt * G.rMax * .42 * pulse * (1.1 - r / G.rMax * .4); heat = Math.min(1, heat + dt * .5); if (Math.sin(breathT * 5) > .98) buzz(6); if (breath && actx) breath.f.frequency.setTargetAtTime(700 + r / G.rMax * 900, actx.currentTime, .05); if (r > G.rMax) pop(); }
      if (phase === 'ready' || phase === 'blowing') heat = Math.min(1, heat + dt * .3);
      if (phase === 'cooling') { heat = Math.max(0, heat - dt * .42); if ((tinkT -= dt) < 0 && heat < .8) { tinkT = .25 + Math.random() * .5; ping(3200 + Math.random() * 1800, .08, .02, 'sine'); } if (heat <= 0) phase = 'cool'; }
      if (phase === 'popped' && S.t - t0 > 1.2) { phase = 'gather'; t0 = S.t; }
      c.drawImage(studio, 0, 0, w, h);
      // the furnace: a glory hole of orange light at the pipe's far end
      const fx = G.narrow ? -w * .05 : w * .05, fy = G.py, fr = Math.min(w, h) * .14, fl = .85 + Math.random() * .15;
      const fg = c.createRadialGradient(fx, fy, 0, fx, fy, fr * 3); fg.addColorStop(0, `rgba(255,200,90,${.55 * fl})`); fg.addColorStop(.3, `rgba(255,110,30,${.3 * fl})`); fg.addColorStop(1, 'rgba(255,90,20,0)'); c.fillStyle = fg; c.fillRect(0, 0, w, h);
      c.fillStyle = '#2a1d14'; c.beginPath(); c.arc(fx, fy, fr * 1.25, 0, TAU); c.fill(); c.fillStyle = `rgba(255,${170 + Math.random() * 40 | 0},80,1)`; c.beginPath(); c.arc(fx, fy, fr * .8, 0, TAU); c.fill();
      // the shelf of finished pieces
      shelf.forEach((p, i) => { const sx = w * (G.narrow ? .64 : .73) + i * Math.min(w * .045, 48), sy = h * .3, k = .2; c.save(); c.translate(sx, sy); c.scale(k, k); const minY = Math.max(...p.pts.map(q => q[1])); c.translate(0, -minY); c.fillStyle = p.tint + 'aa'; c.beginPath(); p.pts.forEach(([x, y], j) => j ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fill(); c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 6; c.stroke(); c.restore(); });
      // the blowpipe
      const cx = G.px + G.pipe + r * 1.02, cy = G.py;
      c.strokeStyle = '#8a8f96'; c.lineWidth = Math.max(5, G.rMax * .05); c.lineCap = 'round'; c.beginPath(); c.moveTo(G.px - w * .2, cy); c.lineTo(G.px + G.pipe, cy); c.stroke(); c.lineCap = 'butt';
      if (phase !== 'popped') {
        const hot = heat, pts = shape(Math.max(2, r), hot, blowing ? 1 : 0);
        // the glass: white-hot orange while it's soft, its own colour once it cools
        c.save(); c.translate(cx, cy);
        if (hot > .05) { c.shadowColor = `rgba(255,140,40,${hot})`; c.shadowBlur = r * .6 * hot; }
        const gr = c.createRadialGradient(-r * .25, -r * .3, r * .1, 0, 0, r * 1.15);
        const cool = piece.tint;
        if (hot > .5) { gr.addColorStop(0, '#fff6d0'); gr.addColorStop(.5, '#ffb347'); gr.addColorStop(1, '#ff6a1a'); }
        else { gr.addColorStop(0, 'rgba(255,255,255,.75)'); gr.addColorStop(.35, cool + 'cc'); gr.addColorStop(1, cool + 'ee'); }
        c.fillStyle = gr; c.beginPath(); pts.forEach(([x, y], j) => j ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fill(); c.shadowBlur = 0;
        if (hot > .05 && hot <= .5) { c.globalAlpha = hot * 2; const g2 = c.createRadialGradient(-r * .25, -r * .3, r * .1, 0, 0, r * 1.15); g2.addColorStop(0, '#fff6d0'); g2.addColorStop(.5, '#ffb347'); g2.addColorStop(1, '#ff6a1a'); c.fillStyle = g2; c.fill(); c.globalAlpha = 1; }
        // the neck back to the pipe
        c.fillStyle = hot > .3 ? '#ff8a2a' : cool + 'cc'; c.beginPath(); c.moveTo(-r * 1.02, -r * piece.neck * .5); c.lineTo(-r * 1.02 - G.pipe * .12, -4); c.lineTo(-r * 1.02 - G.pipe * .12, 4); c.lineTo(-r * 1.02, r * piece.neck * .5); c.fill();
        // her name in the glass, stretched as it grows
        if (r > G.r0 * .7) {
          const fs = r * .34; c.font = font(fs); c.textAlign = 'center'; c.textBaseline = 'middle';
          c.fillStyle = hot > .3 ? `rgba(255,255,240,${.55 + hot * .35})` : 'rgba(255,255,255,.82)'; c.fillText('Elena', 0, -fs * .45); c.fillText('Moretti', 0, fs * .55);
          if (hot <= .3) { c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 1; c.strokeText('Elena', 1, -fs * .45 + 1); c.strokeText('Moretti', 1, fs * .55 + 1); }
        }
        // a highlight on the glass, and a warning shimmer when it's about to go
        c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = Math.max(2, r * .05); c.beginPath(); c.arc(-r * .2, -r * .2, r * .62, Math.PI * 1.1, Math.PI * 1.45); c.stroke();
        if (phase === 'blowing' && r > G.rMax * .8) { c.strokeStyle = `rgba(255,255,255,${(r / G.rMax - .8) * 4 * (.5 + .5 * Math.sin(S.t * 40))})`; c.lineWidth = 2; c.beginPath(); pts.forEach(([x, y], j) => j ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.stroke(); }
        c.restore();
      }
      shards.forEach(p => { p.vy += 900 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.va * dt; p.l -= dt; if (p.y > h * .82) { p.y = h * .82; p.vy *= -.3; p.vx *= .6; } c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.globalAlpha = clamp(p.l, 0, 1); c.fillStyle = 'rgba(255,190,110,.85)'; c.beginPath(); c.moveTo(0, -p.s); c.lineTo(p.s * .6, p.s * .4); c.lineTo(-p.s * .5, p.s * .3); c.closePath(); c.fill(); c.restore(); });
      shards = shards.filter(p => p.l > 0);
      // what to do next, on the bench
      const say = phase === 'ready' ? 'HOLD TO BLOW' : phase === 'blowing' ? (r > G.rMax * .8 ? 'CAREFUL…' : 'BLOWING') : phase === 'cooling' ? 'COOLING' : phase === 'cool' ? 'TAP TO SNAP IT OFF' : phase === 'popped' ? 'TOO FAR! GATHERING MORE' : 'GATHERING';
      c.fillStyle = 'rgba(246,231,210,.75)'; c.font = '700 12px "Space Mono", monospace'; c.textAlign = 'right'; c.fillText(say, w - 18, h - 20); c.textAlign = 'left';
    };
  }
}

/* ── 3. Tomás Reyes: a flipbook of clay letters. Flick the pages; how fast you flick is how fast it plays. ── */
{
  const S = stage('lFlip'); if (S) {
    const ROWS = ['TOMÁS', 'REYES'], CLAY = ['#e8457a', '#f4a51c', '#1fa0a0', '#7a4bc4', '#e8457a', '#1fa0a0', '#f4a51c', '#7a4bc4', '#e8457a', '#f4a51c'], N = 48;
    const font = s => `800 ${s}px "Bricolage Grotesque", system-ui, sans-serif`;
    let desk = null, fp = 0, v = 0, drag = null, lastF = 0, turn = 0, lastTick = 0;
    const geo = () => { const { w, h } = S, bw = Math.min(w * .8, h * 1.25), bh = bw * .68; return { bx: (w - bw) / 2, by: (h - bh) / 2, bw, bh }; };
    const makeDesk = () => {
      const { w, h } = S, d = S.d; desk = document.createElement('canvas'); desk.width = Math.ceil(w * d); desk.height = Math.ceil(h * d);
      const g = desk.getContext('2d'); g.scale(d, d); const r = rng(5);
      g.fillStyle = '#8a5a36'; g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(60,30,10,.25)'; g.lineWidth = 2; for (let y = 0; y < h; y += 14) { g.beginPath(); g.moveTo(0, y + r() * 4); for (let x = 0; x < w; x += 40) g.lineTo(x, y + Math.sin(x * .01 + y) * 3 + r() * 2); g.stroke(); }
      const { bx, by, bw, bh } = geo();
      // the stack of pages under the top one
      for (let k = 6; k > 0; k--) { g.fillStyle = k % 2 ? '#e9dfc9' : '#f3ead6'; g.fillRect(bx + k * 2, by + k * 2.2, bw, bh); }
      g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(bx + 18, by + bh + 14, bw - 10, 8);
      g.fillStyle = '#1b1611'; g.fillRect(bx - 14, by - 4, 22, bh + 18);   // the bulldog clip down the spine
      g.fillStyle = '#8a8f96'; g.beginPath(); g.roundRect(bx - 20, by + bh * .4, 34, bh * .2, 6); g.fill();
    };
    const cache = new Map();
    S.resized = () => { desk = null; cache.clear(); };
    // frame f of the animation: hop, scramble and come back, then turn round one by one
    const pose = (f, i, n) => {
      const ph = f / N; let dx = 0, dy = 0, sx = 1, sy = 1, rot = 0, swap = 0, face = 1;
      if (ph < 1 / 3) { const q = ph * 3, hop = Math.sin(q * TAU * 2 - i * .55); dy = -Math.max(0, hop) * .45; if (hop < 0) { sy = 1 + hop * .14; sx = 1 - hop * .12; } }
      else if (ph < 2 / 3) { const q = (ph - 1 / 3) * 3; swap = Math.sin(q * Math.PI); rot = Math.sin(q * TAU) * .12 * (i % 2 ? 1 : -1); }
      else { const q = (ph - 2 / 3) * 3, k = clamp(q * 1.6 - i * .08, 0, 1); face = Math.cos(k * TAU); dy = -Math.sin(k * Math.PI) * .25; }
      return { dx, dy, sx: sx * face, sy, rot, swap };
    };
    const page = (c, f, alpha) => {
      const { bx, by, bw, bh } = geo(); c.save(); c.globalAlpha = alpha;
      c.fillStyle = '#fbf5e6'; c.fillRect(bx, by, bw, bh);
      c.strokeStyle = 'rgba(80,120,180,.12)'; c.lineWidth = 1; for (let y = by + bh * .12; y < by + bh; y += bh * .09) { c.beginPath(); c.moveTo(bx, y); c.lineTo(bx + bw, y); c.stroke(); }
      const fs = Math.min(bh * .3, bw / 6.2); c.font = font(fs); c.textAlign = 'center'; c.textBaseline = 'middle';
      let li = 0; const r = rng(f * 131 + 7);
      ROWS.forEach((row, ri) => {
        const letters = [...row], ws = letters.map(ch => c.measureText(ch).width), tot = ws.reduce((a, b) => a + b, 0) * 1.08; let x = bx + (bw - tot) / 2;
        const xs = letters.map((ch, i) => { const cx = x + ws[i] * .54; x += ws[i] * 1.08; return cx; });
        letters.forEach((ch, i) => {
          const p = pose(f, li, letters.length), j = (letters.length - 1 - i), tx = lerp(xs[i], xs[j], p.swap * .5 + .5 * p.swap * (i % 2)), y0 = by + bh * (ri ? .7 : .36);
          const bx2 = tx + (r() - .5) * 2.2, by2 = y0 + p.dy * fs + (r() - .5) * 2.2;                      // a hair of boil: it was touched between frames
          c.save(); c.translate(bx2, by2); c.rotate(p.rot + (r() - .5) * .04); c.scale(p.sx, p.sy);
          c.fillStyle = 'rgba(60,40,20,.18)'; c.beginPath(); c.ellipse(0, fs * .5 - p.dy * fs, fs * .32, fs * .06, 0, 0, TAU); c.fill();
          const col = p.sx < 0 ? '#3a2416' : CLAY[li % CLAY.length];
          c.fillStyle = col; c.fillText(ch, 0, 0); c.lineWidth = 2; c.strokeStyle = 'rgba(40,20,10,.45)'; c.strokeText(ch, 0, 0);
          c.fillStyle = 'rgba(255,255,255,.28)'; c.fillText(ch, -fs * .03, -fs * .04); c.fillStyle = col; c.fillText(ch, fs * .015, fs * .02);   // a soft highlight, like light on clay
          c.restore(); li++;
        });
      });
      c.fillStyle = 'rgba(58,36,22,.7)'; c.font = `400 ${Math.max(11, bh * .045)}px "Permanent Marker", cursive`; c.textAlign = 'left'; c.fillText('Tomás Reyes · animación', bx + bw * .05, by + bh * .08);
      c.textAlign = 'right'; c.fillText(`${String(f + 1).padStart(2, '0')} / ${N}`, bx + bw * .95, by + bh * .93); c.textAlign = 'left';
      c.restore();
    };
    S.el.addEventListener('pointerdown', e => { const [x] = S.local(e); drag = { x, t: performance.now(), id: e.pointerId, vx: 0 }; S.used(); audio(); try { S.el.setPointerCapture(e.pointerId); } catch (_) {} });
    S.el.addEventListener('touchstart', e => { const t = e.touches[0], r = S.cv.getBoundingClientRect(), { bx, by, bw, bh } = geo(), x = t.clientX - r.left, y = t.clientY - r.top; if (x > bx && x < bx + bw && y > by && y < by + bh) e.preventDefault(); }, { passive: false });
    S.el.addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id) return; const [x] = S.local(e), now = performance.now(), dt = Math.max(.008, (now - drag.t) / 1000), { bw } = geo(), step = bw * .42; fp -= (x - drag.x) / step; drag.vx = lerp(drag.vx, -(x - drag.x) / step / dt, .5); drag.x = x; drag.t = now; });
    ['pointerup', 'pointercancel'].forEach(t => S.el.addEventListener(t, () => { if (drag) v = clamp(drag.vx * 5, -48, 48); drag = null; }));
    S.el.addEventListener('keydown', e => { const k = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!k) return; e.preventDefault(); S.used(); audio(); v = 0; fp = Math.round(fp) + k; });
    const pageImg = f => {
      if (cache.has(f)) return cache.get(f);
      const { bx, by, bw, bh } = geo(), d = S.d, cv = document.createElement('canvas'); cv.width = Math.ceil(bw * d); cv.height = Math.ceil(bh * d);
      const g = cv.getContext('2d'); g.scale(d, d); g.translate(-bx, -by); page(g, f, 1);
      if (cache.size > 12) cache.delete(cache.keys().next().value); cache.set(f, cv); return cv;
    };
    // the turn: the page swings over the spine on the left, its free edge bending further than its spine side,
    // shaded as it tips away from the light; past halfway you see its back
    const turnPage = (c, img, p) => {
      const { bx, by, bw, bh } = geo(), n = 18, th = p * Math.PI;
      const ang = u => clamp(th * (.82 + .36 * u), 0, Math.PI), X = u => { let x = bx, k = 32; for (let q = 0; q < k; q++) x += Math.cos(ang(u * (q + .5) / k)) * bw * u / k; return x; };
      const iw = img.width, ih = img.height;
      // its shadow on the page below
      const fx = X(1), sh = Math.sin(th);
      if (sh > .02) { const gr = c.createLinearGradient(fx, 0, fx + (fx > bx ? 1 : -1) * 70, 0); gr.addColorStop(0, `rgba(40,20,10,${.28 * sh})`); gr.addColorStop(1, 'rgba(40,20,10,0)'); c.fillStyle = gr; c.fillRect(Math.min(fx, fx + (fx > bx ? 1 : -1) * 70), by, 70, bh); }
      for (let i = 0; i < n; i++) {
        const u0 = i / n, u1 = (i + 1) / n, um = (u0 + u1) / 2, x0 = X(u0), x1 = X(u1), a = ang(um), lift = Math.sin(a) * um;
        const dh = bh * (1 + .09 * lift), dy = by - (dh - bh) / 2 - bh * .02 * lift, x = Math.min(x0, x1), w = Math.abs(x1 - x0) + .8;
        if (Math.cos(a) >= 0) c.drawImage(img, u0 * iw, 0, iw / n + 1, ih, x, dy, w, dh);
        else { c.fillStyle = '#f1e8d2'; c.fillRect(x, dy, w, dh); c.save(); c.globalAlpha = .1; c.translate(x + w, dy); c.scale(-1, 1); c.drawImage(img, u0 * iw, 0, iw / n + 1, ih, 0, 0, w, dh); c.restore(); }   // the back: paper, with the ink faintly through it
        c.fillStyle = `rgba(60,30,10,${.32 * Math.sin(a) * (Math.cos(a) >= 0 ? 1 : .6)})`; c.fillRect(x, dy, w, dh);
        if (Math.cos(a) >= 0) { c.fillStyle = `rgba(255,255,255,${.12 * Math.sin(a * 2) * um})`; c.fillRect(x, dy, w, dh); }
      }
      c.strokeStyle = 'rgba(58,36,22,.25)'; c.lineWidth = 1; c.beginPath(); c.moveTo(X(1), by - bh * .02 * Math.sin(ang(1)) - bh * .045 * Math.sin(ang(1))); c.lineTo(X(1), by + bh + bh * .045 * Math.sin(ang(1))); c.stroke();
    };
    const mod = f => ((f % N) + N) % N;
    S.draw = dt => {
      const { c, w, h } = S; if (!desk) makeDesk();
      if (!drag) { fp += v * dt; v *= Math.pow(.3, dt); if (Math.abs(v) < .8) { v = 0; fp += (Math.round(fp) - fp) * Math.min(1, dt * 7); if (Math.abs(Math.round(fp) - fp) < .002) fp = Math.round(fp); } }
      const fl = Math.floor(fp), frac = fp - fl;
      if (fl !== lastF) { lastF = fl; const now = performance.now(); if (now - lastTick > 34) { lastTick = now; noise(.02, .16, 1600, 6500); buzz(3); } }
      c.drawImage(desk, 0, 0, w, h);
      const { bx, by, bw, bh } = geo();
      // the page underneath, then the one turning over it, following your thumb
      const turning = frac > .002 && frac < .998;
      c.drawImage(pageImg(mod(turning ? fl + 1 : Math.round(fp))), bx, by, bw, bh);
      if (turning) turnPage(c, pageImg(mod(fl)), frac);
      // when it really flies, the next pages are already lifting
      if (Math.abs(v) > 14) { c.save(); c.globalAlpha = .55; turnPage(c, pageImg(mod(fl + 1)), clamp(frac - .45, 0, 1) * .5); c.restore(); }
      // the dog-eared corner: where your thumb goes
      const cs = Math.min(46, bw * .08), wob = Math.sin(S.t * 3) * (S.el.classList.contains('used') ? 0 : 5);
      c.fillStyle = '#e6dcc5'; c.beginPath(); c.moveTo(bx + bw - cs - wob, by + bh); c.lineTo(bx + bw, by + bh - cs - wob); c.lineTo(bx + bw - cs * .7, by + bh - cs * .7); c.closePath(); c.fill();
      c.fillStyle = '#8a5a36'; c.beginPath(); c.moveTo(bx + bw - cs - wob, by + bh); c.lineTo(bx + bw, by + bh); c.lineTo(bx + bw, by + bh - cs - wob); c.closePath(); c.fill();
    };
  }
}

/* ── 4. Mei Lin: her name printed on a square of paper. Grab any part and fold it over; fold again. Every crease is real. ── */
{
  const S = stage('lFold'); if (S) {
    let front = null, back = null, mat = null, layers = [], drag = null, folds = 0, pop = 0;
    const geo = () => { const { w, h } = S, s = Math.min(w * (w < 640 ? .78 : .44), h * .74); return { x: (w - s) / 2, y: (h - s) / 2 + h * .02, s }; };
    // affine maths: [a b c d e f] maps x' = a x + c y + e, y' = b x + d y + f, like the canvas
    const mul = (A, B) => [A[0] * B[0] + A[2] * B[1], A[1] * B[0] + A[3] * B[1], A[0] * B[2] + A[2] * B[3], A[1] * B[2] + A[3] * B[3], A[0] * B[4] + A[2] * B[5] + A[4], A[1] * B[4] + A[3] * B[5] + A[5]];
    const inv = M => { const det = M[0] * M[3] - M[1] * M[2]; return [M[3] / det, -M[1] / det, -M[2] / det, M[0] / det, (M[2] * M[5] - M[3] * M[4]) / det, (M[1] * M[4] - M[0] * M[5]) / det]; };
    const ap = (M, [x, y]) => [M[0] * x + M[2] * y + M[4], M[1] * x + M[3] * y + M[5]];
    const reflect = (mx, my, nx, ny) => { const k = mx * nx + my * ny; return [1 - 2 * nx * nx, -2 * nx * ny, -2 * nx * ny, 1 - 2 * ny * ny, 2 * k * nx, 2 * k * ny]; };
    // keep the part of a polygon where side(p) <= 0 (Sutherland–Hodgman against one line)
    const clip = (pts, side) => { const out = []; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length], sp = side(p), sq = side(q); if (sp <= 0) out.push(p); if ((sp < 0 && sq > 0) || (sp > 0 && sq < 0)) { const t = sp / (sp - sq); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } }); return out; };
    const reset = () => { const g = geo(); layers = [{ poly: [[0, 0], [g.s, 0], [g.s, g.s], [0, g.s]], M: [1, 0, 0, 1, g.x, g.y], flip: false }]; folds = 0; };
    // fold every layer along the crease that carries the grabbed point (gx, gy) onto (px, py)
    const fold = (src, gx, gy, px, py) => {
      const dx = gx - px, dy = gy - py, L = Math.hypot(dx, dy); if (L < 2) return src;
      const nx = dx / L, ny = dy / L, mx = (gx + px) / 2, my = (gy + py) / 2, side = p => (p[0] - mx) * nx + (p[1] - my) * ny, R = reflect(mx, my, nx, ny);
      const stay = [], moved = [];
      src.forEach(l => {
        const scr = l.poly.map(p => ap(l.M, p)), Mi = inv(l.M);
        const a = clip(scr, side), b = clip(scr, p => -side(p));
        if (a.length > 2) stay.push({ poly: a.map(p => ap(Mi, p)), M: l.M, flip: l.flip });
        if (b.length > 2) moved.push({ poly: b.map(p => ap(Mi, p)), M: mul(R, l.M), flip: !l.flip });
      });
      return stay.concat(moved.reverse());                                   // what folds over lands on top, in reverse order
    };
    const makeTex = () => {
      const { s } = geo(), d = S.d, mk = () => { const cv = document.createElement('canvas'); cv.width = cv.height = Math.ceil(s * d); const g = cv.getContext('2d'); g.scale(d, d); return [cv, g]; };
      let g; [front, g] = mk();
      g.fillStyle = '#f6f1e7'; g.fillRect(0, 0, s, s);
      g.strokeStyle = 'rgba(28,42,90,.22)'; g.setLineDash([5, 6]); g.lineWidth = 1; [[0, 0, s, s], [s, 0, 0, s], [s / 2, 0, s / 2, s], [0, s / 2, s, s / 2]].forEach(([a, b, c2, d2]) => { g.beginPath(); g.moveTo(a, b); g.lineTo(c2, d2); g.stroke(); }); g.setLineDash([]);
      g.fillStyle = '#1c2a5a'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = `600 ${s * .2}px "Fraunces", Georgia, serif`; g.fillText('Mei Lin', s / 2, s * .46);
      g.font = `700 ${s * .035}px "Space Mono", monospace`; g.fillText('PAPER ENGINEER · TAIPEI', s / 2, s * .62);
      g.fillStyle = '#c8102e'; g.beginPath(); g.arc(s * .82, s * .18, s * .05, 0, TAU); g.fill();                     // a red seal
      g.fillStyle = '#f6f1e7'; g.font = `700 ${s * .04}px "Fraunces", Georgia, serif`; g.fillText('林', s * .82, s * .185);
      [back, g] = mk();
      g.fillStyle = '#1f3a6e'; g.fillRect(0, 0, s, s);                                                             // the back: indigo washi, with waves
      const r = s / 15;
      for (let row = -1, y = 0; y < s + r; row++, y += r * .5) for (let x = (row % 2) * r; x < s + r; x += r * 2) for (let k = 4; k > 0; k--) { g.fillStyle = k % 2 ? '#1f3a6e' : '#e3d6bb'; g.beginPath(); g.arc(x, y + r, r * k / 4, Math.PI, TAU); g.fill(); }
    };
    const makeMat = () => {
      const { w, h } = S, d = S.d; mat = document.createElement('canvas'); mat.width = Math.ceil(w * d); mat.height = Math.ceil(h * d);
      const g = mat.getContext('2d'); g.scale(d, d); g.fillStyle = '#2f6b55'; g.fillRect(0, 0, w, h);                // a cutting mat with its grid and ruler
      g.strokeStyle = 'rgba(232,240,232,.12)'; g.lineWidth = 1; const u = Math.max(18, Math.min(w, h) / 24);
      for (let x = 0; x < w; x += u) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y < h; y += u) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
      g.strokeStyle = 'rgba(232,240,232,.4)'; for (let x = 0, i = 0; x < w; x += u / 2, i++) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, i % 2 ? 6 : 12); g.stroke(); }
    };
    S.resized = () => { front = null; mat = null; layers = []; };
    const hit = (x, y) => layers.some(l => { const p = l.poly.map(q => ap(l.M, q)); let inside = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) inside = !inside; return inside; });
    const crinkle = () => { noise(.14, .22, 1200, 9000); noise(.08, .12, 3000, 12000, .06); buzz(18); };
    S.el.addEventListener('pointerdown', e => { const [x, y] = S.local(e); if (!hit(x, y)) return; drag = { gx: x, gy: y, px: x, py: y, id: e.pointerId }; S.used(); audio(); noise(.05, .06, 2000, 9000); try { S.el.setPointerCapture(e.pointerId); } catch (_) {} });
    S.el.addEventListener('touchstart', e => { const t = e.touches[0], r = S.cv.getBoundingClientRect(); if (hit(t.clientX - r.left, t.clientY - r.top)) e.preventDefault(); }, { passive: false });
    S.el.addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id) return; const [x, y] = S.local(e); drag.px = x; drag.py = y; });
    ['pointerup', 'pointercancel'].forEach(t => S.el.addEventListener(t, () => {
      if (!drag) return; const d = drag; drag = null;
      if (Math.hypot(d.px - d.gx, d.py - d.gy) > 14) { layers = fold(layers, d.gx, d.gy, d.px, d.py); folds++; crinkle(); pop = 1; }
    }));
    S.el.addEventListener('keydown', e => {
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); const g = geo(), c = [[g.x, g.y], [g.x + g.s, g.y], [g.x + g.s, g.y + g.s], [g.x, g.y + g.s]][folds % 4]; layers = fold(layers, c[0], c[1], g.x + g.s / 2, g.y + g.s / 2); folds++; crinkle(); pop = 1; S.used(); audio(); }
      if (e.key === 'u' || e.key === 'U' || e.key === 'Escape') { reset(); crinkle(); }
    });
    document.getElementById('foldReset').addEventListener('click', e => { e.stopPropagation(); reset(); crinkle(); });
    S.draw = dt => {
      const { c, w, h } = S; if (!front) makeTex(); if (!mat) makeMat(); if (!layers.length) reset();
      c.clearRect(0, 0, w, h);
      document.getElementById('foldReset').hidden = folds === 0;
      c.drawImage(mat, 0, 0, w, h);
      const show = drag ? fold(layers, drag.gx, drag.gy, drag.px, drag.py) : layers, { s } = geo();
      pop = Math.max(0, pop - dt * 3);
      // shadows first, then each layer: clipped to its piece, printed with whichever side faces up
      c.save(); c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); show.forEach(l => { l.poly.forEach((p, i) => { const [x, y] = ap(l.M, p); i ? c.lineTo(x + 5, y + 7) : c.moveTo(x + 5, y + 7); }); c.closePath(); }); c.fill('nonzero'); c.restore();   // one shadow for the whole folded shape, not one per layer
      show.forEach((l, i) => {
        c.save(); c.transform(...l.M);
        c.beginPath(); l.poly.forEach((p, k) => (k ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.clip();
        c.drawImage(l.flip ? back : front, 0, 0, s, s);
        if (l.flip) { c.fillStyle = 'rgba(255,255,255,.05)'; c.fillRect(0, 0, s, s); }
        c.lineWidth = 1; c.strokeStyle = l.flip ? 'rgba(241,230,207,.3)' : 'rgba(28,42,90,.18)'; c.stroke();          // the crease along every folded edge
        c.restore();
      });
      if (drag) { c.fillStyle = 'rgba(200,16,46,.85)'; c.beginPath(); c.arc(drag.px, drag.py, 6, 0, TAU); c.fill(); }
      // a nudge on the top-right corner until the first fold
      if (!S.el.classList.contains('used')) { const g = geo(), k = Math.abs(Math.sin(S.t * 2.4)); c.fillStyle = 'rgba(28,42,90,.18)'; c.beginPath(); c.moveTo(g.x + g.s, g.y); c.lineTo(g.x + g.s - 30 - k * 14, g.y); c.lineTo(g.x + g.s, g.y + 30 + k * 14); c.closePath(); c.fill(); }
    };
  }
}
})();
