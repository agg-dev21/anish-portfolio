/* The concept lot: four made-up people, each in a room of their own, each name something you play with.
   None of them uses a gesture from the normal portfolios page (shape the clay, pluck the string, grow the vines, pull the cloth):
   Tolu: toss the wok.  Elena: hold to blow the glass.  Tomás: flick the flipbook.  Mei: open the pop-up card, pull its tab. */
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
  const tick = now => { const dt = Math.min(DTMAX, S.last ? (now - S.last) / 1000 : .016); S.last = now; S.t += dt; if (S.w && S.draw && fontsOk) S.draw(dt); if (S.on) S.raf = requestAnimationFrame(tick); };
  new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && !S.on) { S.on = true; S.last = 0; S.raf = requestAnimationFrame(tick); } else if (!e.isIntersecting) { S.on = false; cancelAnimationFrame(S.raf); S.away && S.away(); } }), { rootMargin: '80px' }).observe(el);
  S.local = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  S.used = () => el.classList.add('used');
  return S;
}
const DTMAX = /[?&]lotdt/.test(location.search) ? 1 : .05;   // test hook: let a throttled tab still move at real speed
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


/* ── 1. Tolu Adeyemi: her name, cut into thick pieces, in a hot wok seen from above the stove.
   Flick the wok up to toss (the flame leaps in: wok hei); slide it to slosh; leave it and the pieces settle back into her name. ── */
{
  const S = stage('lWok'); if (S) {
    const ROWS = ['TOLU', 'ADEYEMI'], COLS = ['#d7261e', '#f28c28', '#5cb85c', '#f3e3b5'];
    const font = s => `400 ${s}px "Dela Gothic One", system-ui, sans-serif`;
    let P = [], kitchen = null, wok = { x: 0, y: 0, tx: 0, ty: 0, tilt: 0 }, grab = null, calm = 0, flame = 0, sparks = [], spatter = [], sizz = null, pwvx = 0, lastHit = 0;
    const geo = () => { const { w, h } = S, narrow = w < 640, R = Math.min(w * (narrow ? .44 : .3), h * .46); return { R, sq: .42, depth: R * .62, rest: [w / 2 - (narrow ? 0 : R * .25), h * .44], fs: R * .17 }; };
    // a point in the wok: x across, z toward you, y up from the bottom of the bowl
    const surf = (x, z) => { const { R, depth } = geo(); return depth * ((x / R) ** 2 + (z / (R * .78)) ** 2); };
    const proj = (x, z, y) => { const { sq, depth } = geo(), s = surf(x, z); return [wok.x + x, wok.y + z * sq + (depth - s) * .17 - (y - s)]; };   // the bowl's depth reads small from above; height in the air reads in full
    const homes = () => { const { R, fs } = geo(), out = []; ROWS.forEach((row, ri) => { const gap = fs * .98, span = gap * row.length; [...row].forEach((ch, i) => out.push({ ch, x: -span / 2 + gap * (i + .5), z: ri ? R * .38 : -R * .44 })); }); return out; };
    const layout = () => { const g = geo(); wok.x = wok.tx = g.rest[0]; wok.y = wok.ty = g.rest[1]; P = homes().map((hm, i) => ({ ...hm, hx: hm.x, hz: hm.z, y: surf(hm.x, hm.z), vx: 0, vz: 0, vy: 0, spin: 0, vspin: 0, flip: 0, vflip: 0, air: false, col: COLS[i % COLS.length] })); kitchen = null; };
    const makeKitchen = () => {
      const { w, h } = S, d = S.d; kitchen = document.createElement('canvas'); kitchen.width = Math.ceil(w * d); kitchen.height = Math.ceil(h * d);
      const g = kitchen.getContext('2d'); g.scale(d, d);
      const bg = g.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, '#2a1d15'); bg.addColorStop(1, '#100b08'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
      const t = Math.max(40, Math.min(w, h) / 10); g.strokeStyle = 'rgba(255,235,210,.06)'; g.lineWidth = 1;
      for (let y = 0; y < h * .7; y += t * .5) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } for (let x = 0, r = 0; x < w; x += t, r++) for (let y = 0, k = 0; y < h * .7; y += t * .5, k++) { if ((k % 2) === 0) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + t * .5); g.stroke(); } else { g.beginPath(); g.moveTo(x + t / 2, y); g.lineTo(x + t / 2, y + t * .5); g.stroke(); } }
      const sy = h * .78; g.fillStyle = '#26262a'; g.fillRect(0, sy, w, h - sy); g.fillStyle = '#3c3c42'; g.fillRect(0, sy, w, 4);
      const [bx] = geo().rest; g.fillStyle = '#111113'; g.beginPath(); g.ellipse(bx, sy + 18, geo().R * .5, 14, 0, 0, TAU); g.fill();
      g.strokeStyle = '#3a3a40'; g.lineWidth = 3; for (let k = 0; k < 4; k++) { const a = k * Math.PI / 4; g.beginPath(); g.moveTo(bx - Math.cos(a) * geo().R * .5, sy + 18 - Math.sin(a) * 10); g.lineTo(bx + Math.cos(a) * geo().R * .5, sy + 18 + Math.sin(a) * 10); g.stroke(); }
    };
    S.resized = () => { P = []; };
    // a low sizzle under everything while it's on screen, louder when pieces land
    const bed = on => { const a = actx; if (!a) return; if (on && !sizz) { if (!noiseBuf) noise(.001, .0001); const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = noiseBuf; s.loop = true; f.type = 'highpass'; f.frequency.value = 3500; g.gain.value = 0; s.connect(f); f.connect(g); g.connect(a.destination); s.start(); g.gain.setTargetAtTime(.025, a.currentTime, .3); sizz = { s, g }; } if (!on && sizz) { sizz.g.gain.setTargetAtTime(0, a.currentTime, .1); sizz.s.stop(a.currentTime + .5); sizz = null; } };
    S.away = () => bed(false);
    const land = v => { const now = performance.now(); if (now - lastHit < 40) return; lastHit = now; const k = clamp(v / (S.h * 1.6), .05, .5); noise(.15 + k * .4, k * .9, 2800, 12000); buzz(Math.round(4 + k * 26)); for (let q = 0; q < 3; q++) spatter.push({ x: wok.x + (Math.random() - .5) * geo().R, y: wok.y + geo().depth * .4, vx: (Math.random() - .5) * 200, vy: -150 - Math.random() * 250, l: .6 }); };
    const toss = (k = 1) => {
      k = clamp(k, .5, 1.4); flame = 1; calm = 0; S.used();
      P.forEach(p => { if (p.y > surf(p.x, p.z) + 4) return; p.vy = S.h * (1.15 + Math.random() * .45) * k; p.vz = -geo().R * (.6 + Math.random() * .5) * k; p.vx += (Math.random() - .5) * geo().R * .8; p.vflip = (Math.random() < .5 ? 1 : -1) * (6 + Math.random() * 8); p.vspin = (Math.random() - .5) * 6; p.air = true; });
      noise(.35, .35, 200, 2500); ping(90, .4, .12, 'sine'); for (let q = 0; q < 26; q++) sparks.push({ x: wok.x - geo().R * (.9 - Math.random() * .4), y: wok.y, vx: (Math.random() - .3) * 260, vy: -200 - Math.random() * 380, l: .7 + Math.random() * .5 }); buzz([18, 30, 26]);
    };
    S.el.addEventListener('pointerdown', e => { const [x, y] = S.local(e); grab = { ox: wok.x - x, oy: wok.y - y, id: e.pointerId, hist: [[performance.now(), y]] }; S.used(); audio(); bed(true); try { S.el.setPointerCapture(e.pointerId); } catch (_) {} });
    S.el.addEventListener('touchstart', e => e.preventDefault(), { passive: false });
    S.el.addEventListener('pointermove', e => {
      if (!grab || e.pointerId !== grab.id) return; const [x, y] = S.local(e), g = geo(), now = performance.now();
      wok.tx = clamp(x + grab.ox, g.R * 1.05, S.w - g.R * 1.05); wok.ty = clamp(y + grab.oy, g.rest[1] - S.h * .12, g.rest[1] + S.h * .08);
      grab.hist.push([now, y]); grab.hist = grab.hist.filter(([t]) => now - t < 90);
      const [t0, y0] = grab.hist[0], vy = (y - y0) / Math.max(.016, (now - t0) / 1000);                // a quick upward flick is a toss
      if (vy < -S.h * 2.2 && now - (grab.tossed || 0) > 380) { grab.tossed = now; toss(-vy / (S.h * 3.4)); }
    });
    ['pointerup', 'pointercancel'].forEach(t => S.el.addEventListener(t, () => { grab = null; }));
    S.el.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowUp') { e.preventDefault(); audio(); bed(true); toss(1); } });
    LX.chef = { toss: k => { audio(); bed(true); toss(k); } };
    S.draw = dt => {
      const { c, w, h } = S; if (!P.length) layout(); if (!kitchen) makeKitchen();
      const g = geo(), { R, sq, depth, fs } = g;
      if (!grab) { wok.tx = g.rest[0] + Math.sin(S.t * 2.6) * 2; wok.ty = g.rest[1]; }
      const ox = wok.x; wok.x += (wok.tx - wok.x) * Math.min(1, dt * 16); wok.y += (wok.ty - wok.y) * Math.min(1, dt * 16);
      const wvx = (wok.x - ox) / Math.max(dt, .001), awx = (wvx - pwvx) / Math.max(dt, .001); pwvx = wvx;
      wok.tilt += (clamp(wvx * .0005, -.18, .18) - wok.tilt) * Math.min(1, dt * 8) + (flame > .8 ? -.01 : 0);
      // the pieces, in the wok's own frame: gravity, the curve of the bowl, a slosh when the wok slides
      const G = h * 3.2;
      P.forEach(p => {
        const s0 = surf(p.x, p.z);
        if (p.air || p.y > s0 + .5) {
          p.vy -= G * dt; p.y += p.vy * dt; p.x += p.vx * dt; p.z += p.vz * dt; p.flip += p.vflip * dt; p.spin += p.vspin * dt;
          p.vz += R * 1.4 * dt;                                                          // they come back toward the middle as they fall
          const s1 = surf(p.x, p.z); if (p.y <= s1 && p.vy < 0) { if (p.air) land(-p.vy); p.y = s1; p.vy = 0; p.air = false; }
        } else {
          p.vx -= awx * .012 * dt * 60 * .016;                                             // slosh: the pieces lag the wok
          p.vx += -p.x / R * R * 2.2 * dt; p.vz += -p.z / R * R * 2.2 * dt;              // and slide back down the curve
          p.vx *= Math.pow(.25, dt); p.vz *= Math.pow(.25, dt); p.x += p.vx * dt; p.z += p.vz * dt; p.y = surf(p.x, p.z);
          p.flip += (Math.round(p.flip / TAU) * TAU - p.flip) * Math.min(1, dt * 10); p.spin *= Math.pow(.05, dt);
        }
        const e = (p.x / (R * .82)) ** 2 + (p.z / (R * .62)) ** 2; if (e > 1) { const k = 1 / Math.sqrt(e); p.x *= k; p.z *= k; p.vx *= -.3; p.vz *= -.3; }   // the rim keeps them in
      });
      for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) { const a = P[i], b = P[j]; if (a.air || b.air) continue; const dx = b.x - a.x, dz = (b.z - a.z) * 1.6, d = Math.hypot(dx, dz) || 1, min = fs * .9; if (d < min) { const k = (min - d) / d / 2; a.x -= dx * k; b.x += dx * k; a.z -= dz / 1.6 * k; b.z += dz / 1.6 * k; } }
      calm = (grab && Math.abs(wvx) > 60) || P.some(p => p.air) ? 0 : calm + dt;
      if (calm > 1.4) P.forEach(p => { const k = Math.min(1, dt * 3.5); p.x += (p.hx - p.x) * k; p.z += (p.hz - p.z) * k; p.y = surf(p.x, p.z); p.vx = p.vz = 0; p.spin *= .8; });
      flame = Math.max(0, flame - dt * 1.3);
      c.drawImage(kitchen, 0, 0, w, h);
      // the burner's flames under the wok
      const fy = h * .78 + 10, fx = wok.x;
      for (let k = 0; k < 12; k++) { const x = fx + (k - 5.5) * R * .085, hh = h * (.05 + .04 * Math.random()) + flame * h * .08; const gr = c.createLinearGradient(0, fy, 0, fy - hh); gr.addColorStop(0, 'rgba(80,150,255,.95)'); gr.addColorStop(.5, 'rgba(255,150,50,.7)'); gr.addColorStop(1, 'rgba(255,200,80,0)'); c.fillStyle = gr; c.beginPath(); c.moveTo(x - 8, fy); c.quadraticCurveTo(x, fy - hh * 1.4, x + 8, fy); c.fill(); }
      const glow = c.createRadialGradient(wok.x, wok.y + depth, 0, wok.x, wok.y + depth, w * .45); glow.addColorStop(0, `rgba(255,130,40,${.14 + flame * .3})`); glow.addColorStop(1, 'rgba(255,130,40,0)'); c.fillStyle = glow; c.fillRect(0, 0, w, h);
      c.save(); c.translate(wok.x, wok.y); c.rotate(wok.tilt); c.translate(-wok.x, -wok.y);
      // the handle first (it goes back behind), then the outside of the bowl, then inside it
      c.fillStyle = '#5a3820'; c.beginPath(); c.moveTo(wok.x + R * .92, wok.y - R * .06); c.lineTo(wok.x + R * 2.05, wok.y - R * .32); c.lineTo(wok.x + R * 2.1, wok.y - R * .2); c.lineTo(wok.x + R * .96, wok.y + R * .06); c.closePath(); c.fill();
      c.fillStyle = '#7d7d84'; c.beginPath(); c.ellipse(wok.x + R * .98, wok.y, R * .07, R * .05, 0, 0, TAU); c.fill();
      const out = c.createLinearGradient(wok.x - R, 0, wok.x + R, 0); out.addColorStop(0, '#0e0e10'); out.addColorStop(.45, '#38383d'); out.addColorStop(1, '#101012');
      c.fillStyle = out; c.beginPath(); c.moveTo(wok.x - R, wok.y); c.bezierCurveTo(wok.x - R, wok.y + depth * 1.35, wok.x + R, wok.y + depth * 1.35, wok.x + R, wok.y); c.ellipse(wok.x, wok.y, R, R * sq, 0, 0, Math.PI); c.fill();
      const inn = c.createRadialGradient(wok.x, wok.y + R * sq * .2, R * .05, wok.x, wok.y, R); inn.addColorStop(0, '#5a4636'); inn.addColorStop(.35, '#2c2622'); inn.addColorStop(1, '#141214');
      c.fillStyle = inn; c.beginPath(); c.ellipse(wok.x, wok.y, R, R * sq, 0, 0, TAU); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.05)'; for (let k = 1; k < 6; k++) { c.beginPath(); c.ellipse(wok.x, wok.y + R * sq * .12 * k / 6, R * k / 6, R * sq * k / 6, 0, 0, TAU); c.stroke(); }   // the hammered rings
      const oil = c.createRadialGradient(wok.x - R * .2, wok.y - R * sq * .2, 0, wok.x - R * .2, wok.y - R * sq * .2, R * .6); oil.addColorStop(0, 'rgba(255,220,150,.16)'); oil.addColorStop(1, 'rgba(255,220,150,0)'); c.fillStyle = oil; c.beginPath(); c.ellipse(wok.x, wok.y, R, R * sq, 0, 0, TAU); c.fill();
      // shadows of the pieces on the steel, then the pieces themselves, back to front
      P.forEach(p => { const [sx, sy] = proj(p.x, p.z, surf(p.x, p.z)), hgt = p.y - surf(p.x, p.z); c.fillStyle = `rgba(0,0,0,${.4 / (1 + hgt / 60)})`; c.beginPath(); c.ellipse(sx, sy + fs * .1, fs * .32 / (1 + hgt / 300), fs * .1 / (1 + hgt / 300), 0, 0, TAU); c.fill(); });
      [...P].sort((a, b) => a.z - b.z).forEach(p => {
        const [sx, sy] = proj(p.x, p.z, p.y), sc = 1 + p.z / (R * 3) + Math.max(0, p.y - surf(p.x, p.z)) / (h * 2.2), f = Math.cos(p.flip), size = fs * sc;
        c.save(); c.translate(sx, sy - size * .35); c.rotate(p.spin); c.scale(1, Math.max(.08, Math.abs(f)));
        c.font = font(size); c.textAlign = 'center'; c.textBaseline = 'middle';
        const back = f < 0, top = back ? shade(p.col, -.35) : p.col, side = shade(p.col, -.5);
        for (let k = 4; k > 0; k--) { c.fillStyle = side; c.fillText(p.ch, 0, k * size * .022); }                                // the thickness of the cut
        c.fillStyle = top; c.fillText(p.ch, 0, 0); c.fillStyle = 'rgba(255,255,255,.28)'; c.save(); c.beginPath(); c.rect(-size, -size, size * 2, size * .45); c.clip(); c.fillText(p.ch, 0, 0); c.restore();   // a glisten of oil on top
        c.restore();
      });
      // the front of the rim, in front of everything in the bowl
      c.strokeStyle = '#55555c'; c.lineWidth = Math.max(4, R * .035); c.beginPath(); c.ellipse(wok.x, wok.y, R, R * sq, 0, .05, Math.PI - .05); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 1.5; c.beginPath(); c.ellipse(wok.x, wok.y, R * .995, R * sq * .995, 0, .4, 1.2); c.stroke();
      c.restore();
      // wok hei: the flame jumps over the rim when you toss
      if (flame > 0) for (let k = 0; k < 7; k++) { const x = wok.x - R * (.95 - k * .06), hh = R * (.5 + Math.random() * .6) * flame; const gr = c.createLinearGradient(0, wok.y, 0, wok.y - hh); gr.addColorStop(0, `rgba(255,120,30,${.85 * flame})`); gr.addColorStop(.6, `rgba(255,190,70,${.6 * flame})`); gr.addColorStop(1, 'rgba(255,230,140,0)'); c.fillStyle = gr; c.beginPath(); c.moveTo(x - R * .08, wok.y + R * .05); c.quadraticCurveTo(x + R * .1 * Math.sin(S.t * 20 + k), wok.y - hh * 1.3, x + R * .08, wok.y + R * .05); c.fill(); }
      sparks.forEach(s => { s.vy += 500 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.l -= dt; c.fillStyle = `rgba(255,${180 + Math.random() * 60 | 0},90,${clamp(s.l, 0, 1)})`; c.fillRect(s.x, s.y, 2.5, 2.5); }); sparks = sparks.filter(s => s.l > 0);
      spatter.forEach(s => { s.vy += 900 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.l -= dt; c.fillStyle = `rgba(255,236,190,${clamp(s.l * 1.5, 0, 1)})`; c.beginPath(); c.arc(s.x, s.y, 1.6, 0, TAU); c.fill(); }); spatter = spatter.filter(s => s.l > 0);
    };
    // a colour a little darker or lighter
    function shade(hex, k) { const n = parseInt(hex.slice(1), 16), f = v => clamp(Math.round(v + (k < 0 ? v * k : (255 - v) * k)), 0, 255); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; }
  }
}

