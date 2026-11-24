/* The concept lot: four made-up people, each in a room of their own, each name something you play with.
   None of them uses a gesture from the normal portfolios page (shape the clay, pluck the string, grow the vines, pull the cloth):
   Reza: work the marionette bar.  Maya: scratch the record.  Tomás: flick the flipbook.  Mei: fold the paper. */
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


/* ── 1. Reza Karimi: every letter is a marionette on its own string from one control bar. Work the bar; they swing, lag and dance. ── */
{
  const S = stage('lPuppet'); if (S) {
    const NAME = 'REZA KARIMI', COLS = ['#1f8a8a', '#e8a33d', '#b8323c', '#f1e4c8'];
    const font = s => `400 ${s}px "Rye", Georgia, serif`;
    let set = null, L = [], G = null, drag = null, lastClack = 0, tiltOn = false, lastX = 0, lastY = 0;
    const bar = { x: 0, y: 0, r: 0, tx: 0, ty: 0, tr: 0 };
    const geo = () => { const { w, h } = S, rows = w < 640 ? ['REZA', 'KARIMI'] : [NAME], n = Math.max(...rows.map(r => r.length)) + 1, lw = Math.min(w * .86 / n, h * .17); return { floor: h * .86, lw, lh: lw * 1.2, restY: h * .12, rows }; };
    const layout = () => {
      const { w, h } = S; G = geo(); L = []; const cw = G.lw;
      bar.x = bar.tx = w / 2; bar.y = bar.ty = G.restY; bar.r = bar.tr = 0;
      G.rows.forEach((row, ri) => {
        let u = -row.length * cw / 2; const tier = (G.rows.length - 1 - ri) * G.lh * 1.5;
        [...row].forEach(ch => {
          if (ch !== ' ') {
            const i = L.length, uc = u + cw / 2, rope = G.floor - G.lh - G.restY - h * .16 - tier + Math.sin(i * 1.3) * G.lh * .18, y = G.restY + rope;   // each string a touch different, so the line has a lilt
            L.push({ ch, row: ri, u: uc, rope, col: COLS[i % COLS.length], a: { x: w / 2 + uc, y, px: w / 2 + uc, py: y }, b: { x: w / 2 + uc, y: y + G.lh, px: w / 2 + uc, py: y + G.lh } });
          }
          u += cw;
        });
      });
      set = null;
    };
    const makeSet = () => {
      const { w, h } = S, d = S.d; set = document.createElement('canvas'); set.width = Math.ceil(w * d); set.height = Math.ceil(h * d);
      const g = set.getContext('2d'); g.scale(d, d);
      const bk = g.createLinearGradient(0, 0, 0, h); bk.addColorStop(0, '#1a0709'); bk.addColorStop(1, '#3a1216'); g.fillStyle = bk; g.fillRect(0, 0, w, h);
      const fl = G.floor - 4, wood = g.createLinearGradient(0, fl, 0, h); wood.addColorStop(0, '#6b4226'); wood.addColorStop(1, '#3b2414'); g.fillStyle = wood; g.fillRect(0, fl, w, h - fl);
      g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 1; for (let k = -12; k <= 12; k++) { g.beginPath(); g.moveTo(w / 2 + k * w * .02, fl); g.lineTo(w / 2 + k * w * .12, h); g.stroke(); }
      const curtain = (x0, x1, flip) => { const n = 7; for (let i = 0; i < n; i++) { const xa = lerp(x0, x1, i / n), xb = lerp(x0, x1, (i + 1) / n), gr = g.createLinearGradient(xa, 0, xb, 0); gr.addColorStop(0, '#5e0f17'); gr.addColorStop(.5, '#a3202c'); gr.addColorStop(1, '#4a0b12'); g.fillStyle = gr; g.beginPath(); g.moveTo(xa, 0); g.lineTo(xb, 0); g.quadraticCurveTo(xb + (flip ? -1 : 1) * 6, h * .6, xb + (flip ? -1 : 1) * (i + 1) * 2, h); g.lineTo(xa + (flip ? -1 : 1) * i * 2, h); g.closePath(); g.fill(); } };
      curtain(0, w * .1, false); curtain(w * .9, w, true);
      g.fillStyle = '#7d1520'; g.fillRect(0, 0, w, h * .07);
      g.fillStyle = '#e8a33d'; for (let x = 0; x < w; x += 12) { g.beginPath(); g.moveTo(x, h * .07); g.lineTo(x + 6, h * .07 + 10); g.lineTo(x + 12, h * .07); g.fill(); }
      for (let x = w * .14; x < w * .88; x += w * .08) { const gl = g.createRadialGradient(x, h - 6, 0, x, h - 6, h * .3); gl.addColorStop(0, 'rgba(255,214,140,.35)'); gl.addColorStop(1, 'rgba(255,214,140,0)'); g.fillStyle = gl; g.fillRect(x - h * .3, h - h * .3, h * .6, h * .3); g.fillStyle = '#ffe6a8'; g.beginPath(); g.arc(x, h - 5, 4, 0, TAU); g.fill(); }
    };
    S.resized = () => { L = []; };
    const clack = v => { const now = performance.now(); if (v < 2.5 || now - lastClack < 60) return; lastClack = now; const k = clamp(v / 16, .05, .5); noise(.05, k, 300, 2600); ping(200 + Math.random() * 120, .07, k * .3, 'triangle'); buzz(Math.round(6 + k * 24)); };
    const pt = u => [bar.x + Math.cos(bar.r) * u, bar.y + Math.sin(bar.r) * u];
    const physics = dt => {
      const g = S.h * 2.4, fl = G.floor;
      L.forEach(l => [l.a, l.b].forEach(p => { const vx = (p.x - p.px) * .994, vy = (p.y - p.py) * .994; p.px = p.x; p.py = p.y; p.x += vx; p.y += vy + g * dt * dt; }));
      for (let it = 0; it < 4; it++) L.forEach(l => {
        const [qx, qy] = pt(l.u), dx = l.a.x - qx, dy = l.a.y - qy, d = Math.hypot(dx, dy);
        if (d > l.rope) { const k = (d - l.rope) / d; l.a.x -= dx * k; l.a.y -= dy * k; }                         // its string pulls, never pushes
        const ex = l.b.x - l.a.x, ey = l.b.y - l.a.y, e = Math.hypot(ex, ey) || 1, k2 = (e - G.lh) / e / 2;          // the letter is solid: head to foot
        l.a.x += ex * k2; l.a.y += ey * k2; l.b.x -= ex * k2; l.b.y -= ey * k2;
        if (l.b.y > fl) { if (it === 0) clack(l.b.y - l.b.py); l.b.y = fl; l.b.px += (l.b.x - l.b.px) * .35; }      // feet on the boards
        if (l.a.y > fl - 2) { l.a.y = fl - 2; }
      });
      for (let i = 0; i < L.length - 1; i++) { const p = L[i], q = L[i + 1]; if (p.row !== q.row) continue; const gap = (q.b.x - p.b.x) - G.lw * .8; if (gap < 0) { p.b.x += gap / 2; q.b.x -= gap / 2; if (gap < -3) clack(-gap * .6); } }
    };
    S.el.addEventListener('pointerdown', e => { const [x, y] = S.local(e); drag = { ox: bar.x - x, oy: bar.y - y, id: e.pointerId }; lastX = x; lastY = y; S.el.classList.add('held'); S.used(); audio(); try { S.el.setPointerCapture(e.pointerId); } catch (_) {} });
    S.el.addEventListener('touchstart', e => { const t = e.touches[0], r = S.cv.getBoundingClientRect(); if (t.clientY - r.top < (G ? G.floor : r.height)) e.preventDefault(); }, { passive: false });
    S.el.addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id) return; const [x, y] = S.local(e); bar.tx = clamp(x + drag.ox, S.w * .14, S.w * .86); bar.ty = clamp(y + drag.oy, S.h * .04, S.h * .66); bar.tr = clamp(bar.tr + (x - lastX) * .0015, -.35, .35); lastX = x; lastY = y; });
    ['pointerup', 'pointercancel'].forEach(t => S.el.addEventListener(t, () => { drag = null; S.el.classList.remove('held'); }));
    S.el.addEventListener('keydown', e => { const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!k) return; e.preventDefault(); S.used(); audio(); drag = drag || { key: true }; bar.tx = clamp(bar.tx + k[0] * 40, S.w * .14, S.w * .86); bar.ty = clamp(bar.ty + k[1] * 40, S.h * .04, S.h * .66); bar.tr = clamp(bar.tr + k[0] * .12, -.35, .35); clearTimeout(S.kt); S.kt = setTimeout(() => { if (drag && drag.key) drag = null; }, 900); });
    LX.reza = { tilt: (gx, gy) => { tiltOn = true; if (drag) return; bar.tr = clamp(gx / 50, -.35, .35); bar.tx = S.w / 2 + clamp(gx / 45, -1, 1) * S.w * .22; bar.ty = (G ? G.restY : 0) + clamp(gy / 40, -.3, 1) * S.h * .3; } };
    S.draw = dt => {
      const { c, w, h } = S; if (!L.length) layout(); if (!set) makeSet();
      // left alone, the puppeteer keeps them dancing: a sway, a little two-step bob, the bar rocking so a wave runs along the line
      if (!drag && !tiltOn) { const t = S.t; bar.tx = w / 2 + Math.sin(t * .9) * w * .05; bar.ty = G.restY + Math.abs(Math.sin(t * 2.2)) * h * .035; bar.tr = Math.sin(t * .9 + .7) * .13; }
      if (drag) bar.tr *= Math.pow(.25, dt);
      bar.x += (bar.tx - bar.x) * Math.min(1, dt * 10); bar.y += (bar.ty - bar.y) * Math.min(1, dt * 10); bar.r += (bar.tr - bar.r) * Math.min(1, dt * 7);
      for (let i = 0; i < 3; i++) physics(dt / 3);
      c.drawImage(set, 0, 0, w, h);
      const sp = c.createRadialGradient(bar.x, G.floor, 0, bar.x, G.floor, w * .45); sp.addColorStop(0, 'rgba(255,226,170,.22)'); sp.addColorStop(1, 'rgba(255,226,170,0)'); c.fillStyle = sp; c.fillRect(0, 0, w, h);
      L.forEach(l => { const hgt = clamp((G.floor - l.b.y) / (h * .5), 0, 1); c.fillStyle = `rgba(0,0,0,${.35 * (1 - hgt)})`; c.beginPath(); c.ellipse(l.b.x, G.floor + 3, G.lw * .4 * (1 - hgt * .5), 5, 0, 0, TAU); c.fill(); });
      c.strokeStyle = 'rgba(241,228,200,.6)'; c.lineWidth = 1;
      L.forEach(l => { const [qx, qy] = pt(l.u); c.beginPath(); c.moveTo(qx, qy); c.lineTo(l.a.x, l.a.y); c.stroke(); });
      L.forEach(l => {
        const an = Math.atan2(l.b.y - l.a.y, l.b.x - l.a.x) - Math.PI / 2;
        c.save(); c.translate(l.a.x, l.a.y); c.rotate(an); c.font = font(G.lh * .95); c.textAlign = 'center'; c.textBaseline = 'top';
        c.fillStyle = 'rgba(0,0,0,.35)'; c.fillText(l.ch, 3, 4);
        c.fillStyle = l.col; c.fillText(l.ch, 0, 0); c.lineWidth = 2; c.strokeStyle = '#2a1408'; c.strokeText(l.ch, 0, 0);
        c.fillStyle = '#2a1408'; c.beginPath(); c.arc(0, 1, 2.6, 0, TAU); c.fill();   // the screw eye at the top of each letter
        c.restore();
      });
      const span = Math.max(...L.map(l => l.u)) - Math.min(...L.map(l => l.u)) + G.lw;
      c.save(); c.translate(bar.x, bar.y); c.rotate(bar.r);
      const wd = c.createLinearGradient(0, -8, 0, 8); wd.addColorStop(0, '#c48a52'); wd.addColorStop(1, '#7a4a22'); c.fillStyle = wd;
      c.beginPath(); c.roundRect(-span / 2, -6, span, 12, 6); c.fill(); c.beginPath(); c.roundRect(-8, -32, 16, 52, 6); c.fill();
      c.strokeStyle = '#2a1408'; c.lineWidth = 1.5; c.beginPath(); c.roundRect(-span / 2, -6, span, 12, 6); c.stroke();
      // the puppeteer's hand on the bar
      c.fillStyle = '#c99a78'; c.beginPath(); c.ellipse(0, -30, 16, 11, 0, 0, TAU); c.fill(); c.fillStyle = '#1b1611'; c.fillRect(-16, -48, 32, 14);
      c.restore();
    };
  }
}

