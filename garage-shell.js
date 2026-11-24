/* The workshop's shell, on every garage page: the shop nav, the footer, the phone tab bar,
   and a roll-down shutter between pages. One file, so the whole theme moves together. */
(() => {
const here = location.pathname.split('/').pop() || 'garage.html';
const CV = 'resume/Anish_Goel_Resume.pdf';
const PAGES = [
  ['garage.html', 'Home', '<path d="M4 4h16v16H4z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="9" cy="9" r="1.4" fill="currentColor"/><circle cx="15" cy="9" r="1.4" fill="currentColor"/><circle cx="9" cy="15" r="1.4" fill="currentColor"/><circle cx="15" cy="15" r="1.4" fill="currentColor"/>'],
  ['garage-work.html', 'All jobs', '<path d="M6 3h12v18l-6-3-6 3z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>'],
  ['garage-about.html', 'About', '<circle cx="12" cy="8" r="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M4 21c1-4.5 4.5-7 8-7s7 2.5 8 7" fill="none" stroke="currentColor" stroke-width="2"/>'],
  ['garage-3d.html', '3D shelf', '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z M12 12l8-4.5 M12 12v9 M12 12L4 7.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>'],
  ['garage-builds.html', 'Custom builds', '<path d="M14 3l7 7-3 3-2-2-7 7H6v-3l7-7-2-2z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>'],
  ['garage-contact.html', 'Contact', '<path d="M4 18h16M6 18a6 6 0 0 1 12 0M12 9V6M10 6h4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'],
];
const cur = here.startsWith('garage-job') ? 'garage-work.html' : here;
const TOP = [['garage-work.html', 'Work'], ['garage-builds.html', 'Portfolios'], ['garage-about.html', 'About'], ['garage-contact.html', 'Contact']];

/* the nav: the same on every page, with the shop radio on it */
const top = document.querySelector('.gtop');
if (top) {
  top.innerHTML = `<a class="me" href="garage.html">Anish Goel's workshop</a>
    <nav aria-label="Workshop">${TOP.map(([h, n]) => `<a href="${h}"${h === cur || (h === 'garage-work.html' && cur === 'garage-3d.html') ? ' aria-current="page"' : ''}>${n}</a>`).join('')}<a class="cv" href="${CV}" target="_blank" rel="noopener">Résumé</a></nav>`;
  // the radio: my playlist, on the shop radio (garage-radio.js)
  const radio = document.createElement('button'); radio.type = 'button'; radio.className = 'radio gradio'; radio.setAttribute('aria-pressed', 'false'); radio.setAttribute('aria-label', 'The shop radio: my playlist');
  radio.dataset.tip = 'Radio'; radio.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><rect x="2" y="7" width="20" height="13" rx="3" fill="currentColor" opacity=".9"/><circle cx="8" cy="13.5" r="3.2" fill="#1b1611"/><rect x="13" y="11" width="6" height="1.8" fill="#1b1611"/><rect x="13" y="14.5" width="6" height="1.8" fill="#1b1611"/><path d="M6 7l10-4" stroke="currentColor" stroke-width="1.6"/></svg><span>Radio</span>';
  radio.addEventListener('click', () => window.gRadio && window.gRadio.toggle());
  top.querySelector('nav').appendChild(radio);
  /* the way back to the normal site: a quiet switch, like the one that brought you here */
  const back = document.createElement('button'); back.type = 'button'; back.className = 'gback'; back.setAttribute('aria-label', 'Switch back to the normal theme'); back.dataset.tip = 'Normal theme';
  back.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h12M10 6l-6 6 6 6M18 5v14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  top.querySelector('nav').appendChild(back);
  back.addEventListener('click', () => {
    if (window.top !== window) { parent.postMessage({ garage: 'exit' }, '*'); return; }
    // on a computer the drive home plays on the homepage; on a phone it's the site's own pixel cut
    if (!matchMedia('(max-width: 760px)').matches) {
      try { sessionStorage.setItem('gdhome', '1'); } catch (_) {}
      const k = document.createElement('div'); k.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:#000;opacity:0;transition:opacity .3s';
      document.documentElement.appendChild(k); requestAnimationFrame(() => { k.style.opacity = '1'; }); setTimeout(() => { location.href = 'index.html'; }, 320);
      return;
    }
    try { sessionStorage.setItem('pxcut', '1'); } catch (_) {}
    location.href = 'index.html';
  });
}

/* the footer: a signed-off work order */
document.querySelectorAll('.gfoot').forEach(f => f.remove());
const foot = document.createElement('footer'); foot.className = 'gfooter';
foot.innerHTML = `<div class="gf-in">
  <div class="gf-sign"><b>Anish Goel's workshop</b><span>Game designer and UX designer · Savannah, GA</span><span class="gf-open">Open for work</span></div>
  <nav aria-label="More">${PAGES.map(([h, n]) => `<a href="${h}">${n}</a>`).join('')}<a href="${CV}" target="_blank" rel="noopener">Résumé</a><a href="index.html">The normal theme</a></nav>
  <div class="gf-end"><a href="mailto:anishgoel.design@gmail.com">anishgoel.design@gmail.com</a><a href="https://linkedin.com/in/anishg-design" target="_blank" rel="noopener">LinkedIn</a><a href="https://instagram.com/anishg_dsgn" target="_blank" rel="noopener">Instagram</a></div>
  <p class="gf-small"><span>© 2026 Anish Goel. A concept theme of <a href="index.html">my portfolio</a>: same work, different garage.</span><a href="#" class="gf-up">Back to the top ↑</a></p></div>`;
document.body.appendChild(foot);
foot.querySelector('.gf-up').addEventListener('click', e => { e.preventDefault(); scrollTo({ top: 0, behavior: 'smooth' }); });

/* the phone tab bar: always there, like the normal site's */
const bar = document.createElement('nav'); bar.className = 'gtab'; bar.setAttribute('aria-label', 'Workshop, on a phone');
bar.innerHTML = [PAGES[0], PAGES[1], PAGES[2], PAGES[5]].map(([h, n, ic]) => `<a href="${h}"${h === cur ? ' aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${ic}</svg>${n.replace('Service desk', 'Contact').replace('All jobs', 'Jobs').replace('Pegboard', 'Home')}</a>`).join('');
document.body.appendChild(bar);

/* the shutter: it rolls down when you leave a page and up when the next one opens */
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const sh = document.createElement('div'); sh.className = 'gshutter'; sh.setAttribute('aria-hidden', 'true');
sh.innerHTML = '<span class="gs-handle"></span>';
document.body.appendChild(sh);
let came = false; try { came = sessionStorage.getItem('gshut') === '1'; sessionStorage.removeItem('gshut'); } catch (_) {}
if (came && !still) { sh.classList.add('down', 'instant'); requestAnimationFrame(() => requestAnimationFrame(() => { sh.classList.remove('instant'); sh.classList.remove('down'); })); }
document.addEventListener('click', e => {
  const a = e.target.closest('a[href]'); if (!a || still || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
  const url = new URL(a.href, location.href);
  if (url.origin !== location.origin || !/\/garage[^/]*\.html$/.test(url.pathname) || (url.pathname === location.pathname && url.search === location.search)) return;
  e.preventDefault(); try { sessionStorage.setItem('gshut', '1'); } catch (_) {}
  sh.classList.add('down'); setTimeout(() => { location.href = url.href; }, 520);
});
addEventListener('pageshow', e => { if (e.persisted) sh.classList.remove('down'); });

/* inside the drive's frame on the normal site: keep its address bar in step, and send "normal theme" links out of the frame */
if (window.top !== window) {
  try { parent.postMessage({ gnav: location.pathname.split('/').pop() + location.search.replace(/[?&](from=drive|embed=1)/g, '').replace(/^&/, '?'), title: document.title }, '*'); } catch (_) {}
  document.querySelectorAll('a[href]').forEach(a => { if (/(^|\/)index\.html|^\.\/?$/.test(a.getAttribute('href'))) a.target = '_top'; });
}
})();
