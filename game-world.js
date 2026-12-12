// Game design world: a first-person walk into Anish's Arcade.
// Desktop: click to look (pointer lock), WASD / arrows to walk, Shift to run, E at a cabinet, Esc to leave.
// Phones: joystick to walk, drag anywhere else to look, Play button at a cabinet.
import * as THREE from './three.module.min.js';
import { loadFont, text3D } from './text3d.js';
import { EffectComposer } from './vendor/postprocessing/EffectComposer.js';
import { RenderPass } from './vendor/postprocessing/RenderPass.js';
import { UnrealBloomPass } from './vendor/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from './vendor/postprocessing/ShaderPass.js';
import { OutputPass } from './vendor/postprocessing/OutputPass.js';
import { Reflector } from './vendor/objects/Reflector.js';
import { RoomEnvironment } from './vendor/environments/RoomEnvironment.js';

export async function startArcade({ canvas, games, onPlay, onNear, onExit }) {
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TOUCH = matchMedia('(hover:none)').matches;
  const LOW = TOUCH || (navigator.hardwareConcurrency || 8) <= 4;
  const [UI, HAND] = await Promise.all([loadFont('fonts/hand/inter-glyphs.json'), loadFont('fonts/hand/hand-glyphs.json')]);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, LOW ? 1.25 : 1.6));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x070814);
  scene.fog = new THREE.FogExp2(0x0a0b1a, .016);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .22;
  const camera = new THREE.PerspectiveCamera(72, 1, .05, 140);

  // ---------- helpers ----------
  const M = {};
  const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: o.r ?? .6, metalness: o.m ?? .05, emissive: o.e ?? 0x000000, emissiveIntensity: o.ei ?? 1, map: o.map || null, roughnessMap: o.rmap || null, transparent: !!o.op, opacity: o.op ?? 1 });
  const neon = (c, k = 3) => M['n' + c + k] || (M['n' + c + k] = new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: k, roughness: .3, toneMapped: true }));
  const cnv = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const noise = (x, w, h, a) => { const d = x.getImageData(0, 0, w, h), p = d.data; for (let i = 0; i < p.length; i += 4) { const n = (Math.random() - .5) * a; p[i] += n; p[i + 1] += n; p[i + 2] += n; } x.putImageData(d, 0, 0); };
  const txt = (font, s, size, mat, o = {}) => text3D(font, s, mat, { size, depth: o.depth ?? size * .2, curve: font === HAND ? 2 : 4, align: o.align || 'center' });
  const colliders = [];
  const box = (x0, x1, z0, z1) => colliders.push({ b: [x0, x1, z0, z1] });
  const circ = (x, z, r) => colliders.push({ c: [x, z, r] });
  const add = (m, x, y, z, parent = scene) => { m.position.set(x, y, z); parent.add(m); return m; };

  // ---------- one mirror under everything: the floors on top are partly see-through, so the neon reflects ----------
  if (!LOW) {
    const mirror = new Reflector(new THREE.PlaneGeometry(80, 70), { textureWidth: 1024, textureHeight: 1024, color: 0x8a8aa0 });
    mirror.rotation.x = -Math.PI / 2; mirror.position.set(0, -.002, 6); scene.add(mirror);
  }

  // ---------- outside: wet street, city across the road, sky ----------
  const W = 18, D = 16, H = 4.8, FZ = 3;   // inside spans x -9..9, z -13..3; front wall at z = 3
  const asphalt = cnv(512, 512, (x, w, h) => { x.fillStyle = '#16172a'; x.fillRect(0, 0, w, h); noise(x, w, h, 26); for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(0,0,0,${.15 + Math.random() * .2})`; x.beginPath(); x.ellipse(Math.random() * w, Math.random() * h, 20 + Math.random() * 60, 8 + Math.random() * 30, Math.random() * 3, 0, 7); x.fill(); } });
  asphalt.wrapS = asphalt.wrapT = THREE.RepeatWrapping; asphalt.repeat.set(10, 6);
  const street = new THREE.Mesh(new THREE.PlaneGeometry(80, 40), std(0xffffff, { map: asphalt, r: .45, m: .1, op: LOW ? 1 : .8 }));
  street.rotation.x = -Math.PI / 2; add(street, 0, 0, 23);
  const walk = new THREE.Mesh(new THREE.BoxGeometry(80, .14, 6), std(0x2a2a3c, { r: .7 })); add(walk, 0, .07, FZ + 3);
  box(-40, 40, FZ + 6.1, FZ + 6.2); // kerb edge: keeps you on the pavement
  for (let i = -6; i <= 6; i++) { const l = new THREE.Mesh(new THREE.PlaneGeometry(1.8, .16), std(0xd8d2b0, { r: .5, op: .6 })); l.rotation.x = -Math.PI / 2; add(l, i * 4, .01, FZ + 13); }
  const sky = new THREE.Mesh(new THREE.SphereGeometry(110, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: 'varying vec3 p; void main(){ float h = clamp(p.y,0.,1.); vec3 c = mix(vec3(.16,.07,.22), vec3(.02,.025,.06), pow(h,.45)); gl_FragColor = vec4(c,1.); }' }));
  scene.add(sky);
  { const g = new THREE.BufferGeometry(), sp = []; for (let i = 0; i < 500; i++) { const a = Math.random() * 6.28, e = .25 + Math.random() * 1.1; sp.push(Math.cos(a) * Math.cos(e) * 100, Math.sin(e) * 100, Math.sin(a) * Math.cos(e) * 100); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xc8ceff, size: .35, fog: false, sizeAttenuation: true }))); }
  // buildings across the road, with lit windows
  const winTex = cnv(256, 512, (x, w, h) => { x.fillStyle = '#0c0d1c'; x.fillRect(0, 0, w, h); for (let r = 0; r < 24; r++) for (let c = 0; c < 6; c++) { if (Math.random() < .42) { x.fillStyle = ['#ffcf86', '#ffe6b8', '#8fd8ff', '#ff9ad8'][Math.random() * 4 | 0]; x.globalAlpha = .5 + Math.random() * .5; x.fillRect(12 + c * 40, 14 + r * 21, 22, 12); } } x.globalAlpha = 1; });
  for (let i = 0; i < 9; i++) {
    const bw = 6 + Math.random() * 5, bh = 9 + Math.random() * 16, t = winTex.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(bw / 6, bh / 12); t.offset.set(Math.random(), Math.random());
    const m = new THREE.MeshStandardMaterial({ color: 0x0c0d1c, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .9, roughness: .9 });
    add(new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 6), m), -36 + i * 9 + Math.random() * 2, bh / 2, FZ + 28 + Math.random() * 4);
  }

  // ---------- the arcade building ----------
  const wallTex = cnv(512, 512, (x, w, h) => { x.fillStyle = '#1a1530'; x.fillRect(0, 0, w, h); for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? '#1d1834' : '#17132b'; x.fillRect(i * 32, 0, 32, h); } noise(x, w, h, 14); });
  wallTex.wrapS = wallTex.wrapT = THREE.RepeatWrapping; wallTex.repeat.set(4, 1);
  const wallMat = std(0xffffff, { map: wallTex, r: .8 });
  const brick = cnv(512, 512, (x, w, h) => { x.fillStyle = '#120f1e'; x.fillRect(0, 0, w, h); for (let r = 0; r < 16; r++) for (let c = 0; c < 8; c++) { x.fillStyle = `hsl(${255 + Math.random() * 25},${20 + Math.random() * 12}%,${13 + Math.random() * 7}%)`; x.fillRect(c * 64 + (r % 2) * 32 + 2, r * 32 + 2, 60, 28); } noise(x, w, h, 18); });
  brick.wrapS = brick.wrapT = THREE.RepeatWrapping; brick.repeat.set(3, 1.2);
  const outMat = std(0xffffff, { map: brick, r: .9 });
  const tiles = cnv(1024, 1024, (x, w, h) => { const n = 8, s = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { x.fillStyle = (i + j) % 2 ? '#151225' : '#221c3a'; x.fillRect(i * s, j * s, s, s); } x.strokeStyle = '#0a0812'; x.lineWidth = 4; for (let i = 0; i <= n; i++) { x.beginPath(); x.moveTo(i * s, 0); x.lineTo(i * s, h); x.moveTo(0, i * s); x.lineTo(w, i * s); x.stroke(); } noise(x, w, h, 12); });
  tiles.wrapS = tiles.wrapT = THREE.RepeatWrapping; tiles.repeat.set(W / 3, D / 3);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), std(0xffffff, { map: tiles, r: .25, m: .1, op: LOW ? 1 : .74 }));
  floor.rotation.x = -Math.PI / 2; add(floor, 0, .004, FZ - D / 2);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(W, D), std(0x0b0914, { r: 1 })); ceil.rotation.x = Math.PI / 2; add(ceil, 0, H, FZ - D / 2);
  const wall = (w, h, x, y, z, ry, m = wallMat, d = .3) => { const g = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); g.rotation.y = ry; return add(g, x, y, z); };
  wall(W, H, 0, H / 2, FZ - D, 0); wall(D, H, -W / 2, H / 2, FZ - D / 2, Math.PI / 2); wall(D, H, W / 2, H / 2, FZ - D / 2, Math.PI / 2);
  const doorW = 2.6;
  wall((W - doorW) / 2, H + 1.6, -(W + doorW) / 4, (H + 1.6) / 2, FZ, 0, outMat, .4); wall((W - doorW) / 2, H + 1.6, (W + doorW) / 4, (H + 1.6) / 2, FZ, 0, outMat, .4);
  wall(doorW, H + 1.6 - 2.8, 0, 2.8 + (H + 1.6 - 2.8) / 2, FZ, 0, outMat, .4);
  [-1, 1].forEach(sd => { const sk = new THREE.Mesh(new THREE.PlaneGeometry((W - doorW) / 2, H), wallMat); sk.rotation.y = Math.PI; add(sk, sd * (W + doorW) / 4, H / 2, FZ - .21); });
  box(-W / 2 - 1, -W / 2 + .3, -14, 4); box(W / 2 - .3, W / 2 + 1, -14, 4); box(-W / 2, W / 2, FZ - D - 1, FZ - D + .3);
  box(-30, -doorW / 2, FZ - .25, FZ + .25); box(doorW / 2, 30, FZ - .25, FZ + .25);
  // wainscot and a neon line all round the room at hip height
  [[0, FZ - D + .17, W, 0], [-W / 2 + .17, FZ - D / 2, D, Math.PI / 2], [W / 2 - .17, FZ - D / 2, D, Math.PI / 2]].forEach(([x, z, l, ry], k) => {
    const ws = new THREE.Mesh(new THREE.BoxGeometry(l, 1.1, .04), std(0x0e0b18, { r: .4, m: .3 })); ws.rotation.y = ry; add(ws, x, .55, z);
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(.018, .018, l, 8), neon(k === 1 ? 0x3df2ff : k === 2 ? 0xff3df2 : 0x7a5cff, 4)); tube.rotation.z = Math.PI / 2; tube.rotation.y = ry; add(tube, x, 1.12, z);
  });
  // door frame and sliding glass
  const frameM = std(0x2b2a33, { r: .3, m: .8 });
  [[-doorW / 2, 1.4, .08, 2.8], [doorW / 2, 1.4, .08, 2.8], [0, 2.8, doorW + .16, .08]].forEach(([x, y, w, h]) => add(new THREE.Mesh(new THREE.BoxGeometry(w, h, .5), frameM), x, y, FZ));
  const glassM = new THREE.MeshPhysicalMaterial({ color: 0xb8c4ff, transparent: true, opacity: .14, roughness: .02, metalness: .2, reflectivity: .9 });
  const doorL = add(new THREE.Mesh(new THREE.BoxGeometry(doorW / 2, 2.72, .05), glassM), -doorW / 4, 1.38, FZ), doorR = add(doorL.clone(), doorW / 4, 1.38, FZ);
  // shop windows glowing from inside
  [-1, 1].forEach(sd => {
    add(new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.3, .1), frameM), sd * 5.4, 1.75, FZ + .21);
    add(new THREE.Mesh(new THREE.PlaneGeometry(4, 2.1), new THREE.MeshStandardMaterial({ color: 0x1a0c2a, emissive: sd < 0 ? 0x6a2aa8 : 0x2a5ab0, emissiveIntensity: .35, roughness: .05, metalness: .5 })), sd * 5.4, 1.75, FZ + .27);
  });
  const openT = txt(UI, 'OPEN', .4, neon(0x39ffb6, 5)); add(openT, 5.4, 1.55, FZ + .3);
  // awning lamps over the door
  [-1.9, 1.9].forEach(x => { add(new THREE.Mesh(new THREE.CylinderGeometry(.14, .2, .22, 16, 1, true), frameM), x, 3.1, FZ + .45); add(new THREE.Mesh(new THREE.SphereGeometry(.09, 12, 8), neon(0xffe2a8, 6)), x, 3.0, FZ + .45);
    const p = new THREE.PointLight(0xffc98a, 6, 7, 2); add(p, x, 2.9, FZ + .7); });
  // street lamps
  [-8, 8].forEach(x => { add(new THREE.Mesh(new THREE.CylinderGeometry(.06, .09, 4.6, 10), std(0x22222c, { m: .7, r: .4 })), x, 2.3, FZ + 5.4);
    add(new THREE.Mesh(new THREE.BoxGeometry(.9, .08, .3), std(0x22222c, { m: .7, r: .4 })), x + (x < 0 ? .4 : -.4), 4.55, FZ + 5.4);
    add(new THREE.Mesh(new THREE.BoxGeometry(.5, .04, .22), neon(0xffe2a8, 5)), x + (x < 0 ? .6 : -.6), 4.5, FZ + 5.4);
    add(new THREE.PointLight(0xffd59a, 14, 13, 1.6), x + (x < 0 ? .6 : -.6), 4.3, FZ + 5.4); circ(x, FZ + 5.4, .12); });
  // the big sign
  const sign = new THREE.Group(); sign.position.set(0, H + .55, FZ + .3); scene.add(sign);
  add(new THREE.Mesh(new THREE.BoxGeometry(10.4, 1.9, .25), std(0x0d0b16, { r: .5, m: .4 })), 0, 0, 0, sign);
  const signT = txt(HAND, "Anish's Arcade", 1.08, neon(0xff3df2, 6), { depth: .14 }); add(signT, 0, -.38, .14, sign);
  const signLight = new THREE.PointLight(0xff3df2, 26, 15, 1.5); add(signLight, 0, H + .1, FZ + 2.2);
  add(new THREE.Mesh(new THREE.BoxGeometry(W + .4, .05, .05), neon(0x3df2ff, 4)), 0, H + 1.65, FZ + .25);

  // ---------- inside: ceiling lights, light shafts, dust ----------
  const shaftM = new THREE.MeshBasicMaterial({ color: 0x9a7cff, transparent: true, opacity: .022, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
  [[-4.5, -1.5, 0xff3df2], [4.5, -1.5, 0x3df2ff], [-4.5, -8, 0x7a5cff], [4.5, -8, 0x39ffb6], [0, -5, 0xffffff]].forEach(([x, z, c]) => {
    add(new THREE.Mesh(new THREE.BoxGeometry(2.2, .06, .5), neon(c, 1.5)), x, H - .25, z);
    [-1.1, 1.1].forEach(dx => add(new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, .25, 4), std(0x333333)), x + dx, H - .12, z));
    add(new THREE.PointLight(c, 18, 10, 1.4), x, H - .6, z);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(.9, 2.2, H - .3, 20, 1, true), shaftM.clone()); shaft.material.color.set(c); add(shaft, x, (H - .3) / 2, z);
  });
  const dustG = new THREE.BufferGeometry(), dust = new Float32Array((LOW ? 300 : 700) * 3);
  for (let i = 0; i < dust.length; i += 3) { dust[i] = (Math.random() - .5) * W; dust[i + 1] = Math.random() * H; dust[i + 2] = FZ - Math.random() * D; }
  dustG.setAttribute('position', new THREE.BufferAttribute(dust, 3));
  const dustP = new THREE.Points(dustG, new THREE.PointsMaterial({ color: 0xd8ccff, size: .018, transparent: true, opacity: .55, depthWrite: false, blending: THREE.AdditiveBlending })); scene.add(dustP);
  // neon signs on the walls
  const coin = txt(HAND, 'insert coin', .75, neon(0xffd34d, 5), { depth: .08 }); add(coin, 2.6, 3.1, FZ - D + .2);
  const hi = txt(HAND, 'high score: you', .38, neon(0x3df2ff, 4), { depth: .05 }); hi.rotation.y = -Math.PI / 2; add(hi, W / 2 - .2, 3.3, -4.5);
  const play = txt(HAND, 'press start', .38, neon(0xff3df2, 4), { depth: .05 }); play.rotation.y = Math.PI / 2; add(play, -W / 2 + .2, 3.3, -4.5);
  const exitT = txt(UI, 'EXIT', .22, neon(0xff3344, 4), { depth: .03 }); exitT.rotation.y = Math.PI; add(exitT, 0, 3.15, FZ - .25);
  add(new THREE.Mesh(new THREE.BoxGeometry(.7, .34, .06), std(0x0a0a0f)), 0, 3.24, FZ - .2);
  // the doodled photo, framed
  const loader = new THREE.TextureLoader();
  { const t = loader.load('images/hc/me-game-color.jpg'); t.colorSpace = THREE.SRGBColorSpace;
    add(new THREE.Mesh(new THREE.BoxGeometry(1.75, 2.15, .06), std(0x0a0a0a, { r: .3, m: .6 })), -5.4, 2.4, FZ - D + .2);
    add(new THREE.Mesh(new THREE.PlaneGeometry(1.55, 1.95), new THREE.MeshStandardMaterial({ map: t, roughness: .4, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .25 })), -5.4, 2.4, FZ - D + .235);
    const cap = txt(HAND, 'player 1', .26, neon(0xffffff, 3), { depth: .03 }); add(cap, -5.4, 1.08, FZ - D + .24); }

  // ---------- cabinets ----------
  const colors = [0xff3df2, 0x3df2ff, 0xffd34d, 0x39ffb6, 0x7a5cff, 0xff7a3d];
  // the side silhouette of a classic upright, in (depth, height); front is +depth
  const prof = [[-.42, 0], [.4, 0], [.4, .92], [.6, 1.0], [.6, 1.1], [.28, 1.2], [.16, 1.92], [.3, 1.98], [.3, 2.3], [-.42, 2.3]];
  const sideShape = new THREE.Shape(prof.map(([a, b]) => new THREE.Vector2(a, b)));
  const sideGeo = new THREE.ExtrudeGeometry(sideShape, { depth: .05, bevelEnabled: true, bevelSize: .008, bevelThickness: .008, bevelSegments: 2 }); sideGeo.rotateY(-Math.PI / 2);
  const outline = new THREE.CurvePath(); prof.forEach((p, i) => { const q = prof[(i + 1) % prof.length]; outline.add(new THREE.LineCurve3(new THREE.Vector3(0, p[1], p[0]), new THREE.Vector3(0, q[1], q[0]))); });
  const trimGeo = new THREE.TubeGeometry(outline, 120, .011, 6, true);
  const crtVS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }';
  const crtFS = `uniform sampler2D map; uniform float t, on, seed, proc; uniform vec3 tint; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
    void main(){
      vec2 uv = vUv * 2. - 1.; uv *= 1. + dot(uv, uv) * .07; vec2 q = uv * .5 + .5;
      if (q.x < 0. || q.x > 1. || q.y < 0. || q.y > 1.) { gl_FragColor = vec4(0.,0.,0.,1.); return; }
      vec3 c;
      if (proc < .5) { c = texture2D(map, q).rgb; }
      else { // attract mode: a pixel starfield with a pulsing block, for the cabinets without a game yet
        vec2 g = floor(q * vec2(64., 48.)); float s = step(.985, h(g + floor(t * 3. + seed)));
        float blink = step(.5, fract(t * .8 + seed)); vec2 b = abs(q - vec2(.5, .42)) * vec2(1., 1.6);
        c = vec3(s) * .8 + tint * blink * step(max(b.x, b.y), .12) * step(.06, max(b.x, b.y)) + tint * .06; }
      float scan = .8 + .2 * sin(q.y * 520.); float band = smoothstep(.0, .04, abs(fract(q.y + t * .12) - .5) - .45) * .1 + .95;
      float vig = smoothstep(1.35, .4, length(uv));
      c *= scan * band * vig * mix(.55, 1.15, on); c += vec3(h(q * 300. + t)) * .03;
      gl_FragColor = vec4(c * 1.35, 1.);
      #include <colorspace_fragment>
    }`;
  const marqueeTex = (label, col) => cnv(512, 128, (x, w, h) => {
    const c = '#' + new THREE.Color(col).getHexString(), g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#120a20'); g.addColorStop(.5, c); g.addColorStop(1, '#120a20');
    x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(0,0,0,.25)'; for (let i = 0; i < h; i += 4) x.fillRect(0, i, w, 1);
    let fs = 78; x.font = `${fs}px "Anish Hand", sans-serif`; while (x.measureText(label).width > w - 40 && fs > 30) { fs -= 4; x.font = `${fs}px "Anish Hand", sans-serif`; }
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 8; x.strokeStyle = '#0a0614'; x.strokeText(label, w / 2, h / 2 + 4); x.fillStyle = '#fff'; x.fillText(label, w / 2, h / 2 + 4); });
  const bodyM = std(0x111019, { r: .35, m: .2 }), panelM = std(0x1c1b28, { r: .4, m: .4 }), blackM = std(0x050507, { r: .2, m: .1 });
  function cabinet({ x, z, ry, col, label, cover, proc, seed }) {
    const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = ry; scene.add(c);
    const sideM = std(0x15131f, { r: .3, m: .35 });
    [-.6, .65].forEach(sx => add(new THREE.Mesh(sideGeo, sideM), sx, 0, 0, c));
    [-.627, .627].forEach(sx => add(new THREE.Mesh(trimGeo, neon(col, 4)), sx + (sx < 0 ? -.005 : .005), 0, 0, c));
    add(new THREE.Mesh(new THREE.BoxGeometry(1.2, .92, .04), bodyM), 0, .46, .39, c);                  // lower front
    add(new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.3, .04), bodyM), 0, 1.15, -.41, c);                 // back
    add(new THREE.Mesh(new THREE.BoxGeometry(1.2, .04, .74), bodyM), 0, 2.29, -.06, c);                 // roof
    const door = add(new THREE.Mesh(new THREE.BoxGeometry(.5, .34, .02), std(0x2a2836, { r: .3, m: .7 })), 0, .52, .415, c);
    [-.09, .09].forEach(dx => add(new THREE.Mesh(new THREE.BoxGeometry(.05, .1, .01), neon(0xff2a3a, 4)), dx, .58, .43, c));
    const cp = add(new THREE.Mesh(new THREE.BoxGeometry(1.2, .1, .36), panelM), 0, 1.06, .44, c); cp.rotation.x = -.18;
    add(new THREE.Mesh(new THREE.CylinderGeometry(.018, .018, .16, 8), std(0x111111, { m: .8, r: .3 })), -.32, 1.18, .45, c);
    add(new THREE.Mesh(new THREE.SphereGeometry(.05, 16, 12), std(0xe8203a, { r: .15, m: .1 })), -.32, 1.27, .45, c);
    [[0, 0], [.13, .02], [.26, .02], [0, -.11], [.13, -.09], [.26, -.09]].forEach(([bx, bz], k) => { const b = add(new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, .03, 16), neon(colors[(k + 2) % colors.length], 1.6)), .02 + bx, 1.13, .47 - bz, c); b.rotation.x = -.18; });
    // bezel and the CRT
    const bez = add(new THREE.Mesh(new THREE.BoxGeometry(1.2, .82, .02), blackM), 0, 1.56, .22, c); bez.rotation.x = -.165;
    const tex = cover ? loader.load(cover) : null; if (tex) tex.colorSpace = THREE.SRGBColorSpace;
    const screenM = new THREE.ShaderMaterial({ uniforms: { map: { value: tex }, t: { value: 0 }, on: { value: 0 }, seed: { value: seed || 0 }, proc: { value: proc ? 1 : 0 }, tint: { value: new THREE.Color(col) } }, vertexShader: crtVS, fragmentShader: crtFS });
    const scr = add(new THREE.Mesh(new THREE.PlaneGeometry(.92, .68), screenM), 0, 1.56, .235, c); scr.rotation.x = -.165;
    const glass = add(new THREE.Mesh(new THREE.PlaneGeometry(.96, .72), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: .06, roughness: .05, metalness: 0, clearcoat: 1 })), 0, 1.56, .245, c); glass.rotation.x = -.165;
    // marquee, lit from behind
    const mt = marqueeTex(label, col);
    add(new THREE.Mesh(new THREE.PlaneGeometry(1.18, .3), new THREE.MeshStandardMaterial({ map: mt, emissive: 0xffffff, emissiveMap: mt, emissiveIntensity: 1.1, roughness: .3 })), 0, 2.14, .305, c);
    add(new THREE.Mesh(new THREE.BoxGeometry(1.22, .04, .1), bodyM), 0, 1.97, .27, c);
    const light = new THREE.PointLight(col, 2.2, 3.2, 2); add(light, 0, 1.5, .9, c);
    const front = new THREE.Vector3(0, 0, 1.15).applyAxisAngle(new THREE.Vector3(0, 1, 0), ry).add(new THREE.Vector3(x, 0, z));
    const hit = add(new THREE.Mesh(new THREE.BoxGeometry(1.3, 2.3, 1), new THREE.MeshBasicMaterial({ visible: false })), 0, 1.15, 0, c);
    circ(x, z, .72);
    return { group: c, screenM, light, front, hit, col, ry };
  }
  const slots = [[-6.4, -2.6, Math.PI / 2], [-6.4, -5.4, Math.PI / 2], [6.4, -2.6, -Math.PI / 2], [6.4, -5.4, -Math.PI / 2]];
  const cabinets = games.map((g, i) => cabinet({ x: slots[i][0], z: slots[i][1], ry: slots[i][2], col: colors[i % colors.length], label: g.name.length > 18 ? g.name.split(' ').slice(0, 2).join(' ') : g.name, cover: g.cover }));
  cabinets.forEach((c, i) => { c.game = games[i]; c.group.traverse(o => { if (o.isMesh) o.userData.cab = i; }); });
  // more cabinets: the next games, still loading
  const extra = [[-6.4, -8.2, Math.PI / 2, 'coming soon'], [6.4, -8.2, -Math.PI / 2, 'player 2'], [-2.4, -12.1, 0, 'insert coin'], [-1.1, -12.1, 0, 'next level'], [1.1, -12.1, 0, 'loading...'], [2.4, -12.1, 0, 'continue?']];
  extra.forEach(([x, z, ry, l], k) => cabinet({ x, z, ry, col: colors[(k + 4) % colors.length], label: l, proc: true, seed: k * 1.7 }));
  // stools in front of the playable cabinets
  cabinets.forEach(c => { const p = c.front.clone().lerp(new THREE.Vector3(c.group.position.x, 0, c.group.position.z), -.15);
    add(new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, .07, 20), std(0xb0203a, { r: .5 })), p.x + Math.sin(c.ry) * .1, .68, p.z, scene);
    add(new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .65, 8), std(0x777788, { m: .9, r: .25 })), p.x + Math.sin(c.ry) * .1, .33, p.z);
    add(new THREE.Mesh(new THREE.CylinderGeometry(.2, .22, .03, 20), std(0x777788, { m: .9, r: .25 })), p.x + Math.sin(c.ry) * .1, .015, p.z); });
  // a change machine by the door, and a bench
  add(new THREE.Mesh(new THREE.BoxGeometry(.7, 1.7, .5), std(0x2a2f44, { m: .6, r: .35 })), -8.4, .85, .9);
  add(new THREE.Mesh(new THREE.PlaneGeometry(.4, .2), neon(0x39ffb6, 2)), -8.04, 1.3, .9).rotation.y = Math.PI / 2;
  box(-8.8, -8, .6, 1.2);

  // ---------- post: bloom, a little grain, vignette and fringing ----------
  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: LOW ? 0 : 4 }));
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), .42, .4, .92); composer.addPass(bloom);
  const lens = new ShaderPass({ uniforms: { tDiffuse: { value: null }, t: { value: 0 }, amt: { value: .0016 } }, vertexShader: crtVS,
    fragmentShader: `uniform sampler2D tDiffuse; uniform float t, amt; varying vec2 vUv;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main(){ vec2 d = vUv - .5; float r2 = dot(d, d); vec2 o = d * r2 * amt * 20.;
        vec3 c = vec3(texture2D(tDiffuse, vUv + o).r, texture2D(tDiffuse, vUv).g, texture2D(tDiffuse, vUv - o).b);
        c *= 1. - r2 * 1.1; c += (h(vUv * 900. + fract(t)) - .5) * .035; gl_FragColor = vec4(c, 1.); }` });
  composer.addPass(lens);
  composer.addPass(new OutputPass());

  // ---------- HUD: crosshair and the play prompt ----------
  const hud = document.createElement('div'); hud.className = 'fpv';
  hud.innerHTML = '<i class="xh"></i><div class="fp"><kbd>' + (TOUCH ? 'Play' : 'E') + '</kbd><span></span></div><div class="lockhint">Click to look around</div>';
  canvas.parentElement.appendChild(hud);
  const st = document.createElement('style'); st.textContent = `.fpv{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .3s;font-family:var(--ui,system-ui)}
    .fpv.on{opacity:1}.fpv .xh{position:absolute;left:50%;top:50%;width:6px;height:6px;margin:-3px;border-radius:50%;background:#fff;box-shadow:0 0 0 1.5px rgba(0,0,0,.45);transition:transform .15s,background .15s}
    .fpv.aim .xh{transform:scale(2.6);background:transparent;box-shadow:0 0 0 1px #fff,0 0 12px rgba(255,61,242,.9)}
    .fpv .fp{position:absolute;left:50%;top:calc(50% + 44px);transform:translate(-50%,6px);display:flex;align-items:center;gap:10px;color:#fff;font-size:15px;font-weight:500;opacity:0;transition:opacity .2s,transform .2s;text-shadow:0 1px 6px rgba(0,0,0,.8);white-space:nowrap}
    .fpv.aim .fp{opacity:1;transform:translate(-50%,0)}.fpv kbd{font:700 13px var(--ui,system-ui);min-width:28px;height:28px;padding:0 8px;display:inline-grid;place-items:center;border-radius:7px;background:#fff;color:#14001a;box-shadow:0 3px 0 #b9b6d6}
    .fpv .lockhint{position:absolute;left:50%;bottom:16%;transform:translateX(-50%);background:rgba(11,12,26,.7);color:#fff;padding:10px 16px;border-radius:10px;font-size:14px;display:none}
    .fpv.unlocked .lockhint{display:block}@media (hover:none){.fpv .fp{top:auto;bottom:140px}.fpv .lockhint{display:none!important}}`;
  document.head.appendChild(st);
  const promptName = hud.querySelector('.fp span');

  // ---------- input ----------
  const keys = new Set(); let active = false, yaw = 0, pitch = 0, joy = { x: 0, y: 0 }, quietUnlock = false, look = null;
  const locked = () => document.pointerLockElement === canvas;
  const lock = () => { if (!TOUCH && canvas.requestPointerLock) { try { const p = canvas.requestPointerLock({ unadjustedMovement: true }); if (p && p.catch) p.catch(() => { try { canvas.requestPointerLock(); } catch (e) {} }); } catch (e) {} } };
  addEventListener('keydown', e => { if (!active) return; const k = e.key.toLowerCase(); if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd', ' '].includes(k)) e.preventDefault(); keys.add(k === 'shift' ? 'shift' : k); if (k === 'e' || k === 'enter') interact(); });
  addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
  addEventListener('blur', () => keys.clear());
  document.addEventListener('pointerlockchange', () => {
    hud.classList.toggle('unlocked', active && !locked());
    if (!locked() && active && !quietUnlock) { active = false; keys.clear(); onExit && onExit(); }   // Esc released the mouse: leave
    quietUnlock = false;
  });
  document.addEventListener('mousemove', e => { if (!active || !locked()) return; yaw -= e.movementX * .0022; pitch = Math.max(-1.35, Math.min(1.35, pitch - e.movementY * .0022)); });
  canvas.addEventListener('pointerdown', e => { if (!active) return; if (!TOUCH && !locked()) { lock(); return; } if (TOUCH || !locked()) { look = { id: e.pointerId, x: e.clientX, y: e.clientY }; canvas.setPointerCapture(e.pointerId); } });
  canvas.addEventListener('pointermove', e => { if (!look || e.pointerId !== look.id) return; yaw -= (e.clientX - look.x) * .005; pitch = Math.max(-1.3, Math.min(1.3, pitch - (e.clientY - look.y) * .005)); look.x = e.clientX; look.y = e.clientY; });
  const endLook = () => look = null; canvas.addEventListener('pointerup', endLook); canvas.addEventListener('pointercancel', endLook);
  function setActive(v) { active = v; keys.clear(); hud.classList.toggle('on', v); hud.classList.toggle('unlocked', false); if (v) { lock(); setTimeout(() => hud.classList.toggle('unlocked', active && !locked() && !TOUCH), 400); } else if (locked()) { quietUnlock = true; document.exitPointerLock(); } }

  let near = -1;
  function interact() { if (near >= 0) onPlay && onPlay(games[near]); }

  // ---------- loop ----------
  function size() { const r = { width: canvas.clientWidth, height: canvas.clientHeight }; if (!r.width) return; /* clientWidth ignores CSS transforms, so the opening zoom can't leave it low-res */ renderer.setSize(r.width, r.height, false); composer.setSize(r.width, r.height); bloom.resolution.set(r.width / 2, r.height / 2); camera.aspect = r.width / r.height; camera.updateProjectionMatrix(); }
  size(); addEventListener('resize', size); new ResizeObserver(size).observe(canvas);
  const clock = new THREE.Clock(), pos = new THREE.Vector3(0, 0, FZ + 4.6), vel = new THREE.Vector3(), ray = new THREE.Raycaster(), hits = cabinets.map(c => c.hit);
  let paused = false, bob = 0, roll = 0, fov = 72, eye = 1.65;
  function collide(p) {
    for (const c of colliders) {
      if (c.c) { const dx = p.x - c.c[0], dz = p.z - c.c[1], d = Math.hypot(dx, dz), r = c.c[2] + .28; if (d < r && d > 1e-4) { p.x = c.c[0] + dx / d * r; p.z = c.c[1] + dz / d * r; } }
      else { const [x0, x1, z0, z1] = c.b, m = .28; if (p.x > x0 - m && p.x < x1 + m && p.z > z0 - m && p.z < z1 + m) {
        const pen = [p.x - (x0 - m), (x1 + m) - p.x, p.z - (z0 - m), (z1 + m) - p.z], k = pen.indexOf(Math.min(...pen));
        if (k === 0) p.x = x0 - m; else if (k === 1) p.x = x1 + m; else if (k === 2) p.z = z0 - m; else p.z = z1 + m; } }
    }
    p.x = Math.max(-20, Math.min(20, p.x)); p.z = Math.max(FZ - D + .6, Math.min(FZ + 6, p.z));
  }
  function frame() {
    requestAnimationFrame(frame);
    if (paused) { clock.getDelta(); return; }
    const dt = Math.min(.05, clock.getDelta()), t = clock.elapsedTime;
    let ix = 0, iz = 0;
    if (active) { if (keys.has('w') || keys.has('arrowup')) iz -= 1; if (keys.has('s') || keys.has('arrowdown')) iz += 1; if (keys.has('a') || keys.has('arrowleft')) ix -= 1; if (keys.has('d') || keys.has('arrowright')) ix += 1; ix += joy.x; iz += joy.y; }
    const len = Math.hypot(ix, iz), run = keys.has('shift') && len > .1;
    const fwd = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw)), right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
    const want = new THREE.Vector3().addScaledVector(right, ix).addScaledVector(fwd, -iz); if (len > 1) want.divideScalar(len); want.multiplyScalar(run ? 5.6 : 3.1);
    vel.lerp(want, 1 - Math.exp(-dt * (len > .05 ? 10 : 8)));
    pos.addScaledVector(vel, dt); collide(pos);
    const speed = Math.hypot(vel.x, vel.z);
    bob += dt * speed * 2.6;
    roll += ((-ix * .018) - roll) * Math.min(1, dt * 6);
    fov += ((run ? 80 : 72) - fov) * Math.min(1, dt * 5); if (Math.abs(camera.fov - fov) > .01) { camera.fov = fov; camera.updateProjectionMatrix(); }
    const k = RM ? 0 : Math.min(1, speed / 3);
    camera.position.set(pos.x + right.x * Math.cos(bob) * .025 * k, eye + Math.abs(Math.sin(bob)) * .045 * k - .02 * k, pos.z + right.z * Math.cos(bob) * .025 * k);
    camera.rotation.set(0, 0, 0, 'YXZ'); camera.rotation.order = 'YXZ'; camera.rotation.y = yaw; camera.rotation.x = pitch + Math.sin(bob * 2) * .004 * k; camera.rotation.z = RM ? 0 : roll;
    // doors slide open as you come close
    const dDoor = Math.hypot(pos.x, pos.z - FZ), openK = Math.max(0, Math.min(1, (3.6 - dDoor) / 1.6));
    doorL.position.x = -doorW / 4 - openK * doorW / 2.05; doorR.position.x = doorW / 4 + openK * doorW / 2.05;
    // which cabinet are you looking at?
    ray.setFromCamera({ x: 0, y: 0 }, camera); ray.far = 2.6;
    let best = -1; const hit = ray.intersectObjects(hits, false)[0]; if (hit) best = hit.object.userData.cab;
    if (best < 0 && TOUCH) cabinets.forEach((c, i) => { const d = Math.hypot(pos.x - c.front.x, pos.z - c.front.z); if (d < 1.3) best = i; });
    if (best !== near) { near = best; hud.classList.toggle('aim', near >= 0); if (near >= 0) promptName.textContent = 'Play ' + games[near].name; onNear && onNear(near >= 0 ? games[near] : null); }
      cabinets.forEach((c, i) => { c.screenM.uniforms.on.value += ((i === near ? 1 : 0) - c.screenM.uniforms.on.value) * Math.min(1, dt * 6); });
    scene.children.forEach(o => { if (o.isGroup) o.children.forEach(m => { if (m.material && m.material.uniforms && m.material.uniforms.t) m.material.uniforms.t.value = t; }); });
    if (!RM) { const f = Math.random() < .012 ? .3 : 1; signT.material.emissiveIntensity = 6 * f; signLight.intensity = 26 * f;
      const p = dustG.attributes.position.array; for (let i = 1; i < p.length; i += 3) { p[i] += dt * .05; if (p[i] > H) p[i] = 0; } dustG.attributes.position.needsUpdate = true; }
    lens.uniforms.t.value = t;
    composer.render(dt);
  }
  // a first view to sell it: outside, under the sign
  yaw = 0; pitch = .12;
  requestAnimationFrame(frame);
  return { setActive, setPaused: v => { paused = v; }, setJoy: (x, y) => { joy.x = x; joy.y = y; }, interact, relayout: size,
    place: (x, z, y, p) => { pos.set(x, 0, z); vel.set(0, 0, 0); if (y !== undefined) yaw = y; if (p !== undefined) pitch = p; } };
}
