/* The concept lot: four made-up people, each in a room of their own, each name something you play with.
   None of them uses a gesture from the normal portfolios page (shape the clay, pluck the string, grow the vines, pull the cloth):
   Reza: work the marionette bar.  Maya: scratch the record.  Tomás: flick the flipbook.  Ines: pull the plunger, flip the flippers. */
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


/* ── 1. Reza Karimi: every letter is a marionette on two strings from one control bar. Work the bar. ── */
{
  const S = stage('lPuppet'); if (S) {
    const NAME = 'REZA KARIMI', COLS = ['#1f8a8a', '#e8a33d', '#b8323c', '#f1e4c8'];
    const font = s => `400 ${s}px "Rye", Georgia, serif`;
    let set = null, L = [], G = null, drag = null, lastClack = 0, tiltOn = false, lastX = 0;
    const bar = { x: 0, y: 0, r: 0, tx: 0, ty: 0, tr: 0 };
    const geo = () => { const { w, h } = S, rows = w < 640 ? ['REZA', 'KARIMI'] : [NAME], n = Math.max(...rows.map(r => r.length)) + 1, lw = Math.min(w * .86 / n, h * .17); return { floor: h * .86, lw, lh: lw * 1.2, restY: h * .12, rows }; };
    const layout = () => {
      const { w, h } = S; G = geo(); L = []; const cw = G.lw;
      bar.x = bar.tx = w / 2; bar.y = bar.ty = G.restY; bar.r = bar.tr = 0;
      // one line on a wide stage; on a phone, two tiers from the same bar, the second on longer strings
      G.rows.forEach((row, ri) => {
        let u = -row.length * cw / 2; const tier = (G.rows.length - 1 - ri) * G.lh * 1.45;
        [...row].forEach(ch => {
          if (ch !== ' ') {
            const ua = u + cw * .2, ub = u + cw * .8, rope = G.floor - G.lh - G.restY - h * .14 - tier, y = G.restY + rope;
            L.push({ ch, row: ri, ua, ub, rope, len: ub - ua, col: COLS[L.length % COLS.length], a: { x: w / 2 + ua, y, px: w / 2 + ua, py: y }, b: { x: w / 2 + ub, y, px: w / 2 + ub, py: y } });
          }
          u += cw;
        });
      });
      set = null;
    };
    const makeSet = () => {
      const { w, h } = S, d = S.d; set = document.createElement('canvas'); set.width = Math.ceil(w * d); set.height = Math.ceil(h * d);
      const g = set.getContext('2d'); g.scale(d, d);
      // the back of the stage, velvet, and the boards
      const bk = g.createLinearGradient(0, 0, 0, h); bk.addColorStop(0, '#1a0709'); bk.addColorStop(1, '#3a1216'); g.fillStyle = bk; g.fillRect(0, 0, w, h);
      const fl = G.floor - G.lh * .1, wood = g.createLinearGradient(0, fl, 0, h); wood.addColorStop(0, '#6b4226'); wood.addColorStop(1, '#3b2414'); g.fillStyle = wood; g.fillRect(0, fl, w, h - fl);
      g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 1; for (let k = -12; k <= 12; k++) { g.beginPath(); g.moveTo(w / 2 + k * w * .02, fl); g.lineTo(w / 2 + k * w * .12, h); g.stroke(); }
      // the curtains, gathered in folds, and the valance with its fringe
      const curtain = (x0, x1, flip) => { const n = 7; for (let i = 0; i < n; i++) { const xa = lerp(x0, x1, i / n), xb = lerp(x0, x1, (i + 1) / n), gr = g.createLinearGradient(xa, 0, xb, 0); gr.addColorStop(0, '#5e0f17'); gr.addColorStop(.5, '#a3202c'); gr.addColorStop(1, '#4a0b12'); g.fillStyle = gr; g.beginPath(); g.moveTo(xa, 0); g.lineTo(xb, 0); g.quadraticCurveTo(xb + (flip ? -1 : 1) * 6, h * .6, xb + (flip ? -1 : 1) * (i + 1) * 2, h); g.lineTo(xa + (flip ? -1 : 1) * i * 2, h); g.closePath(); g.fill(); } };
      curtain(0, w * .1, false); curtain(w * .9, w, true);
      g.fillStyle = '#7d1520'; g.fillRect(0, 0, w, h * .07);
      g.fillStyle = '#e8a33d'; for (let x = 0; x < w; x += 12) { g.beginPath(); g.moveTo(x, h * .07); g.lineTo(x + 6, h * .07 + 10); g.lineTo(x + 12, h * .07); g.fill(); }
      // the footlights along the front edge
      for (let x = w * .14; x < w * .88; x += w * .08) { const gl = g.createRadialGradient(x, h - 6, 0, x, h - 6, h * .3); gl.addColorStop(0, 'rgba(255,214,140,.35)'); gl.addColorStop(1, 'rgba(255,214,140,0)'); g.fillStyle = gl; g.fillRect(x - h * .3, h - h * .3, h * .6, h * .3); g.fillStyle = '#ffe6a8'; g.beginPath(); g.arc(x, h - 5, 4, 0, TAU); g.fill(); }
    };
    S.resized = () => { L = []; };
    const clack = v => { const now = performance.now(); if (v < 3 || now - lastClack < 50) return; lastClack = now; const k = clamp(v / 18, .05, .5); noise(.05, k, 300, 2600); ping(220 + Math.random() * 90, .07, k * .3, 'triangle'); buzz(Math.round(6 + k * 24)); };
    const pt = u => [bar.x + Math.cos(bar.r) * u, bar.y + Math.sin(bar.r) * u];
    const physics = dt => {
      const g = S.h * 2.6, fl = G.floor - G.lh;
      L.forEach(l => [l.a, l.b].forEach(p => { const vx = (p.x - p.px) * .988, vy = (p.y - p.py) * .988; p.px = p.x; p.py = p.y; p.x += vx; p.y += vy + g * dt * dt; }));
      for (let it = 0; it < 5; it++) L.forEach(l => {
        [[l.a, l.ua], [l.b, l.ub]].forEach(([p, u]) => { const [qx, qy] = pt(u), dx = p.x - qx, dy = p.y - qy, d = Math.hypot(dx, dy); if (d > l.rope) { const k = (d - l.rope) / d; p.x -= dx * k; p.y -= dy * k; } });   // a string pulls, never pushes
        const dx = l.b.x - l.a.x, dy = l.b.y - l.a.y, d = Math.hypot(dx, dy) || 1, k = (d - l.len) / d / 2; l.a.x += dx * k; l.a.y += dy * k; l.b.x -= dx * k; l.b.y -= dy * k;   // the letter is solid wood
        { const an = Math.atan2(l.b.y - l.a.y, l.b.x - l.a.x); if (Math.abs(an) > .85) { const mx = (l.a.x + l.b.x) / 2, my = (l.a.y + l.b.y) / 2, ca = clamp(an, -.85, .85), hx = Math.cos(ca) * l.len / 2, hy = Math.sin(ca) * l.len / 2; l.a.x = mx - hx; l.a.y = my - hy; l.b.x = mx + hx; l.b.y = my + hy; } }   // a marionette swings, it doesn't roll over
        [l.a, l.b].forEach(p => { if (p.y > fl) { if (it === 0) clack(p.y - p.py); p.y = fl; p.px += (p.x - p.px) * .5; } });   // the floor, with a little friction
      });
      for (let i = 0; i < L.length - 1; i++) { const p = L[i], q = L[i + 1]; if (p.row !== q.row) continue; const gap = Math.min(q.a.x, q.b.x) - Math.max(p.a.x, p.b.x) - G.lw * .06; if (gap < 0) { p.a.x += gap / 2; p.b.x += gap / 2; q.a.x -= gap / 2; q.b.x -= gap / 2; if (gap < -2) clack(-gap); } }
    };
    S.el.addEventListener('pointerdown', e => { const [x, y] = S.local(e); drag = { ox: bar.x - x, oy: bar.y - y, id: e.pointerId }; lastX = x; S.el.classList.add('held'); S.used(); audio(); try { S.el.setPointerCapture(e.pointerId); } catch (_) {} });
    S.el.addEventListener('touchstart', e => { const t = e.touches[0], r = S.cv.getBoundingClientRect(); if (t.clientY - r.top < (G ? G.floor : r.height)) e.preventDefault(); }, { passive: false });
    S.el.addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id) return; const [x, y] = S.local(e); bar.tx = clamp(x + drag.ox, S.w * .12, S.w * .88); bar.ty = clamp(y + drag.oy, S.h * .04, S.h * .7); bar.tr = clamp(bar.tr + (x - lastX) * .0018, -.4, .4); lastX = x; });
    ['pointerup', 'pointercancel'].forEach(t => S.el.addEventListener(t, () => { drag = null; S.el.classList.remove('held'); }));
    S.el.addEventListener('keydown', e => { const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!k) return; e.preventDefault(); S.used(); audio(); drag = drag || { key: true }; bar.tx = clamp(bar.tx + k[0] * 40, S.w * .12, S.w * .88); bar.ty = clamp(bar.ty + k[1] * 40, S.h * .04, S.h * .7); bar.tr = clamp(bar.tr + k[0] * .15, -.7, .7); clearTimeout(S.kt); S.kt = setTimeout(() => { if (drag && drag.key) drag = null; }, 900); });
    LX.reza = { tilt: (gx, gy) => { tiltOn = true; if (drag) return; bar.tr = clamp(gx / 45, -.7, .7); bar.tx = S.w / 2 + clamp(gx / 45, -1, 1) * S.w * .25; bar.ty = (G ? G.restY : 0) + clamp(gy / 40, -.3, 1) * S.h * .3; } };
    S.draw = dt => {
      const { c, w, h } = S; if (!L.length) layout(); if (!set) makeSet();
      if (!drag && !tiltOn) { bar.tx = w / 2 + Math.sin(S.t * .5) * w * .02; bar.ty = G.restY; bar.tr = Math.sin(S.t * .8) * .07; }
      if (drag) bar.tr *= Math.pow(.15, dt);
      bar.x += (bar.tx - bar.x) * Math.min(1, dt * 12); bar.y += (bar.ty - bar.y) * Math.min(1, dt * 12); bar.r += (bar.tr - bar.r) * Math.min(1, dt * 8);
      const sub = 3; for (let i = 0; i < sub; i++) physics(dt / sub);
      c.drawImage(set, 0, 0, w, h);
      // a spotlight that follows the bar
      const sp = c.createRadialGradient(bar.x, G.floor, 0, bar.x, G.floor, w * .45); sp.addColorStop(0, 'rgba(255,226,170,.22)'); sp.addColorStop(1, 'rgba(255,226,170,0)'); c.fillStyle = sp; c.fillRect(0, 0, w, h);
      // shadows on the boards, the strings, the letters, the bar
      L.forEach(l => { const mx = (l.a.x + l.b.x) / 2, hgt = clamp((G.floor - (l.a.y + G.lh)) / (h * .5), 0, 1); c.fillStyle = `rgba(0,0,0,${.35 * (1 - hgt)})`; c.beginPath(); c.ellipse(mx, G.floor + 4, G.lw * .45 * (1 - hgt * .5), 5, 0, 0, TAU); c.fill(); });
      c.strokeStyle = 'rgba(241,228,200,.6)'; c.lineWidth = 1;
      L.forEach(l => [[l.a, l.ua], [l.b, l.ub]].forEach(([p, u]) => { const [qx, qy] = pt(u); c.beginPath(); c.moveTo(qx, qy); c.lineTo(p.x, p.y); c.stroke(); }));
      L.forEach(l => {
        const mx = (l.a.x + l.b.x) / 2, my = (l.a.y + l.b.y) / 2, an = Math.atan2(l.b.y - l.a.y, l.b.x - l.a.x);
        c.save(); c.translate(mx, my); c.rotate(an); c.font = font(G.lh * .95); c.textAlign = 'center'; c.textBaseline = 'top';
        c.fillStyle = 'rgba(0,0,0,.35)'; c.fillText(l.ch, 3, 4);
        c.fillStyle = l.col; c.fillText(l.ch, 0, 0); c.lineWidth = 2; c.strokeStyle = '#2a1408'; c.strokeText(l.ch, 0, 0);
        c.fillStyle = '#2a1408'; [-l.len / 2, l.len / 2].forEach(x => { c.beginPath(); c.arc(x, 2, 2.5, 0, TAU); c.fill(); });   // the screw eyes the strings tie to
        c.restore();
      });
      const span = Math.max(...L.map(l => l.ub)) - Math.min(...L.map(l => l.ua)) + G.lw * .6;
      c.save(); c.translate(bar.x, bar.y); c.rotate(bar.r);
      const wd = c.createLinearGradient(0, -8, 0, 8); wd.addColorStop(0, '#c48a52'); wd.addColorStop(1, '#7a4a22'); c.fillStyle = wd;
      c.beginPath(); c.roundRect(-span / 2, -6, span, 12, 6); c.fill(); c.beginPath(); c.roundRect(-8, -32, 16, 52, 6); c.fill();
      c.strokeStyle = '#2a1408'; c.lineWidth = 1.5; c.beginPath(); c.roundRect(-span / 2, -6, span, 12, 6); c.stroke();
      c.restore();
    };
  }
}