/* ── 2. Elena Moretti: blow her name in glass, one letter at a time.
   Each letter has an iron mould. Hold to blow and the glass fills it from the middle out: let go too soon and it's
   underfilled (back to the furnace), let go when it's full and it's perfect, blow too long and it cracks.
   Every finished letter cools into its own Murano colour and flies up into place. Five of them spell ELENA. ── */
{
  const S = stage('lGlass'); if (S) {
    const WORD = 'ELENA', TINTS = ['#1fb5a3', '#2a63e0', '#e3a01b', '#d63a6e', '#8a4fd1', '#3fb35c', '#e0602a'];
    const font = s => `800 ${s}px "Fraunces", Georgia, serif`;
    let studio = null, idx = 0, phase = 'gather', t0 = 0, r = 0, heat = 1, made = [], tints = [], mask = null, dists = null, shards = [], blowing = false, breathT = 0, breath = null, verdict = '', verdictT = 0, flyT = 0, done = 0, set = 0;
    const geo = () => { const { w, h } = S, narrow = w < 640, ms = Math.min(w * (narrow ? .5 : .26), h * .5); return { mx: narrow ? w * .55 : w * .5, my: h * .58, ms, slotY: h * .14, slotS: Math.min(w * (narrow ? .14 : .07), h * .14), narrow }; };
    const pickTints = () => { set++; const rr = rng(set * 131 + 7); tints = [...WORD].map(() => TINTS[Math.floor(rr() * TINTS.length)]); };
    // the mould's cavity for this letter, as a mask, and every cavity pixel's distance from the centre (for the fill gauge)
    const makeMask = () => {
      const { ms } = geo(), d = Math.min(1.5, S.d), n = Math.ceil(ms * d); mask = document.createElement('canvas'); mask.width = mask.height = n;
      const g = mask.getContext('2d'); g.scale(d, d); g.fillStyle = '#fff'; g.font = font(ms * .92); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(WORD[idx], ms / 2, ms * .54);
      const data = g.getImageData(0, 0, n, n).data, arr = [];
      for (let y = 0; y < n; y += 2) for (let x = 0; x < n; x += 2) if (data[(y * n + x) * 4 + 3] > 128) arr.push(Math.hypot(x / d - ms / 2, y / d - ms / 2));
      arr.sort((a, b) => a - b); dists = arr;
    };
    const fill = rr => { if (!dists || !dists.length) return 0; let lo = 0, hi = dists.length; while (lo < hi) { const m = (lo + hi) >> 1; if (dists[m] < rr) lo = m + 1; else hi = m; } return lo / dists.length; };
    const full = () => dists[Math.floor(dists.length * .985)];
    const makeStudio = () => {
      const { w, h } = S, d = S.d; studio = document.createElement('canvas'); studio.width = Math.ceil(w * d); studio.height = Math.ceil(h * d);
      const g = studio.getContext('2d'); g.scale(d, d);
      const bg = g.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, '#1d140e'); bg.addColorStop(1, '#0c0806'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
      const bw = Math.max(48, w / 16), bh = bw * .4; for (let y = 0, row = 0; y < h; y += bh, row++) for (let x = -(row % 2) * bw / 2; x < w; x += bw) { g.fillStyle = `rgba(${90 + (x * 7 + y) % 30},${45 + (x + y * 3) % 14},${30 + (x * 3) % 10},.2)`; g.fillRect(x + 2, y + 2, bw - 4, bh - 4); }
    };
    S.resized = () => { studio = null; mask = null; };
    const blowSound = on => { const a = audio(); if (!a) return;
      if (on && !breath) { if (!noiseBuf) noise(.001, .0001); const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = noiseBuf; s.loop = true; f.type = 'bandpass'; f.frequency.value = 800; f.Q.value = .8; g.gain.value = 0; s.connect(f); f.connect(g); g.connect(a.destination); s.start(); g.gain.setTargetAtTime(.12, a.currentTime, .05); breath = { s, g, f }; }
      if (!on && breath) { const b = breath; breath = null; b.g.gain.setTargetAtTime(0, a.currentTime, .06); b.s.stop(a.currentTime + .4); } };
    const say = (t, d = 1.6) => { verdict = t; verdictT = d; };
    const crack = () => { const { mx, my, ms } = geo(); for (let k = 0; k < 44; k++) { const a = Math.random() * TAU, sp = 220 + Math.random() * 520; shards.push({ x: mx + Math.cos(a) * ms * .2, y: my + Math.sin(a) * ms * .2, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 160, a: Math.random() * TAU, va: (Math.random() - .5) * 20, s: 4 + Math.random() * 10, l: 1.3 }); }
      noise(.3, .5, 1500, 12000); [0, .03, .07, .12, .18].forEach(at => ping(2400 + Math.random() * 2600, .2, .05, 'sine', at)); buzz([30, 20, 50]); blowSound(false); blowing = false; phase = 'cracked'; t0 = S.t; say('TOO MUCH! IT CRACKED', 1.8); };
    const start = () => { if (phase === 'complete' && S.t - t0 > 1.5) { made = []; idx = 0; pickTints(); mask = null; phase = 'gather'; t0 = S.t; return; } if (phase === 'gather' || phase === 'melt') { S.pending = true; return; } if (phase !== 'ready') return; S.pending = false; blowing = true; phase = 'blowing'; breathT = 0; S.used(); audio(); blowSound(true); };
    const stop = () => {
      S.pending = false; if (!blowing) return; blowing = false; blowSound(false); if (phase !== 'blowing') return;
      const f = fill(r);
      if (f < .9) { say(f < .6 ? 'NOT NEARLY ENOUGH: BACK IN THE FURNACE' : 'UNDERFILLED: BACK IN THE FURNACE', 1.8); phase = 'melt'; t0 = S.t; ping(300, .3, .05, 'triangle'); }
      else { say(f > .985 && r < full() * 1.08 ? 'PERFECT' : 'GOOD', 1.4); phase = 'cooling'; t0 = S.t; ping(1500, .15, .06, 'sine'); buzz(16); }
    };
    S.el.addEventListener('pointerdown', e => { e.preventDefault(); start(); try { S.el.setPointerCapture(e.pointerId); } catch (_) {} });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => S.el.addEventListener(t, stop));
    S.el.addEventListener('contextmenu', e => e.preventDefault());
    S.el.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); start(); } });
    S.el.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') stop(); });
    const molten = (c, x, y, rr, k) => { const gr = c.createRadialGradient(x - rr * .2, y - rr * .25, rr * .05, x, y, rr * 1.1); gr.addColorStop(0, `rgba(255,248,210,${k})`); gr.addColorStop(.45, `rgba(255,176,70,${k})`); gr.addColorStop(1, `rgba(255,96,24,${k})`); return gr; };
    const letterShape = (c, ms, color, cx, cy, heatK, clipR) => {
      // the glass in the shape of the letter: a disc of glass clipped to the cavity
      const tmp = document.createElement('canvas'); tmp.width = mask.width; tmp.height = mask.height; const g = tmp.getContext('2d'), d = mask.width / ms; g.scale(d, d);
      if (heatK > .02) { g.fillStyle = molten(g, ms / 2, ms / 2, clipR, 1); g.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, wob = 1 + .04 * Math.sin(a * 5 + S.t * 6); g.lineTo(ms / 2 + Math.cos(a) * clipR * wob, ms / 2 + Math.sin(a) * clipR * wob); } g.fill(); }
      if (heatK < 1) { g.globalAlpha = 1 - heatK; const cg = g.createLinearGradient(0, 0, ms, ms); cg.addColorStop(0, '#ffffffcc'); cg.addColorStop(.3, color); cg.addColorStop(1, color); g.fillStyle = cg; g.beginPath(); g.arc(ms / 2, ms / 2, clipR, 0, TAU); g.fill(); g.globalAlpha = 1; }
      g.globalCompositeOperation = 'destination-in'; g.drawImage(mask, 0, 0, ms, ms);
      c.drawImage(tmp, cx - ms / 2, cy - ms / 2, ms, ms);
    };
    S.draw = dt => {
      const { c, w, h } = S, G = geo(), { mx, my, ms } = G; if (!studio) makeStudio(); if (!tints.length) pickTints(); if (!mask && phase !== 'complete') makeMask();
      // the phases of one letter
      if (phase === 'gather') { r = 0; heat = 1; if (S.t - t0 > .7) { phase = 'ready'; if (S.pending) start(); } }   // a press held through the gather starts blowing as soon as it's ready
      if (phase === 'blowing') { breathT += dt; const pulse = .5 + .5 * Math.max(0, Math.sin(breathT * 5)); r += dt * full() * .5 * pulse + dt * full() * .08; if (Math.sin(breathT * 5) > .98) buzz(5); if (breath && actx) breath.f.frequency.setTargetAtTime(600 + fill(r) * 900, actx.currentTime, .05); if (r > full() * 1.16) crack(); }
      if (phase === 'melt') { r = Math.max(0, r - dt * full() * 1.4); if (r <= 0) { phase = 'gather'; t0 = S.t; } }
      if (phase === 'cracked' && S.t - t0 > 1.3) { phase = 'gather'; t0 = S.t; r = 0; }
      if (phase === 'cooling') { heat = Math.max(0, heat - dt * .9); if ((S.tink = (S.tink || 0) - dt) < 0) { S.tink = .2 + Math.random() * .3; ping(3000 + Math.random() * 2000, .07, .02, 'sine'); } if (heat <= 0) { phase = 'fly'; flyT = 0; } }
      if (phase === 'fly') { flyT += dt / .7; if (flyT >= 1) { made.push({ ch: WORD[idx], tint: tints[idx] }); ping(1800 + idx * 220, .25, .07, 'sine'); idx++; mask = null; if (idx >= WORD.length) { phase = 'complete'; t0 = S.t; [0, .1, .2, .3, .45].forEach((at, i) => ping(1046 * 2 ** (i / 5), .5, .06, 'sine', at)); buzz([20, 40, 20, 40, 80]); } else { phase = 'gather'; t0 = S.t; heat = 1; } } }
      verdictT -= dt;
      c.drawImage(studio, 0, 0, w, h);
      // the furnace glow from the left and the blowpipe into the mould
      const fx = G.narrow ? -w * .08 : w * .06, fl = .85 + Math.random() * .15, fg = c.createRadialGradient(fx, my, 0, fx, my, Math.min(w, h) * .55); fg.addColorStop(0, `rgba(255,190,80,${.5 * fl})`); fg.addColorStop(.35, `rgba(255,100,30,${.25 * fl})`); fg.addColorStop(1, 'rgba(255,90,20,0)'); c.fillStyle = fg; c.fillRect(0, 0, w, h);
      c.fillStyle = '#2a1d14'; c.beginPath(); c.arc(fx, my, Math.min(w, h) * .13, 0, TAU); c.fill(); c.fillStyle = `rgb(255,${170 + Math.random() * 40 | 0},80)`; c.beginPath(); c.arc(fx, my, Math.min(w, h) * .085, 0, TAU); c.fill();
      c.strokeStyle = '#8a8f96'; c.lineWidth = Math.max(5, ms * .03); c.lineCap = 'round'; c.beginPath(); c.moveTo(fx, my); c.lineTo(mx - ms * .5, my); c.stroke(); c.lineCap = 'butt';
      // the slots above: her name as it gets made
      const ss = G.slotS, sx0 = w / 2 - (WORD.length * ss * 1.1) / 2;
      [...WORD].forEach((ch, i) => {
        const x = sx0 + i * ss * 1.1, m = made[i], lit = phase === 'complete' ? .5 + .5 * Math.sin(S.t * 3 - i * .6) : 0;
        if (!m) { c.strokeStyle = 'rgba(246,231,210,.25)'; c.setLineDash([4, 5]); c.strokeRect(x, G.slotY, ss, ss); c.setLineDash([]); c.fillStyle = 'rgba(246,231,210,.18)'; c.font = font(ss * .7); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(ch, x + ss / 2, G.slotY + ss * .55); return; }
        c.save(); if (lit) { c.shadowColor = m.tint; c.shadowBlur = 24 * lit; } c.font = font(ss * .92); c.textAlign = 'center'; c.textBaseline = 'middle';
        const lg = c.createLinearGradient(x, G.slotY, x + ss, G.slotY + ss); lg.addColorStop(0, '#ffffffdd'); lg.addColorStop(.35, m.tint); lg.addColorStop(1, m.tint); c.fillStyle = lg; c.fillText(m.ch, x + ss / 2, G.slotY + ss * .55); c.restore();
      });
      c.textAlign = 'center'; c.fillStyle = phase === 'complete' ? '#ffd27a' : 'rgba(246,231,210,.45)'; c.font = `700 ${Math.max(10, ss * .2)}px "Space Mono", monospace`; c.fillText('MORETTI · VETRO DI MURANO', w / 2, G.slotY + ss * 1.35);
      // the iron mould with its letter-shaped cavity, and the glass inside it
      if (phase !== 'complete') {
        c.fillStyle = '#2b2b30'; c.beginPath(); c.roundRect(mx - ms * .55, my - ms * .55, ms * 1.1, ms * 1.1, 14); c.fill();
        c.strokeStyle = '#46464d'; c.lineWidth = 3; c.stroke(); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => { c.fillStyle = '#5a5a62'; c.beginPath(); c.arc(mx + a * ms * .48, my + b * ms * .48, 5, 0, TAU); c.fill(); });
        if (mask) {
          c.save(); c.globalAlpha = .9; const tmp = document.createElement('canvas'); tmp.width = mask.width; tmp.height = mask.height; const tg = tmp.getContext('2d'); tg.drawImage(mask, 0, 0); tg.globalCompositeOperation = 'source-in'; tg.fillStyle = '#151210'; tg.fillRect(0, 0, tmp.width, tmp.height); c.drawImage(tmp, mx - ms / 2, my - ms / 2, ms, ms); c.restore();
          const flying = phase === 'fly', k = flying ? 1 - (1 - flyT) ** 3 : 0, tx = sx0 + idx * ss * 1.1 + ss / 2, ty = G.slotY + ss * .52;
          if (r > 0 || flying) {
            const gx = lerp(mx, tx, k), gy = lerp(my, ty, k), gs = lerp(ms, ss, k);
            c.save(); if (heat > .05) { c.shadowColor = `rgba(255,140,40,${heat})`; c.shadowBlur = ms * .12 * heat; }
            letterShape(c, gs, tints[idx], gx, gy, heat, flying ? gs : r * gs / ms); c.restore();
          }
        }
        // the fill gauge round the mould
        const f = fill(r); c.strokeStyle = 'rgba(255,255,255,.1)'; c.lineWidth = 6; c.beginPath(); c.arc(mx, my, ms * .66, -Math.PI / 2, Math.PI * 1.5); c.stroke();
        c.strokeStyle = r > full() * 1.08 ? '#ff4b36' : f > .985 ? '#7dff9a' : '#ffb347'; c.beginPath(); c.arc(mx, my, ms * .66, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(r / (full() * 1.16), 0, 1)); c.stroke();
        c.strokeStyle = '#7dff9a'; c.lineWidth = 2; const ga = -Math.PI / 2 + TAU * (1 / 1.16); c.beginPath(); c.moveTo(mx + Math.cos(ga) * ms * .62, my + Math.sin(ga) * ms * .62); c.lineTo(mx + Math.cos(ga) * ms * .7, my + Math.sin(ga) * ms * .7); c.stroke();
      }
      shards.forEach(p => { p.vy += 900 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.va * dt; p.l -= dt; c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.globalAlpha = clamp(p.l, 0, 1); c.fillStyle = 'rgba(255,190,110,.85)'; c.beginPath(); c.moveTo(0, -p.s); c.lineTo(p.s * .6, p.s * .4); c.lineTo(-p.s * .5, p.s * .3); c.closePath(); c.fill(); c.restore(); });
      shards = shards.filter(p => p.l > 0);
      // the line on the bench: what's happening, and what to do
      const tip = verdictT > 0 ? verdict : phase === 'ready' ? `LETTER ${idx + 1} OF 5 · HOLD TO BLOW` : phase === 'blowing' ? `${Math.round(fill(r) * 100)}% FULL` : phase === 'complete' ? 'ELENA, IN GLASS · TAP TO BLOW ANOTHER SET' : phase === 'cooling' ? 'COOLING' : 'GATHERING';
      c.fillStyle = verdict === 'PERFECT' && verdictT > 0 ? '#7dff9a' : 'rgba(246,231,210,.85)'; c.font = '700 13px "Space Mono", monospace'; c.textAlign = 'center'; c.fillText(tip, w / 2, h - 18); c.textAlign = 'left';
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
      const lamp = g.createRadialGradient(w * .7, -h * .15, 0, w * .7, -h * .15, Math.max(w, h) * 1.1); lamp.addColorStop(0, 'rgba(255,220,160,.35)'); lamp.addColorStop(.55, 'rgba(255,200,130,.06)'); lamp.addColorStop(1, 'rgba(0,0,0,.4)'); g.fillStyle = lamp; g.fillRect(0, 0, w, h);
      if (w > 640) {
        g.save(); g.translate(bx + bw + (w - bx - bw) * .45, by + bh * .25); g.rotate(.25); g.fillStyle = '#e8457a'; g.beginPath(); g.roundRect(-26, -14, 52, 28, 6); g.fill(); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(-26, -14, 52, 7); g.restore();   // an eraser
        g.save(); g.translate(bx + bw + (w - bx - bw) * .5, by + bh * .75); g.rotate(-.6); g.fillStyle = '#1fa0a0'; g.fillRect(-80, -5, 140, 10); g.fillStyle = '#f2dcb0'; g.beginPath(); g.moveTo(60, -5); g.lineTo(78, 0); g.lineTo(60, 5); g.fill(); g.restore();   // a pencil
        g.save(); g.translate(bx * .45, by + bh * .7); const cl = g.createRadialGradient(-8, -8, 2, 0, 0, 34); cl.addColorStop(0, '#ffc25a'); cl.addColorStop(1, '#c87a12'); g.fillStyle = cl; g.beginPath(); g.ellipse(0, 0, 34, 24, .3, 0, TAU); g.fill(); g.restore();   // a lump of spare clay
      }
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
      c.fillStyle = '#fbf5e6'; c.fillRect(bx, by, bw, bh); { const gr = rng(99); c.fillStyle = 'rgba(120,90,50,.05)'; for (let k = 0; k < 500; k++) c.fillRect(bx + gr() * bw, by + gr() * bh, 1 + gr() * 2, 1); }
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
          const cg = c.createLinearGradient(0, -fs * .5, 0, fs * .5); cg.addColorStop(0, col); cg.addColorStop(1, 'rgba(40,20,10,.55)'); c.fillStyle = col; c.fillText(ch, 0, 0); c.fillStyle = cg; c.globalAlpha = .45; c.fillText(ch, 0, 0); c.globalAlpha = 1; c.lineWidth = 2; c.strokeStyle = 'rgba(40,20,10,.45)'; c.strokeText(ch, 0, 0);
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

