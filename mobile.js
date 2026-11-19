/* The phone version's behaviour: the thumb bar, and the work history that opens on a tap. */
(() => {
  const phone = matchMedia('(max-width: 760px)');
  const page = (location.pathname.split('/').pop() || 'index.html').replace(/\?.*/, '');
  const home = page === '' || page === 'index.html';
  const I = {
    work: '<path d="M4 7h16v12H4z"/><path d="M9 7V5h6v2"/><path d="M4 12h16"/>',
    about: '<circle cx="12" cy="8" r="3.6"/><path d="M5 20c.8-3.6 3.6-5.6 7-5.6s6.2 2 7 5.6"/>',
    portfolios: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
    contact: '<path d="M4 6h16v12H4z"/><path d="M4 7l8 6 8-6"/>',
    resume: '<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4"/><path d="M10 12h5M10 16h5"/>',
  };
  const tabs = [
    ['work', 'Work', home ? '#work' : 'index.html#work'],
    ['about', 'About', home ? '#about' : 'index.html#about'],
    ['portfolios', 'Portfolios', 'portfolios.html'],
    ['contact', 'Contact', 'contact.html'],
    ['resume', 'Résumé', 'resume/Anish_Goel_Resume.pdf'],
  ];
  const bar = document.createElement('nav');
  bar.className = 'mtab'; bar.setAttribute('aria-label', 'Main');
  bar.innerHTML = tabs.map(([k, l, h]) => `<a href="${h}" data-k="${k}"${k === 'resume' ? ' target="_blank" rel="noopener"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>${l}</a>`).join('');
  document.body.appendChild(bar);
  const mark = k => bar.querySelectorAll('a').forEach(a => a.dataset.k === k ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));

  // which tab is lit
  if (page === 'project.html') mark('work');
  else if (page === 'portfolios.html') mark('portfolios');
  else if (page === 'contact.html') mark('contact');
  else if (home) {
    const secs = ['work', 'about', 'contact'].map(id => document.getElementById(id)).filter(Boolean);
    const lit = () => {
      const mid = innerHeight * .4; let k = null;
      secs.forEach(s => { const r = s.getBoundingClientRect(); if (r.top < mid && r.bottom > mid) k = s.id; });
      mark(k);
    };
    addEventListener('scroll', lit, { passive: true }); lit();
  }

  // out of the way while you read down, back the moment you scroll up; hidden during the home intro, which has its own controls
  let last = scrollY, hidden = false;
  const set = h => { if (h !== hidden) { hidden = h; bar.classList.toggle('hide', h); } };
  const onScroll = () => {
    const y = scrollY, d = y - last; last = y;
    const zoom = home && document.getElementById('zoom');
    if (zoom && zoom.getBoundingClientRect().bottom > 140) return set(true);
    const nearEnd = innerHeight + y > document.documentElement.scrollHeight - 120;
    if (nearEnd || (!home && y < 80)) return set(false);
    if (d > 6) set(true); else if (d < -6) set(false);
  };
  addEventListener('scroll', onScroll, { passive: true });
  new MutationObserver(onScroll).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  onScroll();

  // contact page: keep each label on one line
  document.querySelectorAll('.direct .btn').forEach(b => { const t = [...b.childNodes].find(n => n.nodeType === 3 && n.textContent.trim()); if (t) { const s = document.createElement('span'); s.className = 'lbl'; s.textContent = t.textContent.trim(); b.replaceChild(s, t); } });

  // work history: tap a row to open it
  document.querySelectorAll('.ledger li').forEach(li => {
    if (phone.matches) { li.setAttribute('role', 'button'); li.tabIndex = 0; li.setAttribute('aria-expanded', 'false'); }
    const flip = () => { if (!phone.matches) return; const o = li.classList.toggle('open'); li.setAttribute('aria-expanded', o); };
    li.addEventListener('click', flip);
    li.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } });
  });
})();
