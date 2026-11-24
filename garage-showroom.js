/* The workshop showroom: the best part of each real build, running on the shop monitor.
   Ishan's island you drive around, and Mudit's products you turn and take apart. Ported from portfolios.html. */
(() => {
/* ── Ishan: a small Mossreach you can drive around. Each place sends you to his real site. ── */
{
  const box = document.getElementById('pIshan'), cv = document.getElementById('driveCv'), ctx = cv.getContext('2d');
  const stop = document.getElementById('driveStop'), sName = document.getElementById('stopName'), sWhat = document.getElementById('stopWhat');
  const MW = 1090, MH = 720;   // the map's own size; everything below is in map pixels
  const PLACES = [
    ['Character Design', 'The Atelier. 23 pieces.', 310, 360], ['Game Design', 'The Inferno. 3 regions.', 488, 262],
    ['Animation', 'The Drive-in. 6 pieces.', 633, 297], ['Creature Design', 'Wildwood. 14 pieces.', 710, 400],
    ['Sketchbook', 'Draft Hills. 16 pieces.', 419, 490], ['Environment Design', 'The Vale. 8 pieces.', 615, 514],
    ['Class Work', 'Academy Isle. 7 projects.', 965, 227], ['About Me', 'Hometown. His bio and skills.', 85, 277], ['Contact', 'Lighthouse Point. Say hello.', 920, 580],
  ];
  const map = new Image(); map.src = (window.gimg || (s => s))('images/clients/ishan-island.png');
  const probe = document.createElement('canvas'); probe.width = MW; probe.height = MH; const pc = probe.getContext('2d', { willReadFrequently: true });
  let land = null;
  map.onload = () => { pc.drawImage(map, 0, 0); land = pc.getImageData(0, 0, MW, MH).data; draw(); };
  const onLand = (x, y) => { if (!land) return true; const i = (Math.round(y) * MW + Math.round(x)) * 4; return land[i] > 150; };   // the island is cream; the sea is blue
  const car = { x: 540, y: 400, a: -.4, v: 0 }, keys = {}, wake = [];
  let target = null, raf = 0, near = -1, last = 0, k = 1;
  function size() { const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d); k = cv.width / MW; draw(); }
  new ResizeObserver(size).observe(cv);
  function drawCar() {
    ctx.save(); ctx.translate(car.x, car.y); ctx.rotate(car.a);
    ctx.fillStyle = 'rgba(27,32,71,.25)'; ctx.beginPath(); ctx.ellipse(2, 4, 21, 13, 0, 0, 6.283); ctx.fill();
    ctx.fillStyle = '#1b2047'; [[-11, -12], [7, -12], [-11, 9], [7, 9]].forEach(([x, y]) => ctx.fillRect(x, y, 8, 4));
    ctx.fillStyle = '#e8571b'; ctx.strokeStyle = '#1b2047'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(-17, -10, 34, 20, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1b2047'; ctx.beginPath(); ctx.roundRect(-4, -7, 11, 14, 3); ctx.fill();
    ctx.fillStyle = '#ffe9b0'; ctx.fillRect(14, -8, 3, 4); ctx.fillRect(14, 4, 3, 4);
    ctx.restore();
  }
  function draw() {
    if (!cv.width) return;
    ctx.setTransform(k, 0, 0, k, 0, 0);
    if (map.complete && map.naturalWidth) ctx.drawImage(map, 0, 0, MW, MH); else { ctx.fillStyle = '#2d47a3'; ctx.fillRect(0, 0, MW, MH); }
    wake.forEach(w => { ctx.strokeStyle = `rgba(236,228,207,${w.l * .6})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(w.x, w.y, w.r, w.r * .55, 0, 0, 6.283); ctx.stroke(); });
    if (target) { ctx.strokeStyle = '#e8571b'; ctx.lineWidth = 3; ctx.setLineDash([6, 6]); ctx.beginPath(); ctx.arc(target.x, target.y, 14, 0, 6.283); ctx.stroke(); ctx.setLineDash([]); }
    if (near >= 0) { const [, , x, y] = PLACES[near]; ctx.strokeStyle = '#e8571b'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y, 30 + Math.sin(performance.now() / 200) * 3, 0, 6.283); ctx.stroke(); }
    drawCar();
  }
  function frame(now) {
    raf = 0; const dt = Math.min(.05, last ? (now - last) / 1000 : .016); last = now;
    let thr = (keys.ArrowUp || keys.w ? 1 : 0) - (keys.ArrowDown || keys.s ? .6 : 0), str = (keys.ArrowRight || keys.d ? 1 : 0) - (keys.ArrowLeft || keys.a ? 1 : 0);
    if (target) {
      const dx = target.x - car.x, dy = target.y - car.y, dist = Math.hypot(dx, dy);
      if (dist < 12) { target = null; car.v *= .2; }
      else { let da = Math.atan2(dy, dx) - car.a; da = Math.atan2(Math.sin(da), Math.cos(da)); str = Math.max(-1, Math.min(1, da * 2.5)); thr = dist < 60 ? .5 : 1; }
    }
    const water = !onLand(car.x, car.y), top = water ? 110 : 230;
    car.v += (thr * top - car.v) * Math.min(1, dt * (thr ? 2.4 : 3.5));
    car.a += str * dt * 3 * Math.min(1, Math.abs(car.v) / 60) * Math.sign(car.v || 1);
    car.x = Math.max(18, Math.min(MW - 18, car.x + Math.cos(car.a) * car.v * dt));
    car.y = Math.max(18, Math.min(MH - 18, car.y + Math.sin(car.a) * car.v * dt));
    if (water && Math.abs(car.v) > 30 && Math.random() < .5) wake.push({ x: car.x - Math.cos(car.a) * 16, y: car.y - Math.sin(car.a) * 16, r: 4, l: 1 });
    for (let i = wake.length - 1; i >= 0; i--) { const w = wake[i]; w.r += dt * 26; w.l -= dt * 1.4; if (w.l <= 0) wake.splice(i, 1); }
    // pulling up at a place shows what's there
    let n = -1; PLACES.forEach(([, , x, y], i) => { if (Math.hypot(car.x - x, car.y - y) < 34) n = i; });
    if (n !== near) { near = n; if (n >= 0) { sName.textContent = PLACES[n][0]; sWhat.textContent = PLACES[n][1]; stop.hidden = false; } else stop.hidden = true; }
    draw();
    if (Math.abs(car.v) > 2 || thr || target || wake.length || near >= 0) raf = requestAnimationFrame(frame); else last = 0;
  }
  const go = () => { box.classList.add('moved'); if (!raf) raf = requestAnimationFrame(frame); };
  const DRIVE = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd'];
  box.addEventListener('keydown', e => {
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (DRIVE.includes(key)) { keys[key] = true; target = null; e.preventDefault(); go(); }
  });
  box.addEventListener('keyup', e => { const key = e.key.length === 1 ? e.key.toLowerCase() : e.key; keys[key] = false; });
  box.addEventListener('blur', () => DRIVE.forEach(d => { keys[d] = false; }));
  cv.addEventListener('pointerdown', e => {
    const r = cv.getBoundingClientRect(); target = { x: (e.clientX - r.left) / r.width * MW, y: (e.clientY - r.top) / r.height * MH };
    box.focus({ preventScroll: true }); go();
  });
}

})();
(() => {
const view = document.getElementById('pMudit'); if (view) {
  let started = false;
  const go = async () => {
    if (started) return; started = true;
    if (!customElements.get('model-viewer')) await import('https://unpkg.com/@google/model-viewer@3.5.0/dist/model-viewer.min.js');
    const THREE = await import('https://unpkg.com/three@0.164.1/build/three.module.js');
    const STYLE = { 'aerion-one': 'tower', 'watch-table': 'layers', 'stove-concept-2': 'layers', cochlear: 'layers' }; let current = 'aerion-one';
    const load = document.getElementById('mvLoad'), apartBtn = document.getElementById('mvApart');
    const mv = document.createElement('model-viewer');
    Object.entries({ 'camera-controls': '', 'auto-rotate': '', 'auto-rotate-delay': '1200', 'rotation-per-second': '24deg', 'interaction-prompt': 'none', 'shadow-intensity': '1.1', 'shadow-softness': '.9',
      exposure: '1.05', 'environment-image': 'neutral', 'camera-orbit': '35deg 72deg auto', 'disable-zoom': '', 'touch-action': 'pan-y', alt: "One of Mudit's products, a 3D model you can turn" }).forEach(([k, v]) => mv.setAttribute(k, v));
    mv.className = 'mvm'; view.prepend(mv);
    // the parts: found once the model loads, each with the way it travels when the product comes apart
    let parts = [], apart = 0, want = 0, raf = 0;
    const sceneOf = () => { const k = Object.getOwnPropertySymbols(mv).find(x => x.description === 'scene'); return k ? mv[k] : null; };
    // his own take-apart planner, from his site's viewer: a tower stacks its modules up and slides what's inside
    // toward you; layered products lift apart in levels. Small parts ride with the part they belong to.
  function planExplode(meshes, box, style) {
    const size = box.getSize(new THREE.Vector3()), C = box.getCenter(new THREE.Vector3());
    const R = size.length() / 2, H = Math.max(size.y, 1e-6);
    const vol = b => { const s = b.getSize(new THREE.Vector3()); return Math.max(s.x, 1e-6) * Math.max(s.y, 1e-6) * Math.max(s.z, 1e-6); };
    const total = vol(box);
    const info = meshes.map(m => {
      const b = new THREE.Box3().setFromObject(m);
      return { m, b, c: b.getCenter(new THREE.Vector3()), s: b.getSize(new THREE.Vector3()), v: vol(b), home: m.position.clone(), off: new THREE.Vector3() };
    });
    const flat = size.y < .35 * Math.max(size.x, size.z);
    style = style || (flat ? 'layers' : 'tower');

    /* main parts vs small ones, and which main part each small one rides with */
    const byVol = [...info].sort((a, b) => b.v - a.v);
    const bigCut = Math.min(total * .01, byVol[Math.min(5, byVol.length - 1)].v);
    info.forEach(p => { p.big = p.v >= bigCut; });
    const big = info.filter(p => p.big), small = info.filter(p => !p.big);
    const hostOf = p => {
      let host = null, bestV = 0;
      big.forEach(q => {
        const i = q.b.clone().expandByScalar(R * .01).intersect(p.b);
        const v = i.isEmpty() ? 0 : vol(i);
        if (v > bestV) { bestV = v; host = q; }
      });
      return host || big.reduce((a, q) => (q.c.distanceTo(p.c) < a.c.distanceTo(p.c) ? q : a), big[0]);
    };
    const ride = () => small.forEach(p => { p.host = hostOf(p); p.off.copy(p.host.off); });

    /* stack groups one after another along an axis, each clear of the last, centred */
    const stack = (groups, axis, gap) => {
      let reach = -Infinity, sh = 0;
      groups.forEach(g => {
        sh = Math.max(sh, reach + gap - g.b.min[axis]);
        g.sh = sh; reach = Math.max(reach, g.b.max[axis] + sh);
      });
      const mid = groups.length ? (groups[0].sh + groups[groups.length - 1].sh) / 2 : 0;
      groups.forEach(g => { g.sh -= mid; });
    };
    const group = (list, axis, bin) => {
      const m = new Map();
      list.forEach(p => {
        const k = Math.round(p.c[axis] / bin);
        if (!m.has(k)) m.set(k, { k, b: new THREE.Box3(), list: [] });
        const g = m.get(k); g.b.union(p.b); g.list.push(p);
      });
      return [...m.values()].sort((a, b) => a.k - b.k);
    };

    if (style === 'layers') {
      const levels = group(info, 'y', H / 12);
      stack(levels, 'y', Math.max(H * .7, R * .2));
      levels.forEach(L => L.list.forEach(p => p.off.set(0, L.sh, 0)));
      big.forEach(p => { p.guide = true; });
    } else if (style === 'tiers') {
      const levels = group(big, 'y', H / 8);
      stack(levels, 'y', H * .14);
      levels.forEach(L => L.list.forEach(p => {
        const out = new THREE.Vector3(p.c.x - C.x, 0, p.c.z - C.z);
        p.off.set(0, L.sh, 0).addScaledVector(out, .45);       /* rings open outward */
      }));
      ride();
      levels.forEach(L => { L.list[0].guide = true; });
    } else if (style === 'column' || style === 'slide') {
      const axis = style === 'column' ? 'y' : (size.x >= size.z ? 'x' : 'z');
      const order = [...big].sort((a, b) => a.b.min[axis] - b.b.min[axis] || a.c[axis] - b.c[axis]);
      const groups = order.map(p => ({ b: p.b, list: [p] }));
      stack(groups, axis, size[axis] * .26);
      groups.forEach(g => { g.list[0].off[axis] = g.sh; g.list[0].guide = true; });
      ride();
    } else {                                                    /* tower */
      const holds = (a, b) => a.b.clone().expandByVector(a.s.clone().multiplyScalar(.03).addScalar(1e-6)).containsBox(b.b);
      big.forEach(p => {
        let best = null;
        big.forEach(q => { if (q !== p && q.v > p.v * 1.05 && holds(q, p) && (!best || q.v < best.v)) best = q; });
        p.parent = best;
      });
      const top = big.filter(p => !p.parent).sort((a, b) => a.c.y - b.c.y || a.b.min.y - b.b.min.y);
      const groups = top.map(p => ({ b: p.b, list: [p] }));
      stack(groups, 'y', H * .1);
      groups.forEach(g => { g.list[0].off.set(0, g.sh, 0); g.list[0].guide = true; });
      /* what sits inside a module slides out toward the viewer, deeper parts further */
      const depth = p => p.parent ? 1 + depth(p.parent) : 0;
      const nested = big.filter(p => p.parent).sort((a, b) => depth(a) - depth(b) || a.c.y - b.c.y);
      const lanes = new Map();
      nested.forEach(p => {
        const host = p.parent;
        const lane = lanes.get(host) || []; lanes.set(host, lane);
        let dz = host.b.max.z - p.b.min.z + H * .06;
        const at = () => p.b.clone().translate(host.off.clone().add(new THREE.Vector3(0, 0, dz)));
        for (let n = 0; n < 12 && lane.some(o => o.intersectsBox(at())); n++) dz += p.s.z + H * .04;
        p.off.copy(host.off).add(new THREE.Vector3(0, 0, dz));
        lane.push(at()); p.guide = true;
      });
      ride();
    }

    /* the travel above is in world space; a part moves in its parent's */
    info.forEach(p => {
      p.dir = p.off.clone(); p.dirW = p.off.clone();
      const inv = new THREE.Matrix4().copy(p.m.parent.matrixWorld).invert();
      p.dir.applyMatrix3(new THREE.Matrix3().setFromMatrix4(inv));
    });
    return info;
  }
    let spread = 1;
    const findParts = () => {
      parts = []; const sc = sceneOf(); if (!sc || !sc.model) return;
      const meshes = []; sc.model.traverse(o => { if (o.isMesh) meshes.push(o); });
      if (meshes.length < 2) return;
      sc.model.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(sc.model);
      const style = STYLE[current] || '';
      parts = planExplode(meshes, box, style).map(p => ({ m: p.m, home: p.home, dir: p.dir, dirW: p.dirW, b: p.b }));
      // how much bigger the product gets when it's apart, so the camera can step back by exactly that much
      const apartBox = box.clone(); parts.forEach(p => apartBox.union(p.b.clone().translate(p.dirW)));
      const s0 = box.getSize(new THREE.Vector3()).length(), s1 = apartBox.getSize(new THREE.Vector3()).length();
      spread = Math.max(1, s1 / Math.max(s0, 1e-6));
    };
    const step = () => {
      apart += (want - apart) * .1;
      const k = apart * apart * (3 - 2 * apart);
      parts.forEach(p => p.m.position.copy(p.home).addScaledVector(p.dir, k));
      const sc = sceneOf(); if (sc && sc.queueRender) sc.queueRender();
      if (Math.abs(want - apart) > .002) raf = requestAnimationFrame(step); else raf = 0;
    };
    let baseR = 0;
    const setApart = on => { want = on ? 1 : 0; if (baseR) { const o = mv.getCameraOrbit(); mv.cameraOrbit = `${o.theta}rad 72deg ${on ? baseR * spread * 1.05 + 'm' : 'auto'}`; } apartBtn.setAttribute('aria-pressed', on); apartBtn.textContent = on ? 'Put it back together' : 'Take it apart'; if (!raf) raf = requestAnimationFrame(step); };
    mv.addEventListener('load', () => { load.hidden = true; apart = 0; want = 0; findParts(); apartBtn.hidden = parts.length < 2;
      mv.cameraOrbit = '35deg 72deg auto'; mv.jumpCameraToGoal(); requestAnimationFrame(() => { baseR = mv.getCameraOrbit().radius; mv.maxCameraOrbit = `auto auto ${baseR * Math.max(2.5, spread * 1.3)}m`; }); });
    mv.addEventListener('error', () => { load.hidden = false; load.textContent = 'The model could not load. Open his site to see it.'; });
    const show = n => { current = n; load.hidden = false; load.textContent = 'Loading the model…'; setApart(false); mv.setAttribute('src', `images/clients/mudit/${n}.glb?v=2`); };
    view.querySelectorAll('.tabs button').forEach(b => b.addEventListener('click', () => { view.querySelectorAll('.tabs button').forEach(x => x.setAttribute('aria-pressed', x === b)); show(b.dataset.m); }));
    apartBtn.addEventListener('click', () => setApart(want < .5));
    // on a phone, tilting it walks you round the product
    let rest = null, asked = false;
    const tilt = e => { if (e.beta == null || e.gamma == null) return; if (!rest) rest = { b: e.beta, g: e.gamma }; rest.b += (e.beta - rest.b) * .004; rest.g += (e.gamma - rest.g) * .004;
      mv.cameraOrbit = `${35 + Math.max(-40, Math.min(40, (e.gamma - rest.g) * 1.3))}deg ${72 + Math.max(-20, Math.min(20, (e.beta - rest.b) * .8))}deg auto`; };
    view.addEventListener('touchend', () => { if (asked || !matchMedia('(hover: none) and (pointer: coarse)').matches || typeof DeviceOrientationEvent === 'undefined') return; asked = true;
      const on = () => { mv.removeAttribute('auto-rotate'); addEventListener('deviceorientation', tilt); };
      if (typeof DeviceOrientationEvent.requestPermission === 'function') DeviceOrientationEvent.requestPermission().then(r => r === 'granted' && on()).catch(() => {}); else on(); }, { passive: true });
    show('aerion-one');
  };
  window.startMudit = go;
}
})();