/* ── 4. Mei Lin: a pop-up card on a desk under a lamp. Drag it open and her name rises off the page in die-cut letters;
   pull the paper tab and the letters flip round in a wave; tap a letter to flip just that one. Real 3D, drawn in perspective. ── */
{
  const S = stage('lFold'); if (S) {
    const NAME = 'MEI LIN', W = 1.7, D = 1.12, CAM = [0, 1.5, 2.9], TGT = [0, .3, .12];
    const LCOL = ['#c8102e', '#1c2a5a', '#e0a020', '#c8102e', '#1c2a5a', '#e0a020'];
    const font = s => `800 ${s}px "Fraunces", Georgia, serif`;
    let tex = null, desk = null, th = 0, thT = 0, drag = null, tab = 0, tabDrag = null, waveT = -9, waved = false, L = [], cam = null, stoodSound = false;
    // the camera: look from above the front of the desk, down at the card
    const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], nrm = a => { const l = Math.hypot(...a); return a.map(v => v / l); }, crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const setCam = () => { const F = nrm(sub(TGT, CAM)), R = nrm(crs(F, [0, 1, 0])), U = crs(R, F), { w, h } = S; cam = { F, R, U, f: Math.min(w * (w < 640 ? 1.2 : .9), h * 1.45), cx: w / 2, cy: h * .44 }; };
    const P = p => { const d = sub(p, CAM), z = dot(d, cam.F); return [cam.cx + cam.f * dot(d, cam.R) / z, cam.cy - cam.f * dot(d, cam.U) / z]; };
    // draw an image onto a triangle (affine), and a quad in space as a grid of them so the perspective holds
    const tri = (c, img, s0, s1, s2, d0, d1, d2) => {
      const [sx0, sy0] = s0, [sx1, sy1] = s1, [sx2, sy2] = s2, [x0, y0] = d0, [x1, y1] = d1, [x2, y2] = d2;
      const den = sx0 * (sy2 - sy1) - sx1 * sy2 + sx2 * sy1 + (sx1 - sx2) * sy0; if (!den) return;
      const a = -(sy0 * (x2 - x1) - sy1 * x2 + sy2 * x1 + (sy1 - sy2) * x0) / den, b = (sy1 * y2 + sy0 * (y1 - y2) - sy2 * y1 + (sy2 - sy1) * y0) / den;
      const cc = (sx0 * (x2 - x1) - sx1 * x2 + sx2 * x1 + (sx1 - sx2) * x0) / den, d = -(sx1 * y2 + sx0 * (y1 - y2) - sx2 * y1 + (sx2 - sx1) * y0) / den;
      const e = (sx0 * (sy2 * x1 - sy1 * x2) + sy0 * (sx1 * x2 - sx2 * x1) + (sx2 * sy1 - sx1 * sy2) * x0) / den, f = (sx0 * (sy2 * y1 - sy1 * y2) + sy0 * (sx1 * y2 - sx2 * y1) + (sx2 * sy1 - sx1 * sy2) * y0) / den;
      const mx = (x0 + x1 + x2) / 3, my = (y0 + y1 + y2) / 3, g = (x, y) => [x + (x - mx) * .02, y + (y - my) * .02];   // a hair larger, so the seams close
      c.save(); c.beginPath(); c.moveTo(...g(x0, y0)); c.lineTo(...g(x1, y1)); c.lineTo(...g(x2, y2)); c.closePath(); c.clip(); c.transform(a, b, cc, d, e, f); c.drawImage(img, 0, 0); c.restore();
    };
    const quad = (c, img, p00, p10, p11, p01, n = 1) => {
      const iw = img.width, ih = img.height, at = (u, v) => { const a = p00.map((q, i) => q + (p10[i] - q) * u), b = p01.map((q, i) => q + (p11[i] - q) * u); return a.map((q, i) => q + (b[i] - q) * v); };
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
        const u0 = i / n, u1 = (i + 1) / n, v0 = j / n, v1 = (j + 1) / n, A = P(at(u0, v0)), B = P(at(u1, v0)), C = P(at(u1, v1)), E = P(at(u0, v1));
        tri(c, img, [u0 * iw, v0 * ih], [u1 * iw, v0 * ih], [u1 * iw, v1 * ih], A, B, C); tri(c, img, [u0 * iw, v0 * ih], [u1 * iw, v1 * ih], [u0 * iw, v1 * ih], A, C, E);
      }
    };
    const facing = (p00, p10, p01) => { const a = sub(p10, p00), b = sub(p01, p00), n = crs(a, b); return dot(n, sub(CAM, p00)) > 0; };
    const poly = (c, pts, fill) => { c.fillStyle = fill; c.beginPath(); pts.forEach((p, i) => { const [x, y] = P(p); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.closePath(); c.fill(); };
    // the paper: the page the letters stand on, the inside of the top page, the cover, and each letter front and back
    const makeTex = () => {
      const mk = (w, h) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; return [cv, cv.getContext('2d')]; }, r = rng(17);
      const paper = (g, w, h, col) => { g.fillStyle = col; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(120,100,70,.05)'; for (let k = 0; k < 900; k++) g.fillRect(r() * w, r() * h, 1 + r() * 2, 1); };
      const tw = 640, thh = Math.round(640 * D / W); let g;
      const [bottom, gb] = mk(tw, thh); paper(gb, tw, thh, '#f6f0e3');
      gb.strokeStyle = 'rgba(28,42,90,.18)'; gb.setLineDash([6, 7]); gb.lineWidth = 1.5; gb.beginPath(); gb.moveTo(0, thh * .32); gb.lineTo(tw, thh * .32); gb.stroke(); gb.setLineDash([]);
      gb.fillStyle = 'rgba(28,42,90,.65)'; gb.font = '700 15px "Space Mono", monospace'; gb.textAlign = 'center'; gb.fillText('MEI LIN · PAPER ENGINEER · TAIPEI', tw / 2, thh * .86);
      gb.font = '400 13px "Space Mono", monospace'; gb.fillStyle = 'rgba(28,42,90,.4)'; gb.fillText('fold · score · cut · pull', tw / 2, thh * .93);
      const [inside, gi] = mk(tw, thh); paper(gi, tw, thh, '#efe7d6');
      gi.strokeStyle = 'rgba(200,16,46,.12)'; gi.lineWidth = 2; for (let k = -6; k < 14; k++) { gi.beginPath(); gi.moveTo(k * 60, thh); gi.lineTo(k * 60 + thh, 0); gi.stroke(); }
      gi.fillStyle = 'rgba(200,16,46,.12)'; gi.font = `700 ${thh * .5}px "Fraunces", Georgia, serif`; gi.textAlign = 'center'; gi.textBaseline = 'middle'; gi.fillText('林', tw / 2, thh * .52);
      const [cover, gc] = mk(tw, thh); gc.fillStyle = '#1f3a6e'; gc.fillRect(0, 0, tw, thh);
      const rr = 34; for (let row = -1, y = 0; y < thh + rr; row++, y += rr * .5) for (let x = (row % 2) * rr; x < tw + rr; x += rr * 2) for (let k = 4; k > 0; k--) { gc.fillStyle = k % 2 ? '#1f3a6e' : '#29477f'; gc.beginPath(); gc.arc(x, y + rr, rr * k / 4, Math.PI, TAU); gc.fill(); }
      gc.fillStyle = '#e9c46a'; gc.font = `italic 800 ${thh * .2}px "Fraunces", Georgia, serif`; gc.textAlign = 'center'; gc.textBaseline = 'middle'; gc.fillText('Mei Lin', tw / 2, thh * .46);
      gc.font = '700 15px "Space Mono", monospace'; gc.fillText('A POP-UP · OPEN ME', tw / 2, thh * .64); gc.fillStyle = '#c8102e'; gc.beginPath(); gc.arc(tw * .84, thh * .2, 22, 0, TAU); gc.fill(); gc.fillStyle = '#f6f0e3'; gc.font = '700 20px "Fraunces", Georgia, serif'; gc.fillText('林', tw * .84, thh * .21);
      const letters = [...NAME].filter(ch => ch !== ' ').map((ch, i) => {
        const [f, gf] = mk(200, 250), col = LCOL[i % LCOL.length]; gf.font = font(230); gf.textAlign = 'center'; gf.textBaseline = 'alphabetic';
        for (let k = 6; k > 0; k--) { gf.fillStyle = 'rgba(0,0,0,.22)'; gf.fillText(ch, 100 + k * .6, 222 + k); }            // the board's edge, for thickness
        gf.fillStyle = col; gf.fillText(ch, 100, 222); gf.globalCompositeOperation = 'source-atop'; gf.fillStyle = 'rgba(255,255,255,.1)'; gf.fillRect(0, 0, 200, 110); for (let k = 0; k < 300; k++) { gf.fillStyle = 'rgba(0,0,0,.05)'; gf.fillRect(r() * 200, r() * 250, 2, 1); }
        const [b, gk] = mk(200, 250); gk.font = font(230); gk.textAlign = 'center'; gk.fillStyle = '#f6f0e3'; gk.fillText(ch, 100, 222); gk.globalCompositeOperation = 'source-atop'; gk.fillStyle = LCOL[(i + 1) % LCOL.length]; for (let y = 0; y < 250; y += 18) gk.fillRect(0, y, 200, 7);   // the back: striped, a different colour
        const [sh, gs] = mk(200, 250); gs.font = font(230); gs.textAlign = 'center'; gs.fillStyle = 'rgba(40,25,10,.32)'; gs.fillText(ch, 100, 222);
        return { f, b, sh };
      });
      tex = { bottom, inside, cover, letters };
    };
    const makeDesk = () => {
      const { w, h } = S, d = S.d; desk = document.createElement('canvas'); desk.width = Math.ceil(w * d); desk.height = Math.ceil(h * d);
      const g = desk.getContext('2d'); g.scale(d, d);
      const wood = g.createLinearGradient(0, 0, w, h); wood.addColorStop(0, '#5a3a24'); wood.addColorStop(1, '#2e1c11'); g.fillStyle = wood; g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 1.5; for (let y = 0; y < h; y += 9) { g.beginPath(); g.moveTo(0, y); for (let x = 0; x < w; x += 50) g.lineTo(x, y + Math.sin(x * .013 + y * .7) * 3); g.stroke(); }
      const lamp = g.createRadialGradient(w * .3, -h * .1, 0, w * .3, -h * .1, Math.max(w, h)); lamp.addColorStop(0, 'rgba(255,214,150,.38)'); lamp.addColorStop(.6, 'rgba(255,190,120,.08)'); lamp.addColorStop(1, 'rgba(0,0,0,.35)'); g.fillStyle = lamp; g.fillRect(0, 0, w, h);
      // a pencil and a bone folder on the desk
      g.save(); g.translate(w * .86, h * .72); g.rotate(-.5); g.fillStyle = '#e0a020'; g.fillRect(-90, -6, 160, 12); g.fillStyle = '#f2dcb0'; g.beginPath(); g.moveTo(70, -6); g.lineTo(92, 0); g.lineTo(70, 6); g.fill(); g.fillStyle = '#333'; g.beginPath(); g.moveTo(86, -2); g.lineTo(92, 0); g.lineTo(86, 2); g.fill(); g.fillStyle = '#c8102e'; g.fillRect(-98, -6, 10, 12); g.restore();
      g.save(); g.translate(w * .12, h * .8); g.rotate(.3); g.fillStyle = '#ece4d2'; g.beginPath(); g.roundRect(-70, -9, 140, 18, 9); g.fill(); g.restore();
    };
    S.resized = () => { desk = null; cam = null; L = []; };
    const layout = () => { L = [...NAME].map((ch, i) => ({ ch, i })).filter(o => o.ch !== ' ').map((o, k) => ({ ch: o.ch, k, x: -W * .45 + W * .9 / 6.3 * (o.i - (o.i > 3 ? .7 : 0) + .5), psi: 0, spinT: -9 })); };
    // the geometry of the open card
    const topPt = (x, dd) => [x, dd * Math.sin(th), dd * Math.cos(th)];                              // a point on the top page, dd from the spine
    const stand = () => (Math.PI / 2) * (t => t * t * (3 - 2 * t))(clamp((th - .35) / (Math.PI - .35), 0, 1));
    const letterQuad = l => {
      const phi = stand(), z0 = D * .3, wl = W * .9 / 6.3, hh = wl * 1.25, cs = Math.cos(l.psi), sn = Math.sin(l.psi);
      const base = (s) => [l.x + s * wl / 2 * cs, 0, z0 + s * wl / 2 * sn], top = (s) => { const b = base(s); return [b[0], hh * Math.sin(phi), b[2] - hh * Math.cos(phi)]; };
      return [top(-1), top(1), base(1), base(-1)];
    };
    const tabQuad = () => { const z = D + .02 + tab * .2, x = W * .3; return [[x - .07, .002, D - .04], [x + .07, .002, D - .04], [x + .07, .002, z + .12], [x - .07, .002, z + .12]]; };
    const inQuad = (q, x, y) => { const p = q.map(P); let ins = false; for (let i = 0, j = 3; i < 4; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) ins = !ins; return ins; };
    const flick = () => { noise(.06, .14, 1800, 9000); buzz(8); };
    S.el.addEventListener('pointerdown', e => {
      const [x, y] = S.local(e); if (!cam) return; S.used(); audio();
      if (th > 2.6 && inQuad(tabQuad(), x, y)) { tabDrag = { y, id: e.pointerId }; noise(.08, .1, 600, 4000); try { S.el.setPointerCapture(e.pointerId); } catch (_) {} return; }
      if (th > 2.6) { const hit = [...L].reverse().find(l => inQuad(letterQuad(l), x, y)); if (hit) { hit.spinT = S.t; flick(); return; } }
      drag = { y, th0: th, id: e.pointerId, moved: 0 }; try { S.el.setPointerCapture(e.pointerId); } catch (_) {}
    });
    S.el.addEventListener('touchstart', e => e.preventDefault(), { passive: false });
    S.el.addEventListener('pointermove', e => {
      const [, y] = S.local(e);
      if (tabDrag && e.pointerId === tabDrag.id) { tab = clamp((y - tabDrag.y) / (S.h * .12), 0, 1); if (tab > .85 && !waved) { waved = true; waveT = S.t; noise(.2, .15, 400, 3000); buzz([10, 30, 10]); } return; }
      if (drag && e.pointerId === drag.id) { drag.moved = Math.max(drag.moved, Math.abs(y - drag.y)); thT = clamp(drag.th0 + (drag.y - y) / (S.h * .45) * Math.PI, 0, Math.PI); }
    });
    ['pointerup', 'pointercancel'].forEach(t => S.el.addEventListener(t, () => {
      if (tabDrag) { tabDrag = null; waved = false; return; }
      if (!drag) return; const d = drag; drag = null;
      thT = d.moved < 6 ? (th > 1.57 ? 0 : Math.PI) : (thT > 1.57 ? Math.PI : 0);                       // a tap opens or closes it; a drag snaps to the nearer side
      noise(.25, .12, 300, 2200);
    }));
    S.el.addEventListener('keydown', e => { if (e.key === ' ') { e.preventDefault(); audio(); S.used(); thT = th > 1.57 ? 0 : Math.PI; noise(.25, .12, 300, 2200); } if (e.key === 'Enter' && th > 2.6) { e.preventDefault(); waveT = S.t; flick(); } });
    S.draw = dt => {
      const { c, w, h } = S; if (!tex) makeTex(); if (!desk) makeDesk(); if (!cam) setCam(); if (!L.length) layout();
      th += (thT - th) * Math.min(1, dt * (drag ? 18 : 6));
      if (!tabDrag) tab += (0 - tab) * Math.min(1, dt * 8);
      const st = stand(); if (st > 1.4 && !stoodSound) { stoodSound = true; ping(220, .18, .08, 'triangle'); buzz(10); } if (st < .4) stoodSound = false;
      L.forEach(l => { const k1 = (S.t - l.spinT) / .8, k2 = (S.t - waveT - l.k * .12) / .9, k = k1 >= 0 && k1 <= 1 ? k1 : k2; l.psi = k >= 0 && k <= 1 ? TAU * (k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2) : 0; if (k > 0 && k < .05 && !l.ticked) { l.ticked = true; flick(); } if (k > 1) l.ticked = false; });
      c.drawImage(desk, 0, 0, w, h);
      const bot = [[-W / 2, 0, 0], [W / 2, 0, 0], [W / 2, 0, D], [-W / 2, 0, D]];
      // the card's shadow on the desk
      c.save(); c.filter = 'blur(10px)'; poly(c, [[-W / 2 + .03, 0, .04], [W / 2 + .05, 0, .04], [W / 2 + .07, 0, D + .06], [-W / 2 + .05, 0, D + .06]], 'rgba(0,0,0,.45)'); c.restore();
      const topQ = [topPt(-W / 2, 0), topPt(W / 2, 0), topPt(W / 2, D), topPt(-W / 2, D)];
      const drawTop = () => { const inside = facing(topQ[0], topQ[1], topQ[3]); if (inside) quad(c, tex.inside, topQ[3], topQ[2], topQ[1], topQ[0], 4); else quad(c, tex.cover, topQ[0], topQ[1], topQ[2], topQ[3], 4); if (th < Math.PI * .98) poly(c, topQ, `rgba(0,0,0,${.12 * Math.sin(th)})`); };
      const drawLetters = () => {
        if (st < .03) return;
        const lx = -.45, lz = -.55;                                                               // the lamp, up and to the left: shadows fall right and forward
        c.save(); c.globalAlpha = Math.min(1, st / 1.2); L.forEach(l => { const q = letterQuad(l).map(p => [p[0] - lx * p[1] * .9, .001, p[2] - lz * p[1] * .9]); quad(c, tex.letters[l.k].sh, ...q, 1); }); c.restore();
        [...L].sort((a, b) => a.x - b.x).forEach(l => { const q = letterQuad(l), front = facing(q[3], q[2], q[0]); quad(c, front ? tex.letters[l.k].f : tex.letters[l.k].b, ...(front ? q : [q[1], q[0], q[3], q[2]]), 1); });
      };
      if (th > Math.PI / 2) { drawTop(); quad(c, tex.bottom, ...bot, 4); drawLetters(); }
      else { quad(c, tex.bottom, ...bot, 4); drawLetters(); drawTop(); }
      // the paper tab, once it's open
      if (th > 2.6) { const tq = tabQuad(); poly(c, tq, '#e0a020'); c.fillStyle = '#1c2a5a'; c.font = '700 11px "Space Mono", monospace'; c.textAlign = 'center'; const [tx, ty] = P([W * .3, .002, D + .06 + tab * .2]); c.fillText('PULL', tx, ty + 4); c.textAlign = 'left'; }
      // page edges, crisp
      c.strokeStyle = 'rgba(60,40,20,.35)'; c.lineWidth = 1; [bot, topQ].forEach(q => { c.beginPath(); q.forEach((p, i) => { const [x, y] = P(p); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.closePath(); c.stroke(); });
      // a hint, until it's been opened
      if (!S.el.classList.contains('used') && th < .2) { const [x, y] = P([0, 0, D * .9]); c.fillStyle = `rgba(233,196,106,${.55 + .45 * Math.sin(S.t * 3)})`; c.beginPath(); c.moveTo(x - 10, y - 30); c.lineTo(x + 10, y - 30); c.lineTo(x, y - 46); c.fill(); }
    };
  }
}

})();
// test hook: ?lotpress=STAGE_ID,downAtMs,upAtMs[,downAtMs,upAtMs...] presses a stage in its middle on a schedule
(() => { const m = /[?&]lotpress=([^&]+)/.exec(location.search); if (!m) return; const [id, ...ts] = decodeURIComponent(m[1]).split(','); const el = document.getElementById(id); if (!el) return;
  if (!/lotnoscroll/.test(location.search)) setTimeout(() => el.scrollIntoView({ block: 'center' }), 1500); const at = (type, ms) => setTimeout(() => { const r = el.getBoundingClientRect(); el.dispatchEvent(new PointerEvent(type, { bubbles: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2, pointerId: 77 })); }, ms);
  const key = (type, ms) => setTimeout(() => { el.focus({ preventScroll: true }); el.dispatchEvent(new KeyboardEvent(type, { key: ' ', bubbles: true })); }, ms);
  for (let i = 0; i < ts.length; i += 2) { key('keydown', +ts[i]); key('keyup', +ts[i + 1]); } })();   // held Space: a real hold, which synthetic pointers can't fake
