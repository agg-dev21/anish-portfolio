// Adds the Figma bits to a UX case study: a file breadcrumb in the top bar and a Layers panel of the page's sections.
(() => {
  const name = (window.WORK || []).find(w => w.id === window.PROJECT_ID)?.name || document.title.split('·')[0].trim();
  const bar = document.querySelector('.nav .bar'), me = bar && bar.querySelector('.me-link');
  if (me) { const c = document.createElement('span'); c.className = 'figcrumb';
    c.innerHTML = `<span class="dots"><i style="background:#f24e1e"></i><i style="background:#ff7262"></i><i style="background:#a259ff"></i><i style="background:#1abcfe"></i></span><span>Anish's files / UX /</span><b></b>`;
    c.querySelector('b').textContent = name; me.after(c); }
  function build() {
    const main = document.getElementById('main'); if (!main || document.querySelector('.figlayers')) return;
    const seen = new Set(), heads = [...main.querySelectorAll('h2')].filter(h => { const t = h.textContent.trim(); if (t.length < 2 || seen.has(t)) return false; seen.add(t); return true; }).slice(0, 10);
    if (heads.length < 2) return;
    const nav = document.createElement('nav'); nav.className = 'figlayers'; nav.setAttribute('aria-label', 'Sections');
    nav.innerHTML = '<h4>Layers</h4>';
    heads.forEach((h, i) => { if (!h.id) h.id = 'layer-' + i; const a = document.createElement('a'); a.href = '#' + h.id;
      const sp = document.createElement('span'); sp.textContent = h.textContent.trim().replace(/\s+/g, ' '); a.appendChild(sp); nav.appendChild(a); });
    document.body.appendChild(nav); document.body.classList.add('has-layers');
    const links = [...nav.querySelectorAll('a')];
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) links.forEach(l => l.classList.toggle('on', l.hash === '#' + e.target.id)); }), { rootMargin: '-40% 0px -55% 0px' });
    heads.forEach(h => io.observe(h));
  }
  const tryBuild = () => { build(); if (!document.querySelector('.figlayers')) setTimeout(build, 600); };
  if (document.readyState === 'complete') tryBuild(); else addEventListener('load', tryBuild);
})();
