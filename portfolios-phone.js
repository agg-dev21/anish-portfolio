/* The Portfolios page, on a phone. The desktop demos lean on a mouse; here each one gets a gesture a phone is good at:
   strum a wire with your thumb, shake to rattle it, hold and draw vines, tilt the phone to walk around a building.
   Nothing here runs on a computer. */
(() => {
  if (!matchMedia('(max-width: 760px)').matches || !window.PX) return;
  const PX = window.PX, buzz = ms => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} };
  const say = (sel, text) => { const p = document.querySelector(sel); if (p) p.textContent = text; };

  // words for thumbs, not mice
  say('#clay .why', 'She throws pots, so her site opens on the wheel. Drag your finger sideways across the clay to pull it into a shape. Every visitor leaves with a different pot.');
  say('#sound .why', 'He makes things you hear, so his name is strung on a wire. Tap it to pluck it, slide your thumb along it to strum, or shake your phone. Turn your sound on.');
  say('#plant .why', 'She draws plants, so her page is a drawing that keeps going. Press and hold the sheet, then draw. Vines follow your finger, leafing and flowering as they go.');
  say('#mudit .why', 'Mudit designs objects, so his portfolio lets you pick them up. Drag to turn a product, tilt your phone to walk round it, then take it apart to see how it goes together.');
  say('#cloth .why', 'She weaves, so her name hangs on a length of her own cloth. Grab it and pull, tap it to flick a ripple through it, or tilt your phone and watch it swing.');
  say('#block .why', 'He thinks in volumes, so his name is built, not printed. Fling it with a finger, or tilt your phone to walk around it.');

  // the motion switch: iPhones ask once, Android just works
  let motionOn = false;
  const listeners = [];
  // listen from the start: on phones that need no permission the tilt just works.
  // Where a permission exists (iPhones, and newer Chrome on Android) it is asked straight from a tap, both at once.
  const asks = () => [window.DeviceOrientationEvent, window.DeviceMotionEvent].filter(E => E && typeof E.requestPermission === 'function');
  const ui = [];
  let got = false;
  const startMotion = () => {
    const a = asks();
    const done = ok => { if (ok) { motionOn = true; ui.forEach(f => f()); } return ok; };
    if (!a.length) return Promise.resolve(done(true));
    return Promise.all(a.map(E => { try { return E.requestPermission().catch(() => 'denied'); } catch (e) { return 'denied'; } })).then(r => done(r.some(x => x === 'granted') || got));
  };
  const seen = () => { if (!got) { got = true; motionOn = true; ui.forEach(f => f()); } };
  setTimeout(() => { listeners.forEach(f => f()); addEventListener('deviceorientation', e => { if (e.gamma != null) seen(); }, { once: false }); }, 0);
  const motionButton = (room, label) => {
    const how = document.querySelector(`#${room} .who`); if (!how) return;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'pp-motion'; b.innerHTML = `<i aria-hidden="true"></i>${label}`;
    b.addEventListener('click', () => { if (motionOn) return; b.classList.add('wait'); startMotion().then(ok => { b.classList.remove('wait'); b.classList.toggle('on', ok); if (!ok) b.lastChild.textContent = ' Allow motion in your browser settings'; }); });
    how.appendChild(b);
    ui.push(() => { b.classList.add('on'); b.lastChild.textContent = ' Motion is on'; });
  };

  // Mira: a little grain under your finger while you pull the clay
  let lastTick = 0;
  PX.onClay = () => { const t = performance.now(); if (t - lastTick > 70) { lastTick = t; buzz(4); } };

  // Theo: slide along the wire to strum it; shake the phone to rattle the whole thing
  if (PX.theo) {
    const st = PX.theo.stage; let down = false, lastX = -1;
    st.addEventListener('pointerdown', e => { down = true; const b = st.getBoundingClientRect(); lastX = (e.clientX - b.left) / b.width; buzz(8); });
    st.addEventListener('pointermove', e => {
      if (!down) return;
      const b = st.getBoundingClientRect(), x = (e.clientX - b.left) / b.width;
      if (Math.abs(x - lastX) > .085) { PX.theo.pluckAt(Math.min(.98, Math.max(.02, x)), (e.clientY - b.top < b.height / 2 ? -1 : 1) * 46); lastX = x; buzz(6); }
    });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => st.addEventListener(t, () => { down = false; }));
    motionButton('sound', ' Shake to strum');
    let lastShake = 0;
    listeners.push(() => addEventListener('devicemotion', e => {
      const a = e.accelerationIncludingGravity || e.acceleration; if (!a) return;
      const m = Math.hypot(a.x || 0, a.y || 0, a.z || 0), now = performance.now();
      const r = st.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
      if (m > 24 && now - lastShake > 380) { lastShake = now; for (let k = 0; k < 4; k++) setTimeout(() => PX.theo.pluckAt(.08 + Math.random() * .84, (Math.random() < .5 ? -1 : 1) * (50 + Math.random() * 40)), k * 70); buzz([10, 40, 10]); }
    }));
  }

  // Priya: hold still for a moment and the sheet is yours; the page stops scrolling and your finger draws
  if (PX.plant) {
    const st = PX.plant.stage; let armed = false, timer = 0, sx = 0, sy = 0;
    const ring = document.createElement('span'); ring.className = 'pp-hold'; st.appendChild(ring);
    const pos = t => { const b = st.getBoundingClientRect(); return [t.clientX - b.left, t.clientY - b.top]; };
    st.addEventListener('touchstart', e => {
      if (e.touches.length > 1) return;
      const t = e.touches[0]; sx = t.clientX; sy = t.clientY; const [x, y] = pos(t);
      ring.style.left = x + 'px'; ring.style.top = y + 'px'; ring.classList.add('go');
      timer = setTimeout(() => { armed = true; ring.classList.remove('go'); st.classList.add('drawing'); buzz(14); PX.plant.at(x, y, true); }, 220);
    }, { passive: true });
    st.addEventListener('touchmove', e => {
      const t = e.touches[0];
      if (!armed) { if (Math.hypot(t.clientX - sx, t.clientY - sy) > 10) { clearTimeout(timer); ring.classList.remove('go'); } return; }
      e.preventDefault(); const [x, y] = pos(t); PX.plant.at(x, y);
    }, { passive: false });
    const end = () => { clearTimeout(timer); ring.classList.remove('go'); armed = false; st.classList.remove('drawing'); PX.plant.lift(); };
    st.addEventListener('touchend', end); st.addEventListener('touchcancel', end);
  }

  // Jonas: tilt the phone and you walk around his name
  if (PX.jonas) {
    motionButton('block', ' Tilt to turn');
    let base = null;
    listeners.push(() => addEventListener('deviceorientation', e => {
      if (e.gamma == null) return;
      const r = PX.jonas.stage.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) { base = null; return; }
      if (!base) base = { g: e.gamma, b: e.beta };
      const gy = Math.max(-60, Math.min(60, e.gamma - base.g)), bx = Math.max(-40, Math.min(40, e.beta - base.b));
      PX.jonas.tilt(-24 + gy * 2.2, -12 - bx * 1.2);
    }));
  }


  // each made-up client becomes a full screen: their own phone site, with its address up top and a hint for the thumb
  const SITES = { clay: ['miraokafor.studio', 'Drag sideways to shape'], sound: ['theomarsh.fm', 'Tap, or slide to strum'], plant: ['priyaraman.art', 'Hold, then draw'], block: ['jonasek.se', 'Fling it, or tilt your phone'], cloth: ['noorhaddad.studio', 'Grab, flick, or tilt your phone'] };
  Object.entries(SITES).filter(([id]) => document.getElementById(id)).forEach(([id, [url, hint]], i, all) => {
    const room = document.getElementById(id);
    room.classList.add('pp-site');
    const who = room.querySelector('.who'), st = room.querySelector('.stage');
    const bar = document.createElement('p'); bar.className = 'pp-url';
    bar.innerHTML = `<span><svg viewBox="0 0 12 14" aria-hidden="true"><rect x="1" y="6" width="10" height="7.5" rx="1.6"/><path d="M3.4 6V4.3a2.6 2.6 0 0 1 5.2 0V6" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>${url}</span><b>${i + 1} / ${all.length}</b>`;
    who.insertBefore(bar, who.firstChild);
    const h = document.createElement('span'); h.className = 'pp-hint'; h.innerHTML = `<i aria-hidden="true"></i>${hint}`; st.appendChild(h);
    const hide = () => { if (id !== 'cloth') h.classList.add('gone'); };   /* Noor's instructions stay on screen */
    st.addEventListener('pointerdown', hide, { once: true }); st.addEventListener('touchstart', hide, { once: true, passive: true });
  });

  // the first touch on Jonas or Theo asks too, so nobody has to find the button
  ['block', 'sound'].forEach(id => { const st = document.querySelector(`#${id} .stage`); if (st) st.addEventListener('touchend', () => { if (!motionOn) startMotion(); }, { once: true }); });

  const css = document.createElement('style');
  css.textContent = `
  .pp-motion { display: inline-flex; align-items: center; gap: 9px; margin-top: 14px; padding: 10px 16px 10px 12px; border-radius: 999px; font: 600 14px/1 Inter, system-ui, sans-serif; color: inherit; background: rgba(127, 127, 127, .14); box-shadow: inset 0 0 0 1px currentColor; pointer-events: auto; }
  .pp-motion i { width: 18px; height: 26px; border-radius: 5px; box-shadow: inset 0 0 0 2px currentColor; position: relative; animation: ppWob 1.6s ease-in-out infinite; }
  .pp-motion i::after { content: ""; position: absolute; left: 50%; bottom: 3px; width: 6px; height: 2px; margin-left: -3px; border-radius: 1px; background: currentColor; }
  .pp-motion.on i { animation: none; } .pp-motion.on { opacity: .7; }
  .pp-motion.wait { opacity: .5; }
  @keyframes ppWob { 0%, 100% { transform: rotate(-14deg); } 50% { transform: rotate(14deg); } }
  #plant .stage.drawing { box-shadow: inset 0 0 0 3px #3f6e3c; }
  .pp-hold { position: absolute; z-index: 6; width: 64px; height: 64px; margin: -32px 0 0 -32px; border-radius: 50%; pointer-events: none; opacity: 0; border: 3px solid #3f6e3c; transform: scale(1.6); }
  .pp-hold.go { animation: ppHold .22s linear forwards; }
  @keyframes ppHold { from { opacity: .2; transform: scale(1.6); } to { opacity: 1; transform: scale(.6); } }
  .stage .tip { display: none !important; }
  html { scroll-snap-type: y proximity; }
  .pp-site { height: 100svh; min-height: 640px; scroll-snap-align: start; scroll-snap-stop: normal; }
  .pp-site .wrap { display: flex !important; flex-direction: column; align-items: stretch !important; height: 100%; padding: 0 !important; max-width: none !important; gap: 0 !important; }
  .pp-site .who { position: relative !important; left: auto !important; top: auto !important; order: 0 !important; z-index: 3; padding: 70px 20px 16px !important; margin: 0 !important; border: 0 !important; max-width: none !important; text-align: left !important; pointer-events: none; display: block !important; }
  .pp-site .who button, .pp-site .who a { pointer-events: auto; }
  .pp-site .who .tag { font-size: 13px; }
  .pp-site .who h2 { font-size: clamp(42px, 13vw, 56px) !important; margin: 6px 0 10px !important; }
  .pp-site .who .why { font-size: 15px !important; line-height: 1.45; max-width: none !important; margin: 0 !important; }
  .pp-site .who .how { margin-top: 12px; }
  .pp-site .stage { flex: 1 1 auto; position: relative; height: auto !important; min-height: 0 !important; border-radius: 0 !important; margin: 0 !important; box-shadow: none !important; }
  .pp-url { display: flex; justify-content: space-between; align-items: center; margin: 0 0 18px; font: 600 12px/1 Inter, system-ui, sans-serif; }
  .pp-url span { display: inline-flex; align-items: center; gap: 7px; padding: 7px 12px; border-radius: 999px; background: color-mix(in srgb, currentColor 12%, transparent); }
  .pp-url svg { width: 10px; height: 12px; fill: currentColor; }
  .pp-url b { font: 700 10px/1 "Silkscreen", monospace; letter-spacing: .06em; opacity: .7; }
  .pp-motion { margin-top: 12px; padding: 8px 14px 8px 10px; font-size: 13px; }
  .pp-hint { position: absolute; z-index: 5; left: 50%; bottom: calc(22px + env(safe-area-inset-bottom)); transform: translateX(-50%); display: inline-flex; align-items: center; gap: 9px; padding: 9px 15px 9px 11px; border-radius: 999px; white-space: nowrap; pointer-events: none;
    font: 600 13px/1 Inter, system-ui, sans-serif; background: rgba(0, 0, 0, .55); color: #fff; -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px); transition: opacity .5s, transform .5s; }
  .pp-hint i { width: 16px; height: 16px; border-radius: 50%; background: #fff; box-shadow: 0 0 0 4px rgba(255, 255, 255, .25); animation: ppTap 1.6s ease-in-out infinite; }
  @keyframes ppTap { 0%, 100% { transform: translateX(-4px) scale(.9); } 50% { transform: translateX(4px) scale(1); } }
  .pp-hint.gone { opacity: 0; transform: translate(-50%, 10px); }
  /* each site keeps its own colours, edge to edge */
  #sound.pp-site { --rbg: #111; --rink: #eeff4f; }
  #sound.pp-site .stage { border-top: 1px solid rgba(238, 255, 79, .2); }
  #plant.pp-site { --rbg: #f6f8f1; }
  #plant.pp-site .sheet { display: none; }
  #plant.pp-site .stage { border-top: 1px dashed rgba(31, 58, 38, .25); }
  #block.pp-site .who { text-align: center !important; }
  #block.pp-site .pp-url { justify-content: center; gap: 12px; }
  #clay.pp-site .glaze { display: none; }

  @media (prefers-reduced-motion: reduce) { .pp-motion i { animation: none; } }`;
  document.head.appendChild(css);
})();
