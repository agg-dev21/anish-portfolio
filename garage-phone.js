/* The workshop, on a phone. The desktop pages lean on a mouse; here every part gets what a phone is good at:
   a thumb, a tilt, a shake, a buzz in the hand. Nothing here runs on a computer.
   Home: the pegboard becomes a leather tool roll you swipe through. Bench tools: tilt the level, shake the spray can.
   Concept lot: tilt to aim Ines's camera, tilt to slide Oskar's type. */
(() => {
  if (!matchMedia('(max-width: 760px)').matches) return;
  document.body.classList.add('gphone');
  let touched = false; addEventListener('pointerdown', () => { touched = true; }, { once: true, capture: true });
  const buzz = ms => { if (touched) try { navigator.vibrate && navigator.vibrate(ms); } catch (_) {} };   // browsers only allow it after a first tap
  const page = (location.pathname.split('/').pop() || 'garage.html');
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* motion: Android just sends it; iPhones (and some newer Androids) ask once, from a tap */
  const asks = () => [window.DeviceOrientationEvent, window.DeviceMotionEvent].filter(E => E && typeof E.requestPermission === 'function');
  let motionOn = !asks().length, seen = false;
  const onMotion = [];
  addEventListener('deviceorientation', e => { if (e.gamma != null && !seen) { seen = true; motionOn = true; onMotion.forEach(f => f()); } });
  const askMotion = () => {
    const a = asks(); if (!a.length) { motionOn = true; onMotion.forEach(f => f()); return Promise.resolve(true); }
    return Promise.all(a.map(E => { try { return E.requestPermission().catch(() => 'denied'); } catch (_) { return 'denied'; } }))
      .then(r => { const ok = r.some(x => x === 'granted'); if (ok) { motionOn = true; onMotion.forEach(f => f()); } return ok; });
  };
  const motionButton = (where, label) => {
    if (!where || !asks().length) return;            // where no permission is needed there's nothing to press
    const b = document.createElement('button'); b.type = 'button'; b.className = 'gmotion'; b.innerHTML = `<i aria-hidden="true"></i><span>${label}</span>`;
    b.addEventListener('click', e => { e.stopPropagation(); if (motionOn && seen) return; b.classList.add('wait'); askMotion().then(ok => { b.classList.remove('wait'); b.classList.toggle('on', ok); b.lastChild.textContent = ok ? 'Motion is on' : 'Allow motion in your browser settings'; }); });
    onMotion.push(() => { b.classList.add('on'); b.lastChild.textContent = 'Motion is on'; });
    where.appendChild(b);
  };

  /* ── home: the tools come off the wall and into a roll you swipe through ── */
  if ((page === 'garage.html' || page === '') && window.GTOOLS) {
    const { TOOLS, SVG, open } = window.GTOOLS;
    // words for thumbs, not mice
    const THUMB = {
      hammer: 'Every game I made is a cartridge on the rack. Tap one and the old TV boots it up. Tap Press start to open the job.',
      ratchet: 'Put your thumb on the handle and turn it round the bolt. Every quarter turn clicks over to the next UX project. You’ll feel each click.',
      tape: 'Drag the tab out to the right. The further it goes, the more you read.',
      spray: 'Rub your finger over a name to spray it. Or shake your phone hard: every shake splatters a stencil.',
      level: 'Your phone is the level. Tilt it until the bubble sits between the lines, and hold it there to open the door.',
      vise: 'Turn the crank with your thumb to swap what’s in the jaws, then drag the piece to turn it over.',
      clip: 'Tap the boxes as you read, then tear it off to take the full PDF with you.',
      torch: 'The lights are off. Drag your finger across the wall to sweep the torch and find the counter. Tap to switch it off and on.',
    };
    TOOLS.forEach(t => { if (THUMB[t.k]) t.how = THUMB[t.k]; });
    const board = document.getElementById('board');
    const roll = document.createElement('section'); roll.className = 'groll'; roll.id = 'roll'; roll.setAttribute('aria-label', 'The tool roll');
    roll.innerHTML = `<h2 class="boardh">Pick a tool</h2><p class="sub">Swipe through the roll. Every tool is a different part of my work.</p>
      <div class="leather"><div class="pockets" id="pockets">${TOOLS.map((t, i) => `<button type="button" class="gpocket" data-k="${t.k}" data-i="${i}" aria-label="${esc(t.name)}: ${esc(t.tag)}"><span class="art">${SVG[t.k]}</span><span class="flap"><small>${esc(t.tag)}</small><b>${esc(t.name.replace(/^The /, ''))}</b><em>${esc(t.sub)} →</em></span></button>`).join('')}</div></div>
      <div class="ctl"><button type="button" class="prev" aria-label="Previous tool">‹</button><span class="count"><b>01</b> / ${String(TOOLS.length).padStart(2, '0')}</span><button type="button" class="next" aria-label="Next tool">›</button></div>`;
    board.after(roll);
    document.querySelectorAll('a[href="#board"]').forEach(a => { a.href = '#roll'; });
    const row = roll.querySelector('#pockets'), cards = [...row.children], count = roll.querySelector('.count b');
    let cur = -1;
    const mark = () => {
      const mid = row.scrollLeft + row.clientWidth / 2;
      let best = 0, bd = 1e9; cards.forEach((c, i) => { const d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid); if (d < bd) { bd = d; best = i; } });
      if (best !== cur) { cur = best; cards.forEach((c, i) => c.classList.toggle('on', i === best)); count.textContent = String(best + 1).padStart(2, '0'); buzz(5); }
    };
    row.addEventListener('scroll', () => requestAnimationFrame(mark), { passive: true }); mark();
    const go = d => { const c = cards[Math.max(0, Math.min(cards.length - 1, cur + d))]; row.scrollTo({ left: c.offsetLeft - (row.clientWidth - c.offsetWidth) / 2, behavior: 'smooth' }); };
    roll.querySelector('.prev').onclick = () => go(-1); roll.querySelector('.next').onclick = () => go(1);
    row.addEventListener('click', e => {
      const c = e.target.closest('.gpocket'); if (!c) return;
      if (+c.dataset.i !== cur) { go(+c.dataset.i - cur); return; }        // a tap on a side card brings it to the middle first
      buzz(12); open(c.dataset.k);
      // the level and the spray can need motion; on an iPhone that's one tap to allow
      if (c.dataset.k === 'level' || c.dataset.k === 'spray') setTimeout(() => motionButton(document.getElementById('benchHow'), c.dataset.k === 'level' ? 'Use the tilt' : 'Use the shake'), 50);
    });
  }

  /* ── custom builds: the concept lot, for thumbs ── */
  if (page === 'garage-builds.html') {
    const say = (sel, t) => { const p = document.querySelector(sel); if (p) p.textContent = t; };
    say('#rTolu .lwho p', 'She cooks over a fierce flame, so her name is chopped up in her wok. Drag the wok and flick it up, or just shake your phone to toss. Leave it and it settles back into her name.');
    say('#rElena .lwho p', 'She blows glass, so you blow her name, one letter at a time. Hold your thumb down to fill each mould, and let go when it’s full. Too little and it goes back in the furnace; too much and it cracks.');
    say('#rTomas .lwho p', 'He animates clay a frame at a time, so his name lives in a flipbook. Flick the pages with your thumb: fast and it comes alive, slow and you see every frame.');
    say('#rMei .lwho p', 'She engineers pop-ups, so her name is one. Swipe the card open with your thumb and the letters rise off the page. Pull the paper tab, or tap a letter, to work the mechanism.');
    const chip = (sel, t) => { const c = document.querySelector(sel + ' .chip'); if (c) c.textContent = t; };
    chip('#lWok', 'Flick the wok, or shake'); chip('#lGlass', 'Hold to blow'); chip('#lFlip', 'Flick the pages'); chip('#lFold', 'Swipe the card open');
    motionButton(document.querySelector('#rTolu .lwho'), 'Toss with a shake');
    let lastShake = 0;
    addEventListener('devicemotion', e => { const g = e.accelerationIncludingGravity || e.acceleration; if (!g || !window.LX || !LX.chef) return; const m = Math.hypot(g.x || 0, g.y || 0, g.z || 0), now = performance.now(); if (m > 22 && now - lastShake > 500) { lastShake = now; LX.chef.toss(Math.min(1.4, (m - 14) / 14)); } });
    let rest = null, lastG = null;
    addEventListener('deviceorientation', e => {
      if (e.gamma == null || e.beta == null || !window.LX) return;
      if (rest == null) rest = e.beta; rest += (e.beta - rest) * .003;
      const gx = e.gamma, gy = e.beta - rest;
      lastG = gx;
    });
  }
})();
