/* The phone version's behaviour: the thumb bar, and the work history that opens on a tap. */
(() => {
  const phone = matchMedia('(max-width: 760px)');
  const buzz = ms => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} };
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
  // ── the phone landing: the name, big, and the work as a deck of cards you swipe through ──
  if (home && typeof WORK !== 'undefined') {
    const zoom = document.getElementById('zoom');
    const ph = document.createElement('section'); ph.id = 'phome'; ph.setAttribute('aria-label', 'Anish Goel');
    const list = WORK.filter(w => !w.hidden && (LENS === 'all' || w.type === LENS));
    const SUB = { all: 'UX and game designer. Award-winning apps, finished games. <b>I design through play.</b>', ux: 'UX designer. Award-winning apps, built to keep people coming back. <b>I also make games.</b>', games: 'Game designer and developer. Finished, playable games. <b>I also do award-winning UX.</b>' };
    const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    ph.innerHTML = `
      <div class="pl-top"><span class="pl-mono">AG</span><span class="pl-live"><i></i>Available for work</span></div>
      <h1 class="pl-name"><span>Anish</span><span>Goel</span></h1>
      <p class="pl-sub">${SUB[LENS]}</p>
      <div class="pl-for" role="group" aria-label="Show my work for"><span>Hiring for</span>${[['all','Everything'],['ux','UX'],['games','Games']].map(([k, l]) => `<button type="button" data-lens="${k}" aria-pressed="${k === LENS}">${l}</button>`).join('')}</div>
      <div class="pl-deck" aria-roledescription="carousel" aria-label="Projects">
        ${list.map((w, i) => `<a class="pl-card" href="work-${w.id}.html" data-i="${i}" style="--bg:${w.bg || '#0c1a1f'}" aria-label="${esc(w.name)}, ${esc(w.label)}">
          <span class="pl-pic${w.contain ? ' contain' : ''}"><img src="${w.cover}" alt="" draggable="false" ${i > 2 ? 'loading="lazy"' : ''} /></span>
          <span class="meta"><small>${esc(w.label)} · ${esc(w.year)}</small><b>${esc(w.name)}</b>${w.award ? `<em>${esc(w.award)}</em>` : ''}</span></a>`).join('')}
      </div>
      <div class="pl-ctl"><button type="button" class="pl-prev" aria-label="Previous project"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><span class="pl-count"><b>01</b> / ${String(list.length).padStart(2, '0')}</span><button type="button" class="pl-nextb" aria-label="Next project"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button></div>
      <p class="pl-hint">Swipe the cards. Tap one to open it.</p>
      <a class="pl-down" href="#work">Everything else <span aria-hidden="true">↓</span></a>`;
    zoom.parentNode.insertBefore(ph, zoom);
    ph.querySelectorAll('.pl-for button').forEach(b => b.addEventListener('click', () => { if (b.dataset.lens !== LENS) setLens(b.dataset.lens); }));

    const deck = ph.querySelector('.pl-deck'), cards = [...deck.children], count = ph.querySelector('.pl-count b');
    let order = cards.map((_, i) => i);
    const lay = () => {
      order.forEach((ci, k) => {
        const c = cards[ci]; c.style.zIndex = 100 - k;
        c.style.setProperty('--k', Math.min(k, 3));
        c.classList.toggle('top', k === 0); c.setAttribute('aria-hidden', k ? 'true' : 'false'); c.tabIndex = k ? -1 : 0;
        if (!c.classList.contains('drag')) c.style.transform = '';
      });
      count.textContent = String(order[0] + 1).padStart(2, '0');
    };
    lay();
    const fly = dir => {
      const c = cards[order[0]];
      c.classList.add('out'); c.style.transform = `translate(${dir * 130}%, -6%) rotate(${dir * 22}deg)`;
      buzz(8);
      setTimeout(() => { c.classList.remove('out'); c.style.transition = 'none'; order.push(order.shift()); lay(); requestAnimationFrame(() => { c.style.transition = ''; }); }, 320);
    };
    const back = () => { order.unshift(order.pop()); const c = cards[order[0]]; c.style.transition = 'none'; c.style.transform = 'translate(-130%, -6%) rotate(-22deg)'; lay(); c.style.transform = 'translate(-130%, -6%) rotate(-22deg)'; requestAnimationFrame(() => requestAnimationFrame(() => { c.style.transition = ''; c.style.transform = ''; })); buzz(8); };
    ph.querySelector('.pl-nextb').addEventListener('click', () => fly(1));
    ph.querySelector('.pl-prev').addEventListener('click', back);

    // drag the top card; let go past the edge and it flies off to the back of the deck
    let sx = 0, sy = 0, dx = 0, t0 = 0, active = null, moved = false;
    deck.addEventListener('pointerdown', e => { const c = e.target.closest('.pl-card.top'); if (!c) return; active = c; sx = e.clientX; sy = e.clientY; dx = 0; t0 = performance.now(); moved = false; c.classList.add('drag'); c.setPointerCapture(e.pointerId); });
    deck.addEventListener('pointermove', e => {
      if (!active) return; dx = e.clientX - sx; const dy = e.clientY - sy;
      if (Math.abs(dx) > 6) moved = true;
      active.style.transform = `translate(${dx}px, ${dy * .25}px) rotate(${dx * .06}deg)`;
      const next = cards[order[1]]; if (next) next.style.setProperty('--lift', Math.min(1, Math.abs(dx) / 140));
    });
    const release = () => {
      if (!active) return; const c = active; active = null; c.classList.remove('drag');
      const v = dx / Math.max(1, performance.now() - t0);
      cards.forEach(x => x.style.removeProperty('--lift'));
      if (Math.abs(dx) > 90 || Math.abs(v) > .6) fly(dx > 0 ? 1 : -1); else c.style.transform = '';
    };
    deck.addEventListener('pointerup', release); deck.addEventListener('pointercancel', release);
    // a tap opens it: the card grows to fill the screen, then the project page follows
    deck.addEventListener('click', e => {
      const c = e.target.closest('.pl-card'); if (!c) return;
      e.preventDefault(); if (moved || !c.classList.contains('top')) return;
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) { location.href = c.href; return; }
      const r = c.getBoundingClientRect(), o = document.createElement('div');
      o.className = 'pl-open'; o.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;background:${c.style.getPropertyValue('--bg')}`;
      o.innerHTML = c.querySelector('.pl-pic').outerHTML; document.body.appendChild(o);
      requestAnimationFrame(() => requestAnimationFrame(() => { o.style.cssText += ';left:0;top:0;width:100vw;height:100lvh;border-radius:0'; }));
      setTimeout(() => { location.href = c.href; }, 400);
      addEventListener('pageshow', () => o.remove(), { once: true });
    });
    deck.addEventListener('keydown', e => { if (e.key === 'ArrowRight') fly(1); if (e.key === 'ArrowLeft') back(); });
  }

  const mark = k => bar.querySelectorAll('a').forEach(a => a.dataset.k === k ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));

  // which tab is lit
  if (page === 'project.html' || /^work-/.test(page)) mark('work');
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

  // the tab bar is always there on a phone
  let last = scrollY, hidden = false;
  const set = h => { if (h !== hidden) { hidden = h; bar.classList.toggle('hide', h); } };
  const onScroll = () => {
    const y = scrollY, d = y - last; last = y;
    const top = home && phone.matches && document.getElementById('phome');
    const onHome = !!top && top.getBoundingClientRect().bottom > 140;
    document.documentElement.classList.toggle('inphome', onHome);
    return set(false);   // the tab bar stays put on phones, always within reach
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

/* bigger touch zones on phones: small text links and pills get an invisible area around them a thumb can hit easily.
   Nothing moves and nothing changes on a computer. */
(() => {
  if (!matchMedia('(pointer: coarse)').matches) return;
  const st = document.createElement('style');
  st.textContent = '.tapx { position: relative; } .tapx::after { content: ""; position: absolute; left: -6px; right: -6px; top: 50%; height: 44px; min-height: 100%; transform: translateY(-50%); }'
    + '.rfil button, #mudit .tabs button { min-height: 38px; }';
  document.head.appendChild(st);
  const SEL = 'a.u, button.u, .me-link, .mail, a.chip';
  const mark = () => document.querySelectorAll(SEL).forEach(el => { if (el.classList.contains('tapx')) return; if (getComputedStyle(el).position === 'static') el.classList.add('tapx'); });
  mark(); addEventListener('load', mark); setTimeout(mark, 1500);
  let q = 0; new MutationObserver(() => { if (!q) q = requestAnimationFrame(() => { q = 0; mark(); }); }).observe(document.body, { childList: true, subtree: true });
})();
