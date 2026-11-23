/* Buko Break, dressed in its own label: the yellow, the blue type, the red price burst and the village skyline.
   And the break itself: rack the billiard-ball candies and break them. A beat with widget: 'buko-break' gets the table. */
(() => {
const Y = '#e9c277', BLUE = '#0038a7', RED = '#a81124', INK = '#231f20', COCO = '#723c0e';
const isBuko = () => window.PROJECT_ID === 'buko' || new URLSearchParams(location.search).get('p') === 'buko';

/* ── the table: a slingshot cue on a pool table of candies ── */
const css = `
.bk-table { position: relative; margin-top: 30px; border-radius: 26px; padding: clamp(14px, 2vw, 24px); background: linear-gradient(#7a4a22, #5b3416); box-shadow: inset 0 0 0 3px #3c220e, inset 0 0 0 9px #8d5a2b, 0 40px 80px -40px #000; }
.bk-table canvas { display: block; width: 100%; aspect-ratio: 2 / 1; border-radius: 14px; touch-action: none; cursor: grab; }
.bk-table canvas.aim { cursor: grabbing; }
.bk-bar { display: flex; flex-wrap: wrap; gap: 10px 18px; align-items: center; justify-content: space-between; margin-top: 16px; color: #f4e6c8; font-size: 15px; }
.bk-bar b { color: ${Y}; }
.bk-bar button { font: inherit; font-weight: 700; font-size: 14px; padding: 9px 16px; border-radius: 999px; border: 0; cursor: pointer; background: ${Y}; color: ${INK}; }
`;
const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
const COL = ['#f2c230', '#1f4fb4', '#d12b2b', '#5a2d8c', '#f07a1a', '#1d8a4c', '#7b1c1c', '#111111'];
function table(el) {
  el.innerHTML = `<div class="bk-table"><canvas aria-label="A pool table of Buko Break candies. Drag back from the white ball and let go to break."></canvas>
    <div class="bk-bar"><span class="say" aria-live="polite">Drag back from the white ball, then let go to break the rack.</span><span><b class="n">0</b> of 15 candies sunk &nbsp; <button type="button" class="rack">Rack them again</button></span></div></div>`;
  const cv = el.querySelector('canvas'), say = el.querySelector('.say'), nEl = el.querySelector('.n');
  let W = 0, H = 0, c, R = 10, balls = [], pockets = [], aim = null, sunk = 0, broke = false, raf = 0, on = true;
  const size = () => { const d = Math.min(2, devicePixelRatio || 1), b = cv.getBoundingClientRect(); W = b.width; H = b.height; cv.width = W * d; cv.height = H * d; c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); R = Math.max(7, W / 64); pockets = [[0, 0], [W / 2, -R * .4], [W, 0], [0, H], [W / 2, H + R * .4], [W, H]].map(([x, y]) => ({ x, y })); };
  const rack = () => {
    balls = []; sunk = 0; broke = false; nEl.textContent = 0;
    const x0 = W * .7, y0 = H / 2, gap = R * 2.02; let n = 1;
    for (let row = 0; row < 5; row++) for (let k = 0; k <= row; k++) {
      const x = x0 + row * gap * .87, y = y0 + (k - row / 2) * gap;
      balls.push({ x, y, vx: 0, vy: 0, n: n === 5 ? 8 : n === 8 ? 5 : n, live: true }); n++;
    }
    balls.unshift({ x: W * .25, y: H / 2, vx: 0, vy: 0, n: 0, live: true, cue: true });
    say.textContent = 'Drag back from the white ball, then let go to break the rack.';
  };
  const ball = b => {
    c.save(); c.translate(b.x, b.y);
    c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(R * .2, R * .35, R, R * .8, 0, 0, 7); c.fill();
    const base = b.cue ? '#f8f3e6' : COL[(b.n - 1) % 8], stripe = b.n > 8;
    c.fillStyle = stripe ? '#f8f3e6' : base; c.beginPath(); c.arc(0, 0, R, 0, 7); c.fill();
    if (stripe) { c.save(); c.beginPath(); c.arc(0, 0, R, 0, 7); c.clip(); c.fillStyle = base; c.fillRect(-R, -R * .55, R * 2, R * 1.1); c.restore(); }
    if (!b.cue) { c.fillStyle = '#f8f3e6'; c.beginPath(); c.arc(0, 0, R * .48, 0, 7); c.fill(); c.fillStyle = INK; c.font = `700 ${R * .62}px system-ui, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(b.n, 0, R * .04); }
    const g = c.createRadialGradient(-R * .4, -R * .45, 0, -R * .4, -R * .45, R * 1.2); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(.35, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,.25)');
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, R, 0, 7); c.fill(); c.restore();
  };
  const draw = () => {
    const felt = c.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, W * .6); felt.addColorStop(0, '#2f8a4e'); felt.addColorStop(1, '#1d5e35');
    c.fillStyle = felt; c.fillRect(0, 0, W, H);
    // the brand, printed on the cloth
    c.save(); c.globalAlpha = .13; c.fillStyle = '#fff'; c.font = `900 ${W * .09}px system-ui, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('BUKO BREAK', W / 2, H / 2); c.restore();
    c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(W * .25, 0); c.lineTo(W * .25, H); c.stroke();
    pockets.forEach(p => { c.fillStyle = '#0d0905'; c.beginPath(); c.arc(p.x, p.y, R * 1.55, 0, 7); c.fill(); });
    balls.forEach(b => { if (b.live) ball(b); });
    if (aim) {
      const cue = balls[0], dx = cue.x - aim.x, dy = cue.y - aim.y, d = Math.min(Math.hypot(dx, dy), W * .3), a = Math.atan2(dy, dx);
      c.setLineDash([6, 8]); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2; c.beginPath(); c.moveTo(cue.x, cue.y); c.lineTo(cue.x + Math.cos(a) * d * 2.2, cue.y + Math.sin(a) * d * 2.2); c.stroke(); c.setLineDash([]);
      c.strokeStyle = '#c99a5b'; c.lineWidth = R * .55; c.lineCap = 'round'; c.beginPath(); c.moveTo(cue.x - Math.cos(a) * (R * 1.6 + d * .5), cue.y - Math.sin(a) * (R * 1.6 + d * .5)); c.lineTo(cue.x - Math.cos(a) * (R * 1.6 + d * .5 + W * .35), cue.y - Math.sin(a) * (R * 1.6 + d * .5 + W * .35)); c.stroke();
    }
  };
  const physics = () => {
    let moving = false;
    for (let s = 0; s < 4; s++) {
      for (const b of balls) { if (!b.live) continue; b.x += b.vx / 4; b.y += b.vy / 4;
        if (b.x < R) { b.x = R; b.vx = Math.abs(b.vx) * .85; } if (b.x > W - R) { b.x = W - R; b.vx = -Math.abs(b.vx) * .85; }
        if (b.y < R) { b.y = R; b.vy = Math.abs(b.vy) * .85; } if (b.y > H - R) { b.y = H - R; b.vy = -Math.abs(b.vy) * .85; }
        for (const p of pockets) if (Math.hypot(b.x - p.x, b.y - p.y) < R * 1.6) {
          if (b.cue) { b.x = W * .25; b.y = H / 2; b.vx = b.vy = 0; say.textContent = 'Scratch! The white ball is back on the spot.'; }
          else { b.live = false; sunk++; nEl.textContent = sunk; say.textContent = sunk === 15 ? 'Cleared the table. Puro Buko, Puro Sarap.' : `Sunk the ${b.n}.`; }
        }
      }
      for (let i = 0; i < balls.length; i++) for (let j = i + 1; j < balls.length; j++) {
        const a = balls[i], b = balls[j]; if (!a.live || !b.live) continue;
        const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
        if (d > 0 && d < R * 2) {
          const nx = dx / d, ny = dy / d, ov = (R * 2 - d) / 2; a.x -= nx * ov; a.y -= ny * ov; b.x += nx * ov; b.y += ny * ov;
          const p = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny; if (p > 0) { a.vx -= p * nx * .97; a.vy -= p * ny * .97; b.vx += p * nx * .97; b.vy += p * ny * .97; }
        }
      }
    }
    for (const b of balls) { if (!b.live) continue; b.vx *= .985; b.vy *= .985; if (Math.hypot(b.vx, b.vy) < .03) b.vx = b.vy = 0; else moving = true; }
    return moving;
  };
  const tick = () => { if (on) { physics(); draw(); } raf = requestAnimationFrame(tick); };
  const pos = e => { const b = cv.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
  cv.addEventListener('pointerdown', e => { const p = pos(e), cue = balls[0]; if (Math.hypot(cue.vx, cue.vy) > .2) return; aim = p; try { cv.setPointerCapture(e.pointerId); } catch (_) {} cv.classList.add('aim'); });
  cv.addEventListener('pointermove', e => { if (aim) aim = pos(e); });
  cv.addEventListener('pointerup', () => {
    if (!aim) return; const cue = balls[0], dx = cue.x - aim.x, dy = cue.y - aim.y, d = Math.min(Math.hypot(dx, dy), W * .3), a = Math.atan2(dy, dx), pw = d / (W * .3) * W / 26;
    if (d > 6) { cue.vx = Math.cos(a) * pw; cue.vy = Math.sin(a) * pw; if (!broke) { broke = true; say.textContent = 'The break.'; } }
    aim = null; cv.classList.remove('aim');
  });
  el.querySelector('.rack').addEventListener('click', rack);
  new ResizeObserver(() => { size(); rack(); }).observe(cv);
  new IntersectionObserver(es => { on = es[0].isIntersecting; }).observe(cv);
  size(); rack(); tick();
}
window.WIDGETS = Object.assign(window.WIDGETS || {}, { 'buko-break': table });

/* ── the page wears the label ── */
if (isBuko()) {
  document.documentElement.classList.add('bk-page');
  const dcss = `
  html.bk-page .cs-tag { color: ${Y}; }
  html.bk-page .cs-hook { color: ${Y}; }
  html.bk-page .cs-top h1 { position: relative; }
  html.bk-page .bk-burst { position: absolute; z-index: 3; display: grid; place-items: center; width: 108px; height: 108px; background: ${RED}; color: #fff; font: 800 30px/1 system-ui, sans-serif; transform: rotate(-12deg);
    clip-path: polygon(50% 0, 61% 18%, 82% 10%, 80% 32%, 100% 40%, 85% 56%, 96% 76%, 74% 78%, 68% 100%, 50% 86%, 32% 100%, 26% 78%, 4% 76%, 15% 56%, 0 40%, 20% 32%, 18% 10%, 39% 18%); animation: bkSpin 9s linear infinite; }
  @keyframes bkSpin { to { rotate: 360deg; } }
  html.bk-page .cs-reel { box-shadow: 0 0 0 10px ${Y}, 0 40px 90px -40px #000; border-radius: 18px; }
  html.bk-page .bk-sky { height: clamp(60px, 9vw, 120px); margin: 110px 0 -70px; background: ${Y}; opacity: .9;
    -webkit-mask: url('images/buko/skyline.png') center bottom / auto 100% repeat-x; mask: url('images/buko/skyline.png') center bottom / auto 100% repeat-x; }
  html.bk-page .cs-beat img, html.bk-page .cs-pairs figure { border-radius: 10px; }
  html.bk-page .cs-pairs figcaption { color: ${Y}; }
  @media (prefers-reduced-motion: reduce) { html.bk-page .bk-burst { animation: none; } }
  `;
  const s2 = document.createElement('style'); s2.textContent = dcss; document.head.appendChild(s2);
  const go = () => {
    const beats = [...document.querySelectorAll('.cs-beat')]; if (!beats.length) return false;
    const reel = document.querySelector('.cs-reel');
    if (reel && !document.querySelector('.bk-burst')) { reel.style.position = 'relative'; reel.insertAdjacentHTML('afterbegin', '<span class="bk-burst" aria-hidden="true" style="right:-18px;top:-26px">₱49</span>'); }
    beats.forEach((b, i) => { if (i > 0 && i % 2 === 0) b.insertAdjacentHTML('beforebegin', '<div class="bk-sky" aria-hidden="true"></div>'); });
    return true;
  };
  if (!go()) { const mo = new MutationObserver(() => { if (go()) mo.disconnect(); }); mo.observe(document.documentElement, { childList: true, subtree: true }); }
}
})();
