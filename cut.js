/* The pixel cut: the screen fills with cells and clears again.
   Used for jumps inside a page, and between pages: leaving fills the screen, the next page arrives full and clears.
   window.pixelCut(fn, { keep }) runs fn at the moment the screen is covered; keep leaves it covered (for leaving the page). */
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const INKS = ['#241a6e', '#ffd23f', '#e9b44c', '#1c0505', '#5b4bff', '#071014'];
  const cv = document.createElement('canvas'); cv.id = 'cut'; cv.setAttribute('aria-hidden', 'true');
  cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:500;pointer-events:none';
  document.body.append(cv);
  const ctx = cv.getContext('2d');
  let busy = false;
  function run({ from = 0, to = 1, keep = false, then }) {
    const W = innerWidth, H = innerHeight, C = W < 860 ? 36 : 56, cols = Math.ceil(W / C), rows = Math.ceil(H / C), n = cols * rows;
    cv.width = W; cv.height = H;
    const order = [...Array(n).keys()].sort(() => Math.random() - .5), col = order.map(() => INKS[Math.random() * INKS.length | 0]);
    const IN = 260, HOLD = 60, OUT = 340;
    let t0 = 0, fired = false;
    const frame = now => {
      if (!t0) t0 = now; const t = now - t0;
      const fill = from ? 1 : Math.min(1, t / IN), tIn = from ? 0 : IN + HOLD;
      const clear = keep || t < tIn ? 0 : Math.min(1, (t - tIn) / OUT);
      if (fill >= 1 && !fired) { fired = true; then && then(); }
      ctx.clearRect(0, 0, W, H);
      const a = Math.floor(fill * n), b = Math.floor(clear * n);
      for (let k = b; k < a; k++) { const c = order[k]; ctx.fillStyle = col[k]; ctx.fillRect((c % cols) * C, Math.floor(c / cols) * C, C + 1, C + 1); }
      if (keep ? fill < 1 : clear < 1) requestAnimationFrame(frame);
      else { if (!keep) ctx.clearRect(0, 0, W, H); busy = keep; }
    };
    requestAnimationFrame(frame);
  }
  window.pixelCut = (fn, opts = {}) => {
    if (still || busy || !ctx) { fn(); return; }
    busy = true; run({ keep: opts.keep, then: fn });
  };
  // arriving through a cut: start covered, then clear
  let arrived = false;
  try { arrived = sessionStorage.getItem('pxcut') === '1'; sessionStorage.removeItem('pxcut'); } catch (e) {}
  window.pxArrived = arrived;
  if (arrived && !still && ctx) run({ from: 1 });
  requestAnimationFrame(() => document.documentElement.classList.remove('cutin'));
  // leaving for another page of the site
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || a.target === '_blank' || a.hasAttribute('download') || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
    let url; try { url = new URL(a.getAttribute('href'), location.href); } catch (err) { return; }
    if (!/^(https?|file):$/.test(url.protocol) || url.host !== location.host || !/\.html$/.test(url.pathname) || url.pathname === location.pathname) return;
    e.preventDefault();
    window.pixelCut(() => { try { sessionStorage.setItem('pxcut', '1'); } catch (err) {} location.href = url.href; }, { keep: true });
  });
  // coming back with the browser's back button can restore a covered screen
  addEventListener('pageshow', e => { if (e.persisted) { ctx && ctx.clearRect(0, 0, cv.width, cv.height); busy = false; } });
})();
