// UX world: the Figma app in dark theme, turned into a 3D place.
// The canvas is the floor, the Layers and Design panels are slabs standing in the world,
// the top bar floats overhead, and the frames orbit on the canvas between them.
// Layout is computed from the camera frustum so panels and frames never overlap.
import * as THREE from './three.module.min.js';

const BG = 0x1e1e1e, PANEL = '#2c2c2c', LINE = '#3a3a3a', TXT = '#e6e6e6', MUTED = '#9a9a9a', BLUE = '#0d99ff';
const F = s => `${s}px Inter, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif`;
const HANDF = s => `${s}px "Anish Hand"`;

export function startUX({ canvas, projects, onActive, onOpen }) {
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(BG);
  scene.fog = new THREE.Fog(BG, 18, 40);
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  scene.add(new THREE.AmbientLight(0xffffff, 1.25));
  const key = new THREE.DirectionalLight(0xffffff, 1.4); key.position.set(-4, 9, 8); key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14 }); key.shadow.radius = 8; scene.add(key);

  // ---------- helpers ----------
  const tex = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return { c, x: c.getContext('2d'), t }; };
  const rr = (x, a, b, w, h, r) => { x.beginPath(); x.roundRect(a, b, w, h, r); };
  function slab(w, h, d, texture) { // a panel with real thickness; the front face carries the UI
    const side = new THREE.MeshStandardMaterial({ color: 0x262626, roughness: .9 });
    const face = new THREE.MeshStandardMaterial({ map: texture, roughness: .85 });
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [side, side, side, side, face, side]); m.castShadow = true; return m;
  }
  function label(text, w, h, draw) { const T = tex(w, h); draw(T.x, w, h, text); T.t.needsUpdate = true; return T.t; }

  // ---------- floor: the dark canvas with its dot grid ----------
  const floorMat = new THREE.ShaderMaterial({
    transparent: true,
    vertexShader: `varying vec3 vW; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `varying vec3 vW; void main(){ vec2 g=fract(vW.xz*1.5)-.5; float d=smoothstep(.06,.035,length(g)); float f=smoothstep(28.,5.,length(vW.xz)); gl_FragColor=vec4(vec3(.42),d*.5*f); }`
  });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), floorMat); floor.rotation.x = -Math.PI / 2; floor.position.y = -1.3; scene.add(floor);
  const shadowFloor = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), new THREE.ShadowMaterial({ opacity: .35 })); shadowFloor.rotation.x = -Math.PI / 2; shadowFloor.position.y = -1.29; shadowFloor.receiveShadow = true; scene.add(shadowFloor);

  // ---------- frames, orbiting ----------
  const ring = new THREE.Group(); scene.add(ring);
  const n = projects.length, step = Math.PI * 2 / n, R = 5, FW = 4, FH = FW * 10 / 16;
  const loader = new THREE.TextureLoader();
  const frames = projects.map((p, i) => {
    const g = new THREE.Group();
    const t = loader.load(p.cover); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const mat = new THREE.ShaderMaterial({
      uniforms: { map: { value: t }, uBend: { value: 0 }, uDim: { value: 0 }, uBg: { value: new THREE.Color(p.bg || '#111') } },
      vertexShader: `uniform float uBend; varying vec2 vUv; void main(){ vUv=uv; vec3 q=position; q.z-=uBend*q.x*q.x*.12; gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.); }`,
      fragmentShader: `uniform sampler2D map; uniform float uDim; uniform vec3 uBg; varying vec2 vUv;
        void main(){ vec4 c=texture2D(map,vUv); vec3 col=mix(uBg,c.rgb,c.a); col=mix(col,vec3(.118),uDim*.6); gl_FragColor=vec4(col,1.);
#include <colorspace_fragment>
        }`
    });
    const img = new THREE.Mesh(new THREE.PlaneGeometry(FW, FH, 24, 1), mat); img.position.z = .031; g.add(img);
    const back = new THREE.Mesh(new THREE.BoxGeometry(FW, FH, .06), new THREE.MeshStandardMaterial({ color: 0x2a2a2a, roughness: .8 })); back.castShadow = true; g.add(back);
    const tab = new THREE.Mesh(new THREE.PlaneGeometry(2.2, .26), new THREE.MeshBasicMaterial({ transparent: true, map: label(p.name, 560, 66, (x, w, h, s) => { x.font = F(30); x.fillStyle = MUTED; x.textBaseline = 'middle'; x.fillText(s, 2, h / 2); }) }));
    tab.position.set(-FW / 2 + 1.1, FH / 2 + .2, .03); g.add(tab);
    const sel = new THREE.Group();
    sel.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(FW + .05, FH + .05)), new THREE.LineBasicMaterial({ color: BLUE })));
    const hg = new THREE.PlaneGeometry(.13, .13), hm = new THREE.MeshBasicMaterial({ color: 0xffffff }), he = new THREE.LineBasicMaterial({ color: BLUE });
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, -1], [0, 1], [-1, 0], [1, 0]]) { const h = new THREE.Mesh(hg, hm); h.position.set(a * (FW / 2 + .025), b * (FH / 2 + .025), .04); sel.add(h); const e = new THREE.LineSegments(new THREE.EdgesGeometry(hg), he); e.position.copy(h.position); sel.add(e); }
    const pill = new THREE.Mesh(new THREE.PlaneGeometry(1.25, .28), new THREE.MeshBasicMaterial({ transparent: true, map: label(p.size, 320, 72, (x, w, h, s) => { x.fillStyle = BLUE; rr(x, 0, 0, w, h, 14); x.fill(); x.font = F(28); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, w / 2, h / 2 + 1); }) }));
    pill.position.set(-FW / 2 + .62, -FH / 2 - .3, .04); sel.add(pill); sel.visible = false; g.add(sel);
    // a comment pin with Anish's avatar, the note in his handwriting
    const pin = new THREE.Mesh(new THREE.PlaneGeometry(1.7, .62), new THREE.MeshBasicMaterial({ transparent: true, map: label(p.note, 680, 248, (x, w, h, s) => {
      x.fillStyle = '#383838'; rr(x, 4, 4, w - 8, h - 8, 34); x.fill(); x.strokeStyle = '#4a4a4a'; x.lineWidth = 3; x.stroke();
      x.fillStyle = '#f24e1e'; x.beginPath(); x.arc(64, 68, 34, 0, 7); x.fill(); x.fillStyle = '#fff'; x.font = F(32); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('A', 64, 70);
      x.textAlign = 'left'; x.font = F(24); x.fillStyle = MUTED; x.fillText('Anish · just now', 116, 52);
      x.font = HANDF(40); x.fillStyle = TXT; const words = s.split(' '); let line = '', y = 108;
      for (const wd of words) { const tt = line ? line + ' ' + wd : wd; if (x.measureText(tt).width > w - 150) { x.fillText(line, 116, y); y += 46; line = wd; } else line = tt; } x.fillText(line, 116, y);
    }) }));
    pin.position.set(FW / 2 - .85, -FH / 2 - .45, .12); g.add(pin);
    const a = i * step; g.position.set(Math.sin(a) * R, .85, Math.cos(a) * R); g.rotation.y = a; ring.add(g);
    return { g, mat, sel, pin, img };
  });

  // ---------- the Figma UI as objects in the world ----------
  const PW = 3.3, PH = 4.9;
  const layersT = tex(660, 980), designT = tex(660, 980), topT = tex(2000, 120);
  const layers = slab(PW, PH, .14, layersT.t); scene.add(layers);
  const design = slab(PW, PH, .14, designT.t); scene.add(design);
  const topbar = slab(12, .72, .1, topT.t); scene.add(topbar);
  let openRect = null, rowRects = [];
  function drawTop() {
    const { x, c } = topT, w = c.width, h = c.height;
    x.fillStyle = PANEL; rr(x, 0, 0, w, h, 28); x.fill(); x.textBaseline = 'middle';
    x.save(); x.translate(56, h / 2); [[0, -16], [0, 0], [0, 16], [16, -16], [16, 0]].forEach(([a, b], k) => { x.fillStyle = ['#f24e1e', '#a259ff', '#1abcfe', '#ff7262', '#0acf83'][k]; x.beginPath(); x.arc(a, b, 8, 0, 7); x.fill(); }); x.restore();
    x.fillStyle = MUTED; x.font = F(34); x.fillText("Anish's files  /", 120, h / 2); x.fillStyle = TXT; x.fillText('UX', 370, h / 2);
    ['#f24e1e', '#14ae5c', '#9747ff'].forEach((col, k) => { x.fillStyle = col; x.beginPath(); x.arc(w - 560 + k * 46, h / 2, 24, 0, 7); x.fill(); x.strokeStyle = PANEL; x.lineWidth = 6; x.stroke(); });
    x.fillStyle = '#3a3a3a'; rr(x, w - 380, 26, 130, 68, 14); x.fill(); x.fillStyle = TXT; x.font = F(32); x.beginPath(); x.moveTo(w - 330, 42); x.lineTo(w - 300, 60); x.lineTo(w - 330, 78); x.closePath(); x.fill();
    x.fillStyle = BLUE; rr(x, w - 230, 26, 180, 68, 14); x.fill(); x.fillStyle = '#fff'; x.fillText('Share', w - 182, h / 2 + 1);
    topT.t.needsUpdate = true;
  }
  function drawLayers(active) {
    const { x, c } = layersT, w = c.width, h = c.height; x.clearRect(0, 0, w, h);
    x.fillStyle = PANEL; rr(x, 0, 0, w, h, 34); x.fill();
    x.font = F(32); x.fillStyle = TXT; x.textBaseline = 'middle'; x.fillText('Pages', 40, 64);
    x.fillStyle = '#383838'; rr(x, 20, 100, w - 40, 66, 12); x.fill(); x.fillStyle = TXT; x.fillText('UX', 70, 133);
    x.fillStyle = MUTED; x.fillText('Game design', 70, 205); x.font = F(24); x.fillText('soon', w - 110, 205);
    x.fillStyle = LINE; x.fillRect(0, 250, w, 3);
    x.font = F(32); x.fillStyle = TXT; x.fillText('Layers', 40, 304);
    rowRects = [];
    projects.forEach((p, i) => {
      const y = 350 + i * 96;
      if (i === active) { x.fillStyle = 'rgba(13,153,255,.22)'; rr(x, 16, y, w - 32, 80, 12); x.fill(); }
      x.strokeStyle = i === active ? BLUE : MUTED; x.lineWidth = 3; x.strokeRect(46, y + 26, 28, 28); x.beginPath(); x.moveTo(46, y + 36); x.lineTo(74, y + 36); x.moveTo(56, y + 26); x.lineTo(56, y + 54); x.stroke();
      x.fillStyle = i === active ? '#fff' : TXT; x.font = F(32); x.fillText(p.name, 100, y + 41);
      x.fillStyle = MUTED; x.font = F(24); x.fillText(p.size, w - 40 - x.measureText(p.size).width, y + 41);
      rowRects.push([16 / w, y / h, (w - 16) / w, (y + 80) / h]);
    });
    x.fillStyle = MUTED; x.font = HANDF(34); x.fillText('click a layer, or drag', 40, h - 50);
    layersT.t.needsUpdate = true;
  }
  function wrap(x, text, mw) { const out = []; let line = ''; for (const wd of text.split(' ')) { const t = line ? line + ' ' + wd : wd; if (x.measureText(t).width > mw) { out.push(line); line = wd; } else line = t; } out.push(line); return out; }
  function drawDesign(i) {
    const p = projects[i], { x, c } = designT, w = c.width, h = c.height; x.clearRect(0, 0, w, h);
    x.fillStyle = PANEL; rr(x, 0, 0, w, h, 34); x.fill(); x.textBaseline = 'middle';
    x.font = F(32); x.fillStyle = TXT; x.fillText('Design', 40, 64); x.fillStyle = MUTED; x.fillText('Prototype', 190, 64);
    x.fillStyle = LINE; x.fillRect(0, 108, w, 3);
    x.font = F(24); x.fillStyle = MUTED; x.fillText('Frame', 40, 150);
    x.font = HANDF(76); x.fillStyle = '#fff'; x.fillText(p.name, 40, 214);
    x.font = F(24); x.fillStyle = MUTED; x.fillText('W', 40, 290); x.fillText('H', 330, 290);
    const [W, H] = p.size.split(' × ');
    x.fillStyle = '#383838'; rr(x, 76, 262, 220, 56, 10); x.fill(); rr(x, 366, 262, 220, 56, 10); x.fill();
    x.fillStyle = TXT; x.font = F(28); x.fillText(W, 96, 291); x.fillText(H, 386, 291);
    x.fillStyle = LINE; x.fillRect(0, 350, w, 3);
    x.font = F(24); x.fillStyle = MUTED; x.fillText('Type', 40, 392); x.fillStyle = TXT; x.font = F(28); x.fillText(`${p.label}, ${p.year}`, 40, 432);
    let y = 490;
    if (p.award) { x.font = F(24); x.fillStyle = MUTED; x.fillText('Award', 40, y); x.font = F(26); const aw = x.measureText(p.award).width + 32; x.fillStyle = 'rgba(242,78,30,.18)'; rr(x, 40, y + 22, aw, 48, 10); x.fill(); x.fillStyle = '#ff8a65'; x.fillText(p.award, 56, y + 47); y += 110; }
    x.fillStyle = LINE; x.fillRect(0, y, w, 3); y += 44;
    x.font = F(24); x.fillStyle = MUTED; x.fillText('Description', 40, y); y += 46;
    x.font = HANDF(40); x.fillStyle = TXT; const by = h - 130; for (const ln of wrap(x, p.line, w - 80)) { if (y > by - 40) break; x.fillText(ln, 40, y); y += 46; }
    x.fillStyle = BLUE; rr(x, 40, by, w - 80, 84, 16); x.fill();
    x.fillStyle = '#fff'; x.font = F(32); x.textAlign = 'center'; x.fillText('Open case study', w / 2, by + 43); x.textAlign = 'left';
    openRect = [40 / w, by / h, (w - 40) / w, (by + 84) / h];
    designT.t.needsUpdate = true;
  }
  drawTop(); drawLayers(0); drawDesign(0);

  // bits on the canvas: components and a vector path, kept behind the ring
  const bits = [];
  const comp = new THREE.Mesh(new THREE.OctahedronGeometry(.42, 0), new THREE.MeshStandardMaterial({ color: 0x9747ff, emissive: 0x3d1a80, roughness: .4 }));
  comp.userData = { y: 4.1 };
  const comp2 = new THREE.Mesh(new THREE.OctahedronGeometry(.6, 0), new THREE.MeshBasicMaterial({ color: 0x9747ff, wireframe: true })); comp2.userData = { y: 2.9 };

  // multiplayer cursors
  function cursor(name, color) {
    const g = new THREE.Group(), s = new THREE.Shape();
    s.moveTo(0, 0); s.lineTo(0, -.6); s.lineTo(.15, -.46); s.lineTo(.28, -.72); s.lineTo(.37, -.68); s.lineTo(.25, -.42); s.lineTo(.45, -.42); s.closePath();
    g.add(new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide })));
    g.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(s.getPoints().map(p => new THREE.Vector3(p.x, p.y, .002))), new THREE.LineBasicMaterial({ color: 0xffffff })));
    const tw = Math.max(.9, name.length * .17);
    const tag = new THREE.Mesh(new THREE.PlaneGeometry(tw, .3), new THREE.MeshBasicMaterial({ transparent: true, map: label(name, Math.round(tw * 300), 90, (x, w, h, t) => { x.fillStyle = color; rr(x, 0, 0, w, h, 22); x.fill(); x.font = F(40); x.fillStyle = '#fff'; x.textBaseline = 'middle'; x.fillText(t, 24, h / 2 + 2); }) }));
    tag.position.set(.5 + tw / 2, -.8, 0); g.add(tag); scene.add(g); return g;
  }
  const crowd = [
    { g: cursor('Anish', '#f24e1e'), a: .4, r: 1.6, y: 3.3, s: .22 },
  ];
  const you = cursor('you', BLUE);

  // ---------- layout from the frustum, so nothing overlaps ----------
  let portrait = false, ringScale = 1, camZ = 14;
  function layout() {
    const r = canvas.getBoundingClientRect(); renderer.setSize(r.width, r.height, false);
    camera.aspect = r.width / r.height; portrait = camera.aspect < .9;
    camera.fov = portrait ? 52 : 40; camera.updateProjectionMatrix();
    const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    if (!portrait) {
      camZ = R + 9.5;
      const PZ = 4.2, dP = camZ - PZ, halfW = tan * dP * camera.aspect, halfH = tan * dP;
      const s = Math.min(1, (halfH * 1.5) / PH, (halfW * .3) / PW);
      layers.scale.setScalar(s); design.scale.setScalar(s);
      const px = halfW - PW * s / 2 - .35;
      layers.position.set(-px, .3, PZ); layers.rotation.set(0, .22, 0);
      design.position.set(px, .3, PZ); design.rotation.set(0, -.22, 0);
      layers.visible = design.visible = true;
      const innerEdge = px - PW * s / 2 - .55, dF = camZ - R;
      ringScale = Math.min(1.08, (innerEdge * dF / dP) * 2 / (FW + .4));
      const tb = Math.min(12, halfW * 1.7); topbar.scale.set(tb / 12, 1, 1); topbar.position.set(0, halfH * .82 + .9, -1.5); topbar.visible = true;
      camera.clearViewOffset();
    } else {
      camZ = R + 10.5;
      const dF = camZ - R, halfW = tan * dF * camera.aspect;
      ringScale = Math.min(1, (halfW * 2 * .84) / (FW + .3));
      layers.visible = design.visible = topbar.visible = false;
      const w = r.width, h = r.height; camera.setViewOffset(w, h, 0, h * .2, w, h); // frames sit above the HTML card
    }
    ring.scale.setScalar(ringScale);
  }
  layout(); addEventListener('resize', layout);

  // ---------- input ----------
  let progress = 0, drag = 0, dragV = 0, angle = 0, vel = 0, active = -1, mx = 0, my = 0, down = null, moved = 0, snapT = 0;
  const ray = new THREE.Raycaster(), v2 = new THREE.Vector2(), youPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -3), tmp = new THREE.Vector3();
  const setPtr = e => { const r = canvas.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width * 2 - 1; my = -((e.clientY - r.top) / r.height * 2 - 1); };
  canvas.addEventListener('pointerdown', e => { setPtr(e); down = { x: e.clientX, d: drag }; moved = 0; });
  canvas.addEventListener('pointermove', e => { setPtr(e); if (!down) return; const r = canvas.getBoundingClientRect(), dx = e.clientX - down.x; moved = Math.max(moved, Math.abs(dx)); const nd = down.d - dx / r.width * 2.6; dragV = nd - drag; drag = nd; });
  canvas.addEventListener('pointercancel', () => { down = null; });
  canvas.addEventListener('pointerup', () => {
    if (down && moved < 6) {
      v2.set(mx, my); ray.setFromCamera(v2, camera);
      const hit = ray.intersectObjects([layers, design, ...frames.map(f => f.img)], false)[0];
      if (hit && hit.object.visible !== false) {
        const inR = (rc, u) => u.x >= rc[0] && u.x <= rc[2] && (1 - u.y) >= rc[1] && (1 - u.y) <= rc[3];
        if (hit.object === design && hit.uv && openRect && inR(openRect, hit.uv)) onOpen(projects[active]);
        else if (hit.object === layers && hit.uv) { const k = rowRects.findIndex(rc => inR(rc, hit.uv)); if (k >= 0) goTo(k); }
        else { const k = frames.findIndex(f => f.img === hit.object); if (k >= 0) { if (k === active) onOpen(projects[k]); else goTo(k); } }
      }
    }
    down = null; snapT = 0;
  });
  const target = () => progress * (n - 1) + drag;
  function goTo(k) { drag += k - Math.round(Math.max(0, Math.min(n - 1, target()))); dragV = 0; snapT = 0; }

  // ---------- loop ----------
  const clock = new THREE.Clock();
  function frame() {
    const dt = Math.min(.05, clock.getDelta()), t = clock.elapsedTime;
    if (!down) { drag += dragV; dragV *= .9; snapT += dt; if (snapT > .25) { const ti = target(), sn = Math.round(Math.max(0, Math.min(n - 1, ti))); drag += (sn - ti) * .08; } }
    const goal = -Math.max(-.35, Math.min(n - .65, target())) * step, prev = angle;
    angle += (goal - angle) * (RM ? 1 : .09); vel = vel * .85 + (angle - prev) * 6; ring.rotation.y = angle;
    const idx = ((Math.round(-angle / step) % n) + n) % n;
    if (idx !== active) { active = idx; drawLayers(idx); drawDesign(idx); onActive(projects[idx], idx); }
    frames.forEach((f, i) => {
      const on = i === active; f.sel.visible = on;
      f.mat.uniforms.uDim.value += ((on ? 0 : 1) - f.mat.uniforms.uDim.value) * .1;
      f.mat.uniforms.uBend.value = RM ? 0 : Math.max(-1.6, Math.min(1.6, vel * 6));
      f.pin.visible = on; f.pin.position.y = -FH / 2 - .45 + Math.sin(t * 1.4) * .03;
    });
    bits.forEach((b, k) => { b.position.y = b.userData.y + Math.sin(t * .8 + k) * .15; b.rotation.y += dt * .4; });
    comp.position.set(-5.4 * ringScale, comp.position.y, -7); 
    crowd.forEach(o => { o.a += dt * o.s; o.g.position.set(Math.sin(o.a) * o.r * ringScale, o.y + Math.sin(t + o.r) * .25, -2 + Math.cos(o.a) * .8); o.g.quaternion.copy(camera.quaternion); });
    v2.set(mx, my); ray.setFromCamera(v2, camera); if (ray.ray.intersectPlane(youPlane, tmp)) { you.position.lerp(tmp, .25); you.quaternion.copy(camera.quaternion); }
    camera.position.set(mx * .6, 2.1 + my * .35, camZ); camera.lookAt(0, portrait ? .7 : 1.05, 0);
    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  return { setProgress: p => { progress = p; }, goTo };
}
