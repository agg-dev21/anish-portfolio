/* The inventory: ten things I modelled in Rhino, laid out as loot. Hover for the tooltip, click to inspect.
   Rarity follows how much went into each one. */
(() => {
  const host = document.getElementById('slots'); if (!host) return;
  const I = 'images/idus/', M = 'models/idus/';
  const R = { common: ['Common', '#9aa6b2'], rare: ['Rare', '#4aa3ff'], epic: ['Epic', '#b56bff'], legendary: ['Legendary', '#ffb52e'] };
  const ITEMS = [
    { w: 1, name: 'Letterforms', r: 'common', n: 2, glb: 0, desc: 'The first week was about drawing exactly: every letter built from lines and arcs to set measurements, with nothing done by eye. It is the habit everything after it depends on.', line: 'Letters drawn from lines and arcs to exact dimensions.', learned: 'Precise 2D curves' },
    { w: 2, name: 'Pull toy', r: 'common', n: 2, desc: 'A pull toy made of solid shapes joined and cut into each other. Getting the wheels, axles and body to meet cleanly taught me how Rhino thinks about solids.', line: 'A rolling toy on a string: a glossy body on four chunky wheels.', learned: 'Solids and booleans' },
    { w: 3, name: 'Penguin', r: 'common', n: 2, desc: 'Where the toy was hard edges, the penguin is all soft surfaces. I shaped its body from curves and smoothed them into one form with no seams.', line: 'A soft-bodied penguin built from smooth surfaces.', learned: 'Organic surfaces' },
    { w: 4, name: 'Toy hammer', r: 'common', n: 3, desc: 'A toy hammer with a rubber grip, rendered twice: alone, to show the materials, and in a scene, to show it at its real size next to other things.', line: 'A toy hammer with a rubber grip, rendered alone and in a scene.', learned: 'Materials and placing things in a scene' },
    { w: 5, name: 'Tap and vanity', r: 'rare', n: 8, desc: 'A curved tap on a marble vanity, with the orthographic drawings a manufacturer would need. The stone and the chrome had to read as real in KeyShot.', line: 'A curved tap on a marble vanity, with orthographic drawings.', learned: 'Orthographic drawings and stone' },
    { w: 6, name: 'Razer trade booth', r: 'legendary', n: 12, scene: 1, desc: 'A complete trade show booth for Razer: glass walls, demo stations, chairs and headsets, all in Razer green. It was my first time building and lighting a whole space, not just an object.', line: 'A glass-walled trade show booth for Razer: demo stations, chairs, headsets, all in Razer green.', learned: 'Building and lighting a whole space' },
    { w: 7, name: 'Spork', r: 'rare', n: 2, desc: 'A spork written as a Python script inside Rhino. Its length, bowl and tines are numbers in the code, so changing the design means changing a value, not redrawing.', line: 'A spork written as a Python script in Rhino, so its shape is tuned with numbers.', learned: 'Scripting geometry' },
    { w: 8, name: 'Practicality packaging', r: 'epic', n: 10, desc: 'Packaging for the spork, under a brand I made for it. The lid slides open over a foam insert cut to hold the spork. Open it and the lid slides here too.', line: 'Packaging for the spork: the lid slides open over a foam insert, under its own brand.', learned: 'Packaging and branding' },
    { w: 9, name: 'Stepped pyramid', r: 'epic', n: 4, desc: 'A stepped pyramid generated in Grasshopper. Every layer is worked out from a few numbers, so changing one rebuilds the whole thing. It is where I started thinking in systems instead of shapes.', line: 'A pyramid generated in Grasshopper. Change one number and every layer rebuilds.', learned: 'Parametric design' },
    { w: 10, name: 'Executive desk', r: 'legendary', n: 5, scene: 1, desc: 'The final project: a wooden executive desk and chair, modelled in full and rendered on their own and in an office. Everything from the ten weeks went into it.', line: 'The final project: a wooden desk and chair, rendered in an office and on their own.', learned: 'Everything, in one finished piece' },
  ];
  const KS = [5, 6, 7, 8, 9, 10];   // my own studio renders, shown after the originals
ITEMS.forEach(o => { o.pics = Array.from({ length: o.n }, (_, i) => `${I}a${o.w}-${i + 1}.jpg`).concat(KS.includes(o.w) ? [`${I}ks-a${o.w}.jpg`] : []); o.model = o.glb === 0 ? null : `${M}a${o.w}.glb`; });
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  host.innerHTML = ITEMS.map((o, i) => `<button class="slot" data-i="${i}" data-r="${o.r}" style="--rc:${R[o.r][1]}" aria-label="${esc(o.name)}, ${R[o.r][0].toLowerCase()}, week ${o.w}. Inspect it.">
    <img src="${I}icon-${o.w}.jpg" alt="" loading="lazy" /><span class="wk">W${o.w}</span><span class="gem" aria-hidden="true"></span></button>`).join('');


  // the quest log: the whole list, written out, under the bag
  const log = document.getElementById('questLog');
  if (log) log.innerHTML = ITEMS.map((o, i) => `<li style="--rc:${R[o.r][1]}"><button type="button" data-i="${i}"><img src="${I}icon-${o.w}.jpg" alt="" loading="lazy" /><span class="q"><span class="rar">Week ${o.w} · ${R[o.r][0]}</span><b>${esc(o.name)}</b><span class="d">${esc(o.desc)}</span><span class="un">Unlocked: ${esc(o.learned)}</span></span></button></li>`).join('');
  // the tooltip
  const tip = document.createElement('div'); tip.className = 'loot'; tip.setAttribute('aria-hidden', 'true'); document.body.appendChild(tip);
  let hovered = -1;
  host.addEventListener('pointermove', e => {
    const s = e.target.closest('.slot'); if (!s || e.pointerType !== 'mouse') { tip.classList.remove('on'); return; }
    const i = +s.dataset.i, o = ITEMS[i];
    if (i !== hovered) { hovered = i; tip.style.setProperty('--rc', R[o.r][1]);
      tip.innerHTML = `<b>${esc(o.name)}</b><span class="rar">${R[o.r][0]} item, week ${o.w} of 10</span><span class="ln">${esc(o.line)}</span><span class="use">Click to inspect</span>`; }
    const x = Math.min(e.clientX + 18, innerWidth - 300), y = Math.min(e.clientY + 18, innerHeight - tip.offsetHeight - 12);
    tip.style.transform = `translate(${x}px, ${y}px)`; tip.classList.add('on');
  });
  host.addEventListener('pointerleave', () => { tip.classList.remove('on'); hovered = -1; });

  // inspect
  const box = document.createElement('div'); box.className = 'insp'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-labelledby', 'inspName');
  box.innerHTML = `<div class="inv-stage"><span class="inv-label">Inspecting <b id="inspRar"></b></span><span class="inv-hint" id="inspHint">Drag to turn it</span><div id="inspView"></div>
    <div class="inv-modes" role="group" aria-label="View"><button id="m3d" aria-pressed="true">Turn it over</button><button id="mPics" aria-pressed="false">Renders</button></div>
    <div class="inv-thumbs" id="inspThumbs"></div></div>
    <div class="inv-card"><span class="rar" id="inspRar2"></span><h3 id="inspName"></h3><p id="inspLine"></p>
    <div class="inv-stats"><div class="inv-stat"><span>Unlocked</span><div id="inspLearn"></div></div><div class="inv-stat"><span>Made in</span><div>Rhino 8 and KeyShot</div></div><div class="inv-stat"><span>Found in</span><div>IDUS 231, SCAD, week <b id="inspWk"></b> of 10</div></div></div>
    <div class="inv-acts"><button id="iPrev">Previous</button><button id="iNext">Next</button><button class="x" id="iClose">Back to the bag</button></div></div>`;
  document.body.appendChild(box);
  const $ = id => document.getElementById(id);
  let cur = 0, mode = '3d', pic = 0, opener = null, mvLoaded = false;
  const loadMV = () => { if (mvLoaded) return; mvLoaded = true; const s = document.createElement('script'); s.type = 'module'; s.src = 'https://unpkg.com/@google/model-viewer@3.5.0/dist/model-viewer.min.js'; document.head.appendChild(s); };
  function render() {
    const o = ITEMS[cur], [rn, rc] = R[o.r];
    box.style.setProperty('--rc', rc);
    if (!o.model && mode === '3d') mode = 'pics';
    $('inspRar').textContent = rn.toLowerCase() + ' item'; $('inspRar2').textContent = rn + ' item';
    $('inspName').textContent = o.name; $('inspLine').textContent = o.desc || o.line; $('inspLearn').textContent = o.learned; $('inspWk').textContent = o.w;
    $('m3d').hidden = !o.model; $('m3d').setAttribute('aria-pressed', mode === '3d'); $('mPics').setAttribute('aria-pressed', mode === 'pics');
    $('inspHint').textContent = mode === '3d' ? 'Drag to turn it' : (matchMedia('(pointer: coarse)').matches ? 'Swipe to flip through' : 'Arrow keys flip through');
    $('inspThumbs').hidden = mode === '3d';
    $('inspThumbs').innerHTML = o.pics.map((p, k) => `<button data-k="${k}" aria-current="${k === pic}" aria-label="Render ${k + 1}"><img src="${p}" alt="" loading="lazy" /></button>`).join('');
    $('inspView').innerHTML = mode === '3d'
      ? `<model-viewer src="${o.model}" poster="${I}icon-${o.w}.jpg" camera-controls ${o.w === 8 ? 'autoplay camera-orbit="18deg 58deg auto"' : ''} ${o.w === 6 ? 'camera-orbit="200deg 68deg auto"' : o.w === 3 ? 'camera-orbit="180deg 78deg auto"' : ''} auto-rotate auto-rotate-delay="0" rotation-per-second="28deg" shadow-intensity="1.1" shadow-softness=".9" exposure="1.1" environment-image="neutral" interaction-prompt="none" alt="${esc(o.name)}, a 3D model you can turn"></model-viewer>`
      : `<img class="inv-still" src="${o.pics[pic]}" alt="${esc(o.name)}, render ${pic + 1} of ${o.pics.length}" />`;
  }
  const open = (i, from) => { cur = i; pic = 0; mode = 'pics'; if (ITEMS[i].model && !ITEMS[i].scene) { mode = '3d'; loadMV(); } opener = from || null; render(); box.classList.add('on'); document.documentElement.style.overflow = 'hidden'; document.documentElement.classList.add('insp-open'); tip.classList.remove('on'); $('iClose').focus(); };
  const close = () => { box.classList.remove('on'); $('inspView').innerHTML = ''; document.documentElement.style.overflow = ''; document.documentElement.classList.remove('insp-open'); if (opener) opener.focus(); };
  const step = d => { cur = (cur + d + ITEMS.length) % ITEMS.length; pic = 0; mode = ITEMS[cur].model && !ITEMS[cur].scene ? '3d' : 'pics'; if (mode === '3d') loadMV(); render(); };
  host.addEventListener('click', e => { const s = e.target.closest('.slot'); if (s) open(+s.dataset.i, s); });
  // the featured drop: the legendary pieces take turns on the pedestal
  const drop = document.getElementById('drop3d');
  if (drop) {
    const legs = ITEMS.map((o, i) => i).filter(i => ITEMS[i].r === 'legendary' || ITEMS[i].r === 'epic').filter(i => ITEMS[i].model);
    let d = legs.indexOf(ITEMS.findIndex(o => o.w === 10)); if (d < 0) d = 0;
    const show = () => { const o = ITEMS[legs[d]], [rn, rc] = R[o.r]; drop.style.setProperty('--rc', rc);
      drop.querySelector('.rar').textContent = `${rn} drop · week ${o.w}`; drop.querySelector('h2').textContent = o.name; drop.querySelector('p').textContent = o.line + ' Drag it to turn it.';
      document.getElementById('dropMV').setAttribute('src', o.model); };
    document.getElementById('dropNext').textContent = 'Next rare drop';
    document.getElementById('dropNext').addEventListener('click', () => { d = (d + 1) % legs.length; show(); });
    document.getElementById('dropInspect').addEventListener('click', e => open(legs[d], e.currentTarget));
  }
  // the XP bar fills when it comes into view
  const xp = document.getElementById('xpBar');
  if (xp) new IntersectionObserver((es, ob) => { if (es[0].isIntersecting) { xp.style.width = '100%'; ob.disconnect(); } }).observe(xp);
  // filter the bag and the log by rarity
  const rfil = document.getElementById('rfil');
  if (rfil) rfil.addEventListener('click', e => { const b = e.target.closest('[data-r]'); if (!b) return; const r = b.dataset.r;
    rfil.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
    host.querySelectorAll('.slot').forEach(sl => sl.classList.toggle('dim', !!r && sl.dataset.r !== r));
    if (log) log.querySelectorAll('li').forEach((li, i) => li.classList.toggle('dim', !!r && ITEMS[i].r !== r)); });
  if (log) log.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) open(+b.dataset.i, b); });
  $('m3d').addEventListener('click', () => { mode = '3d'; loadMV(); render(); });
  $('mPics').addEventListener('click', () => { mode = 'pics'; render(); });
  $('inspThumbs').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) { pic = +b.dataset.k; render(); } });
  $('iPrev').addEventListener('click', () => step(-1)); $('iNext').addEventListener('click', () => step(1)); $('iClose').addEventListener('click', close);
  addEventListener('keydown', e => {
    if (!box.classList.contains('on')) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowRight') { if (mode === 'pics' && pic < ITEMS[cur].pics.length - 1) { pic++; render(); } else step(1); }
    else if (e.key === 'ArrowLeft') { if (mode === 'pics' && pic > 0) { pic--; render(); } else step(-1); }
  });
  // on a phone: swipe across the pictures to flip through them, the way the arrow keys do
  let sx = null, sy = 0;
  $('inspView').addEventListener('touchstart', e => { if (mode !== 'pics') return; sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  $('inspView').addEventListener('touchend', e => {
    if (sx === null) return; const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; sx = null;
    if (Math.abs(dx) < 45 || Math.abs(dy) > Math.abs(dx)) return;
    if (dx < 0) { if (pic < ITEMS[cur].pics.length - 1) { pic++; render(); } else step(1); } else { if (pic > 0) { pic--; render(); } else step(-1); }
  }, { passive: true });
  // the count in the bag's top bar
  const c = document.getElementById('bagCount'); if (c) c.textContent = `${ITEMS.length} / ${ITEMS.length}`;
})();