/* ── 2. Maya Oyelaran: her name pressed into a record. Grab it and scratch; let go and the motor brings it back. ── */
{
  const S = stage('lRecord'); if (S) {
    const W0 = 33.333 / 60 * TAU;
    let ang = 0, om = W0, grab = null, disc = null, booth = null, snd = null, lastDir = 1, lastMove = 0;
    const geo = () => { const { w, h } = S, R = Math.min(w * (w < 640 ? .33 : .3), h * .4); return { cx: w < 640 ? w * .44 : w * .42, cy: h / 2, R }; };
    const makeDisc = () => {
      const { R } = geo(), d = S.d, n = Math.ceil(R * 2 * d); disc = document.createElement('canvas'); disc.width = disc.height = n;
      const g = disc.getContext('2d'); g.scale(d, d); g.translate(R, R);
      g.fillStyle = '#0c0c0e'; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill();
      for (let r = R * .4; r < R * .98; r += 1.6) { g.strokeStyle = `rgba(255,255,255,${.025 + (r * 13 % 7) / 300})`; g.lineWidth = .7; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); }
      // her name, printed round the record in white, twice
      const txt = 'MAYA OYELARAN ✦ MAYA OYELARAN ✦ ', fs = R * .1; g.font = `400 ${fs}px "Dela Gothic One", system-ui, sans-serif`; g.fillStyle = '#f3f0ea'; g.textAlign = 'center'; g.textBaseline = 'middle';
      const rr = R * .78, total = g.measureText(txt).width, k = TAU * rr / total; let a = 0;
      [...txt].forEach(ch => { const cw = g.measureText(ch).width * k; g.save(); g.rotate(a + cw / rr / 2); g.translate(0, -rr); g.scale(k, 1); g.fillText(ch, 0, 0); g.restore(); a += cw / rr; });
      // the label: hot pink, her name big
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
      const px = cx - R * 1.25, py = cy - R * 1.2, pw = R * 2.9, ph = R * 2.4;
      const pl = g.createLinearGradient(px, py, px + pw, py + ph); pl.addColorStop(0, '#2a2a2e'); pl.addColorStop(1, '#1a1a1d'); g.fillStyle = pl; g.beginPath(); g.roundRect(px, py, pw, ph, 18); g.fill();
      g.strokeStyle = 'rgba(255,255,255,.06)'; g.lineWidth = 1; for (let y = py + 6; y < py + ph; y += 3) { g.beginPath(); g.moveTo(px + 8, y); g.lineTo(px + pw - 8, y); g.stroke(); }
      // the platter's rim with strobe dots
      g.fillStyle = '#8a8a90'; g.beginPath(); g.arc(cx, cy, R * 1.06, 0, TAU); g.fill();
      g.fillStyle = '#5a5a60'; for (let k = 0; k < 90; k++) { const a = k / 90 * TAU; g.fillRect(cx + Math.cos(a) * R * 1.035 - 1, cy + Math.sin(a) * R * 1.035 - 1, 2, 2); }
      // the pitch fader and the start button
      const fx = cx + R * 1.38, fy = cy - R * .2; g.fillStyle = '#0c0c0e'; g.fillRect(fx - 3, fy, 6, R * .9); g.fillStyle = '#c8ff3e'; g.fillRect(fx - 14, fy + R * .42, 28, 10);
      g.fillStyle = '#2f2f33'; g.beginPath(); g.roundRect(px + 16, py + ph - 52, 64, 36, 6); g.fill(); g.fillStyle = '#f3f0ea'; g.font = '700 10px "Space Mono", monospace'; g.fillText('START', px + 28, py + ph - 30);
    };
    S.resized = () => { disc = null; booth = null; };
    // the music: a two-bar loop made right here (kick, hats, bass, a stab), played forwards and backwards for the scratch
    const makeLoop = a => {
      const sr = a.sampleRate, beat = 60 / 124, len = Math.floor(sr * beat * 8), buf = a.createBuffer(1, len, sr), d = buf.getChannelData(0), bass = [55, 55, 65.41, 49];
      for (let i = 0; i < len; i++) {
        const t = i / sr, b = t / beat, bi = Math.floor(b), kt = (b - bi) * beat; let v = 0;
        v += Math.sin(TAU * (48 * kt + 90 * (1 - Math.exp(-kt * 26)) / 26)) * Math.exp(-kt * 7) * .95;
        const ht = (((b + .5) % 1)) * beat; v += (Math.random() * 2 - 1) * Math.exp(-ht * 70) * .16;
        const f = bass[Math.floor(bi / 2) % 4], et = ((b * 2) % 1) * beat / 2; v += (((t * f) % 1) * 2 - 1) * .2 * Math.exp(-et * 5);
        if (bi % 2 === 1) [220, 261.63, 329.63].forEach(fr => { v += Math.sin(TAU * fr * t) * .06 * Math.exp(-kt * 6); });
        d[i] = Math.tanh(v * 1.1) * .65;
      }
      const rev = a.createBuffer(1, len, sr); rev.getChannelData(0).set(Float32Array.from(d).reverse()); return [buf, rev];
    };
    const startSound = () => {
      const a = audio(); if (!a || snd) return; const [fwd, rev] = makeLoop(a), master = a.createGain(); master.gain.value = 0; master.connect(a.destination);
      const mk = b => { const s = a.createBufferSource(), g = a.createGain(); s.buffer = b; s.loop = true; s.connect(g); g.connect(master); s.start(); return { s, g }; };
      snd = { master, f: mk(fwd), r: mk(rev) };
    };
    S.away = () => { if (snd && actx) snd.master.gain.setTargetAtTime(0, actx.currentTime, .05); };
    const onRec = (x, y) => { const { cx, cy, R } = geo(); return Math.hypot(x - cx, y - cy) < R * 1.05; };
    S.el.addEventListener('pointerdown', e => { const [x, y] = S.local(e); startSound(); S.used(); if (!onRec(x, y)) return; const { cx, cy } = geo(); grab = { a: Math.atan2(y - cy, x - cx), t: performance.now(), id: e.pointerId }; S.el.classList.add('held'); try { S.el.setPointerCapture(e.pointerId); } catch (_) {} });
    S.el.addEventListener('touchstart', e => { const t = e.touches[0], r = S.cv.getBoundingClientRect(); if (onRec(t.clientX - r.left, t.clientY - r.top)) e.preventDefault(); }, { passive: false });
    S.el.addEventListener('pointermove', e => {
      if (!grab || e.pointerId !== grab.id) return; const [x, y] = S.local(e), { cx, cy } = geo(), a = Math.atan2(y - cy, x - cx), now = performance.now();
      let d = a - grab.a; d = Math.atan2(Math.sin(d), Math.cos(d)); const dt = Math.max(.008, (now - grab.t) / 1000);
      ang += d; om = lerp(om, d / dt, .6); grab.a = a; grab.t = now; lastMove = now;
      const dir = Math.sign(d); if (dir && dir !== lastDir) { lastDir = dir; buzz(8); }
    });
    ['pointerup', 'pointercancel'].forEach(t => S.el.addEventListener(t, () => { grab = null; S.el.classList.remove('held'); }));
    S.el.addEventListener('keydown', e => { const k = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!k) return; e.preventDefault(); startSound(); S.used(); om = k * W0 * 4; });
    S.draw = dt => {
      const { c, w, h } = S, { cx, cy, R } = geo(); if (!disc) makeDisc(); if (!booth) makeBooth();
      if (grab) { if (performance.now() - lastMove > 50) om *= Math.pow(.0005, dt); } else { om += (W0 - om) * Math.min(1, dt * 2.6); ang += om * dt; }
      if (snd && actx) { const r = clamp(Math.abs(om) / W0, .02, 3.5), tt = actx.currentTime; snd.f.s.playbackRate.setTargetAtTime(r, tt, .015); snd.r.s.playbackRate.setTargetAtTime(r, tt, .015); snd.f.g.gain.setTargetAtTime(om >= 0 ? 1 : 0, tt, .01); snd.r.g.gain.setTargetAtTime(om < 0 ? 1 : 0, tt, .01); snd.master.gain.setTargetAtTime(.32 * clamp(Math.abs(om) / W0 * 1.5, 0, 1), tt, .02); }
      c.drawImage(booth, 0, 0, w, h);
      // the record, with ghosts of itself when you throw it about
      const slip = Math.abs(om - W0) / W0, ghosts = slip > .4 ? 3 : 0;
      for (let k = ghosts; k >= 0; k--) { c.save(); c.globalAlpha = k ? .18 / k : 1; c.translate(cx, cy); c.rotate(ang - om * k * .012); c.drawImage(disc, -R, -R, R * 2, R * 2); c.restore(); }
      // the light lying across the vinyl stays put while the record turns under it
      c.save(); c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.clip();
      const sh = c.createLinearGradient(cx - R, cy - R, cx + R, cy + R); sh.addColorStop(.35, 'rgba(255,255,255,0)'); sh.addColorStop(.5, 'rgba(255,255,255,.09)'); sh.addColorStop(.65, 'rgba(255,255,255,0)'); c.fillStyle = sh; c.fillRect(cx - R, cy - R, R * 2, R * 2); c.restore();
      // the tone arm, its needle in the groove, trembling with the music
      const ax = cx + R * 1.2, ay = cy - R * .9, nx = cx + R * .55 + Math.sin(S.t * 40) * Math.min(2, slip), ny = cy + R * .35;
      c.strokeStyle = '#cfcfd4'; c.lineWidth = Math.max(4, R * .04); c.lineCap = 'round'; c.beginPath(); c.moveTo(ax, ay); c.quadraticCurveTo(ax + R * .05, ny - R * .3, nx + R * .08, ny); c.stroke();
      c.fillStyle = '#2f2f33'; c.beginPath(); c.arc(ax, ay, R * .12, 0, TAU); c.fill(); c.fillStyle = '#ff2e88'; c.fillRect(nx - R * .04, ny - R * .07, R * .14, R * .1); c.lineCap = 'butt';
      // the pitch read-out: it runs backwards when you do
      const bpm = Math.round(124 * om / W0); c.fillStyle = '#0c0c0e'; c.beginPath(); c.roundRect(cx + R * 1.22, cy + R * .78, R * .5, R * .22, 4); c.fill();
      c.fillStyle = '#c8ff3e'; c.font = `700 ${Math.max(11, R * .1)}px "Space Mono", monospace`; c.textAlign = 'center'; c.fillText(`${bpm}`, cx + R * 1.47, cy + R * .93); c.textAlign = 'left';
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
    S.resized = () => { desk = null; };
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
    S.el.addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id) return; const [x] = S.local(e), now = performance.now(), dt = Math.max(.008, (now - drag.t) / 1000), { bw } = geo(), step = bw * .04; fp -= (x - drag.x) / step; drag.vx = lerp(drag.vx, -(x - drag.x) / step / dt, .5); drag.x = x; drag.t = now; });
    ['pointerup', 'pointercancel'].forEach(t => S.el.addEventListener(t, () => { if (drag) v = clamp(drag.vx, -60, 60); drag = null; }));
    S.el.addEventListener('keydown', e => { const k = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!k) return; e.preventDefault(); S.used(); audio(); v = 0; fp = Math.round(fp) + k; });
    S.draw = dt => {
      const { c, w, h } = S; if (!desk) makeDesk();
      if (!drag) { fp += v * dt; v *= Math.pow(.32, dt); if (Math.abs(v) < .6) { v = 0; fp += (Math.round(fp) - fp) * Math.min(1, dt * 8); } }
      const f = ((Math.round(fp) % N) + N) % N;
      if (f !== lastF) { lastF = f; turn = 1; const now = performance.now(); if (now - lastTick > 38) { lastTick = now; noise(.018, .14, 1800, 7000); buzz(3); } }
      turn = Math.max(0, turn - dt * 9);
      c.drawImage(desk, 0, 0, w, h);
      const slow = !drag ? Math.abs(v) < 4 : true;
      if (slow && (drag || Math.abs(v) > .1)) page(c, (f - 1 + N) % N, 1);              // onion skin: the last frame, faint under this one
      page(c, f, slow && drag ? .82 : 1);
      // the page that just went over, still turning
      const { bx, by, bw, bh } = geo();
      if (turn > 0) { const x = bx + bw * (1 - turn * .9); c.fillStyle = `rgba(251,245,230,${.9 * turn})`; c.beginPath(); c.moveTo(x, by); c.lineTo(bx + bw, by); c.lineTo(bx + bw, by + bh); c.lineTo(x + bw * .06 * turn, by + bh); c.closePath(); c.fill(); c.fillStyle = `rgba(0,0,0,${.15 * turn})`; c.fillRect(x - 6, by, 6, bh); }
      if (Math.abs(v) > 8) { c.strokeStyle = 'rgba(58,36,22,.25)'; for (let k = 0; k < 4; k++) { const x = bx + bw - 8 - k * 5; c.beginPath(); c.moveTo(x, by + 4); c.lineTo(x - 3, by + bh - 4); c.stroke(); } }
      // the dog-eared corner: where your thumb goes
      const cs = Math.min(46, bw * .08), wob = Math.sin(S.t * 3) * (S.el.classList.contains('used') ? 0 : 4);
      c.fillStyle = '#e6dcc5'; c.beginPath(); c.moveTo(bx + bw - cs - wob, by + bh); c.lineTo(bx + bw, by + bh - cs - wob); c.lineTo(bx + bw - cs * .7, by + bh - cs * .7); c.closePath(); c.fill();
      c.fillStyle = '#8a5a36'; c.beginPath(); c.moveTo(bx + bw - cs - wob, by + bh); c.lineTo(bx + bw, by + bh); c.lineTo(bx + bw, by + bh - cs - wob); c.closePath(); c.fill();
    };
  }
}

