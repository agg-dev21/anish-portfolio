/* The theme switch, as a short piece of 2D animation. It plays like film until the lights come on.
   Drawn the way hand-drawn animation is: ink outlines, two-tone cel shading, twelve drawings a second ("on twos"),
   and a little line boil so it never looks machine-made. The beats:
   1. Nothing, then a cartoon wave of water crashes over the screen and breaks into drops on the lens.
   2. We're behind the car. It squats, launches, bounces down a night street of houses and lamps, puffing exhaust.
   3. It swings into the workshop; the door slams down, bounces once, kicks up dust. Dark.
   4. The lights flicker on: the garage portfolio, in the same page, no reload.
   window.garageDrive() plays it; Esc skips. Local only, like the garage. */
(() => {
const KEY = 'garage-drive-css';
const css = `
.gd { position: fixed; inset: 0; z-index: 2147483000; overflow: hidden; cursor: none; }
.gd canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
.gd .black { position: absolute; inset: 0; background: #000; opacity: 0; }
.gd .gdskip { position: absolute; right: 18px; bottom: 18px; padding: 9px 14px; border-radius: 999px; background: rgba(27,22,17,.85); box-shadow: 0 0 0 1px rgba(244,239,228,.25); font: 700 12px/1 "Space Mono", monospace; letter-spacing: .08em; text-transform: uppercase; color: #f4efe4; opacity: 0; transition: opacity .3s; pointer-events: none; }
.gd .gdskip.on { opacity: 1; }
.gd .gdskip b { color: #f2d25a; font-weight: 400; }
@keyframes gdSkip { to { opacity: 1; } }
.gd-frame { position: fixed; inset: 0; width: 100%; height: 100%; border: 0; z-index: 2147482999; background: #0b0a09; visibility: hidden; }
.gd-frame.shown { visibility: visible; }
`;
const INK = '#1b1611';            // the portfolio's own palette: indigo night, violet, gold, cream
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const ease = x => x < .5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2;
const easeOutBack = x => 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2;

let playing = false;
const bill = new Image(); bill.src = innerWidth < innerHeight ? 'images/garage-billboard-phone.jpg' : 'images/garage-billboard.jpg';   // a phone sees its own homepage on the board   // loaded with the page, so it's ready the moment the water hits
const EXITTEST = /[?&]exittest/.test(location.search);   // test hook flag, read before the URL changes
function play(outFrame) {          // outFrame: the garage, when we're leaving it
  if (playing) return;
  // on a phone there's no drive: straight in through the site's own pixel cut
  if (!outFrame && matchMedia('(max-width: 760px)').matches && !/[?&](drivetest|outtest)/.test(location.search)) {
    const go = () => { try { sessionStorage.setItem('pxcut', '1'); } catch (_) {} location.href = 'garage.html'; };
    return window.pixelCut ? window.pixelCut(go, { keep: true }) : go();
  }
  playing = true;
  if (!document.getElementById(KEY)) { const st = document.createElement('style'); st.id = KEY; st.textContent = css; document.head.appendChild(st); }
  const SW = innerWidth, SH = innerHeight, d = Math.min(1.5, devicePixelRatio || 1);
  const W = SW, H = SH, U = Math.min(W, H) / 800;                     // drawn at the screen's own size: smooth ink and paint, like the workshop
  const gd = document.createElement('div'); gd.className = 'gd'; gd.setAttribute('aria-hidden', 'true');
  const touch = matchMedia('(hover: none)').matches;
  gd.innerHTML = `<canvas></canvas><div class="black"></div><span class="gdskip">${touch ? '<b>Tap</b> to skip' : 'Press <b>Esc</b> to skip'}</span>`;
  document.documentElement.appendChild(gd);
  const frame = outFrame || document.createElement('iframe');
  if (!outFrame) { frame.className = 'gd-frame'; frame.title = "Anish Goel's workshop"; frame.src = 'garage.html?from=drive&embed=1'; document.documentElement.appendChild(frame); }
  let FRONT = !!outFrame;             // leaving, the car first comes at us, so we see its front
  let showGarage = true;              // the ride home leaves the workshop behind
  const cv = gd.querySelector('canvas'), black = gd.querySelector('.black');
  setTimeout(() => { const k = gd.querySelector('.gdskip'); if (k) k.classList.add('on'); }, 450);   // the way out, once the water has hit
  cv.width = Math.round(SW * d); cv.height = Math.round(SH * d); 
  const out = cv.getContext('2d');
  const buf = document.createElement('canvas'); buf.width = cv.width; buf.height = cv.height;
  const c = buf.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); c.lineJoin = 'round'; c.lineCap = 'round';
  // the page under the first beat: the drive draws over a snapshot-free transparent canvas, so the site shows until the water hits
  let showPage = true;

  /* ── the drawing kit: every shape is a polygon, nudged a hair per drawing (line boil), filled flat, inked ── */
  let seed = 1;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const boil = () => 0;                                          // pixel art sits still; the motion is in the frames
  const shape = (pts, fill, line = 3, close = true) => {
    c.beginPath(); pts.forEach(([x, y], i) => { i ? c.lineTo(x, y) : c.moveTo(x, y); }); if (close) c.closePath();
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (line) { c.strokeStyle = INK; c.lineWidth = Math.max(1, line * U * 1.5); c.stroke(); }
  };
  const blob = (x, y, rx, ry, fill, line = 3, n = 18) => shape(Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2, w = 1 + (rnd() - .5) * .08; return [x + Math.cos(a) * rx * w, y + Math.sin(a) * ry * w]; }), fill, line);
  const rect = (x, y, w, h, fill, line = 3) => shape([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], fill, line);
  const glow = (x, y, r, col, a = 1) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col.replace('A', a)); g.addColorStop(1, col.replace('A', 0)); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };

  /* ── beat 1: the wave and the drops ── */
  const side = -1;                   // the spray comes off the road, to the board's left
  const drops = Array.from({ length: 12 }, () => ({ x: W * (.5 + side * (.05 + Math.random() * .45)) + (Math.random() - .5) * W * .4, y: H * (.15 + Math.random() * .75), r: (10 + Math.random() * 18) * U, vy: 0, slide: Math.random() < .55, born: 260 + Math.random() * 160 }));
  const wave = t => {
    // a cartoon wave: rises from the low corner, curls over the screen, then falls away in pieces
    const k = clamp(t / 380, 0, 1), fall = clamp((t - 420) / 380, 0, 1);
    if (fall >= 1) return;
    const ox = side < 0 ? 0 : W, dir = -side, reach = W * (.2 + 1.25 * easeOutBack(k)), top = H * (1 - 1.15 * Math.sin(k * Math.PI * .5));
    const pts = []; const N = 14;
    for (let i = 0; i <= N; i++) { const u = i / N, x = ox + dir * reach * u, y = lerp(H * 1.05, top, Math.sin(u * Math.PI)) + Math.sin(u * 9 + t * .02) * 14 * U; pts.push([x, y + fall * H * .9]); }
    pts.push([ox + dir * reach, H * 1.1], [ox, H * 1.1]);
    c.globalAlpha = 1 - fall * .6;
    shape(pts, '#1f6fd1', 4);
    // the foam line and the bright face of the water
    const foam = pts.slice(2, N - 1).map(([x, y], i) => [x + dir * 6 * U, y + 18 * U + (i % 2) * 8 * U]);
    shape(foam, null, 0, false); c.strokeStyle = '#f4efe4'; c.lineWidth = 10 * U; c.stroke();
    // flung droplets off the crest
    for (let i = 0; i < 5; i++) { const u = .3 + i / 9, x = ox + dir * reach * u, y = lerp(H, top, Math.sin(u * Math.PI)) - (20 + i * 7) * U * k; blob(x + dir * i * 9 * U, y - fall * 60 * U, 7 * U, 9 * U, '#8fbbe8', 2.5, 8); }
    c.globalAlpha = 1;
  };
  const drawDrops = (t, fade) => {
    drops.forEach(p => {
      if (t < p.born) return; const age = t - p.born, s = clamp(age / 120, 0, 1), r = p.r * (.5 + .5 * easeOutBack(s));
      if (p.slide && age > 500) { p.vy = Math.min(p.vy + .25, 3.2); p.y += p.vy * 2; }
      c.globalAlpha = fade;
      if (p.slide && age > 500) { c.strokeStyle = 'rgba(143,187,232,.45)'; c.lineWidth = r * .45; c.beginPath(); c.moveTo(p.x, p.y - r * 2.4); c.lineTo(p.x, p.y); c.stroke(); }
      blob(p.x, p.y, r, r * 1.08, 'rgba(143,187,232,.6)', 2.5, 14);
      blob(p.x - r * .32, p.y - r * .38, r * .22, r * .13, '#ffffff', 0, 8);
      c.globalAlpha = 1;
    });
  };

  /* ── beat 2: the street, in perspective ── */
  const TALL = H > W * .9, HOR = H * (TALL ? .5 : .42), F = Math.min(H, W * .62), CAMH = 1.6, GZ = 58;   // a phone held upright gets the same lens, just more sky and road
  // the billboard by the road: the page you were looking at was on it all along
  const BZ = 20, k0 = F / BZ, bwW = W * .34 / k0, bhW = bwW * H / W;
  let bcx = Math.max(4.4 + bwW / 2, (W * .76 - W / 2) / k0); bcx = Math.min(bcx, (W / 2 - 6) / k0 - bwW / 2);   // the right side of the road
  const BOARD = { x0: bcx - bwW / 2, x1: bcx + bwW / 2, y0: 2.2, y1: 2.2 + bhW };
  const face = (x, y, w, h) => {
    if (bill.complete && bill.naturalWidth) { const s = Math.max(w / bill.naturalWidth, h / bill.naturalHeight), iw = bill.naturalWidth * s, ih = bill.naturalHeight * s; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.drawImage(bill, x + (w - iw) / 2, y, iw, ih); c.restore(); }
    else { c.fillStyle = '#2e3338'; c.fillRect(x, y, w, h); }
  };
  let BR = null;
  let camX = 0, camY = CAMH;          // where the camera stands; the drive starts it right up against the billboard
  const P = (x, y, z) => [W / 2 + (x - camX) * F / z, HOR + (camY - y) * F / z];
  const houses = Array.from({ length: 16 }, (_, i) => ({ x: (i % 2 ? 1 : -1) * 8.5, z: 7 + i * 3.6, w: 5 + (i * 37 % 3), h: 3.4 + (i * 13 % 4) * .5, col: ['#8b6a46', '#2b5246', '#8a4a34', '#5b6670'][i % 4], lit: (i * 7) % 3 }));
  const lamps = Array.from({ length: 5 }, (_, i) => ({ x: i % 2 ? 4.6 : -4.6, z: 12 + i * 9 }));
  const stars = Array.from({ length: 14 }, () => [Math.random() * W, Math.random() * HOR * .85, 2 + Math.random() * 4]);
  const star = (x, y, r) => shape([[x, y - r], [x + r * .25, y - r * .25], [x + r, y], [x + r * .25, y + r * .25], [x, y + r], [x - r * .25, y + r * .25], [x - r, y], [x - r * .25, y - r * .25]], '#f2d25a', 0);
  const puffs = [];
  const car = (z, squash, tilt, lights) => {
    const s = F / z, bx = W / 2 - camX * s, by = HOR + camY * s, w = 1.9 * s, h = 1.3 * s;
    if (w < 3) return;
    c.save(); c.translate(bx, by); c.rotate(tilt); c.scale(1 + squash * .5, 1 - squash);
    const L = Math.max(1.2, Math.min(4, w / 90));
    blob(0, 0, w * .6, h * .08, 'rgba(0,0,0,.35)', 0, 12);
    rect(-w * .5, -h * .28, w * .2, h * .28, '#1b1611', L); rect(w * .3, -h * .28, w * .2, h * .28, '#1b1611', L);
    // the body: flat yellow with a darker cel shadow down its lower half
    const bodyPts = [[-w * .5, -h * .18], [-w * .5, -h * .6], [-w * .36, -h * .7], [-w * .26, -h * .98], [w * .26, -h * .98], [w * .36, -h * .7], [w * .5, -h * .6], [w * .5, -h * .18]];
    shape(bodyPts, '#f2d25a', L);
    shape([[-w * .5, -h * .18], [-w * .5, -h * .4], [w * .5, -h * .4], [w * .5, -h * .18]], '#d4a63a', 0);
    shape(bodyPts, null, L);
    shape([[-w * .28, -h * .72], [-w * .21, -h * .93], [w * .21, -h * .93], [w * .28, -h * .72]], '#2e3338', L);
    shape([[-w * .18, -h * .9], [-w * .06, -h * .9], [-w * .14, -h * .75], [-w * .25, -h * .75]], '#1f6fd1', 0);
    // tail lights, glowing
    const tl = FRONT ? (lights ? '#fff6d6' : '#8fbbe8') : lights ? '#e8432f' : '#6b2a20'; rect(-w * .47, -h * .58, w * .17, h * .1, tl, L); rect(w * .3, -h * .58, w * .17, h * .1, tl, L);
    rect(-w * .14, -h * .42, w * .28, h * .12, '#f4efe4', L);
    rect(-w * .53, -h * .22, w * 1.06, h * .08, '#2b2925', L);
    // a shine on the roof
    shape([[-w * .2, -h * .97], [w * .02, -h * .97], [-w * .04, -h * .94], [-w * .22, -h * .94]], '#fff6d6', 0);
    c.restore();
    return { x: bx - w * .32, y: by - h * .16, s };
  };
  const scene = (t, camZ, carZ, squash, tilt, door, doorBounce, speed) => {
    // sky, moon, stars
    c.fillStyle = '#30363d'; c.fillRect(0, 0, W, HOR + 2);
    const mg = c.createLinearGradient(0, 0, 0, HOR); mg.addColorStop(0, 'rgba(22,24,30,.85)'); mg.addColorStop(1, 'rgba(22,24,30,0)'); c.fillStyle = mg; c.fillRect(0, 0, W, HOR);
    blob(W * .78, H * .13, 44 * U, 44 * U, '#f4efe4', 3); blob(W * .78 - 12 * U, H * .13 - 8 * U, 8 * U, 7 * U, '#d8cfbc', 0, 10); blob(W * .78 + 14 * U, H * .13 + 10 * U, 6 * U, 5 * U, '#d8cfbc', 0, 10);
    c.fillStyle = 'rgba(244,239,228,.8)'; stars.forEach(([x, y], i) => { if ((i + Math.floor(t / 600)) % 7) { c.beginPath(); c.arc(x, y, 1.4 * U * 2, 0, 6.29); c.fill(); } });
    // the far skyline, sliding slowly
    c.fillStyle = '#262b31'; c.beginPath(); c.moveTo(0, HOR);
    for (let i = 0; i <= 24; i++) { const x = i / 24 * W, hh = (30 + (i * 53 % 7) * 12) * U; c.lineTo(x, HOR - hh); c.lineTo(x + W / 24, HOR - hh); }
    c.lineTo(W, HOR); c.closePath(); c.fill();
    // ground
    c.fillStyle = '#2b2925'; c.fillRect(0, HOR, W, H - HOR);
    // the garage at the end of the street
    const gz = GZ - camZ;
    if (gz > .6 && showGarage) {
      const [gL, gT] = P(-6, 5.2, gz), [gR, gB] = P(6, 0, gz), L = Math.max(1.5, Math.min(4, F / gz / 30));
      shape([[gL - 8, gT], [(gL + gR) / 2, P(0, 7.6, gz)[1]], [gR + 8, gT]], '#3d2c20', L);
      rect(gL, gT, gR - gL, gB - gT, '#a87a4a', L);
      rect(gL, gT + (gB - gT) * .55, gR - gL, (gB - gT) * .45, '#8b6236', 0);
      rect(gL, gT, gR - gL, gB - gT, null, L);
      const [dL, dT] = P(-2.6, 3.5, gz), [dR, dB] = P(2.6, 0, gz);
      rect(dL, dT, dR - dL, dB - dT, '#2e3338', L);
      rect(dL + (dR - dL) * .42, dT + 1, (dR - dL) * .16, Math.max(1, (dB - dT) * .04), '#fff6d6', 0);   // the bulb inside
      shape([[dL, dB], [dL + (dR - dL) * .2, dT + (dB - dT) * .3], [dR - (dR - dL) * .2, dT + (dB - dT) * .3], [dR, dB]], 'rgba(255,230,160,.5)', 0);
      if (carZ > GZ - .5) car(carZ - camZ, 0, 0, true);
      if (door > 0) {
        const dh = (dB - dT) * clamp(door - doorBounce, 0, 1);
        rect(dL, dT, dR - dL, dh, '#9aa0a6', L);
        for (let k = 1; k < 8; k++) shape([[dL, dT + dh * k / 8], [dR, dT + dh * k / 8]], null, Math.max(1, L * .6), false);
      }
      const [sL, sT] = P(-3, 4.8, gz), [sR, sB] = P(3, 3.8, gz); rect(sL, sT, sR - sL, sB - sT, '#23443a', L);
      c.fillStyle = '#f4efe4'; { let fs = Math.max(6, (sB - sT) * .62); c.font = `900 ${fs}px "Big Shoulders Display", Impact, sans-serif`; const tw = c.measureText("ANISH GOEL'S WORKSHOP").width; if (tw > (sR - sL) * .88) fs *= (sR - sL) * .88 / tw; c.font = `900 ${fs}px "Big Shoulders Display", Impact, sans-serif`; } c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText("ANISH GOEL'S WORKSHOP", (sL + sR) / 2, (sT + sB) / 2);
    }
    // the road and pavements
    const far = Math.max(1, gz), [fl, fy] = P(-3.6, 0, far), [fr] = P(3.6, 0, far), [nl, ny] = P(-3.6, 0, .55), [nr] = P(3.6, 0, .55);
    const [pfl] = P(-5.4, 0, far), [pfr] = P(5.4, 0, far), [pnl] = P(-5.4, 0, .55), [pnr] = P(5.4, 0, .55);
    shape([[pfl, fy], [pfr, fy], [pnr, ny], [pnl, ny]], '#4d4b47', 0);
    shape([[fl, fy], [fr, fy], [nr, ny], [nl, ny]], '#2b2925', 3);
    for (let z0 = Math.ceil(camZ / 5) * 5; z0 < GZ - 2; z0 += 5) { const a = z0 - camZ, b = a + 2; if (a < .7) continue; const [ax, ay] = P(-.1, 0, a), [ax2] = P(.1, 0, a), [bx1, by] = P(-.1, 0, b), [bx2] = P(.1, 0, b); shape([[ax, ay], [ax2, ay], [bx2, by], [bx1, by]], '#f2d25a', 0); }
    // houses and lamps, far to near
    const things = [...houses.filter(o => !(o.x > 0 && o.z < BZ + 3)).map(o => ({ ...o, k: 'h' })), ...lamps.map(o => ({ ...o, k: 'l' })), { k: 'b', x: bcx, z: BZ }].map(o => ({ ...o, rz: o.z - camZ })).filter(o => o.rz > .9 && o.rz < GZ - 1).sort((a, b) => b.rz - a.rz);
    things.forEach(o => {
      const L = Math.max(1.2, Math.min(4, F / o.rz / 40));
      if (o.k === 'b') {
        const [x0, y0] = P(BOARD.x0, BOARD.y1, o.rz), [x1, y1] = P(BOARD.x1, BOARD.y0, o.rz), [, gy] = P(0, 0, o.rz), pw = Math.max(2, (x1 - x0) * .035);
        [x0 + (x1 - x0) * .22, x1 - (x1 - x0) * .22].forEach(px => rect(px - pw / 2, y1, pw, gy - y1, '#2b2925', L));
        face(x0, y0, x1 - x0, y1 - y0); rect(x0, y0, x1 - x0, y1 - y0, null, Math.max(L, 2));
        rect(x0 + (x1 - x0) * .45, y0 - Math.max(2, (y1 - y0) * .05), (x1 - x0) * .1, Math.max(2, (y1 - y0) * .05), '#2b2925', 0);
        return;
      }
      if (o.k === 'h') {
        const near = o.x < 0 ? o.x + o.w / 2 : o.x - o.w / 2, farx = o.x < 0 ? o.x - o.w / 2 : o.x + o.w / 2;
        const [x0, y0] = P(near, 0, o.rz), [x1] = P(farx, 0, o.rz), [, yt] = P(near, o.h, o.rz), [, yr] = P(o.x, o.h + 1.8, o.rz);
        const lx = Math.min(x0, x1), rx = Math.max(x0, x1);
        rect(lx, yt, rx - lx, y0 - yt, o.col, L);
        shape([[lx - 4, yt], [(lx + rx) / 2, yr], [rx + 4, yt]], '#3d2c20', L);
        const ww = (rx - lx) / 5, wh = (y0 - yt) / 4;
        [[1, 1], [3, 1], [1, 2.4], [3, 2.4]].forEach(([i, j], n) => { const on = (n + o.lit) % 3 !== 0; rect(lx + ww * i, yt + wh * j, ww, wh, on ? '#f2d25a' : '#2b2925', Math.max(1, L * .7)); });
        return;
      }
      const [bx0, by0] = P(o.x, 0, o.rz), [, ty0] = P(o.x, 5, o.rz), [hx] = P(o.x * .75, 5, o.rz), pw = Math.max(2, .16 * F / o.rz);
      const [px, py] = P(o.x * .65, 0, o.rz);
      shape([[bx0 - pw / 2, by0], [bx0 - pw / 2, ty0], [hx, ty0], [hx, ty0 + pw * .5], [bx0 + pw / 2, ty0 + pw * .5], [bx0 + pw / 2, by0]], '#4d4b47', L);
      blob(hx, ty0 + pw, pw * 1.1, pw * .8, '#fff6d6', L, 10);
    });
    // headlights on the road ahead, the car, its exhaust
    if (carZ < GZ - .5) {
      const rz = carZ - camZ, [hx1, hy1] = P(0, 0, rz + 2), [hx2, hy2] = P(0, 0, rz + 14), bw = F / (rz + 2) * 1.1, bw2 = F / (rz + 14) * 3;
      const ex = rz > 1.3 ? car(rz, squash, tilt, true) : null;
      if (ex && speed > .02 && rnd() < .25) puffs.push({ x: ex.x, y: ex.y, r: 6 * ex.s / 100, age: 0 });
    }
    puffs.forEach(p => { p.age++; p.y += 1.2 * U; p.x -= .6 * U; const r = p.r * (1 + p.age * .25); if (p.age < 9) { c.globalAlpha = 1 - p.age / 9; blob(p.x, p.y, r, r * .85, '#8fbbe8', 2, 10); c.globalAlpha = 1; } });
    for (let i = puffs.length - 1; i >= 0; i--) if (puffs[i].age > 9) puffs.splice(i, 1);
    // speed lines at the edges when it's moving fast
    if (false) { c.strokeStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 10; i++) { const a = rnd() * Math.PI * 2, r0 = Math.hypot(W, H) * (.38 + rnd() * .1), r1 = r0 + (40 + rnd() * 90) * U * speed; c.lineWidth = (1 + rnd() * 2.5) * U; c.beginPath(); c.moveTo(W / 2 + Math.cos(a) * r0, HOR + Math.sin(a) * r0 * .8); c.lineTo(W / 2 + Math.cos(a) * r1, HOR + Math.sin(a) * r1 * .8); c.stroke(); } }
  };
  const inside = (t, rz) => {
    c.fillStyle = '#15120e'; c.fillRect(0, 0, W, H);
    // the open door behind throws a block of moonlight across the floor; it shrinks as the door comes down
    const shut = clamp((t - T.inside) / (T.shut - T.inside), 0, 1), gone = shut >= 1;
    const lightH = (1 - easeOutBack(shut) * .98) * H * .55;
    if (lightH > 2) { c.fillStyle = 'rgba(143,187,232,.2)'; c.beginPath(); c.moveTo(W * .1, H); c.lineTo(W * .9, H); c.lineTo(W * .68, H - lightH); c.lineTo(W * .32, H - lightH); c.closePath(); c.fill(); }
    // the outlines of the workshop in what light there is: the bench, the pegboard, the shelves
    const a = gone ? .05 : .22 * (1 - shut) + .05;
    c.globalAlpha = a; rect(W * .08, H * .2, W * .84, H * .42, '#2e3338', 3); rect(W * .12, H * .66, W * .76, H * .05, '#8b6236', 3); c.globalAlpha = 1;
    // the car, parked, tail lights glowing until the engine cuts
    const lightsOn = t < T.shut + 250;
    car(Math.max(2.5, rz), 0, 0, lightsOn);
    if (!lightsOn) { c.fillStyle = 'rgba(0,0,0,.82)'; c.fillRect(0, 0, W, H); }
  };
  // the dust the door kicks up when it lands
  const dust = (t0, t) => { const k = (t - t0) / 600; if (k < 0 || k > 1) return; const gz = GZ - (GZ - 11), [dL, ] = P(-2.6, 0, gz), [dR, dB] = P(2.6, 0, gz); for (let i = 0; i < 7; i++) { const x = lerp(dL, dR, i / 6) + (i - 3) * 14 * U * k, r = (10 + 28 * k) * U; c.globalAlpha = 1 - k; blob(x, dB - r * .4, r, r * .7, '#8fbbe8', 2, 10); } c.globalAlpha = 1; };

  /* ── the timeline, drawn on twos ── */
  const T = { wave: 0, cut: 360, pull: 700, pullEnd: 1800, launch: 2200, door: 5400, inside: 6200, shut: 6600, dark: 7200, reveal: 7500 };
  let done = false, last = -1;
  const finish = () => {
    if (done) return; done = true;
    frame.classList.add('shown');
    try { history.pushState({ garage: 1 }, '', 'garage.html'); } catch (_) {}
    try { frame.contentWindow.postMessage({ garage: 'lights' }, '*'); } catch (_) {}
    if (EXITTEST) setTimeout(() => { const b = frame.contentDocument && frame.contentDocument.querySelector('.gback'); document.documentElement.dataset.exit = 'btn:' + !!b + ',cut:' + !!window.pixelCut; b && b.click(); setTimeout(() => { document.documentElement.dataset.exit += ',after:' + !!document.querySelector('.gd-frame'); }, 1500); }, 1200);   // test hook
    gd.style.transition = 'opacity .25s'; gd.style.opacity = '0';
    setTimeout(() => { gd.remove(); document.body.style.visibility = 'hidden'; }, 300);
    removeEventListener('keydown', esc);
  };
  const esc = e => { if (e.key && e.key !== 'Escape') return; black.style.opacity = '1'; if (outFrame) { home(); end(); } else finish(); };
  addEventListener('keydown', esc); gd.addEventListener('pointerdown', esc);
  // leaving: the garage comes down, the normal site is back, the overlay goes
  let homed = false;
  const home = () => {
    if (homed) return; homed = true;
    frame.remove(); document.body.style.visibility = ''; document.documentElement.classList.remove('gdhome');
    try { history.pushState(null, '', 'index.html'); } catch (_) {}
    document.title = "Anish Goel, game developer and designer";
  };
  const end = () => { if (done) return; done = true; removeEventListener('keydown', esc); gd.style.transition = 'opacity .2s'; gd.style.opacity = '0'; setTimeout(() => gd.remove(), 220); playing = false; };
  if (!outFrame) {
  addEventListener('popstate', () => { frame.remove(); gd.remove(); document.body.style.visibility = ''; playing = false; }, { once: true });
  // the garage's switch back: the drive, played the other way
  addEventListener('message', e => {
    if (e.source !== frame.contentWindow || !e.data || e.data.garage !== 'exit') return;
    playing = false; play(frame);
  });
  addEventListener('message', e => { if (e.source === frame.contentWindow && e.data && e.data.gnav) { try { history.replaceState({ garage: 1 }, '', e.data.gnav); if (e.data.title) document.title = e.data.title; } catch (_) {} } });
  }
  /* the way back: dark, the street, the door rolls up, the car comes at you, the wave, and you're home */
  /* the way home, as its own short story:
     the lights go out and the headlights come on; the door rolls up and the car drives out at you;
     then you ride behind it back down the street to the billboard, and the camera goes into the billboard,
     which is the page itself: you're home. */
  const O = { lights: 320, street: 750, door: 1100, out: 1750, chase: 2850, push: 4650, end: 5900 };
  const distB = bwW * F / W, ycB = BOARD.y0 + bhW / 2;
  const outro = t => {
    camX = 0; camY = CAMH; FRONT = true; showGarage = true;
    if (t < O.lights) { black.style.opacity = String(t / O.lights); return; }                     // the shop lights go off
    black.style.opacity = '0';
    if (t < O.street) {
      // in the dark, the headlights snap on, right at you
      c.fillStyle = '#15120e'; c.fillRect(0, 0, W, H);
      const on = t > O.lights + 140, flick = t < O.lights + 260 && t > O.lights + 180;
      if (on && !flick) { glow(W / 2 - W * .12, H * .62, W * .32, 'rgba(255,246,214,A)', .55); glow(W / 2 + W * .12, H * .62, W * .32, 'rgba(255,246,214,A)', .55); }
      car(3.2, 0, 0, on && !flick);
      return;
    }
    if (t < O.chase) {
      // outside: the door rolls up and the car comes out at the camera
      const camZ = GZ - 13, door = 1 - ease(clamp((t - O.door) / (O.out - O.door), 0, 1));
      const k = clamp((t - O.out) / (O.chase - O.out), 0, 1), carZ = lerp(GZ + 1, camZ + 1.05, k ** 1.7);
      scene(t, camZ - ease(k) * 1.2, carZ, Math.abs(Math.sin(t / 150)) * .04 * (k > .05 ? 1 : 0), Math.sin(t / 260) * .015 * k, door, 0, 0);
      return;
    }
    // the ride home: behind the car, down the street, the billboard coming up on the right
    FRONT = false; showGarage = false;
    const kc = ease(clamp((t - O.chase) / (O.push - O.chase), 0, 1)), kp = ease(clamp((t - O.push) / (O.end - O.push), 0, 1));
    const chaseZ = lerp(-8, BZ - 15, kc);
    camX = lerp(0, bcx, kp); camY = lerp(CAMH, ycB + (H / 2 - HOR) * distB / F, kp);
    const camZ = lerp(chaseZ, BZ - distB, kp);
    const carZ = chaseZ + 4.4 + kp * kp * 14;                              // it drives on as the camera turns off to the board
    const bump = Math.abs(Math.sin(t / 160)) * .045;
    scene(t, camZ, carZ, bump, Math.sin(t / 240) * .02, 0, 0, kp > .2 ? 0 : .6);
  };
  // the story's own clock: it starts on the first frame actually drawn, and never jumps more than a frame,
  // so a slow page load or a hiccup delays the story instead of skipping part of it
  let clock = 0, prevNow = null;
  const tick = now => {
    if (!isNaN(+(new URLSearchParams(location.search).get('at') || NaN)) && last !== -1) return;
    const AT = +(new URLSearchParams(location.search).get('at') || NaN);   // a test hook: freeze on one moment
    const step = prevNow == null ? 0 : Math.min(50, now - prevNow); prevNow = now; clock += step; const raw = isNaN(AT) ? clock : AT, t = Math.floor(raw / 41) * 41;            // twenty-four drawings a second, like film
    if (outFrame) {
      if (raw > O.end + 60 && isNaN(AT)) { home(); end(); return; }
      if (t !== last) { last = t; seed = 1 + (t / 41 | 0) * 7919; c.clearRect(0, 0, W, H); outro(t); out.clearRect(0, 0, cv.width, cv.height); out.drawImage(buf, 0, 0); }
      if (!done) requestAnimationFrame(tick); return;
    }
    if (raw > T.reveal && isNaN(AT)) { finish(); return; }
    if (t !== last) {
      last = t; seed = 1 + (t / 41 | 0) * 7919;                     // each drawing boils a little differently
      c.clearRect(0, 0, W, H);
      if (t >= T.cut) {
        showPage = false;
        // the drive: anticipation (a squat), the launch (a stretch), bumps on the way, a lean into the turn
        const k = clamp((t - T.launch) / (T.door - T.launch), 0, 1);
        // the camera keeps following, right through the door
        const enter = clamp((t - T.door) / (T.inside - T.door), 0, 1);
        const drive = ease(k) * (GZ - 9) + ease(enter) * 11;
        const q = ease(clamp((t - T.pull) / (T.pullEnd - T.pull), 0, 1)), dist = bwW * F / W, yc = BOARD.y0 + bhW / 2;
        camX = lerp(bcx, 0, q); camY = lerp(yc + (H / 2 - HOR) * dist / F, CAMH, q);
        const camZ = t < T.pullEnd ? lerp(BZ - dist, 0, q) : drive;
        const gap = 4 + 2.5 * ease(clamp(k / .25, 0, 1)) - .5 * ease(clamp((k - .75) / .25, 0, 1));   // it pulls ahead a little on launch, then the camera keeps pace
        const carZ = drive + gap + ease(enter) * 1.5;   // the car waits on the road while the camera finds it
        const squat = t < T.launch ? clamp((t - T.launch + 450) / 450, 0, 1) * .12 : 0;
        const stretch = k > 0 && k < .18 ? -Math.sin(k / .18 * Math.PI) * .14 : 0;
        const bump = Math.abs(Math.sin(t / 160)) * .05 * (k > .1 && k < .9 ? 1 : 0);
        const speed = k > .05 && k < .85 ? Math.sin(clamp((k - .05) / .8, 0, 1) * Math.PI) : 0;
        const tilt = Math.sin(t / 240) * .02 * speed;
        if (camZ < GZ - .3) scene(t, camZ, t < T.pullEnd ? carZ : Math.max(carZ, camZ + 2.8), squat + stretch + bump, tilt, 0, 0, speed);
        else inside(t, carZ - camZ);
        // the page, still filling the screen, turns out to be a billboard: the camera pulls back from it
        // the water stays on the board wherever the board is on screen
        BR = null;
        if (BZ - camZ > .9) { const [bx0, by0] = P(BOARD.x0, BOARD.y1, BZ - camZ), [bx1, by1] = P(BOARD.x1, BOARD.y0, BZ - camZ); BR = { x: bx0, y: by0, w: bx1 - bx0, h: by1 - by0 }; }
        camX = 0; camY = CAMH;
      }
      // the water on top of everything, then the wave itself
      const fade = clamp(1 - (t - T.pullEnd - 200) / 500, 0, 1);
      if (fade > 0) { c.save(); if (BR) { c.beginPath(); c.rect(BR.x, BR.y, BR.w, BR.h); c.clip(); c.translate(BR.x, BR.y); c.scale(BR.w / W, BR.h / H); } drawDrops(t, fade); c.restore(); }
      if (t < 900) wave(t);
      // a hard flash of white the instant it hits: the slap
      if (t < 170) { c.fillStyle = `rgba(236,228,208,${.5 * (1 - t / 170)})`; c.fillRect(0, 0, W, H); }
      out.clearRect(0, 0, cv.width, cv.height); out.drawImage(buf, 0, 0);
      // the last of it: total dark, held a beat before the lights
      if (t > T.shut + 300) black.style.opacity = String(clamp((t - T.shut - 300) / (T.dark - T.shut - 300), 0, 1));
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
window.garageDrive = play;
window.garageDriveOut = f => play(f);
if (/[?&]drivetest\b/.test(location.search)) setTimeout(() => window.garageDrive && window.garageDrive(), 300);
// arriving home from a workshop page: the story of the drive home plays over the homepage
try { if (sessionStorage.getItem('gdhome') === '1') { sessionStorage.removeItem('gdhome'); setTimeout(() => window.garageDriveOut(document.createElement('div')), 60); } } catch (_) {}
if (/[?&]exittest\b/.test(location.search)) setTimeout(() => dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })), 2500);   // test hook: skip to the reveal
// test hook: the way out on its own, frame by frame with &at=
if (/[?&]outtest\b/.test(location.search)) setTimeout(() => { const f = document.createElement('iframe'); f.className = 'gd-frame shown'; f.src = 'garage.html?from=drive&embed=1'; document.documentElement.appendChild(f); window.garageDriveOut(f); }, 300);
})();
