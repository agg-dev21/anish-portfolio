// UX journey: a Figma file (dark theme) you fly through in 3D.
// Scroll moves the camera along the prototype connections from stop to stop.
// Stops: the file, five project frames with their Design panels, and four Figma features
// you can use: auto layout, components, the pen tool and comments. A toolbar rides with the camera.
import * as THREE from './three.module.min.js';
import { loadFont, text3D, wrap, measure } from './text3d.js';

const BG = 0x1e1e1e, BLUE = 0x0d99ff, PINK = 0xff24bd, PURPLE = 0x9747ff;

export async function startJourney({ canvas, projects, onOpen, onEnd, onStop }) {
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [UI, HAND] = await Promise.all([loadFont('fonts/hand/inter-glyphs.json'), loadFont('fonts/hand/hand-glyphs.json')]);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(BG);
  scene.fog = new THREE.Fog(BG, 13, 24);
  const camera = new THREE.PerspectiveCamera(42, 1, .1, 120); scene.add(camera);
  scene.add(new THREE.AmbientLight(0xffffff, 1.05));
  const key = new THREE.DirectionalLight(0xffffff, 1.5); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 8;
  Object.assign(key.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: .5, far: 60 }); scene.add(key, key.target);
  const rim = new THREE.DirectionalLight(0x8ab8ff, .55); rim.position.set(8, 4, 6); scene.add(rim);

  // ---------- kit ----------
  const MC = {};
  const mat = (c, e = .25, r = .55) => MC[c + '|' + e] || (MC[c + '|' + e] = new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: e, roughness: r, metalness: .05 }));
  const TXT = mat(0xe6e6e6, .35), WHITE = mat(0xffffff, .5), MUTED = mat(0x9a9a9a, .25), PANEL = mat(0x2c2c2c, 0, .85), FIELD = mat(0x383838, .05, .8),
    LINE = mat(0x3d3d3d, .05), BLU = mat(BLUE, .45, .4), ORANGE = mat(0xff8a65, .4), PNK = mat(PINK, .5), PUR = mat(PURPLE, .45);
  const glass = (c, o) => new THREE.MeshStandardMaterial({ color: c, transparent: true, opacity: o, roughness: .6 });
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
  const fit = (t, maxW) => { const w = t.geometry.userData.width; if (w > maxW) t.scale.setScalar(maxW / w); return t; };
  const clickables = [], ticks = [];
  const click = (mesh, fn, opts = {}) => { mesh.userData.click = fn; mesh.userData.drag = opts.drag; clickables.push(mesh); return mesh; };

  // ---------- the canvas floor ----------
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.ShaderMaterial({
    transparent: true,
    vertexShader: `varying vec3 vW; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `varying vec3 vW; uniform vec3 uCam; void main(){ vec2 g=fract(vW.xz*1.5)-.5; float d=smoothstep(.06,.035,length(g)); float f=smoothstep(26.,4.,length(vW.xz-uCam.xz)); gl_FragColor=vec4(vec3(.42),d*.5*f); }`,
    uniforms: { uCam: { value: new THREE.Vector3() } }
  }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -1.6; scene.add(floor);
  const shadowFloor = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.ShadowMaterial({ opacity: .35 }));
  shadowFloor.rotation.x = -Math.PI / 2; shadowFloor.position.y = -1.59; shadowFloor.receiveShadow = true; scene.add(shadowFloor);

  // ---------- layout ----------
  let portrait = innerWidth < innerHeight;
  const stops = [];      // { pos, w, h, group, tool, onEnter }
  const STEP = 22;
  function stopAt(i) { return new THREE.Vector3((i % 2 ? 1 : -1) * 3.2 * (i ? 1 : 0), 0, -i * STEP); }

  function makeStop(content, w, h, opts = {}) {
    const i = stops.length, pos = stopAt(i);
    const g = new THREE.Group(); g.position.copy(pos); g.add(content); scene.add(g);
    stops.push({ pos, w, h, group: g, tool: opts.tool || 'move', title: opts.title || '' });
    return g;
  }

  // a Design panel for a project (3D text, wrapped to width)
  function designPanel(p, PW, PH) {
    const g = new THREE.Group(), FZ = .074, X0 = -PW / 2 + .2;
    g.add(rbox(PW, PH, .14, .16, PANEL));
    let y = PH / 2 - .22;
    put(g, UI, 'Design', .14, WHITE, X0, y, FZ); put(g, UI, 'Prototype', .14, MUTED, X0 + .8, y, FZ); y -= .34;
    const d1 = rbox(PW, .012, .01, 0, LINE); d1.position.set(0, y, FZ); g.add(d1); y -= .2;
    put(g, UI, 'Frame', .1, MUTED, X0, y, FZ); y -= .18;
    fit(put(g, HAND, p.name, .4, WHITE, X0, y, FZ, { depth: .07 }), PW - .4); y -= .52;
    put(g, UI, 'Type', .1, MUTED, X0, y, FZ); y -= .19;
    const ty = `${p.label}, ${p.year}`; fit(put(g, UI, ty, .12, TXT, X0, y, FZ), PW - .4); y -= .3;
    if (p.award) {
      const aw = Math.min(PW - .4, measure(UI, p.award, .11) + .26), chip = rbox(aw, .28, .03, .07, glass(0xf24e1e, .22)); chip.position.set(X0 + aw / 2, y - .14, FZ); g.add(chip);
      fit(put(g, UI, p.award, .11, ORANGE, X0 + .13, y - .07, FZ + .015), aw - .26); y -= .44;
    }
    const d2 = rbox(PW, .012, .01, 0, LINE); d2.position.set(0, y, FZ); g.add(d2); y -= .2;
    put(g, UI, 'Description', .1, MUTED, X0, y, FZ); y -= .2;
    const btnY = -PH / 2 + .36, room = Math.max(1, Math.floor((y - (btnY + .32)) / .19)), ls = wrap(UI, p.line, .115, PW - .42), sh = ls.slice(0, room);
    sh.forEach((ln, k) => put(g, UI, k === sh.length - 1 && ls.length > sh.length ? ln.replace(/\s*\S*$/, '…') : ln, .115, TXT, X0, y - k * .19, FZ));
    const btn = rbox(PW - .4, .42, .08, .1, BLU); btn.position.set(0, btnY, FZ + .02); g.add(btn);
    put(g, UI, 'Open case study', .14, WHITE, 0, btnY + .085, FZ + .065, { align: 'center' });
    click(btn, () => onOpen(p));
    return g;
  }

  const loader = new THREE.TextureLoader();
  function frameMesh(p, FW) {
    const FH = FW * 10 / 16, g = new THREE.Group();
    const img = new THREE.Mesh(new THREE.PlaneGeometry(FW, FH), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 }));
    const t = loader.load(p.cover, tx => { const a = tx.image.width / tx.image.height, fa = FW / FH; if (a > fa) img.scale.set(1, fa / a, 1); else img.scale.set(a / fa, 1, 1); img.material.opacity = 1; });
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; img.material.map = t;
    img.position.z = .04; g.add(img);
    const hit = new THREE.Mesh(new THREE.PlaneGeometry(FW, FH), new THREE.MeshBasicMaterial({ visible: false })); hit.position.z = .05; g.add(hit);
    g.add(rbox(FW + .02, FH + .02, .07, .03, mat(new THREE.Color(p.bg || '#141414').getHex(), 0, .8)));
    put(g, UI, p.name, .16, MUTED, -FW / 2, FH / 2 + .36, 0);
    const sel = new THREE.Group(); sel.visible = false;
    sel.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(FW + .06, FH + .06)), new THREE.LineBasicMaterial({ color: BLUE })));
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, -1], [0, 1], [-1, 0], [1, 0]]) { const h = rbox(.14, .14, .05, .02, WHITE); h.position.set(a * (FW / 2 + .03), b * (FH / 2 + .03), .07); sel.add(h); }
    const pw = measure(UI, p.size, .13) + .28, pill = rbox(pw, .28, .06, .1, BLU); pill.position.set(0, -FH / 2 - .3, .04); sel.add(pill);
    put(sel, UI, p.size, .13, WHITE, 0, -FH / 2 - .3 + .075, .08, { align: 'center' });
    g.add(sel); g.userData = { sel, FW, FH };
    click(hit, () => { if (sel.visible) onOpen(p); else selectFrame(g); });
    return g;
  }
  let selected = null;
  function selectFrame(g) { if (selected) selected.userData.sel.visible = false; selected = g; if (g) g.userData.sel.visible = true; }

  // ---------- stop 0: the file opens ----------
  {
    const g = new THREE.Group();
    const title = put(g, HAND, 'UX', 1.6, WHITE, 0, 1.9, 0, { align: 'center', depth: .25 });
    put(g, UI, "Anish's files  /  UX  ·  5 frames", .2, MUTED, 0, .1, 0, { align: 'center' });
    put(g, UI, 'Scroll to explore the file. Click things: it works like Figma.', .16, TXT, 0, -.35, 0, { align: 'center' });
    const bar = rbox(7.4, .62, .1, .2, PANEL); bar.position.set(0, -1.05, 0); g.add(bar);
    [[0, .1, 0xf24e1e], [0, -.02, 0xa259ff], [0, -.14, 0x1abcfe], [.12, .1, 0xff7262], [.12, -.02, 0x0acf83]].forEach(([a, b, c]) => { const d = new THREE.Mesh(new THREE.SphereGeometry(.05, 14, 10), mat(c, .4)); d.position.set(-3.35 + a, -1.03 + b, .06); g.add(d); });
    put(g, UI, "Anish's files  /  UX", .15, TXT, -3.0, -.97, .055);
    const share = rbox(.85, .38, .06, .08, BLU); share.position.set(3.15, -1.05, .055); g.add(share);
    put(g, UI, 'Share', .13, WHITE, 3.15, -.975, .09, { align: 'center' });
    makeStop(g, 7.6, 4.6, { title: 'Start' });
  }

  // ---------- project stops + feature stops, interleaved ----------
  const features = [autoLayout, components, penTool, comments];
  const frameGroups = [];
  projects.forEach((p, i) => {
    const g = new THREE.Group(), FW = 4.4, PW = 3, PH = 4.3;
    const f = frameMesh(p, FW), panel = designPanel(p, PW, PH);
    g.add(f, panel); g.userData = { f, panel, FW, PW, PH }; frameGroups.push(g);
    makeStop(g, 0, 0, { title: p.name });
    if (features[i]) features[i]();
  });

  // ---------- feature: auto layout ----------
  function autoLayout() {
    const g = new THREE.Group(), W = 6.2, H = 2.6;
    const fr = rbox(W, H, .08, .08, mat(0x262626, 0, .8)); g.add(fr);
    put(g, UI, 'Auto layout', .2, WHITE, -W / 2, H / 2 + .55, 0);
    put(g, UI, 'Drag the pink handle to change the gap', .13, MUTED, -W / 2, H / 2 + .25, 0);
    const cards = [0, 1, 2].map(k => { const c = rbox(1.4, 1.5, .14, .12, mat([0x3a3a3a, 0x3a3a3a, 0x3a3a3a][k], .05, .7)); g.add(c); const bar = rbox(.9, .14, .03, .05, k === 1 ? BLU : FIELD); bar.position.set(0, .45, .08); c.add(bar); const l1 = rbox(1, .08, .02, .03, LINE); l1.position.set(0, .1, .08); c.add(l1); const l2 = rbox(.7, .08, .02, .03, LINE); l2.position.set(-.15, -.08, .08); c.add(l2); return c; });
    const gapMarks = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.BoxGeometry(1, .5, .02), glass(PINK, .35)); g.add(m); return m; });
    const gapLabel = new THREE.Group(); g.add(gapLabel);
    const track = rbox(4, .06, .04, .03, LINE); track.position.set(0, -H / 2 - .45, .05); g.add(track);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(.16, 24, 16), PNK); knob.position.set(0, -H / 2 - .45, .12); knob.castShadow = true; g.add(knob);
    let gap = .35, shown = -1;
    function layoutCards() {
      const total = 1.4 * 3 + gap * 2, x0 = -total / 2 + .7;
      cards.forEach((c, k) => { c.userData.tx = x0 + k * (1.4 + gap); if (c.userData.x === undefined) c.position.x = c.userData.tx; });
      gapMarks.forEach((m, k) => { m.userData.tx = x0 + .7 + k * (1.4 + gap) + gap / 2; m.scale.x = Math.max(.01, gap); });
      const val = Math.round(gap * 48);
      if (val !== shown) { shown = val; gapLabel.traverse(o => o.geometry && o.geometry.dispose()); gapLabel.clear(); put(gapLabel, UI, `gap ${val}`, .13, PNK, 0, -H / 2 - .02, .1, { align: 'center' }); }
    }
    layoutCards();
    knob.userData.tick = () => { cards.forEach(c => { c.position.x += (c.userData.tx - c.position.x) * .2; c.userData.x = c.position.x; }); gapMarks.forEach(m => { m.position.x += (m.userData.tx - m.position.x) * .2; m.position.z = .1; }); };
    click(knob, null, { drag: (pt) => { const local = g.worldToLocal(pt.clone()); const x = Math.max(-2, Math.min(2, local.x)); knob.position.x = x; gap = .05 + (x + 2) / 4 * .9; layoutCards(); } });
    knob.position.x = (gap - .05) / .9 * 4 - 2;
    ticks.push(knob.userData.tick);
    makeStop(g, W, H + 1.8, { title: 'Auto layout', tool: 'move' });
  }

  // ---------- feature: components ----------
  function components() {
    const g = new THREE.Group();
    put(g, UI, 'Components', .2, WHITE, -3.1, 2.15, 0);
    put(g, UI, 'Recolor the main component. Every instance follows.', .13, MUTED, -3.1, 1.85, 0);
    const mkBtn = (main) => { const b = new THREE.Group(); const body = rbox(2, .62, .12, .16, mat(BLUE, .45, .4)); b.add(body); put(b, UI, 'Hire Anish', .17, WHITE, 0, .1, .08, { align: 'center' }); b.userData.body = body; return b; };
    const main = mkBtn(true); main.position.set(-1.6, .75, 0); g.add(main);
    const dia = new THREE.Mesh(new THREE.OctahedronGeometry(.14, 0), PUR); dia.position.set(-2.75, 1.25, .1); g.add(dia);
    put(g, UI, 'Main component', .11, mat(PURPLE, .6), -2.55, 1.32, 0);
    const outline = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(2.2, .82)), new THREE.LineBasicMaterial({ color: PURPLE })); outline.position.set(-1.6, .75, .07); g.add(outline);
    const inst = [[1.6, .75], [-1.6, -.55], [1.6, -.55]].map(([x, y]) => { const b = mkBtn(); b.position.set(x, y, 0); g.add(b); const d = new THREE.Mesh(new THREE.OctahedronGeometry(.1, 0), new THREE.MeshBasicMaterial({ color: PURPLE, wireframe: true })); d.position.set(x - 1.12, y + .45, .1); g.add(d); return b; });
    const all = [main, ...inst], target = new THREE.Color(BLUE);
    [0x0d99ff, 0xf24e1e, 0x14ae5c, 0xffc700, 0x9747ff].forEach((c, k) => {
      const s = new THREE.Mesh(new THREE.SphereGeometry(.2, 24, 16), mat(c, .45, .35)); s.position.set(-1.2 + k * .6, -1.6, .15); s.castShadow = true; g.add(s);
      click(s, () => { target.set(c); s.scale.setScalar(1.25); setTimeout(() => s.scale.setScalar(1), 180); });
    });
    put(g, UI, 'Fill', .11, MUTED, -1.95, -1.52, 0);
    ticks.push(() => all.forEach((b, k) => { const m = b.userData.body.material; if (!m.userData.own) { b.userData.body.material = m.clone(); b.userData.body.material.userData.own = true; } const mm = b.userData.body.material; const lag = k ? .07 : .2; mm.color.lerp(target, lag); mm.emissive.lerp(target, lag); }));
    makeStop(g, 6.4, 4.4, { title: 'Components' });
  }

  // ---------- feature: pen tool ----------
  function penTool() {
    const g = new THREE.Group(), W = 6, H = 3.2;
    const board = rbox(W, H, .06, .1, mat(0x242424, 0, .9)); g.add(board);
    put(g, UI, 'Pen tool', .2, WHITE, -W / 2, H / 2 + .55, 0);
    put(g, UI, 'Click the board to place anchor points', .13, MUTED, -W / 2, H / 2 + .25, 0);
    const pts = [new THREE.Vector3(-2.2, -.6, .06), new THREE.Vector3(-.8, .8, .06), new THREE.Vector3(.6, -.5, .06)];
    const anchors = new THREE.Group(), pathG = new THREE.Group(); g.add(anchors, pathG);
    function redraw() {
      [anchors, pathG].forEach(x => { x.traverse(o => o.geometry && o.geometry.dispose()); x.clear(); });
      pts.forEach((p, k) => { const a = rbox(.16, .16, .05, .02, k === pts.length - 1 ? BLU : WHITE); a.position.copy(p).setZ(.12); anchors.add(a); });
      if (pts.length > 1) { const curve = new THREE.CatmullRomCurve3(pts.map(p => p.clone().setZ(.1)), false, 'catmullrom', .5); const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, pts.length * 24, .035, 8, false), WHITE); tube.castShadow = true; pathG.add(tube); }
    }
    redraw();
    click(board, null, { tap: true });
    board.userData.tapAt = pt => { const l = g.worldToLocal(pt.clone()); if (Math.abs(l.x) > W / 2 - .2 || Math.abs(l.y) > H / 2 - .2) return; if (pts.length > 12) pts.shift(); pts.push(new THREE.Vector3(l.x, l.y, .06)); redraw(); };
    const clr = rbox(.9, .36, .06, .08, FIELD); clr.position.set(W / 2 - .6, -H / 2 - .4, .04); g.add(clr);
    put(g, UI, 'Clear', .13, TXT, W / 2 - .6, -H / 2 - .325, .08, { align: 'center' });
    click(clr, () => { pts.length = 0; redraw(); });
    makeStop(g, W, H + 1.8, { title: 'Pen tool', tool: 'pen' });
  }

  // ---------- feature: comments ----------
  function comments() {
    const g = new THREE.Group(), W = 6, H = 3.2;
    const zone = rbox(W, H, .05, .1, mat(0x242424, 0, .9)); g.add(zone);
    put(g, UI, 'Comments', .2, WHITE, -W / 2, H / 2 + .55, 0);
    put(g, UI, 'Click anywhere on the board to leave a comment', .13, MUTED, -W / 2, H / 2 + .25, 0);
    const notes = ['love this', 'ship it', 'hire him', 'nice spacing', 'more of this', 'clean', 'ok this is good'];
    const pins = new THREE.Group(); g.add(pins); let n = 0;
    function pin(x, y, who, txt, col) {
      const p = new THREE.Group(); p.position.set(x, y, .06);
      const head = new THREE.Mesh(new THREE.SphereGeometry(.2, 24, 16), mat(col, .45)); head.position.z = .22; head.castShadow = true; p.add(head);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(.1, .22, 16), mat(col, .45)); tip.rotation.x = -Math.PI / 2; tip.position.z = .06; p.add(tip);
      put(p, UI, who, .14, WHITE, 0, .06, .42, { align: 'center' });
      const tw = measure(UI, txt, .12) + .3, card = rbox(tw, .32, .05, .09, FIELD); card.position.set(.3 + tw / 2, .05, .26); p.add(card);
      put(p, UI, txt, .12, TXT, .45, .11, .29);
      p.scale.setScalar(.01); p.userData.grow = 1; pins.add(p); if (pins.children.length > 7) { const o = pins.children[0]; pins.remove(o); o.traverse(q => q.geometry && q.geometry.dispose()); }
    }
    pin(-1.8, .7, 'A', 'start here', 0xf24e1e); pin(.6, -.6, 'R', 'clean', 0x14ae5c);
    click(zone, null, { tap: true });
    zone.userData.tapAt = pt => { const l = g.worldToLocal(pt.clone()); if (Math.abs(l.x) > W / 2 - .3 || Math.abs(l.y) > H / 2 - .3) return; pin(Math.min(l.x, W / 2 - 1.6), l.y, 'Y', notes[n++ % notes.length], BLUE); };
    ticks.push(() => pins.children.forEach(p => { if (p.userData.grow) { const s = p.scale.x + (1 - p.scale.x) * .2; p.scale.setScalar(s); if (s > .99) { p.scale.setScalar(1); p.userData.grow = 0; } } }));
    makeStop(g, W, H + 1.8, { title: 'Comments', tool: 'comment' });
  }

  // ---------- last stop: the next page ----------
  {
    const g = new THREE.Group();
    const door = rbox(4.6, 3.2, .12, .12, mat(0x262626, 0, .85)); g.add(door);
    const lockB = rbox(.7, .55, .2, .08, MUTED); lockB.position.set(0, .2, .12); g.add(lockB);
    const shackle = new THREE.Mesh(new THREE.TorusGeometry(.22, .05, 12, 24, Math.PI), MUTED); shackle.position.set(0, .48, .12); g.add(shackle);
    put(g, HAND, 'Game design', .5, WHITE, 0, -.25, .08, { align: 'center', depth: .08 });
    put(g, UI, 'Next page. A survival horror world, being built.', .13, MUTED, 0, -1.25, .08, { align: 'center' });
    const btn = rbox(2.6, .42, .08, .1, BLU); btn.position.set(0, -2.15, .05); g.add(btn);
    put(g, UI, 'See the games for now', .14, WHITE, 0, -2.065, .1, { align: 'center' });
    click(btn, () => onEnd());
    makeStop(g, 4.8, 4.9, { title: 'Game design' });
  }

  // ---------- prototype connections between stops (also the camera's route) ----------
  const noodles = new THREE.Group(); scene.add(noodles);
  function drawNoodles() {
    noodles.traverse(o => o.geometry && o.geometry.dispose()); noodles.clear();
    for (let i = 0; i < stops.length - 1; i++) {
      const a = stops[i].pos.clone().add(new THREE.Vector3(stops[i].wHalf || 2.5, -1.45, .4)), b = stops[i + 1].pos.clone().add(new THREE.Vector3(-(stops[i + 1].wHalf || 2.5), -1.45, .4));
      const mid = a.clone().lerp(b, .5).add(new THREE.Vector3(0, .05, 0));
      const curve = new THREE.CatmullRomCurve3([a, mid, b]);
      noodles.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 64, .018, 8, false), BLU));
      const dot = new THREE.Mesh(new THREE.SphereGeometry(.07, 16, 12), BLU); dot.position.copy(a); noodles.add(dot);
      const head = new THREE.Mesh(new THREE.ConeGeometry(.08, .2, 16), BLU); head.position.copy(b);
      head.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), curve.getTangent(1)); noodles.add(head);
    }
  }

  // ---------- toolbar riding with the camera ----------
  const hud = new THREE.Group(); camera.add(hud);
  const tools = ['move', 'pen', 'comment'];
  let tool = 'move', toolPinned = false;
  const tbBody = rbox(1.9, .5, .08, .22, mat(0x2c2c2c, .05, .8)); hud.add(tbBody);
  const toolBtns = {};
  const icon = {
    move: () => { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(0, -.2); s.lineTo(.05, -.15); s.lineTo(.09, -.23); s.lineTo(.12, -.22); s.lineTo(.08, -.14); s.lineTo(.15, -.14); s.closePath(); const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: .02, bevelEnabled: false }), WHITE); m.position.set(-.07, .11, 0); return m; },
    pen: () => { const s = new THREE.Shape(); s.moveTo(0, .12); s.lineTo(.09, -.02); s.lineTo(.04, -.11); s.lineTo(-.04, -.11); s.lineTo(-.09, -.02); s.closePath(); return new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: .02, bevelEnabled: false }), WHITE); },
    comment: () => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(.1, .1, .02, 20), WHITE); b.rotation.x = Math.PI / 2; b.position.y = .02; g.add(b); const t = new THREE.Mesh(new THREE.ConeGeometry(.05, .08, 3), WHITE); t.position.set(-.06, -.08, 0); t.rotation.z = .6; g.add(t); return g; },
  };
  tools.forEach((t, k) => {
    const b = rbox(.44, .38, .06, .1, FIELD); b.position.set(-.58 + k * .58, 0, .05); hud.add(b);
    const ic = icon[t](); ic.position.add(new THREE.Vector3(-.58 + k * .58, 0, .09)); hud.add(ic);
    toolBtns[t] = b; click(b, () => { setTool(t); toolPinned = true; });
  });
  function setTool(t) { tool = t; tools.forEach(k => { toolBtns[k].material = k === t ? BLU : FIELD; }); canvas.style.cursor = t === 'pen' ? 'crosshair' : t === 'comment' ? 'copy' : 'default'; }
  setTool('move');
  const stopLabel = new THREE.Group(); hud.add(stopLabel);
  let shownStop = -1;
  function labelStop(i) {
    if (i === shownStop) return; shownStop = i;
    stopLabel.traverse(o => o.geometry && o.geometry.dispose()); stopLabel.clear();
    put(stopLabel, UI, `${i + 1} / ${stops.length}   ${stops[i].title}`, .16, MUTED, 1.15, .07, .05);
    if (!toolPinned) setTool(stops[i].tool);
    onStop && onStop(i, stops.length);
  }

  // multiplayer cursor that follows you through the file
  function cursor(name, color) {
    const g = new THREE.Group(), s = new THREE.Shape();
    s.moveTo(0, 0); s.lineTo(0, -.6); s.lineTo(.15, -.46); s.lineTo(.28, -.72); s.lineTo(.37, -.68); s.lineTo(.25, -.42); s.lineTo(.45, -.42); s.closePath();
    g.add(new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: .05, bevelEnabled: true, bevelThickness: .01, bevelSize: .015, bevelSegments: 1 }), mat(color, .45)));
    const tw = measure(UI, name, .15) + .3, tag = rbox(tw, .3, .06, .1, mat(color, .45)); tag.position.set(.5 + tw / 2, -.8, 0); g.add(tag);
    put(g, UI, name, .15, WHITE, .65, -.8 + .085, .035); g.scale.setScalar(.7); scene.add(g); return g;
  }
  const anish = cursor('Anish', 0xf24e1e); anish.visible = false;

  // ---------- layout per aspect: positions and camera framing, so nothing overlaps ----------
  let cams = [];
  function layout() {
    const r = canvas.getBoundingClientRect(); if (!r.width) return; renderer.setSize(r.width, r.height, false);
    camera.aspect = r.width / r.height; portrait = camera.aspect < .9; camera.fov = portrait ? 50 : 42; camera.updateProjectionMatrix();
    const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    // project stops: frame + panel side by side on wide screens, stacked on tall ones
    frameGroups.forEach(g => {
      const { f, panel, FW, PW, PH } = g.userData, FH = FW * 10 / 16;
      if (!portrait) { f.position.set(-(PW + .5) / 2, .3, 0); panel.position.set((FW + .5) / 2, .3, .2); panel.rotation.y = -.18; }
      else { f.position.set(0, PH / 2 + .35 + FH / 2 + .2, 0); panel.position.set(0, 0, .2); panel.rotation.y = 0; }
    });
    cams = stops.map((s, i) => {
      let w = s.w, h = s.h, cy = 0;
      if (frameGroups.includes(s.group.children[0])) { const { FW, PW, PH } = s.group.children[0].userData, FH = FW * 10 / 16; if (!portrait) { w = FW + PW + .5; h = Math.max(FH + .9, PH); cy = .3; } else { w = Math.max(FW, PW); h = PH + .35 + FH + .6; cy = (FH + .55) / 2; } }
      s.wHalf = (portrait ? w / 2 : w / 2) * .9;
      const dist = Math.max((w / 2) / (tan * camera.aspect), (h / 2 + .45) / tan) * 1.12 + .3;
      const look = s.pos.clone().add(new THREE.Vector3(0, cy - .3, 0));
      return { pos: look.clone().add(new THREE.Vector3(0, .9, dist)), look };
    });
    const hs = portrait ? .34 : .3; hud.scale.setScalar(hs); hud.position.set(0, -tan * 3 + .25 * hs / .3 * .55 + .1, -3);
    stopLabel.visible = !portrait;
    drawNoodles();
  }

  // ---------- input ----------
  const ray = new THREE.Raycaster(), v2 = new THREE.Vector2();
  let down = null, dragging = null, moved = 0, mx = 0, my = 0;
  const ptr = e => { const r = canvas.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width * 2 - 1; my = -((e.clientY - r.top) / r.height * 2 - 1); v2.set(mx, my); ray.setFromCamera(v2, camera); };
  const hitTest = () => ray.intersectObjects(clickables, false)[0];
  canvas.addEventListener('pointerdown', e => { ptr(e); down = { x: e.clientX, y: e.clientY }; moved = 0; const h = hitTest(); if (h && h.object.userData.drag) { dragging = { obj: h.object, plane: new THREE.Plane().setFromNormalAndCoplanarPoint(new THREE.Vector3(0, 0, 1).applyQuaternion(h.object.parent.getWorldQuaternion(new THREE.Quaternion())), h.point) }; canvas.setPointerCapture(e.pointerId); e.preventDefault(); } });
  canvas.addEventListener('pointermove', e => {
    ptr(e); if (down) moved = Math.max(moved, Math.hypot(e.clientX - down.x, e.clientY - down.y));
    if (dragging) { const p = new THREE.Vector3(); if (ray.ray.intersectPlane(dragging.plane, p)) dragging.obj.userData.drag(p); return; }
    const h = hitTest(); canvas.style.cursor = h ? (h.object.userData.drag ? 'grab' : h.object.userData.tapAt ? (tool === 'pen' ? 'crosshair' : tool === 'comment' ? 'copy' : 'pointer') : 'pointer') : 'default';
  });
  const up = () => {
    if (down && !dragging && moved < 8) {
      const h = hitTest();
      if (h) { const o = h.object; if (o.userData.tapAt) o.userData.tapAt(h.point); else if (o.userData.click) o.userData.click(h.point); }
      else selectFrame(null);
    }
    down = null; dragging = null;
  };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', () => { down = null; dragging = null; });

  // ---------- camera along the route ----------
  let progress = 0, sp = 0;
  const curPos = new THREE.Vector3(), curLook = new THREE.Vector3(), tmpA = new THREE.Vector3(), tmpB = new THREE.Vector3();
  function sample(t, out, key) { // ease between stops so the camera settles at each one
    const n = cams.length - 1, x = Math.max(0, Math.min(n, t * n)), i = Math.min(n - 1, Math.floor(x)), f = x - i;
    const e = f < .5 ? 4 * f * f * f : 1 - Math.pow(-2 * f + 2, 3) / 2;
    const a = cams[i][key], b = cams[i + 1][key];
    out.lerpVectors(a, b, e); if (key === 'pos') out.y += Math.sin(e * Math.PI) * .8; out.z += Math.sin(e * Math.PI) * (key === 'pos' ? 2 : 0);
    return out;
  }
  layout(); addEventListener('resize', layout);
  sample(0, curPos, 'pos'); sample(0, curLook, 'look');
  let paused = false;
  const clock = new THREE.Clock();
  function frame() {
    requestAnimationFrame(frame);
    if (paused) { clock.getDelta(); return; }
    const dt = Math.min(.05, clock.getDelta()), t = clock.elapsedTime;
    sp += (progress - sp) * (RM ? 1 : .08);
    sample(sp, tmpA, 'pos'); sample(sp, tmpB, 'look');
    curPos.lerp(tmpA, .25); curLook.lerp(tmpB, .25);
    camera.position.copy(curPos).add(new THREE.Vector3(mx * .35, my * .2, 0)); camera.lookAt(curLook);
    key.position.copy(curLook).add(new THREE.Vector3(-5, 9, 9)); key.target.position.copy(curLook);
    floor.material.uniforms.uCam.value.copy(curLook);
    labelStop(Math.round(sp * (stops.length - 1)));
    anish.position.set(curLook.x - .2 + Math.sin(t * .7) * .4, curLook.y + 2.55 + Math.sin(t * 1.1) * .12, curLook.z - .6); anish.quaternion.copy(camera.quaternion);
    ticks.forEach(fn => fn(dt, t));
    renderer.render(scene, camera);
  }
  requestAnimationFrame(frame);
  return { setProgress: p => { progress = Math.max(0, Math.min(1, p)); }, setPaused: v => { paused = v; }, relayout: layout, get stops() { return stops.length; } };
}