/* ── 4. Ines Park: a pinball table whose bumpers spell her name. Pull the plunger; flip with the sides. ── */
{
  const S = stage('lPinball'); if (S) {
    const TW = 100, TH = 150, DISP = 16, BALL = 2.6, G = 115;
    const BUMP = [['I', 24, 34], ['N', 41, 28], ['E', 58, 28], ['S', 75, 34], ['P', 28, 60], ['A', 43, 66], ['R', 57, 66], ['K', 72, 60]].map(([ch, x, y], i) => ({ ch, x, y, r: 6.2, lit: false, flash: 0, col: i % 2 ? '#19d3ff' : '#ff3d8b' }));
    const font = s => `400 ${s}px "Bungee", system-ui, sans-serif`;
    // the walls, as segments in table units
    const W = []; const seg = (x1, y1, x2, y2) => W.push([x1, y1, x2, y2]);
    seg(4, 30, 4, 118); seg(96, 30, 96, 150); seg(88, 44, 88, 150);
    for (let k = 0; k < 16; k++) { const a0 = Math.PI + k / 16 * Math.PI, a1 = Math.PI + (k + 1) / 16 * Math.PI; seg(50 + Math.cos(a0) * 46, 30 + Math.sin(a0) * 26, 50 + Math.cos(a1) * 46, 30 + Math.sin(a1) * 26); }
    seg(4, 118, 29, 136); seg(88, 118, 63, 136);
    seg(14, 96, 14, 110); seg(14, 110, 24, 116); seg(78, 96, 78, 110); seg(78, 110, 68, 116);   // the slingshots
    const POSTS = [{ x: 36, y: 9.5, r: 3 }, { x: 13, y: 52, r: 2.6 }];   // posts in the orbit, so the ball comes into play
    const FL = [{ px: 29, py: 136, len: 15, side: 1, a: .5, rest: .5, up: -.45, w: 0, on: false }, { px: 63, py: 136, len: 15, side: -1, a: .5, rest: .5, up: -.45, w: 0, on: false }];
    let ball = { x: 92, y: 146, vx: 0, vy: 0, live: false }, pull = 0, pulling = false, score = 0, balls = 3, msg = 'PULL THE PLUNGER', msgT = 0, tilt = 0, tilted = false, nudges = [], over = false, glass = null, popT = 0;
    const geo = () => { const { w, h } = S, k = Math.min(w * (w < 640 ? .94 : .44) / TW, h * .96 / (TH + DISP)); return { k, ox: (w - TW * k) / 2, oy: (h - (TH + DISP) * k) / 2 + DISP * k }; };
    const say = (m, t = 1.8) => { msg = m; msgT = t; };
    const reset = () => { ball = { x: 92, y: 146, vx: 0, vy: 0, live: false }; tilted = false; tilt = 0; };
    const flipEnd = f => [f.px + Math.cos(f.a) * f.len * f.side, f.py + Math.sin(f.a) * f.len];
    const collideSeg = (x1, y1, x2, y2, ex = 0, ey = 0, bounce = .45) => {
      const dx = x2 - x1, dy = y2 - y1, L2 = dx * dx + dy * dy, t = clamp(((ball.x - x1) * dx + (ball.y - y1) * dy) / L2, 0, 1), cx = x1 + dx * t, cy = y1 + dy * t;
      const nx = ball.x - cx, ny = ball.y - cy, d = Math.hypot(nx, ny); if (d >= BALL || d === 0) return false;
      const ux = nx / d, uy = ny / d; ball.x = cx + ux * BALL; ball.y = cy + uy * BALL;
      const rvx = ball.vx - ex, rvy = ball.vy - ey, vn = rvx * ux + rvy * uy; if (vn < 0) { ball.vx -= (1 + bounce) * vn * ux; ball.vy -= (1 + bounce) * vn * uy; }
      return true;
    };
    const physics = dt => {
      FL.forEach(f => { const to = f.on && !tilted ? f.up : f.rest, pa = f.a; f.a += clamp(to - f.a, -dt * 22, dt * 22); f.w = (f.a - pa) / dt; });
      if (!ball.live) { ball.x = 92; ball.y = 146 + pull * 6; return; }
      ball.vy += G * dt; ball.x += ball.vx * dt; ball.y += ball.vy * dt;
      W.forEach(s => collideSeg(...s));
      FL.forEach(f => { const [ex, ey] = flipEnd(f); const t = clamp(((ball.x - f.px) * (ex - f.px) + (ball.y - f.py) * (ey - f.py)) / (f.len * f.len), 0, 1), r = t * f.len; const vx = -Math.sin(f.a) * f.w * r * f.side, vy = Math.cos(f.a) * f.w * r; if (collideSeg(f.px, f.py, ex, ey, vx, vy, .3) && Math.abs(f.w) > 2) noise(.03, .12, 200, 1500); });
      POSTS.forEach(q => { const dx = ball.x - q.x, dy = ball.y - q.y, d = Math.hypot(dx, dy); if (d >= q.r + BALL) return; const ux = dx / d, uy = dy / d; ball.x = q.x + ux * (q.r + BALL); ball.y = q.y + uy * (q.r + BALL); const vn = ball.vx * ux + ball.vy * uy; if (vn < 0) { ball.vx -= 1.8 * vn * ux; ball.vy -= 1.8 * vn * uy; } ball.vx += ux * 18; ball.vy += uy * 18; noise(.025, .12, 1500, 6000); });
      BUMP.forEach(b => {
        const dx = ball.x - b.x, dy = ball.y - b.y, d = Math.hypot(dx, dy); if (d >= b.r + BALL) return;
        const ux = dx / d, uy = dy / d; ball.x = b.x + ux * (b.r + BALL); ball.y = b.y + uy * (b.r + BALL);
        const vn = ball.vx * ux + ball.vy * uy; ball.vx -= 2 * vn * ux; ball.vy -= 2 * vn * uy; ball.vx += ux * 34; ball.vy += uy * 34;
        b.flash = 1; score += 100; if (!b.lit) { b.lit = true; score += 400; } const now = performance.now(); if (now - popT > 50) { popT = now; ping(560 + BUMP.indexOf(b) * 70, .09, .08, 'square'); noise(.04, .2, 900, 5000); buzz(14); }
        if (BUMP.every(x => x.lit)) { score += 5000; say('JACKPOT!', 2.4); BUMP.forEach(x => { x.lit = false; x.flash = 1.5; }); [0, .08, .16, .24].forEach((at, i) => ping(660 * 2 ** (i / 4), .14, .07, 'square', at)); buzz([20, 40, 20, 40, 60]); }
      });
      const sp = Math.hypot(ball.vx, ball.vy); if (sp > 260) { ball.vx *= 260 / sp; ball.vy *= 260 / sp; }
      if (ball.y > TH + 6) {
        balls--; ping(300, .25, .08, 'triangle'); ping(200, .3, .08, 'triangle', .12); buzz(40);
        if (balls <= 0) { say(`GAME OVER · ${score}`, 3); over = true; setTimeout(() => { balls = 3; score = 0; over = false; BUMP.forEach(x => { x.lit = false; }); say('PULL THE PLUNGER', 99); }, 2600); } else say(`BALL ${4 - balls} OF 3`);
        reset();
      }
    };
    const launch = () => { if (ball.live || over) return; ball.live = true; ball.vy = -(150 + 150 * pull); ball.vx = 0; noise(.12, .3 * (.4 + pull), 300, 3000); buzz(20); pull = 0; say('INES PARK', 1.4); };
    LX.inesState = () => ({ x: +ball.x.toFixed(1), y: +ball.y.toFixed(1), vx: +ball.vx.toFixed(0), vy: +ball.vy.toFixed(0), live: ball.live, score, balls });
    LX.ines = { nudge: gx => { if (!ball.live || tilted) return; const now = performance.now(); nudges = nudges.filter(t => now - t < 3000); nudges.push(now); ball.vx += Math.sign(gx) * 40; buzz(25); if (nudges.length > 3) { tilted = true; say('TILT', 3); noise(.3, .3, 100, 800); } } };
    const side = x => x < S.w / 2 ? 0 : 1;
    S.el.addEventListener('pointerdown', e => { const [x, y] = S.local(e); S.used(); audio(); e.preventDefault(); try { S.el.setPointerCapture(e.pointerId); } catch (_) {}
      if (!ball.live && !over) { pulling = { y, id: e.pointerId }; return; }
      const f = FL[side(x)]; f.on = true; f.id = e.pointerId; noise(.03, .15, 300, 2500); });
    S.el.addEventListener('pointermove', e => { if (pulling && e.pointerId === pulling.id) { const { k } = geo(); pull = clamp((S.local(e)[1] - pulling.y) / (k * 22), 0, 1); } });
    const up = e => { if (pulling && e.pointerId === pulling.id) { pulling = false; launch(); } FL.forEach(f => { if (f.id === e.pointerId) f.on = false; }); };
    S.el.addEventListener('pointerup', up); S.el.addEventListener('pointercancel', up);
    S.el.addEventListener('keydown', e => {
      if (e.repeat) return; const k = e.key;
      if (k === ' ' || k === 'Enter' || k === 'ArrowDown') { e.preventDefault(); if (!ball.live) { pulling = { key: true }; S.used(); audio(); } }
      if (k === 'ArrowLeft' || k === 'z' || k === 'Z') { e.preventDefault(); FL[0].on = true; audio(); }
      if (k === 'ArrowRight' || k === 'm' || k === 'M' || k === '/') { e.preventDefault(); FL[1].on = true; audio(); }
    });
    S.el.addEventListener('keyup', e => { const k = e.key; if ((k === ' ' || k === 'Enter' || k === 'ArrowDown') && pulling && pulling.key) { pulling = false; launch(); } if (k === 'ArrowLeft' || k === 'z' || k === 'Z') FL[0].on = false; if (k === 'ArrowRight' || k === 'm' || k === 'M' || k === '/') FL[1].on = false; });
    const makeGlass = () => {
      const { w, h } = S, d = S.d, { k, ox, oy } = geo(); glass = document.createElement('canvas'); glass.width = Math.ceil(w * d); glass.height = Math.ceil(h * d);
      const g = glass.getContext('2d'); g.scale(d, d);
      g.fillStyle = '#07061a'; g.fillRect(0, 0, w, h);
      // the cabinet sides, and her name down them where there's room
      if (w >= 640) { g.save(); g.font = font(Math.min(ox * .42, h * .14)); g.fillStyle = 'rgba(255,61,139,.85)'; g.textAlign = 'center'; g.translate(ox / 2, h / 2); g.rotate(-Math.PI / 2); g.fillText('INES PARK', 0, 0); g.restore();
        g.save(); g.font = `700 ${Math.max(11, ox * .07)}px "Space Mono", monospace`; g.fillStyle = 'rgba(25,211,255,.8)'; g.textAlign = 'center'; g.translate(w - ox / 2, h / 2); g.rotate(Math.PI / 2); g.fillText('PINBALL DESIGN · SEOUL', 0, 0); g.restore(); }
      const pf = g.createLinearGradient(0, oy, 0, oy + TH * k); pf.addColorStop(0, '#1a1550'); pf.addColorStop(1, '#0d0b2a'); g.fillStyle = pf; g.beginPath(); g.roundRect(ox, oy - DISP * k, TW * k, (TH + DISP) * k, 10); g.fill();
      g.fillStyle = 'rgba(255,225,74,.08)'; for (let i = 0; i < 6; i++) { const y = oy + (80 + i * 7) * k; g.beginPath(); g.moveTo(ox + 50 * k, y - 4 * k); g.lineTo(ox + 46 * k, y); g.lineTo(ox + 54 * k, y); g.fill(); }   // lane arrows
    };
    S.resized = () => { glass = null; };
    S.draw = dt => {
      const { c, w, h } = S, { k, ox, oy } = geo(); if (!glass) makeGlass();
      if (pulling) pull = pulling.key ? Math.min(1, pull + dt * 1.2) : pull;
      for (let i = 0; i < 6; i++) physics(dt / 6);
      msgT -= dt; if (msgT <= 0 && !over && msg !== 'PULL THE PLUNGER' && !ball.live) say('PULL THE PLUNGER', 99);
      c.drawImage(glass, 0, 0, w, h);
      const X = x => ox + x * k, Y = y => oy + y * k;
      // walls
      c.strokeStyle = '#19d3ff'; c.lineWidth = Math.max(2, k * .9); c.lineCap = 'round'; W.forEach(([a, b, d2, e2]) => { c.beginPath(); c.moveTo(X(a), Y(b)); c.lineTo(X(d2), Y(e2)); c.stroke(); });
      // the bumpers: her name, lit as you hit them
      BUMP.forEach(b => {
        b.flash = Math.max(0, b.flash - dt * 4); const on = b.lit || b.flash > 0;
        c.fillStyle = on ? b.col : '#14113a'; c.beginPath(); c.arc(X(b.x), Y(b.y), b.r * k, 0, TAU); c.fill();
        c.strokeStyle = b.col; c.lineWidth = Math.max(2, k * .9); c.stroke();
        if (b.flash > 0) { c.strokeStyle = `rgba(255,255,255,${b.flash * .6})`; c.lineWidth = 2; c.beginPath(); c.arc(X(b.x), Y(b.y), (b.r + 2 + (1 - b.flash) * 4) * k, 0, TAU); c.stroke(); }
        c.fillStyle = on ? '#0d0b2a' : b.col; c.font = font(b.r * k * 1.05); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(b.ch, X(b.x), Y(b.y) + k * .4);
      });
      POSTS.forEach(q => { c.fillStyle = '#ffe14a'; c.beginPath(); c.arc(X(q.x), Y(q.y), q.r * k, 0, TAU); c.fill(); });
      // flippers
      FL.forEach(f => { const [ex, ey] = flipEnd(f); c.strokeStyle = '#ffe14a'; c.lineWidth = 3.4 * k; c.beginPath(); c.moveTo(X(f.px), Y(f.py)); c.lineTo(X(ex), Y(ey)); c.stroke(); c.fillStyle = '#ffe14a'; c.beginPath(); c.arc(X(f.px), Y(f.py), 2.2 * k, 0, TAU); c.fill(); });
      // the plunger and its spring
      const pyl = Y(150) + pull * 6 * k; c.strokeStyle = '#8a8fa8'; c.lineWidth = 1.5; c.beginPath(); for (let i = 0; i <= 10; i++) c.lineTo(X(92 + (i % 2 ? 2 : -2)), lerp(Y(149), pyl + 10 * k, i / 10)); c.stroke();
      c.fillStyle = '#ff3d8b'; c.fillRect(X(89.5), pyl - k, 5 * k, 3 * k);
      // the ball
      const bg = c.createRadialGradient(X(ball.x) - k, Y(ball.y) - k, 0, X(ball.x), Y(ball.y), BALL * k); bg.addColorStop(0, '#ffffff'); bg.addColorStop(1, '#8a8fa8'); c.fillStyle = bg; c.beginPath(); c.arc(X(ball.x), Y(ball.y), BALL * k, 0, TAU); c.fill();
      // the dot-matrix display
      const dy = oy - DISP * k; c.fillStyle = '#120c05'; c.beginPath(); c.roundRect(X(4), dy + 2 * k, (TW - 8) * k, (DISP - 4) * k, 4); c.fill();
      c.fillStyle = '#ffb000'; c.shadowColor = '#ff8a00'; c.shadowBlur = 8; c.font = `400 ${Math.max(10, 4.2 * k)}px "Silkscreen", monospace`; c.textAlign = 'center';
      c.fillText(tilted ? 'TILT' : msgT > 0 || !ball.live ? msg : String(score).padStart(7, '0'), X(50), dy + 7.4 * k);
      c.font = `400 ${Math.max(8, 2.8 * k)}px "Silkscreen", monospace`; c.fillText(`SCORE ${score}  ·  BALL ${Math.min(3, 4 - balls)}/3`, X(50), dy + 11.6 * k); c.shadowBlur = 0;
      c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.lineCap = 'butt';
      if (!S.el.classList.contains('used')) { c.fillStyle = 'rgba(255,225,74,.9)'; const yy = Y(132) + Math.abs(Math.sin(S.t * 3)) * 6; c.beginPath(); c.moveTo(X(90), yy); c.lineTo(X(94), yy); c.lineTo(X(92), yy + 3 * k); c.fill(); }
    };
  }
}
})();
