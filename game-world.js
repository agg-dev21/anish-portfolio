// Game design world: walk into Anish's arcade. Each game is a cabinet; walk up and play it.
// WASD / arrows to walk, drag to look, E (or the Play button) at a cabinet. Phones get a joystick.
import * as THREE from './three.module.min.js';
import { loadFont, text3D, measure } from './text3d.js';

export async function startArcade({ canvas, games, onPlay, onNear }) {
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [UI, HAND] = await Promise.all([loadFont('fonts/hand/inter-glyphs.json'), loadFont('fonts/hand/hand-glyphs.json')]);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0b0c1a);
  scene.fog = new THREE.Fog(0x0b0c1a, 14, 38);
  const camera = new THREE.PerspectiveCamera(55, 1, .1, 120);
  scene.add(new THREE.HemisphereLight(0x8c96ff, 0x2a1838, 1.35));
  const moon = new THREE.DirectionalLight(0xb7c4ff, 1.1); moon.position.set(-8, 14, 10); scene.add(moon);

  const M = {};
  const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: o.r ?? .6, metalness: o.m ?? .05, emissive: o.e ?? 0x000000, emissiveIntensity: o.ei ?? 1 });
  const neon = c => M['n' + c] || (M['n' + c] = new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 2.2, roughness: .3 }));
  function glow(color, w, h) { // a soft halo behind neon, faked with a radial gradient plane
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
    const g = x.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(c);
    return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, color, transparent: true, opacity: .45, blending: THREE.AdditiveBlending, depthWrite: false }));
  }
  const txt = (font, s, size, mat, opts = {}) => text3D(font, s, mat, { size, depth: opts.depth ?? size * .25, curve: font === HAND ? 2 : 4, align: opts.align || 'center' });
  const colliders = [];   // circles {x,z,r} and boxes {x0,x1,z0,z1}
  const box = (x0, x1, z0, z1) => colliders.push({ b: [x0, x1, z0, z1] });

  // ---------- outside: a street at night ----------
  const street = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), std(0x15162a, { r: .9 }));
  street.rotation.x = -Math.PI / 2; street.position.set(0, 0, 14); street.receiveShadow = true; scene.add(street);
  for (let i = -3; i <= 3; i++) { const l = new THREE.Mesh(new THREE.PlaneGeometry(.18, 1.6), std(0x3a3b5a)); l.rotation.x = -Math.PI / 2; l.position.set(i * 3.5, .01, 16); scene.add(l); }
  const stars = new THREE.BufferGeometry(), sp = new Float32Array(900);
  for (let i = 0; i < 300; i++) sp.set([(Math.random() - .5) * 120, 12 + Math.random() * 30, -30 + Math.random() * 60], i * 3);
  stars.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  scene.add(new THREE.Points(stars, new THREE.PointsMaterial({ color: 0xaab4ff, size: .12, fog: false })));

  // ---------- the arcade building ----------
  const W = 16, D = 14, H = 4.6, FZ = 3;           // inside spans x -8..8, z -11..3; front wall at z = 3
  const wallMat = std(0x1b1530, { r: .85 }), outMat = std(0x241c3d, { r: .8 });
  const floorC = document.createElement('canvas'); floorC.width = floorC.height = 256; { const x = floorC.getContext('2d'); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.fillStyle = (i + j) % 2 ? '#1c1631' : '#2a2148'; x.fillRect(i * 32, j * 32, 32, 32); } }
  const ft = new THREE.CanvasTexture(floorC); ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.repeat.set(8, 7); ft.colorSpace = THREE.SRGBColorSpace;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshStandardMaterial({ map: ft, roughness: .35, metalness: .2 }));
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, .005, FZ - D / 2); floor.receiveShadow = true; scene.add(floor);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(W, D), std(0x120e22)); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, H, FZ - D / 2); scene.add(ceil);
  const wall = (w, h, x, y, z, ry, m = wallMat) => { const g = new THREE.Mesh(new THREE.BoxGeometry(w, h, .3), m); g.position.set(x, y, z); g.rotation.y = ry; g.receiveShadow = true; g.castShadow = true; scene.add(g); return g; };
  wall(W, H, 0, H / 2, FZ - D, 0); wall(D, H, -W / 2, H / 2, FZ - D / 2, Math.PI / 2); wall(D, H, W / 2, H / 2, FZ - D / 2, Math.PI / 2);
  const doorW = 3;
  wall((W - doorW) / 2, H, -(W + doorW) / 4, H / 2, FZ, 0, outMat); wall((W - doorW) / 2, H, (W + doorW) / 4, H / 2, FZ, 0, outMat);
  wall(doorW, H - 3, 0, 3 + (H - 3) / 2, FZ, 0, outMat);
  box(-W / 2 - 1, -W / 2 + .3, -12, 4); box(W / 2 - .3, W / 2 + 1, -12, 4); box(-W / 2, W / 2, FZ - D - 1, FZ - D + .3);
  box(-W / 2, -doorW / 2, FZ - .2, FZ + .2); box(doorW / 2, W / 2, FZ - .2, FZ + .2);
  // sliding glass doors
  const glassM = new THREE.MeshStandardMaterial({ color: 0x9fb2ff, transparent: true, opacity: .18, roughness: .05, metalness: .6 });
  const doorL = new THREE.Mesh(new THREE.BoxGeometry(doorW / 2, 3, .06), glassM), doorR = doorL.clone();
  doorL.position.set(-doorW / 4, 1.5, FZ); doorR.position.set(doorW / 4, 1.5, FZ); scene.add(doorL, doorR);
  // shop windows on the facade, glowing from inside, with an OPEN sign in one
  [-1, 1].forEach(sd => { const wdw = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 2), new THREE.MeshStandardMaterial({ color: 0x2a1240, emissive: 0x7a2a9a, emissiveIntensity: .9, roughness: .2 })); wdw.position.set(sd * 4.6, 1.7, FZ + .16); scene.add(wdw);
    const fr = new THREE.Mesh(new THREE.BoxGeometry(3.8, 2.2, .08), std(0x120e22)); fr.position.set(sd * 4.6, 1.7, FZ + .12); scene.add(fr); });
  const openT = txt(UI, 'OPEN', .38, neon(0x39ffb6)); openT.position.set(4.6, 1.55, FZ + .2); scene.add(openT);
  const og = glow(0x39ffb6, 2.2, 1.1); og.position.set(4.6, 1.7, FZ + .19); scene.add(og);
  [-7, 7].forEach(x => { const pole = new THREE.Mesh(new THREE.CylinderGeometry(.06, .08, 4.2, 10), std(0x2a2a3a)); pole.position.set(x, 2.1, FZ + 4.5); scene.add(pole);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(.2, 14, 10), neon(0xffe2a8)); lamp.position.set(x, 4.25, FZ + 4.5); scene.add(lamp);
    const pl = new THREE.PointLight(0xffd59a, 22, 12, 1.4); pl.position.set(x, 4, FZ + 4.5); scene.add(pl); colliders.push({ c: [x, FZ + 4.5, .15] }); });
  // the sign
  const sign = new THREE.Group(); sign.position.set(0, H + .9, FZ + .25); scene.add(sign);
  const signBack = new THREE.Mesh(new THREE.BoxGeometry(9.6, 1.9, .2), std(0x120e22)); sign.add(signBack);
  const st = txt(HAND, "Anish's Arcade", 1.05, neon(0xff3df2), { depth: .12 }); st.position.set(0, -.35, .12); sign.add(st);
  const sg = glow(0xff3df2, 12, 3.6); sg.position.z = .11; sign.add(sg);

  const signLight = new THREE.PointLight(0xff3df2, 30, 16, 1.4); signLight.position.set(0, H + .2, FZ + 2); scene.add(signLight);
  // a strip of neon along the roofline
  const strip = new THREE.Mesh(new THREE.BoxGeometry(W + .2, .06, .06), neon(0x3df2ff)); strip.position.set(0, H + .02, FZ + .18); scene.add(strip);

  // ---------- inside: lights, trim, posters ----------
  [[-4, -1.5], [4, -1.5], [-4, -7.5], [4, -7.5], [0, -4.5]].forEach(([x, z], k) => { const l = new THREE.PointLight([0xff3df2, 0x3df2ff, 0x7a5cff, 0x39ffb6, 0xffffff][k], 26, 14, 1.3); l.position.set(x, H - .5, z); scene.add(l); });
  const trimL = new THREE.Mesh(new THREE.BoxGeometry(.05, .05, D), neon(0x3df2ff)); trimL.position.set(-W / 2 + .2, .08, FZ - D / 2); scene.add(trimL);
  const trimR = trimL.clone(); trimR.material = neon(0xff3df2); trimR.position.x = W / 2 - .2; scene.add(trimR);
  const backT = txt(HAND, 'insert coin', .7, neon(0xffd34d), { depth: .1 }); backT.position.set(0, 3.2, FZ - D + .2); scene.add(backT);
  const bg = glow(0xffd34d, 7, 2.2); bg.position.set(0, 3.45, FZ - D + .18); scene.add(bg);
  const key = new THREE.SpotLight(0xffffff, 40, 20, .7, .6, 1.5); key.position.set(0, H - .2, -3); key.target.position.set(0, 0, -5); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); scene.add(key, key.target);

  // ---------- cabinets, one per game ----------
  const loader = new THREE.TextureLoader();
  const colors = [0xff3df2, 0x3df2ff, 0xffd34d, 0x39ffb6, 0x7a5cff];
  const slots = [[-5.2, -4.2, Math.PI / 2], [-5.2, -8, Math.PI / 2], [5.2, -4.2, -Math.PI / 2], [5.2, -8, -Math.PI / 2], [0, -9.6, 0]];
  const cabinets = games.map((g, i) => {
    const [x, z, ry] = slots[i], col = colors[i % colors.length];
    const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = ry; scene.add(c);
    const body = std(0x1a1a2e, { r: .5 }), side = std(col, { e: col, ei: .25, r: .4 });
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.1, 1), body); base.position.y = .55; base.castShadow = true; c.add(base);
    const top = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.25, .75), body); top.position.set(0, 1.72, -.12); top.castShadow = true; c.add(top);
    [-.67, .67].forEach(sx => { const s = new THREE.Mesh(new THREE.BoxGeometry(.05, 2.6, 1.02), side); s.position.set(sx, 1.3, -.02); c.add(s); });
    const panel = new THREE.Mesh(new THREE.BoxGeometry(1.3, .12, .5), std(0x2a2a40)); panel.position.set(0, 1.12, .3); panel.rotation.x = -.35; c.add(panel);
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, .18, 10), std(0x222222)); stick.position.set(-.3, 1.24, .32); c.add(stick);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(.06, 16, 12), neon(0xff3355)); knob.position.set(-.3, 1.34, .32); c.add(knob);
    [0, .16, .32].forEach((bx, k) => { const b = new THREE.Mesh(new THREE.CylinderGeometry(.045, .045, .04, 16), neon(colors[(i + k + 1) % colors.length])); b.position.set(.05 + bx, 1.2, .33); b.rotation.x = -.35; c.add(b); });
    const tex = loader.load(g.cover); tex.colorSpace = THREE.SRGBColorSpace;
    const screenM = new THREE.MeshBasicMaterial({ map: tex, color: 0x777777 });
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.08, .78), screenM); screen.position.set(0, 1.78, .26); screen.rotation.x = -.12; c.add(screen);
    const marquee = new THREE.Mesh(new THREE.BoxGeometry(1.3, .34, .5), std(col, { e: col, ei: .6 })); marquee.position.set(0, 2.55, -.05); c.add(marquee);
    const name = txt(UI, g.name.length > 16 ? g.name.split(' ').slice(0, 2).join(' ') : g.name, .11, std(0x0b0b16), { depth: .02 });
    const nw = name.geometry.userData.width; if (nw > 1.15) name.scale.setScalar(1.15 / nw); name.position.set(0, 2.5, .21); c.add(name);
    const halo = glow(col, 2.4, 1.6); halo.position.set(0, 1.8, .3); halo.material.opacity = .25; c.add(halo);
    const prompt = new THREE.Group(); prompt.position.set(0, 3.15, .2); prompt.visible = false; c.add(prompt);
    const pb = new THREE.Mesh(new THREE.BoxGeometry(1.5, .38, .06), std(0x111122, { e: 0x111122 })); prompt.add(pb);
    const pt = txt(UI, matchMedia('(hover:none)').matches ? 'tap Play' : 'press E to play', .13, neon(0xffffff), { depth: .02 }); pt.position.set(0, -.05, .04); prompt.add(pt);
    const front = new THREE.Vector3(0, 0, 1.25).applyAxisAngle(new THREE.Vector3(0, 1, 0), ry).add(new THREE.Vector3(x, 0, z));
    colliders.push({ c: [x, z, .95] });
    return { g, group: c, screenM, halo, prompt, front, col, ry };
  });

  // a poster of the doodled photo on the back wall
  { const t = loader.load('images/hc/me-game-color.jpg'); t.colorSpace = THREE.SRGBColorSpace;
    const fr = new THREE.Mesh(new THREE.BoxGeometry(1.7, 2.1, .06), std(0x111111)); fr.position.set(-4.6, 2.2, FZ - D + .2); scene.add(fr);
    const ph = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.88), new THREE.MeshBasicMaterial({ map: t, color: 0xcccccc })); ph.position.set(-4.6, 2.2, FZ - D + .24); scene.add(ph);
    const cap = txt(HAND, 'player 1', .26, neon(0xffffff), { depth: .03 }); cap.position.set(-4.6, .95, FZ - D + .25); scene.add(cap); }

  // ---------- the player: headphones and pixel sunglasses, like the photo ----------
  const player = new THREE.Group(); scene.add(player);
  const skin = std(0x9c6b4a, { r: .7 }), shirt = std(0x1c2230), pants = std(0xb59a72), black = std(0x0a0a0a, { r: .3 });
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(.28, .5, 6, 12), shirt); torso.position.y = 1.05; torso.castShadow = true; player.add(torso);
  const head = new THREE.Group(); head.position.y = 1.72; player.add(head);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(.24, 20, 16), skin); skull.castShadow = true; head.add(skull);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(.25, 20, 16, 0, Math.PI * 2, 0, Math.PI * .45), std(0x15100c)); hair.rotation.x = -.25; head.add(hair);
  const band = new THREE.Mesh(new THREE.TorusGeometry(.27, .035, 10, 24, Math.PI), neon(0xf24e1e)); band.position.y = .02; head.add(band);
  [-.27, .27].forEach(x => { const cup = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, .07, 16), std(0xf24e1e, { e: 0xf24e1e, ei: .5 })); cup.rotation.z = Math.PI / 2; cup.position.set(x, 0, 0); head.add(cup); });
  const shades = new THREE.Mesh(new THREE.BoxGeometry(.36, .07, .04), black); shades.position.set(0, .03, .22); head.add(shades);
  [-.09, .09].forEach(x => { const l = new THREE.Mesh(new THREE.BoxGeometry(.13, .09, .04), black); l.position.set(x, .01, .225); head.add(l); });
  const legs = [-.12, .12].map(x => { const l = new THREE.Mesh(new THREE.CapsuleGeometry(.1, .5, 4, 8), pants); l.position.set(x, .4, 0); l.castShadow = true; player.add(l); return l; });
  const arms = [-.38, .38].map(x => { const a = new THREE.Mesh(new THREE.CapsuleGeometry(.075, .45, 4, 8), shirt); a.position.set(x, 1.05, 0); a.castShadow = true; player.add(a); return a; });
  const shadowBlob = new THREE.Mesh(new THREE.CircleGeometry(.45, 24), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .35, depthWrite: false })); shadowBlob.rotation.x = -Math.PI / 2; shadowBlob.position.y = .01; player.add(shadowBlob);
  player.position.set(0, 0, 11); player.rotation.y = Math.PI;

  // ---------- input ----------
  const keys = new Set(); let active = false, yaw = 0, pitch = .32, dragging = null, joy = { x: 0, y: 0 };
  addEventListener('keydown', e => { if (!active) return; const k = e.key.toLowerCase(); if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd', ' '].includes(k)) e.preventDefault(); keys.add(k); if (k === 'e' || k === 'enter') interact(); if (k === 'escape') setActive(false); });
  addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
  canvas.addEventListener('pointerdown', e => { if (!active) return; dragging = { x: e.clientX, y: e.clientY, yaw, pitch }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => { if (!dragging) return; yaw = dragging.yaw - (e.clientX - dragging.x) * .006; pitch = Math.max(.08, Math.min(.9, dragging.pitch + (e.clientY - dragging.y) * .004)); });
  canvas.addEventListener('pointerup', () => dragging = null); canvas.addEventListener('pointercancel', () => dragging = null);
  function setActive(v) { active = v; keys.clear(); }

  let near = -1;
  function interact() { if (near >= 0) onPlay && onPlay(games[near]); }

  // ---------- loop ----------
  function size() { const r = canvas.getBoundingClientRect(); if (!r.width) return; renderer.setSize(r.width, r.height, false); camera.aspect = r.width / r.height; camera.fov = camera.aspect < .9 ? 68 : 55; camera.updateProjectionMatrix(); }
  size(); addEventListener('resize', size);
  const clock = new THREE.Clock(); let paused = false, walk = 0, camPos = new THREE.Vector3(0, 3, 16);
  function collide(p) {
    for (const c of colliders) {
      if (c.c) { const dx = p.x - c.c[0], dz = p.z - c.c[1], d = Math.hypot(dx, dz), r = c.c[2] + .3; if (d < r && d > 1e-4) { p.x = c.c[0] + dx / d * r; p.z = c.c[1] + dz / d * r; } }
      else { const [x0, x1, z0, z1] = c.b; if (p.x > x0 - .3 && p.x < x1 + .3 && p.z > z0 - .3 && p.z < z1 + .3) {
        const pen = [p.x - (x0 - .3), (x1 + .3) - p.x, p.z - (z0 - .3), (z1 + .3) - p.z], m = Math.min(...pen), k = pen.indexOf(m);
        if (k === 0) p.x = x0 - .3; else if (k === 1) p.x = x1 + .3; else if (k === 2) p.z = z0 - .3; else p.z = z1 + .3; } }
    }
    p.x = Math.max(-14, Math.min(14, p.x)); p.z = Math.max(-10.5, Math.min(18, p.z));
  }
  function frame() {
    requestAnimationFrame(frame);
    if (paused) { clock.getDelta(); return; }
    const dt = Math.min(.05, clock.getDelta()), t = clock.elapsedTime;
    // movement relative to where the camera looks
    let ix = 0, iz = 0;
    if (active) { if (keys.has('w') || keys.has('arrowup')) iz -= 1; if (keys.has('s') || keys.has('arrowdown')) iz += 1; if (keys.has('a') || keys.has('arrowleft')) ix -= 1; if (keys.has('d') || keys.has('arrowright')) ix += 1; ix += joy.x; iz += joy.y; }
    const len = Math.hypot(ix, iz);
    if (len > .05) {
      const nx = ix / Math.max(1, len), nz = iz / Math.max(1, len), fwd = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw)), right = new THREE.Vector3(-fwd.z, 0, fwd.x);
      const dir = right.multiplyScalar(nx).add(fwd.multiplyScalar(-nz)); const speed = keys.has('shift') ? 6 : 3.8;
      player.position.addScaledVector(dir, speed * dt); collide(player.position);
      const want = Math.atan2(dir.x, dir.z); let d = want - player.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); player.rotation.y += d * Math.min(1, dt * 12);
      walk += dt * 9;
    } else walk *= .85;
    const sw = Math.sin(walk) * Math.min(1, len) ;
    legs[0].rotation.x = sw * .6; legs[1].rotation.x = -sw * .6; arms[0].rotation.x = -sw * .5; arms[1].rotation.x = sw * .5;
    torso.position.y = 1.05 + Math.abs(Math.sin(walk)) * .04; head.position.y = 1.72 + Math.abs(Math.sin(walk)) * .04 + Math.sin(t * 2) * .01;
    // doors slide open as you come close
    const dDoor = Math.hypot(player.position.x, player.position.z - FZ), openK = Math.max(0, Math.min(1, (4 - dDoor) / 2));
    doorL.position.x = -doorW / 4 - openK * doorW / 2.1; doorR.position.x = doorW / 4 + openK * doorW / 2.1;
    // which cabinet are you at?
    let best = -1, bd = 1.5;
    cabinets.forEach((c, i) => { const d = Math.hypot(player.position.x - c.front.x, player.position.z - c.front.z); if (d < bd) { bd = d; best = i; } });
    if (best !== near) { near = best; onNear && onNear(near >= 0 ? games[near] : null); }
    if (near >= 0 && !dragging) { let d = cabinets[near].ry - yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); yaw += d * Math.min(1, dt * 3); pitch += (.28 - pitch) * Math.min(1, dt * 3); }
    cabinets.forEach((c, i) => { const on = i === near; c.prompt.visible = on; c.prompt.position.y = 3.15 + Math.sin(t * 3) * .05;
      c.screenM.color.setScalar(on ? 1 : .55 + Math.sin(t * 2 + i) * .05); c.halo.material.opacity = on ? .55 : .22 + Math.sin(t * 3 + i) * .04; });
    // neon flicker, just a little
    if (!RM) { const f = Math.random() < .015 ? .35 : 1; st.material.emissiveIntensity = 2.2 * f; signLight.intensity = 30 * f; }
    // third-person camera
    const inside = player.position.z < FZ - .5, dist = inside ? 4.4 : 6.5;
    const cp = new THREE.Vector3(Math.sin(yaw) * Math.cos(pitch) * dist, 1.4 + Math.sin(pitch) * dist, Math.cos(yaw) * Math.cos(pitch) * dist).add(player.position);
    if (inside) { cp.x = Math.max(-W / 2 + .5, Math.min(W / 2 - .5, cp.x)); cp.z = Math.max(FZ - D + .5, Math.min(FZ - .3, cp.z)); cp.y = Math.min(H - .3, cp.y); }
    camPos.lerp(cp, RM ? 1 : .12); camera.position.copy(camPos); camera.lookAt(player.position.x, 1.5, player.position.z);
    renderer.render(scene, camera);
  }
  requestAnimationFrame(frame);
  return { setActive, setPaused: v => { paused = v; }, setJoy: (x, y) => { joy.x = x; joy.y = y; }, interact, relayout: size,
    place: (x, z, y) => { player.position.set(x, 0, z); if (y !== undefined) yaw = y; camPos.set(x + Math.sin(yaw) * 4, 3, z + Math.cos(yaw) * 4); } };
}
