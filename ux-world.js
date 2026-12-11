// UX world: the Figma app in dark theme, turned into a 3D place.
// Panels, buttons and every word are real geometry: text is extruded from the font outlines
// (Inter for UI and small text, Anish's handwriting only for big names). Layout is computed
// from the camera frustum and text is wrapped to its panel, so nothing overlaps.
// On phones the 3D panels give way to an HTML bottom sheet; the frames stay 3D and swipe.
import * as THREE from './three.module.min.js';
import { loadFont, text3D, wrap, measure } from './text3d.js';

const BG = 0x1e1e1e, BLUE = 0x0d99ff;

export async function startUX({ canvas, projects, onActive, onOpen }) {
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [UI, HAND] = await Promise.all([loadFont('fonts/hand/inter-glyphs.json'), loadFont('fonts/hand/hand-glyphs.json')]);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(BG);
  scene.fog = new THREE.Fog(BG, 18, 40);
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  scene.add(new THREE.AmbientLight(0xffffff, 1.1));
  const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(-5, 8, 10); key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14 }); key.shadow.radius = 8; scene.add(key);
  const rim = new THREE.DirectionalLight(0x8ab8ff, .6); rim.position.set(6, 3, -6); scene.add(rim);

  // ---------- materials ----------
  const M = {};
  const mat = (c, e = .25, r = .55) => M[c + '|' + e] || (M[c + '|' + e] = new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: e, roughness: r, metalness: .05 }));
  const TXT = mat(0xe6e6e6, .35), WHITE = mat(0xffffff, .5), MUTED = mat(0x9a9a9a, .25), PANEL = mat(0x2c2c2c, 0, .85), FIELD = mat(0x383838, .05, .8),
    LINE = mat(0x3d3d3d, .05), BLU = mat(BLUE, .45, .4), BLUT = new THREE.MeshStandardMaterial({ color: BLUE, transparent: true, opacity: .26, roughness: .6 }),
    ORANGE = mat(0xff8a65, .4), ORT = new THREE.MeshStandardMaterial({ color: 0xf24e1e, transparent: true, opacity: .22 });

  function rbox(w, h, d, r, m) {
    const s = new THREE.Shape(), x = -w / 2, y = -h / 2; r = Math.max(.001, Math.min(r, w / 2, h / 2));
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    const bev = Math.min(d * .3, .02, h * .2);
    const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(.002, d - bev * 2), bevelEnabled: bev > .001, bevelThickness: bev, bevelSize: bev, bevelSegments: 2, curveSegments: 6 });
    g.translate(0, 0, -d / 2 + bev);
    const mesh = new THREE.Mesh(g, m); mesh.castShadow = true; mesh.receiveShadow = true; return mesh;
  }
  function put(group, font, str, size, m, x, y, z, opts = {}) {
    const t = text3D(font, str, m, { size, depth: opts.depth ?? size * .22, curve: font === HAND ? 2 : 4, align: opts.align || 'left' });
    t.position.set(x, y - size * .78, z); group.add(t); return t;
  }
  const disposeGroup = g => { g.traverse(o => { if (o.geometry) o.geometry.dispose(); }); g.clear(); };

  // ---------- floor ----------
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), new THREE.ShaderMaterial({
    transparent: true,
    vertexShader: `varying vec3 vW; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `varying vec3 vW; void main(){ vec2 g=fract(vW.xz*1.5)-.5; float d=smoothstep(.06,.035,length(g)); float f=smoothstep(28.,5.,length(vW.xz)); gl_FragColor=vec4(vec3(.42),d*.5*f); }`
  }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -1.3; scene.add(floor);
  const shadowFloor = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), new THREE.ShadowMaterial({ opacity: .35 }));
  shadowFloor.rotation.x = -Math.PI / 2; shadowFloor.position.y = -1.29; shadowFloor.receiveShadow = true; scene.add(shadowFloor);

  // ---------- frames, orbiting ----------
  const ring = new THREE.Group(); scene.add(ring);
  const n = projects.length, step = Math.PI * 2 / n, R = 5, FW = 4, FH = FW * 10 / 16;
  const loader = new THREE.TextureLoader();
  const frames = projects.map((p, i) => {
    const g = new THREE.Group();
    const t = loader.load(p.cover); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const fm = new THREE.ShaderMaterial({
      uniforms: { map: { value: t }, uBend: { value: 0 }, uDim: { value: 0 }, uBg: { value: new THREE.Color(p.bg || '#111') } },
      vertexShader: `uniform float uBend; varying vec2 vUv; void main(){ vUv=uv; vec3 q=position; q.z-=uBend*q.x*q.x*.12; gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.); }`,
      fragmentShader: `uniform sampler2D map; uniform float uDim; uniform vec3 uBg; varying vec2 vUv;
        void main(){ vec4 c=texture2D(map,vUv); vec3 col=mix(uBg,c.rgb,c.a); col=mix(col,vec3(.118),uDim*.6); gl_FragColor=vec4(col,1.);
#include <colorspace_fragment>
        }`
    });
    const img = new THREE.Mesh(new THREE.PlaneGeometry(FW, FH, 24, 1), fm); img.position.z = .036; g.add(img);
    g.add(rbox(FW + .02, FH + .02, .07, .03, mat(0x2a2a2a, 0, .8)));
    const tab = put(g, UI, p.name, .17, MUTED, -FW / 2, FH / 2 + .38, 0);
    const sel = new THREE.Group();
    sel.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(FW + .06, FH + .06)), new THREE.LineBasicMaterial({ color: BLUE })));
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, -1], [0, 1], [-1, 0], [1, 0]]) {
      const h = rbox(.15, .15, .05, .02, mat(0xffffff, .5)); h.position.set(a * (FW / 2 + .03), b * (FH / 2 + .03), .06); sel.add(h);
    }
    const pw = measure(UI, p.size, .14) + .3, pill = rbox(pw, .3, .06, .1, BLU); pill.position.set(-FW / 2 + pw / 2, -FH / 2 - .32, .04); sel.add(pill);
    put(sel, UI, p.size, .14, WHITE, -FW / 2 + .15, -FH / 2 - .32 + .08, .08);
    // comment pin: avatar + Anish's note (small text, so Inter)
    const pin = new THREE.Group();
    const lines = wrap(UI, p.note, .13, 2.15).slice(0, 2), ph = .36 + lines.length * .2;
    const card = rbox(2.75, ph, .07, .12, mat(0x383838, .05, .8)); card.position.set(0, -ph / 2, 0); pin.add(card);
    const av = new THREE.Mesh(new THREE.CylinderGeometry(.13, .13, .05, 24), mat(0xf24e1e, .4)); av.rotation.x = Math.PI / 2; av.position.set(-1.16, -.2, .05); pin.add(av);
    put(pin, UI, 'A', .14, WHITE, -1.21, -.13, .08);
    put(pin, UI, 'Anish · just now', .1, MUTED, -.92, -.08, .04);
    lines.forEach((ln, k) => put(pin, UI, ln, .13, TXT, -.92, -.24 - k * .2, .04));
    pin.position.set(FW / 2 - 1.375, -FH / 2 - .2, .1); sel.add(pin);
    sel.visible = false; g.add(sel);
    const a = i * step; g.position.set(Math.sin(a) * R, .85, Math.cos(a) * R); g.rotation.y = a; ring.add(g);
    return { g, fm, sel, pin, img, tab, a };
  });

  // ---------- the Figma UI, built in 3D (desktop) ----------
  const PW = 3.3, PH = 4.9, PD = .14, FZ = PD / 2 + .004, X0 = -PW / 2 + .2;
  const layers = new THREE.Group(), design = new THREE.Group(), topbar = new THREE.Group();
  scene.add(layers, design, topbar);
  const clickables = [];

  layers.add(rbox(PW, PH, PD, .16, PANEL));
  { let y = PH / 2 - .22;
    put(layers, UI, 'Pages', .15, TXT, X0, y, FZ); y -= .36;
    const pg = rbox(PW - .3, .34, .03, .07, FIELD); pg.position.set(0, y - .17, FZ); layers.add(pg);
    put(layers, UI, 'UX', .14, TXT, X0 + .25, y - .07, FZ + .015); y -= .44;
    put(layers, UI, 'Game design', .14, MUTED, X0 + .25, y - .07, FZ); put(layers, UI, 'soon', .1, MUTED, PW / 2 - .2, y - .1, FZ, { align: 'right' }); y -= .44;
    const dv = rbox(PW, .012, .01, 0, LINE); dv.position.set(0, y, FZ); layers.add(dv); y -= .18;
    put(layers, UI, 'Layers', .15, TXT, X0, y, FZ); y -= .36;
    layers.userData.rowY = [];
    projects.forEach((p, i) => {
      const ry = y - i * .46;
      const hit = new THREE.Mesh(new THREE.BoxGeometry(PW - .3, .4, .02), new THREE.MeshBasicMaterial({ visible: false })); hit.position.set(0, ry - .2, FZ); hit.userData.go = i; layers.add(hit); clickables.push(hit);
      const ic = rbox(.16, .16, .03, .02, MUTED); ic.position.set(X0 + .12, ry - .2, FZ); layers.add(ic);
      put(layers, UI, p.name, .14, TXT, X0 + .35, ry - .12, FZ);
      put(layers, UI, p.size, .1, MUTED, PW / 2 - .2, ry - .15, FZ, { align: 'right' });
      layers.userData.rowY.push(ry - .2);
    });
    const hl = rbox(PW - .3, .4, .02, .07, BLUT); hl.position.set(0, layers.userData.rowY[0], FZ + .002); layers.add(hl); layers.userData.hl = hl;
    put(layers, UI, 'Click a layer, or drag the canvas', .1, MUTED, X0, -PH / 2 + .4, FZ);
  }

  design.add(rbox(PW, PH, PD, .16, PANEL));
  const dyn = new THREE.Group(); design.add(dyn);
  let openBtn = null;
  function buildDesign(i) {
    const p = projects[i]; disposeGroup(dyn); let y = PH / 2 - .22;
    put(dyn, UI, 'Design', .15, WHITE, X0, y, FZ); put(dyn, UI, 'Prototype', .15, MUTED, X0 + .85, y, FZ); y -= .36;
    const d1 = rbox(PW, .012, .01, 0, LINE); d1.position.set(0, y, FZ); dyn.add(d1); y -= .2;
    put(dyn, UI, 'Frame', .1, MUTED, X0, y, FZ); y -= .2;
    const nm = put(dyn, HAND, p.name, .42, WHITE, X0, y, FZ, { depth: .07 });               // the one big word: his handwriting
    const maxW = PW - .4; if (nm.geometry.userData.width > maxW) nm.scale.setScalar(maxW / nm.geometry.userData.width); y -= .56;
    const [W, H] = p.size.split(' × ');
    put(dyn, UI, 'W', .1, MUTED, X0, y - .05, FZ); put(dyn, UI, 'H', .1, MUTED, X0 + 1.5, y - .05, FZ);
    for (const [fx, v] of [[X0 + .2, W], [X0 + 1.7, H]]) { const f = rbox(1.1, .3, .03, .06, FIELD); f.position.set(fx + .55, y - .15, FZ); dyn.add(f); put(dyn, UI, v, .12, TXT, fx + .1, y - .06, FZ + .015); }
    y -= .48;
    const d2 = rbox(PW, .012, .01, 0, LINE); d2.position.set(0, y, FZ); dyn.add(d2); y -= .2;
    put(dyn, UI, 'Type', .1, MUTED, X0, y, FZ); y -= .2;
    const ty = `${p.label}, ${p.year}`, tsz = Math.min(.13, (PW - .4) / Math.max(1, measure(UI, ty, 1)));
    put(dyn, UI, ty, tsz, TXT, X0, y, FZ); y -= .32;
    if (p.award) {
      put(dyn, UI, 'Award', .1, MUTED, X0, y, FZ); y -= .2;
      const aw = Math.min(PW - .4, measure(UI, p.award, .12) + .26), chip = rbox(aw, .3, .03, .07, ORT); chip.position.set(X0 + aw / 2, y - .15, FZ); dyn.add(chip);
      put(dyn, UI, p.award, .12, ORANGE, X0 + .13, y - .07, FZ + .015); y -= .46;
    }
    const d3 = rbox(PW, .012, .01, 0, LINE); d3.position.set(0, y, FZ); dyn.add(d3); y -= .2;
    put(dyn, UI, 'Description', .1, MUTED, X0, y, FZ); y -= .2;
    const btnY = -PH / 2 + .38, lh = .2, room = Math.floor((y - (btnY + .34)) / lh);
    const ls = wrap(UI, p.line, .12, PW - .42), shown = ls.slice(0, Math.max(1, room));
    shown.forEach((ln, k) => put(dyn, UI, k === shown.length - 1 && ls.length > shown.length ? ln.replace(/\s*\S*$/, '…') : ln, .12, TXT, X0, y - k * lh, FZ));
    openBtn = rbox(PW - .4, .44, .08, .1, BLU); openBtn.position.set(0, btnY, FZ + .02); openBtn.userData.open = true; dyn.add(openBtn);
    put(dyn, UI, 'Open case study', .15, WHITE, 0, btnY + .09, FZ + .065, { align: 'center' });
    for (let k = clickables.length - 1; k >= 0; k--) if (clickables[k].userData.open) clickables.splice(k, 1);
    clickables.push(openBtn);
  }

  const TW = 12;
  topbar.add(rbox(TW, .72, .1, .2, PANEL));
  { const z = .054;
    [[0, .1, 0xf24e1e], [0, -.02, 0xa259ff], [0, -.14, 0x1abcfe], [.12, .1, 0xff7262], [.12, -.02, 0x0acf83]].forEach(([a, b, c]) => { const d = new THREE.Mesh(new THREE.SphereGeometry(.055, 16, 12), mat(c, .4)); d.position.set(-TW / 2 + .4 + a, b + .02, z); topbar.add(d); });
    put(topbar, UI, "Anish's files  /", .17, MUTED, -TW / 2 + .8, .09, z);
    put(topbar, UI, 'UX', .17, WHITE, -TW / 2 + .8 + measure(UI, "Anish's files  / ", .17) + .08, .09, z);
    [0xf24e1e, 0x14ae5c, 0x9747ff].forEach((c, k) => { const s = new THREE.Mesh(new THREE.SphereGeometry(.14, 20, 14), mat(c, .35)); s.position.set(TW / 2 - 2.75 + k * .24, 0, z + .02); topbar.add(s); });
    const play = rbox(.62, .42, .05, .08, FIELD); play.position.set(TW / 2 - 1.75, 0, z); topbar.add(play);
    const tri = new THREE.Shape(); tri.moveTo(-.07, -.09); tri.lineTo(.1, 0); tri.lineTo(-.07, .09); tri.closePath();
    const tm = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: .04, bevelEnabled: false }), WHITE); tm.position.set(TW / 2 - 1.75, 0, z + .025); topbar.add(tm);
    const share = rbox(.95, .42, .06, .08, BLU); share.position.set(TW / 2 - .75, 0, z); topbar.add(share);
    put(topbar, UI, 'Share', .15, WHITE, TW / 2 - .75, .085, z + .035, { align: 'center' });
  }

  const comp = new THREE.Mesh(new THREE.OctahedronGeometry(.42, 0), new THREE.MeshStandardMaterial({ color: 0x9747ff, emissive: 0x3d1a80, roughness: .4 }));
  comp.castShadow = true; scene.add(comp);

  function cursor(name, color) {
    const g = new THREE.Group(), s = new THREE.Shape();
    s.moveTo(0, 0); s.lineTo(0, -.6); s.lineTo(.15, -.46); s.lineTo(.28, -.72); s.lineTo(.37, -.68); s.lineTo(.25, -.42); s.lineTo(.45, -.42); s.closePath();
    g.add(new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: .05, bevelEnabled: true, bevelThickness: .01, bevelSize: .015, bevelSegments: 1 }), mat(color, .45)));
    const tw = measure(UI, name, .15) + .3, tag = rbox(tw, .3, .06, .1, mat(color, .45)); tag.position.set(.5 + tw / 2, -.8, 0); g.add(tag);
    put(g, UI, name, .15, WHITE, .65, -.8 + .085, .035); scene.add(g); return g;
  }
  const crowd = [{ g: cursor('Anish', 0xf24e1e), a: .4, r: 1.6, y: 3.3, s: .22 }];
  const you = cursor('you', BLUE);

  // ---------- layout from the frustum ----------
  let portrait = false, ringScale = 1, camZ = 14, sheetFrac = .46;
  function layout() {
    const r = canvas.getBoundingClientRect(); if (!r.width) return; renderer.setSize(r.width, r.height, false);
    camera.aspect = r.width / r.height; portrait = camera.aspect < .9;
    camera.fov = portrait ? 46 : 40; camera.updateProjectionMatrix();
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
      const tb = Math.min(1, halfW * 1.7 / TW); topbar.scale.setScalar(tb); topbar.position.set(0, halfH * .82 + .9, -1.5); topbar.visible = true;
      camera.clearViewOffset();
    } else {
      // phone: the frames fill the space between the HTML header and the bottom sheet
      camZ = R + 8.2;
      const dF = camZ - R, halfW = tan * dF * camera.aspect;
      ringScale = Math.min(1.1, (halfW * 2 * .9) / (FW + .2));
      layers.visible = design.visible = topbar.visible = false;
      const w = r.width, h = r.height; camera.setViewOffset(w, h, 0, h * sheetFrac * .5 - h * .03, w, h);
    }
    ring.scale.setScalar(ringScale);
  }
  layout(); addEventListener('resize', layout);

  // ---------- input ----------
  let progress = 0, drag = 0, dragV = 0, angle = 0, vel = 0, active = -1, mx = 0, my = 0, down = null, moved = 0, snapT = 0;
  const ray = new THREE.Raycaster(), v2 = new THREE.Vector2(), youPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -3), tmp = new THREE.Vector3();
  const setPtr = e => { const r = canvas.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width * 2 - 1; my = -((e.clientY - r.top) / r.height * 2 - 1); };
  canvas.addEventListener('pointerdown', e => { setPtr(e); down = { x: e.clientX, d: drag }; moved = 0; });
  canvas.addEventListener('pointermove', e => {
    setPtr(e); if (!down) { hover(); return; }
    const r = canvas.getBoundingClientRect(), dx = e.clientX - down.x; moved = Math.max(moved, Math.abs(dx));
    const nd = down.d - dx / r.width * (portrait ? 1.6 : 2.6); dragV = nd - drag; drag = nd;
  });
  canvas.addEventListener('pointercancel', () => { down = null; });
  function pick() {
    v2.set(mx, my); ray.setFromCamera(v2, camera);
    return ray.intersectObjects(portrait ? frames.map(f => f.img) : [...clickables, ...frames.map(f => f.img)], false)[0];
  }
  function hover() { const h = pick(); canvas.style.cursor = h ? 'pointer' : 'grab'; if (openBtn) openBtn.scale.setScalar(h && h.object === openBtn ? 1.04 : 1); }
  canvas.addEventListener('pointerup', () => {
    if (down && moved < 6) {
      const hit = pick();
      if (hit) {
        const o = hit.object;
        if (o.userData.open) onOpen(projects[active]);
        else if (o.userData.go !== undefined) goTo(o.userData.go);
        else { const k = frames.findIndex(f => f.img === o); if (k >= 0) { if (k === active) onOpen(projects[k]); else goTo(k); } }
      }
    }
    down = null; snapT = 0;
  });
  let useScroll = true;
  const target = () => (useScroll ? progress * (n - 1) : 0) + drag;
  function goTo(k) { drag += k - Math.round(Math.max(0, Math.min(n - 1, target()))); dragV = 0; snapT = 0; }

  // ---------- loop ----------
  const clock = new THREE.Clock(); let paused = false;
  function frame() {
    requestAnimationFrame(frame);
    if (paused) { clock.getDelta(); return; }
    const dt = Math.min(.05, clock.getDelta()), t = clock.elapsedTime;
    if (!down) { drag += dragV; dragV *= .9; snapT += dt; if (snapT > .25) { const ti = target(), sn = Math.round(Math.max(0, Math.min(n - 1, ti))); drag += (sn - ti) * .08; } }
    const goal = -Math.max(-.35, Math.min(n - .65, target())) * step, prev = angle;
    angle += (goal - angle) * (RM ? 1 : .09); vel = vel * .85 + (angle - prev) * 6; ring.rotation.y = angle;
    const idx = ((Math.round(-angle / step) % n) + n) % n;
    if (idx !== active) { active = idx; buildDesign(idx); onActive(projects[idx], idx); }
    const hl = layers.userData.hl; hl.position.y += (layers.userData.rowY[active] - hl.position.y) * .25;
    frames.forEach((f, i) => {
      const on = i === active; f.sel.visible = on; f.pin.visible = on && !portrait;
      f.tab.visible = Math.cos(f.a + angle) > .35;   // no mirrored labels on frames facing away
      f.fm.uniforms.uDim.value += ((on ? 0 : 1) - f.fm.uniforms.uDim.value) * .1;
      f.fm.uniforms.uBend.value = RM ? 0 : Math.max(-1.6, Math.min(1.6, vel * 6));
      f.pin.position.y = -FH / 2 - .2 + Math.sin(t * 1.4) * .03;
    });
    comp.position.set(-5.4 * ringScale, -.4 + Math.sin(t * .8) * .15, -7); comp.rotation.y += dt * .4;
    crowd.forEach(o => { o.a += dt * o.s; o.g.position.set(Math.sin(o.a) * o.r * ringScale, o.y + Math.sin(t + o.r) * .25, -2 + Math.cos(o.a) * .8); o.g.quaternion.copy(camera.quaternion); o.g.visible = !portrait; });
    you.visible = !portrait;
    v2.set(mx, my); ray.setFromCamera(v2, camera); if (ray.ray.intersectPlane(youPlane, tmp)) { you.position.lerp(tmp, .25); you.quaternion.copy(camera.quaternion); }
    camera.position.set(portrait ? 0 : mx * .6, portrait ? 1.6 : 2.1 + my * .35, camZ); camera.lookAt(0, portrait ? .85 : 1.05, 0);
    renderer.render(scene, camera);
  }
  requestAnimationFrame(frame);
  return {
    setProgress: p => { progress = p; }, goTo, relayout: layout,
    setScrollDriven: on => { if (useScroll !== on) { drag = target() - (on ? progress * (n - 1) : 0); useScroll = on; } },
    setPaused: v => { paused = v; },
    get active() { return active; }
  };
}
