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
  // ── the phone landing: a home screen ──
  if (home) {
    const zoom = document.getElementById('zoom');
    const ph = document.createElement('section'); ph.id = 'phome'; ph.setAttribute('aria-label', 'Anish Goel');
    const short = { 'Strife of the Sovereigns': 'Strife', 'Range of View Studios': 'ROV', 'Extra Credit Ghost Club': 'ECGC' };
    const glyph = (bg, body) => `<span class="ic" style="--bg:${bg}">${body}</span>`;
    const sv = b => `<svg viewBox="0 0 64 64" aria-hidden="true">${b}</svg>`;
    const apps = [...document.querySelectorAll('#icons .app')];
    const projects = apps.filter(a => a.href.includes('project.html'));
    const music = apps.find(a => a.classList.contains('music'));
    const cell = (href, name, ic, i, extra = '', badge = '') => `<a class="ph-app" href="${href}" style="--i:${i}" aria-label="${name}"${extra}><span class="icw">${ic}${badge ? `<span class="bd" aria-hidden="true">${badge}</span>` : ''}</span><span class="nm">${name}</span></a>`;
    const grid = projects.map((a, i) => { const n = a.getAttribute('aria-label'); return cell(a.getAttribute('href'), short[n] || n, a.querySelector('.ic').outerHTML, i); }).join('')
      + cell('#about', 'About me', glyph('linear-gradient(160deg,#fbf6ea,#e4dac2)', sv('<circle cx="32" cy="24" r="9" fill="#241a6e"/><path d="M15 50c2-9 9-14 17-14s15 5 17 14" fill="#241a6e"/>')), projects.length);
    const dock = [
      cell('contact.html', 'Contact', glyph('linear-gradient(160deg,#5ef08e,#18a84a)', sv('<rect x="13" y="19" width="38" height="27" rx="4" fill="#fff"/><path d="M15 22l17 13 17-13" fill="none" stroke="#18a84a" stroke-width="3" stroke-linejoin="round"/>')), 0, '', '1'),
      cell('resume/Anish_Goel_Resume.pdf', 'Résumé', glyph('linear-gradient(160deg,#fbf6ea,#e4dac2)', sv('<path d="M20 12h17l8 8v32H20z" fill="#fff" stroke="#241a6e" stroke-width="2.5" stroke-linejoin="round"/><path d="M25 30h14M25 37h14M25 44h9" stroke="#241a6e" stroke-width="2.5" stroke-linecap="round"/>')), 1, ' target="_blank" rel="noopener"'),
      music ? cell('#', 'Playlist', music.querySelector('.ic').outerHTML, 2, ' data-music') : '',
      cell('portfolios.html', 'Portfolios', glyph('linear-gradient(160deg,#ff9a3d,#e8457a)', sv('<rect x="14" y="14" width="16" height="16" rx="4" fill="#fff"/><rect x="34" y="14" width="16" height="16" rx="4" fill="#fff" opacity=".7"/><rect x="14" y="34" width="16" height="16" rx="4" fill="#fff" opacity=".7"/><rect x="34" y="34" width="16" height="16" rx="4" fill="#fff"/>')), 3),
    ].join('');
    const TW = { dishcover: ['#ffd9a0', '🏆', 'EPDA 2026'], cogniva: ['#8fb6ff', '$', 'SCAD StartUp'], myon: ['#c6ff3d', '48h', 'Figbuild 2026'] };
    const today = [...document.querySelectorAll('.prizes li')].map((li, i) => { const id = li.querySelector('[data-open]')?.dataset.open || ''; const w = TW[id] || ['#ffd447', '★', ''];
      return `<a class="ph-tw" href="project.html?p=${id}" style="--a:${w[0]};--i:${i}"><span class="k">${w[1]}</span><span class="t"><small>${w[2]}</small><b>${li.querySelector('b').textContent}</b><span>${li.querySelector('p').textContent}</span></span></a>`; }).join('')
      + `<a class="ph-tw" href="#work" style="--a:#ff6b9a;--i:3"><span class="k">${projects.length}</span><span class="t"><small>ON THIS PHONE</small><b>${projects.length} projects, games first.</b><span>Swipe up to see all of them, or tap an app.</span></span></a>`;
    ph.innerHTML = `<div class="ph-status"><b class="ph-time"></b><span class="isl" aria-hidden="true"><i></i>LIVE</span><span class="sig" aria-hidden="true"><svg viewBox="0 0 18 12"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5.5" width="3" height="6.5" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/></svg><svg viewBox="0 0 26 12"><rect x=".5" y=".5" width="22" height="11" rx="3" fill="none" stroke="#f3efff" opacity=".5"/><rect x="2" y="2" width="17" height="8" rx="1.6"/><rect x="23.5" y="4" width="2" height="4" rx="1" opacity=".5"/></svg></span></div>
      <div class="ph-pages">
        <div class="ph-page">
          <a class="ph-widget" href="#about"><img src="images/me/anish-fountain.jpg" alt="" /><span class="in"><small>SAVANNAH, GA · <span class="ph-clock"></span></small><b>Anish<br>Goel</b><span>Game developer and designer</span><em>Available for work</em></span></a>
          <nav class="ph-grid" aria-label="Projects">${grid}</nav>
          <button type="button" class="ph-next">Awards this way <span aria-hidden="true">→</span></button>
        </div>
        <div class="ph-page ph-today" aria-label="Awards">
          <p class="ph-day"><span class="ph-date"></span><b>Today</b></p>
          ${today}
        </div>
      </div>
      <a class="ph-up" href="#work">SWIPE UP FOR EVERYTHING</a>
      <div class="ph-dots" aria-hidden="true"><i class="on"></i><i></i></div>
      <nav class="ph-dock" aria-label="Quick links">${dock}</nav>`;
    zoom.parentNode.insertBefore(ph, zoom);

    const tick = () => { const t = new Date().toLocaleTimeString('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit' }); ph.querySelector('.ph-time').textContent = t.replace(/\s?[AP]M/, ''); ph.querySelector('.ph-clock').textContent = t.toLowerCase(); };
    tick(); setInterval(tick, 20000);


    const pages = ph.querySelector('.ph-pages'), dots = [...ph.querySelectorAll('.ph-dots i')];
    pages.addEventListener('scroll', () => { const k = Math.round(pages.scrollLeft / pages.clientWidth); dots.forEach((d, i) => d.classList.toggle('on', i === k)); }, { passive: true });
    ph.querySelector('.ph-next').addEventListener('click', () => pages.scrollTo({ left: pages.clientWidth, behavior: 'smooth' }));
    ph.querySelector('.ph-date').textContent = new Date().toLocaleDateString('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric' }).toUpperCase();
    // a message drops in, the way a text would
    const note = document.createElement('a'); note.className = 'ph-note'; note.href = 'contact.html';
    note.innerHTML = `<span class="av">AG</span><span class="tx"><b>Anish <small>now</small></b><span>Hey, thanks for stopping by 👋 Tap any app to open the project. Hold one and see what happens.</span></span>`;
    ph.appendChild(note);
    let gone = false;
    const drop = () => { if (!gone && scrollY < 40) note.classList.add('on'); };
    const lift = () => { gone = true; note.classList.remove('on'); };
    setTimeout(drop, 1900); setTimeout(lift, 9500);
    let sy = 0;
    note.addEventListener('touchstart', e => { sy = e.touches[0].clientY; }, { passive: true });
    note.addEventListener('touchmove', e => { if (e.touches[0].clientY - sy < -12) lift(); }, { passive: true });
    addEventListener('scroll', () => { if (scrollY > 60) lift(); }, { passive: true });

    // opening an app grows its icon to fill the screen, then the page follows
    ph.addEventListener('click', e => {
      const a = e.target.closest('.ph-app'); if (!a) return;
      if (ph.classList.contains('jiggle')) { e.preventDefault(); ph.classList.remove('jiggle'); return; }
      if (a.hasAttribute('data-music')) { e.preventDefault(); music.click(); return; }
      const href = a.getAttribute('href');
      if (href.startsWith('#') || a.target === '_blank' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      e.preventDefault();
      const ic = a.querySelector('.ic'), r = ic.getBoundingClientRect(), o = document.createElement('div');
      o.className = 'ph-open'; o.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;border-radius:16px;--bg:${getComputedStyle(ic).getPropertyValue('--bg') || '#241a6e'}`;
      o.innerHTML = ic.innerHTML; document.body.appendChild(o);
      requestAnimationFrame(() => requestAnimationFrame(() => { o.classList.add('go'); o.style.cssText += ';left:0;top:0;width:100vw;height:100lvh;border-radius:0'; }));
      setTimeout(() => { location.href = href; }, 380);
      addEventListener('pageshow', () => o.remove(), { once: true });
    });
    // hold an icon and they wiggle, the way they do when you rearrange a phone
    let hold;
    ph.addEventListener('touchstart', e => { if (e.target.closest('.ph-app')) hold = setTimeout(() => { ph.classList.add('jiggle'); if (navigator.vibrate) navigator.vibrate(12); }, 550); }, { passive: true });
    ['touchend', 'touchmove', 'touchcancel'].forEach(t => ph.addEventListener(t, () => clearTimeout(hold), { passive: true }));
    ph.addEventListener('contextmenu', e => { if (e.target.closest('.ph-app')) e.preventDefault(); });
  }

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
    const top = home && phone.matches && document.getElementById('phome');
    const onHome = !!top && top.getBoundingClientRect().bottom > 140;
    document.documentElement.classList.toggle('inphome', onHome);
    if (onHome) return set(true);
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
