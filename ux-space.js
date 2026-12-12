// UX space: the pieces of a Figma file (dark theme) floating free in 3D space.
// Drag to orbit, scroll or pinch to zoom, click a piece to fly to it and use it.
// Pieces: five project frames with Design panels, auto layout, components, the pen tool,
// comments, a toolbar, cursors and the locked Game design page.
import * as THREE from './three.module.min.js';
import { loadFont, text3D, wrap, measure } from './text3d.js';

const BG = 0x1e1e1e, BLUE = 0x0d99ff, PINK = 0xff24bd, PURPLE = 0x9747ff;

export async function startSpace({ canvas, projects, onOpen, onEnd, onFocus }) {
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [UI, HAND] = await Promise.all([loadFont('fonts/hand/inter-glyphs.json'), loadFont('fonts/hand/hand-glyphs.json')]);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(BG);
  scene.fog = new THREE.Fog(BG, 22, 60);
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


  // ---------- space: a far shell of dots, Figma's canvas grid turned into stars ----------
  {
    const N = 1600, pos = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) { const u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2, r = 40 + Math.random() * 20, s = Math.sqrt(1 - u * u); pos.set([r * s * Math.cos(th), r * u, r * s * Math.sin(th)], i * 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0x6a6a6a, size: .12, sizeAttenuation: true, fog: false })));
  }
  key.position.set(-8, 12, 14);

  // ---------- pieces ----------
  const pieces = [];   // { group, home, size:{w,h}, title }
  function makePiece(content, w, h, opts = {}) {
    const g = new THREE.Group(); g.add(content); scene.add(g);
    const hit = new THREE.Mesh(new THREE.BoxGeometry(w, h, .4), new THREE.MeshBasicMaterial({ visible: false })); g.add(hit);
    const p = { group: g, w, h, title: opts.title || '', hit, phase: Math.random() * 6 }; hit.userData.piece = p; g.userData.piece = p;
    pieces.push(p); return g;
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


  // the title piece at the centre
  {
    const g = new THREE.Group();
    put(g, HAND, 'UX', 1.9, WHITE, 0, 2.1, 0, { align: 'center', depth: .3 });
    put(g, UI, "Anish's files  /  UX", .24, MUTED, 0, -.05, 0, { align: 'center' });
    put(g, UI, 'Drag to look around. Click any piece to fly to it.', .17, TXT, 0, -.5, 0, { align: 'center' });
    makePiece(g, 6.5, 4, { title: 'UX' });
  }
  // project pieces: a frame and its Design panel
  const frameGroups = [];
  projects.forEach(p => {
    const g = new THREE.Group(), FW = 4.4, PW = 3, PH = 4.3, FH = FW * 10 / 16;
    const f = frameMesh(p, FW), panel = designPanel(p, PW, PH);
    f.position.set(-(PW + .5) / 2, .3, 0); panel.position.set((FW + .5) / 2, 0, .2); panel.rotation.y = -.15;
    g.add(f, panel); frameGroups.push(g);
    makePiece(g, FW + PW + .7, Math.max(FH + 1, PH), { title: p.name });
  });
  autoLayout(); components(); penTool(); comments();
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
    makePiece(g, W, H + 1.8, { title: 'Auto layout', tool: 'move' });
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
    makePiece(g, 6.4, 4.4, { title: 'Components' });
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
    makePiece(g, W, H + 1.8, { title: 'Pen tool', tool: 'pen' });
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
    makePiece(g, W, H + 1.8, { title: 'Comments', tool: 'comment' });
  }

  // ---------- last stop: the next page ----------
  {
    const g = new THREE.Group();
    const door = rbox(4.6, 3.2, .12, .12, mat(0x262626, 0, .85)); g.add(door);
    const lockB = rbox(.7, .55, .2, .08, MUTED); lockB.position.set(0, .2, .12); g.add(lockB);
    const shackle = new THREE.Mesh(new THREE.TorusGeometry(.22, .05, 12, 24, Math.PI), MUTED); shackle.position.set(0, .48, .12); g.add(shackle);
    put(g, HAND, 'Game design', .5, WHITE, 0, -.25, .08, { align: 'center', depth: .08 });
    put(g, UI, 'Next page. A 3D game world, being built.', .13, MUTED, 0, -1.25, .08, { align: 'center' });
    const btn = rbox(2.6, .42, .08, .1, BLU); btn.position.set(0, -2.15, .05); g.add(btn);
    put(g, UI, 'See the games for now', .14, WHITE, 0, -2.065, .1, { align: 'center' });
    click(btn, () => onEnd());
    makePiece(g, 4.8, 4.9, { title: 'Game design' });
  }


  // a floating toolbar piece
  {
    const g = new THREE.Group(); g.add(rbox(4.2, .8, .1, .3, PANEL));
    const icons = ['V', 'F', 'P', 'T', 'C'], names = ['Move', 'Frame', 'Pen', 'Text', 'Comment'];
    icons.forEach((ic, k) => { const b = rbox(.62, .56, .06, .12, k === 0 ? BLU : FIELD); b.position.set(-1.6 + k * .8, 0, .06); g.add(b); put(g, UI, ic, .2, WHITE, -1.6 + k * .8, .1, .1, { align: 'center' }); click(b, () => { g.children.forEach(c => { if (c.userData.tool !== undefined) c.material = FIELD; }); b.material = BLU; }); b.userData.tool = k; });
    put(g, UI, 'Toolbar', .12, MUTED, -2.1, .75, 0);
    makePiece(g, 4.4, 1.6, { title: 'Toolbar' });
  }
  // multiplayer cursor that follows you through the file
  function cursor(name, color) {
    const g = new THREE.Group(), s = new THREE.Shape();
    s.moveTo(0, 0); s.lineTo(0, -.6); s.lineTo(.15, -.46); s.lineTo(.28, -.72); s.lineTo(.37, -.68); s.lineTo(.25, -.42); s.lineTo(.45, -.42); s.closePath();
    g.add(new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: .05, bevelEnabled: true, bevelThickness: .01, bevelSize: .015, bevelSegments: 1 }), mat(color, .45)));
    const tw = measure(UI, name, .15) + .3, tag = rbox(tw, .3, .06, .1, mat(color, .45)); tag.position.set(.5 + tw / 2, -.8, 0); g.add(tag);
    put(g, UI, name, .15, WHITE, .65, -.8 + .085, .035); g.scale.setScalar(.7); scene.add(g); return g;
  }

  const crowd = [cursor('Anish', 0xf24e1e), cursor('recruiter', 0x14ae5c), cursor('you?', BLUE)].map((g, k) => ({ g, a: k * 2.1, r: 7 + k * 2.5, y: (k - 1) * 2.4, s: (k % 2 ? -1 : 1) * (.07 + k * .02) }));
  const bits = [];
  for (let k = 0; k < 7; k++) { const m = k % 2 ? new THREE.Mesh(new THREE.OctahedronGeometry(.35 + Math.random() * .3, 0), PUR) : new THREE.Mesh(new THREE.OctahedronGeometry(.4 + Math.random() * .3, 0), new THREE.MeshBasicMaterial({ color: PURPLE, wireframe: true })); const a = Math.random() * 6.28, r = 5 + Math.random() * 14; m.position.set(Math.cos(a) * r, (Math.random() - .5) * 10, Math.sin(a) * r); scene.add(m); bits.push(m); }

  // ---------- arrange the pieces around the title, in a loose shell ----------
  function arrange() {
    const rest = pieces.slice(1), n = rest.length;
    pieces[0].home = new THREE.Vector3(0, 0, 0);
    rest.forEach((p, i) => {
      const a = i / n * Math.PI * 2 + .3, ring = i % 2, R = ring ? 15 : 12.5, y = (ring ? 3.2 : -2.6) + Math.sin(i * 1.7) * .8;
      p.home = new THREE.Vector3(Math.sin(a) * R, y, Math.cos(a) * R);
    });
    pieces.forEach(p => { p.scatter = p.home.clone(); p.group.position.copy(p.home); });
  }
  arrange();
  // Tidy up, like Figma's: every piece snaps into a neat grid facing you
  let tidy = false, aimTheta = null, aimPhi = null;
  function tidyHomes() {
    const rest = pieces.slice(1), cols = camera.aspect < .9 ? 2 : 3, cw = 9.6, ch = 6.4, rows = Math.ceil(rest.length / cols);
    pieces[0].tidy = new THREE.Vector3(0, (rows * ch) / 2 + 2.2, 0);
    rest.forEach((p, i) => { const r = Math.floor(i / cols), c = i % cols, inRow = Math.min(cols, rest.length - r * cols);
      p.tidy = new THREE.Vector3((c - (inRow - 1) / 2) * cw, (rows / 2 - r - .5) * ch, 0); });
    return { w: cols * cw, h: rows * ch + 7.5 };
  }
  function setTidy(on) {
    tidy = on; focused = null; onFocus && onFocus(null);
    if (on) { const box = tidyHomes(); pieces.forEach(p => p.home = p.tidy.clone()); aimTheta = 0; aimPhi = Math.PI / 2;
      const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)); goalRadius = Math.min(R_MAX_T, Math.max((box.w / 2) / (tan * camera.aspect), (box.h / 2) / tan) * 1.05);
      goalTarget.set(0, 1.6, 0); }
    else { pieces.forEach(p => p.home = p.scatter.clone()); goalTarget.set(0, 0, 0); goalRadius = 30; aimPhi = 1.25; }
  }

  // ---------- camera: orbit with inertia, zoom, fly-to ----------
  const target = new THREE.Vector3(), goalTarget = new THREE.Vector3();
  let theta = .35, phi = 1.25, radius = 30, goalRadius = 30, vTheta = 0, vPhi = 0, idle = 0, focused = null;
  const R_MIN = 4, R_MAX = 34, R_MAX_T = 70;
  function size() { const r = canvas.getBoundingClientRect(); if (!r.width) return; renderer.setSize(r.width, r.height, false); camera.aspect = r.width / r.height; camera.fov = camera.aspect < .9 ? 58 : 42; camera.updateProjectionMatrix(); }
  size(); addEventListener('resize', size);
  function fitRadius(p) { const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)); return Math.max((p.w / 2) / (tan * camera.aspect), (p.h / 2) / tan) * 1.15 + .6; }
  function focus(p) {
    focused = p; idle = 0;
    if (!p) { if (tidy) { setTidy(true); } else { goalTarget.set(0, 0, 0); goalRadius = 30; } onFocus && onFocus(null); return; }
    goalTarget.copy(p.group.position); goalRadius = fitRadius(p);
    // swing round so we face the piece from outside the shell
    const dir = p.group.position.clone().setY(0); if (!tidy && dir.lengthSq() > .1) { const want = Math.atan2(dir.x, dir.z); let d = want - theta; d = Math.atan2(Math.sin(d), Math.cos(d)); theta += d; }
    if (!tidy) phi = 1.45; onFocus && onFocus(p.title);
  }

  // ---------- input ----------
  const ray = new THREE.Raycaster(), v2 = new THREE.Vector2();
  let down = null, dragging = null, moved = 0, last = null;
  const ptr = e => { const r = canvas.getBoundingClientRect(); v2.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height * 2 - 1)); ray.setFromCamera(v2, camera); };
  const pieceOf = o => { while (o && !(o.userData && o.userData.piece)) o = o.parent; return o && o.userData.piece; };
  function pick() { const objs = [...clickables, ...pieces.map(p => p.hit)]; return ray.intersectObjects(objs, false); }
  canvas.addEventListener('pointerdown', e => {
    ptr(e); down = { x: e.clientX, y: e.clientY }; last = { x: e.clientX, y: e.clientY }; moved = 0; idle = 0;
    const hits = pick(), h = hits.find(x => x.object.userData.drag);
    if (h && focused && pieceOf(h.object) === focused) { dragging = { obj: h.object, plane: new THREE.Plane().setFromNormalAndCoplanarPoint(camera.getWorldDirection(new THREE.Vector3()).negate(), h.point) }; }
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', e => {
    ptr(e);
    if (down) {
      moved = Math.max(moved, Math.hypot(e.clientX - down.x, e.clientY - down.y));
      if (dragging) { const p = new THREE.Vector3(); if (ray.ray.intersectPlane(dragging.plane, p)) dragging.obj.userData.drag(p); }
      else { const r = canvas.getBoundingClientRect(); vTheta = -(e.clientX - last.x) / r.width * 4; vPhi = -(e.clientY - last.y) / r.height * 2.4; theta += vTheta; phi = Math.max(.35, Math.min(2.6, phi + vPhi)); }
      last = { x: e.clientX, y: e.clientY }; return;
    }
    const h = pick()[0]; canvas.style.cursor = h ? (pieceOf(h.object) === focused ? (h.object.userData.drag ? 'grab' : 'pointer') : 'zoom-in') : 'grab';
  });
  const up = () => {
    if (down && !dragging && moved < 7) {
      const hits = pick();
      const inner = hits.find(x => (x.object.userData.click || x.object.userData.tapAt) && pieceOf(x.object) === focused);
      if (inner) { const o = inner.object; if (o.userData.tapAt) o.userData.tapAt(inner.point); else o.userData.click(inner.point); }
      else if (hits[0]) { const p = pieceOf(hits[0].object); if (p && p !== focused) focus(p); }
      else focus(null);
    }
    down = null; dragging = null;
  };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', () => { down = null; dragging = null; });
  canvas.addEventListener('wheel', e => {
    // zoom toward whatever is under the cursor; fully zoomed out, the page scrolls on
    const out = e.deltaY > 0, maxR = tidy ? R_MAX_T : R_MAX;
    if (out && goalRadius >= maxR - .01 && !focused) return;
    e.preventDefault(); idle = 0;
    if (focused && out) { focused = null; onFocus && onFocus(null); }
    ptr(e);
    const hit = ray.intersectObjects(pieces.map(p => p.hit), false)[0];
    let point = hit ? hit.point : null;
    if (!point) { const pl = new THREE.Plane().setFromNormalAndCoplanarPoint(camera.getWorldDirection(new THREE.Vector3()).negate(), goalTarget); point = new THREE.Vector3(); if (!ray.ray.intersectPlane(pl, point)) point = goalTarget.clone(); }
    const nr = Math.max(R_MIN, Math.min(maxR, goalRadius * (1 + Math.max(-.5, Math.min(.5, e.deltaY * .0015)))));
    const k = 1 - nr / goalRadius;          // move the target toward the point by the share we zoomed
    goalTarget.lerp(point, Math.max(-.6, Math.min(.85, k)));
    if (out && nr >= maxR - .5) goalTarget.lerp(tidy ? new THREE.Vector3(0, .8, 0) : new THREE.Vector3(), .3);
    goalRadius = nr;
  }, { passive: false });
  addEventListener('keydown', e => { if (e.key === 'Escape' && focused) focus(null); });

  // ---------- loop ----------
  let paused = false; const clock = new THREE.Clock(), tmp = new THREE.Vector3(), q = new THREE.Quaternion(), m4 = new THREE.Matrix4();
  function frame() {
    requestAnimationFrame(frame);
    if (paused) { clock.getDelta(); return; }
    const dt = Math.min(.05, clock.getDelta()), t = clock.elapsedTime;
    if (!down) { theta += vTheta; phi = Math.max(.35, Math.min(2.6, phi + vPhi)); vTheta *= .92; vPhi *= .9; idle += dt; if (idle > 4 && !focused && !tidy && !RM) theta += dt * .05; }
    if (aimTheta !== null) { let d = aimTheta - theta; d = Math.atan2(Math.sin(d), Math.cos(d)); theta += d * .08; if (Math.abs(d) < .002) aimTheta = null; }
    if (aimPhi !== null) { phi += (aimPhi - phi) * .08; if (Math.abs(aimPhi - phi) < .002) aimPhi = null; }
    target.lerp(goalTarget, RM ? 1 : .07);
    scene.fog.near = Math.max(22, radius * .9); scene.fog.far = Math.max(60, radius * 2.2); radius += (goalRadius - radius) * (RM ? 1 : .07);
    camera.position.set(target.x + radius * Math.sin(phi) * Math.sin(theta), target.y + radius * Math.cos(phi), target.z + radius * Math.sin(phi) * Math.cos(theta));
    camera.lookAt(target);
    key.target.position.copy(target);
    // pieces drift and turn to face you, so the text always reads
    pieces.forEach(p => {
      const still = p === focused;
      const bob = still || tidy ? 0 : Math.sin(t * .6 + p.phase) * .35;
      // when you fly to one piece, the rest drift out of the way so nothing sits in front of it
      if (!p.cur) p.cur = p.home.clone();
      const goal = tmp.copy(p.home);
      if (focused && !still && !tidy) goal.add(p.home.clone().sub(focused.home).setY(0).normalize().multiplyScalar(9));
      p.cur.lerp(goal, tidy ? .09 : .05);
      p.group.position.set(p.cur.x, p.cur.y + bob, p.cur.z);
      const sc = focused && !still && !tidy ? .75 : 1; p.group.scale.setScalar(p.group.scale.x + (sc - p.group.scale.x) * .06);
      if (tidy) q.identity(); else { m4.lookAt(camera.position, p.group.position, camera.up); q.setFromRotationMatrix(m4); }
      const tilt = still || tidy ? 0 : Math.sin(t * .4 + p.phase) * .05;
      const e = new THREE.Euler().setFromQuaternion(q, 'YXZ'); e.z += tilt; q.setFromEuler(e);
      p.group.quaternion.slerp(q, still ? .2 : .06);
    });
    if (focused) { goalTarget.copy(focused.cur || focused.home); }
    crowd.forEach(o => { o.a += dt * o.s; o.g.position.set(Math.sin(o.a) * o.r, o.y + Math.sin(t + o.r) * .5, Math.cos(o.a) * o.r); o.g.quaternion.copy(camera.quaternion); });
    bits.forEach((b, k) => { b.rotation.y += dt * .3; b.rotation.x += dt * .17; b.position.y += Math.sin(t * .5 + k) * .002; });
    ticks.forEach(fn => fn(dt, t));
    renderer.render(scene, camera);
  }
  requestAnimationFrame(frame);
  return { setPaused: v => { paused = v; }, relayout: size, back: () => focus(null), setProgress: () => {}, tidy: on => setTidy(on), get isTidy() { return tidy; } };
}