/* ── 2. Maya Oyelaran: her name pressed into a record that you can actually play.
   Scratch it, drop the needle anywhere (the track runs from the outer edge in), or hit a cue pad to jump between its four parts. ── */
{
  const S = stage('lRecord'); if (S) {
    const W0 = 33.333 / 60 * TAU, BPM = 124, BEAT = 60 / BPM, BARS = 16, DUR = BEAT * 4 * BARS, PARTS = ['GROOVE', 'CHORDS', 'BREAK', 'DROP'], PADC = ['#ff2e88', '#c8ff3e', '#7a5cff', '#ffb000'];
    let ang = 0, om = W0, grab = null, disc = null, booth = null, snd = null, bufs = null, lastDir = 1, lastMove = 0, head = 0, lastBeat = -1, kick = 0, needleR = 0, playing = false;
    const geo = () => { const { w, h } = S, narrow = w < 640, R = Math.min(w * (narrow ? .33 : .29), h * .4); return { cx: narrow ? w * .44 : w * .4, cy: narrow ? h * .42 : h / 2, R, narrow }; };
    const pads = () => { const { cx, cy, R, narrow } = geo(), s = R * .26; return PARTS.map((p, i) => narrow ? { x: cx - R * 1.1 + i * (s + 10), y: cy + R * 1.22, s, i } : { x: cx + R * 1.32 + (i % 2) * (s + 10), y: cy - R * .15 + Math.floor(i / 2) * (s + 10), s, i }); };
    const rOf = hd => { const { R } = geo(); return R * (.94 - .52 * (hd / DUR)); };              // the outer edge is the start of the track
    const hdOf = r => { const { R } = geo(); return clamp((.94 - r / R) / .52, 0, .999) * DUR; };
    const makeDisc = () => {
      const { R } = geo(), d = S.d, n = Math.ceil(R * 2 * d); disc = document.createElement('canvas'); disc.width = disc.height = n;
      const g = disc.getContext('2d'); g.scale(d, d); g.translate(R, R);
      g.fillStyle = '#0c0c0e'; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill();
      for (let r = R * .4; r < R * .98; r += 1.6) { g.strokeStyle = `rgba(255,255,255,${.025 + (r * 13 % 7) / 300})`; g.lineWidth = .7; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); }
      [1, 2, 3].forEach(k => { g.strokeStyle = 'rgba(0,0,0,.9)'; g.lineWidth = 2.5; g.beginPath(); g.arc(0, 0, R * (.94 - .52 * k / 4), 0, TAU); g.stroke(); });   // the gaps between the four parts, like real tracks
      const txt = 'MAYA OYELARAN ✦ MAYA OYELARAN ✦ ', fs = R * .1; g.font = `400 ${fs}px "Dela Gothic One", system-ui, sans-serif`; g.fillStyle = '#f3f0ea'; g.textAlign = 'center'; g.textBaseline = 'middle';
      const rr = R * .8, total = g.measureText(txt).width, k = TAU * rr / total; let a = 0;
      [...txt].forEach(ch => { const cw = g.measureText(ch).width * k; g.save(); g.rotate(a + cw / rr / 2); g.translate(0, -rr); g.scale(k, 1); g.fillText(ch, 0, 0); g.restore(); a += cw / rr; });
      g.fillStyle = '#ff2e88'; g.beginPath(); g.arc(0, 0, R * .36, 0, TAU); g.fill();
      g.fillStyle = '#c8ff3e'; g.beginPath(); g.arc(0, 0, R * .36, -.5, .9); g.lineTo(0, 0); g.fill();
      g.fillStyle = '#0c0c0e'; g.font = `400 ${R * .13}px "Dela Gothic One", system-ui, sans-serif`; g.fillText('MAYA', 0, -R * .1);
      g.font = `400 ${R * .06}px "Dela Gothic One", system-ui, sans-serif`; g.fillText('OYELARAN', 0, R * .02); g.font = `700 ${R * .035}px "Space Mono", monospace`; g.fillText('SIDE A · 33⅓ · LONDON', 0, R * .14);
      g.fillStyle = '#d8d8d8'; g.beginPath(); g.arc(0, 0, R * .025, 0, TAU); g.fill();
    };
    const makeBooth = () => {
      const { w, h } = S, d = S.d, { cx, cy, R } = geo(); booth = document.createElement('canvas'); booth.width = Math.ceil(w * d); booth.height = Math.ceil(h * d);
      const g = booth.getContext('2d'); g.scale(d, d);
      g.fillStyle = '#151517'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#8a8a90'; g.beginPath(); g.arc(cx, cy, R * 1.06, 0, TAU); g.fill();
    };
    S.resized = () => { disc = null; booth = null; };
    // the track: four parts of four bars, made right here; played forwards, and backwards for the scratch
    const makeTrack = a => {
      const sr = a.sampleRate, len = Math.floor(sr * DUR), buf = a.createBuffer(1, len, sr), d = buf.getChannelData(0), bass = [55, 55, 65.41, 49], arp = [440, 523.25, 659.25, 783.99];
      for (let i = 0; i < len; i++) {
        const t = i / sr, b = t / BEAT, bi = Math.floor(b), kt = (b - bi) * BEAT, part = Math.floor(bi / 16); let v = 0;
        if (part !== 2) v += Math.sin(TAU * (48 * kt + 90 * (1 - Math.exp(-kt * 26)) / 26)) * Math.exp(-kt * 7) * .9;          // kick, except in the break
        const ht = ((b + .5) % 1) * BEAT; v += (Math.random() * 2 - 1) * Math.exp(-ht * 70) * (part === 2 ? .1 : .15);
        const f = bass[Math.floor(bi / 2) % 4], et = ((b * 2) % 1) * BEAT / 2; if (part !== 2) v += (((t * f) % 1) * 2 - 1) * .19 * Math.exp(-et * 5);
        if ((part === 1 || part === 3) && bi % 2 === 1) [220, 261.63, 329.63].forEach(fr => { v += Math.sin(TAU * fr * t) * .065 * Math.exp(-kt * 6); });
        if (part === 2) [220, 277.18, 329.63, 415.3].forEach(fr => { v += Math.sin(TAU * fr * t) * .045 * (.6 + .4 * Math.sin(t * 2)); });      // the break: a held pad
        if (part === 3) { const st = ((b * 4) % 1) * BEAT / 4, fr = arp[Math.floor(b * 4) % 4] * (bi % 4 === 3 ? 2 : 1); v += (((t * fr) % 1) < .5 ? .06 : -.06) * Math.exp(-st * 18); }
        d[i] = Math.tanh(v * 1.1) * .62;
      }
      const rev = a.createBuffer(1, len, sr); rev.getChannelData(0).set(Float32Array.from(d).reverse()); return [buf, rev];
    };
    const startAt = hd => {
      const a = audio(); if (!a) return; if (!bufs) bufs = makeTrack(a);
      if (snd) { try { snd.f.s.stop(); snd.r.s.stop(); } catch (_) {} } else { snd = { master: a.createGain() }; snd.master.gain.value = 0; snd.master.connect(a.destination); }
      const mk = (b, off) => { const s = a.createBufferSource(), g = a.createGain(); s.buffer = b; s.loop = true; s.connect(g); g.connect(snd.master); s.start(0, off); return { s, g }; };
      head = hd % DUR; snd.f = mk(bufs[0], head); snd.r = mk(bufs[1], DUR - head); playing = true;
    };
    const drop = r => { const hd = hdOf(r); startAt(hd); noise(.06, .25, 400, 3000); buzz(16); };
    S.away = () => { if (snd && actx) snd.master.gain.setTargetAtTime(0, actx.currentTime, .05); };
    const onRec = (x, y) => { const { cx, cy, R } = geo(); return Math.hypot(x - cx, y - cy) < R * 1.05; };
    const padAt = (x, y) => pads().find(p => x > p.x && x < p.x + p.s && y > p.y && y < p.y + p.s);
    S.el.addEventListener('pointerdown', e => {
      const [x, y] = S.local(e); S.used(); audio();
      const p = padAt(x, y); if (p) { startAt(p.i * DUR / 4 + .001); noise(.03, .2, 800, 5000); buzz(12); p.hit = 1; return; }
      if (!onRec(x, y)) return; const { cx, cy } = geo();
      if (!snd) startAt(0);
      grab = { a: Math.atan2(y - cy, x - cx), t: performance.now(), id: e.pointerId, x, y, t0: performance.now(), moved: 0 }; S.el.classList.add('held'); try { S.el.setPointerCapture(e.pointerId); } catch (_) {}
    });
    S.el.addEventListener('touchstart', e => { const t = e.touches[0], r = S.cv.getBoundingClientRect(), x = t.clientX - r.left, y = t.clientY - r.top; if (onRec(x, y) || padAt(x, y)) e.preventDefault(); }, { passive: false });
    S.el.addEventListener('pointermove', e => {
      if (!grab || e.pointerId !== grab.id) return; const [x, y] = S.local(e), { cx, cy } = geo(), a = Math.atan2(y - cy, x - cx), now = performance.now();
      let d = a - grab.a; d = Math.atan2(Math.sin(d), Math.cos(d)); const dt = Math.max(.008, (now - grab.t) / 1000);
      grab.moved += Math.abs(d); ang += d; om = lerp(om, d / dt, .6); grab.a = a; grab.t = now; lastMove = now;
      const dir = Math.sign(d); if (dir && dir !== lastDir) { lastDir = dir; buzz(8); }
    });
    ['pointerup', 'pointercancel'].forEach(t => S.el.addEventListener(t, () => {
      if (!grab) return; const g = grab; grab = null; S.el.classList.remove('held');
      // a tap, not a scratch: drop the needle where you touched
      if (g.moved < .08 && performance.now() - g.t0 < 350) { const { cx, cy } = geo(); drop(Math.hypot(g.x - cx, g.y - cy)); om = W0; }
    }));
    S.el.addEventListener('keydown', e => {
      const k = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (k) { e.preventDefault(); if (!snd) startAt(0); S.used(); om = k * W0 * 4; }
      const n = '1234'.indexOf(e.key); if (n >= 0) { e.preventDefault(); S.used(); startAt(n * DUR / 4 + .001); }
    });
    S.draw = dt => {
      const { c, w, h } = S, { cx, cy, R } = geo(); if (!disc) makeDisc(); if (!booth) makeBooth();
      if (grab) { if (performance.now() - lastMove > 50) om *= Math.pow(.0005, dt); } else { om += (W0 - om) * Math.min(1, dt * 2.6); ang += om * dt; }
      if (playing) { head = (head + dt * om / W0 + DUR) % DUR; }
      const beat = Math.floor(head / BEAT), part = Math.floor(head / (DUR / 4));
      if (playing && beat !== lastBeat) { lastBeat = beat; if (part !== 2 && Math.abs(om / W0 - 1) < .3) kick = 1; }
      kick = Math.max(0, kick - dt * 5);
      if (snd && actx) { const r = clamp(Math.abs(om) / W0, .02, 3.5), tt = actx.currentTime; snd.f.s.playbackRate.setTargetAtTime(r, tt, .015); snd.r.s.playbackRate.setTargetAtTime(r, tt, .015); snd.f.g.gain.setTargetAtTime(om >= 0 ? 1 : 0, tt, .01); snd.r.g.gain.setTargetAtTime(om < 0 ? 1 : 0, tt, .01); snd.master.gain.setTargetAtTime(.32 * clamp(Math.abs(om) / W0 * 1.5, 0, 1), tt, .02); }
      c.drawImage(booth, 0, 0, w, h);
      // the room flashes with the kick, in her colours
      if (kick > 0) { const gl = c.createRadialGradient(cx, cy, R, cx, cy, Math.max(w, h)); gl.addColorStop(0, `rgba(255,46,136,${.16 * kick})`); gl.addColorStop(1, `rgba(200,255,62,${.05 * kick})`); c.fillStyle = gl; c.fillRect(0, 0, w, h); }
      // strobe dots round the platter, lit on the beat
      for (let k = 0; k < 72; k++) { const a = k / 72 * TAU + ang * .02; c.fillStyle = kick > .4 && k % 2 === beat % 2 ? '#c8ff3e' : '#5a5a60'; c.fillRect(cx + Math.cos(a) * R * 1.03 - 1.2, cy + Math.sin(a) * R * 1.03 - 1.2, 2.4, 2.4); }
      const slip = Math.abs(om - W0) / W0, ghosts = slip > .4 ? 3 : 0, pulse = 1 + kick * .025;
      for (let k = ghosts; k >= 0; k--) { c.save(); c.globalAlpha = k ? .18 / k : 1; c.translate(cx, cy); c.rotate(ang - om * k * .012); c.scale(pulse, pulse); c.drawImage(disc, -R, -R, R * 2, R * 2); c.restore(); }
      c.save(); c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.clip();
      const sh = c.createLinearGradient(cx - R, cy - R, cx + R, cy + R); sh.addColorStop(.35, 'rgba(255,255,255,0)'); sh.addColorStop(.5, 'rgba(255,255,255,.09)'); sh.addColorStop(.65, 'rgba(255,255,255,0)'); c.fillStyle = sh; c.fillRect(cx - R, cy - R, R * 2, R * 2); c.restore();
      // the tone arm: its needle sits where the track is, creeping inward as it plays
      needleR += ((playing ? rOf(head) : R * 1.12) - needleR) * Math.min(1, dt * 9);
      const ax = cx + R * 1.15, ay = cy - R * .95, na = Math.PI * .1, nx = cx + Math.cos(na) * needleR + Math.sin(S.t * 40) * Math.min(2, slip), ny = cy + Math.sin(na) * needleR;
      c.strokeStyle = '#cfcfd4'; c.lineWidth = Math.max(4, R * .04); c.lineCap = 'round'; c.beginPath(); c.moveTo(ax, ay); c.quadraticCurveTo(ax + R * .05, (ay + ny) / 2, nx + R * .08, ny); c.stroke();
      c.fillStyle = '#2f2f33'; c.beginPath(); c.arc(ax, ay, R * .12, 0, TAU); c.fill(); c.fillStyle = '#ff2e88'; c.fillRect(nx - R * .02, ny - R * .07, R * .14, R * .1); c.lineCap = 'butt';
      // the cue pads: one per part of the track, the playing one lit, flashing on the beat
      pads().forEach(p => {
        p.hit = Math.max(0, (p.hit || 0) - dt * 4); const on = playing && part === p.i;
        c.fillStyle = on ? PADC[p.i] : '#232326'; c.globalAlpha = on ? .55 + .45 * kick : 1; c.beginPath(); c.roundRect(p.x, p.y, p.s, p.s, 6); c.fill(); c.globalAlpha = 1;
        c.strokeStyle = PADC[p.i]; c.lineWidth = 2; c.stroke();
        c.fillStyle = on ? '#0c0c0e' : PADC[p.i]; c.font = `700 ${Math.max(10, p.s * .2)}px "Space Mono", monospace`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ABCD'[p.i], p.x + p.s / 2, p.y + p.s * .42); c.font = `700 ${Math.max(7, p.s * .11)}px "Space Mono", monospace`; c.fillText(PARTS[p.i], p.x + p.s / 2, p.y + p.s * .72);
      });
      // the read-out: tempo, which part, which bar; it runs backwards when you do
      const pp = pads(), rx = pp[0].x, ry = geo().narrow ? pp[0].y - 34 : pp[2].y + pp[2].s + 14, rw = geo().narrow ? pp[3].x + pp[3].s - pp[0].x : pp[1].x + pp[1].s - pp[0].x;
      c.fillStyle = '#0c0c0e'; c.beginPath(); c.roundRect(rx, ry, rw, 26, 4); c.fill();
      c.fillStyle = '#c8ff3e'; c.font = `700 12px "Space Mono", monospace`; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(playing ? `${Math.round(BPM * om / W0)} BPM · ${PARTS[part]} · BAR ${Math.floor(head / BEAT / 4) % 4 + 1}` : 'TAP THE RECORD', rx + rw / 2, ry + 13);
      c.textAlign = 'left'; c.textBaseline = 'alphabetic';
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
      const m = document.createElement('canvas'); mat = m;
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
      const { c, w, h } = S; if (!front) makeTex(); if (!mat || mat.width < 2) makeMat(); if (!layers.length) reset();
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
