// UX world: Figma, if Figma were a 3D place.
// Dot-grid canvas floor, frames orbiting in a ring, selection handles, multiplayer cursors,
// FigJam stickies in Anish's handwriting, and frames that bend when you scroll fast.
import * as THREE from './three.module.min.js';

const BLUE = '#0d99ff', INK = '#1d2a6b', PAPER = 0xf4efe4;
const UI = '600 28px -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';

export function startUX({ canvas, projects, onActive, onOpen }) {
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(PAPER);
  scene.fog = new THREE.Fog(PAPER, 16, 34);
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);

  // ---------- canvas helpers ----------
  function canvasTex(w, h, draw) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d'); draw(x, w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
  }
  function plane(w, h, tex, opts = {}) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: opts.depthWrite ?? true, side: THREE.DoubleSide, fog: true }));
    return m;
  }

  // ---------- floor: the Figma dot grid, going on forever ----------
  const floorMat = new THREE.ShaderMaterial({
    transparent: true,
    uniforms: { uColor: { value: new THREE.Color(0x9a93a8) }, uFog: { value: new THREE.Color(PAPER) } },
    vertexShader: `varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `varying vec3 vW; uniform vec3 uColor; uniform vec3 uFog;
      void main(){ vec2 g = fract(vW.xz*1.6)-.5; float d = length(g); float dot = smoothstep(.07,.04,d);
        float fade = smoothstep(26.,6.,length(vW.xz)); gl_FragColor = vec4(uColor, dot*.55*fade); }`
  });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), floorMat);
  floor.rotation.x = -Math.PI / 2; floor.position.y = -1.2; scene.add(floor);

  // ---------- frames in an orbit ----------
  const ring = new THREE.Group(); scene.add(ring);
  const R = 6.2, FW = 4.4, FH = FW * 10 / 16, n = projects.length, step = Math.PI * 2 / n;
  const loader = new THREE.TextureLoader();
  const bendVert = `uniform float uBend; varying vec2 vUv; void main(){ vUv=uv; vec3 p=position; p.z -= uBend*(p.x*p.x)*.12; p.y += uBend*.08*sin(p.x*.8); gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`;
  const frames = projects.map((p, i) => {
    const g = new THREE.Group();
    const tex = loader.load(p.cover); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const mat = new THREE.ShaderMaterial({
      uniforms: { map: { value: tex }, uBend: { value: 0 }, uDim: { value: 0 }, uBg: { value: new THREE.Color(p.bg || '#e9e2d2') } },
      vertexShader: bendVert,
      fragmentShader: `uniform sampler2D map; uniform float uDim; uniform vec3 uBg; varying vec2 vUv;
        void main(){ vec4 c = texture2D(map, vUv); vec3 col = mix(uBg, c.rgb, c.a); col = mix(col, vec3(.957,.937,.894), uDim*.55); gl_FragColor = vec4(col,1.);
#include <colorspace_fragment>
        }`
    });
    const img = new THREE.Mesh(new THREE.PlaneGeometry(FW, FH, 24, 1), mat); g.add(img);
    // frame name tab, Figma style: small grey label above the top-left corner
    const lab = plane(2.4, .3, canvasTex(640, 80, (x, w, h) => { x.font = UI; x.fillStyle = '#7b7484'; x.textBaseline = 'middle'; x.fillText('#  ' + p.name, 4, h / 2); }));
    lab.position.set(-FW / 2 + 1.2, FH / 2 + .22, 0); g.add(lab);
    // selection: blue outline, 8 handles, size pill
    const sel = new THREE.Group();
    const line = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(FW + .04, FH + .04)), new THREE.LineBasicMaterial({ color: BLUE }));
    sel.add(line);
    const hGeo = new THREE.PlaneGeometry(.14, .14), hMat = new THREE.MeshBasicMaterial({ color: 0xffffff }), hEdge = new THREE.LineBasicMaterial({ color: BLUE });
    for (const [hx, hy] of [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]]) {
      const h = new THREE.Mesh(hGeo, hMat); h.position.set(hx * (FW / 2 + .02), hy * (FH / 2 + .02), .01); sel.add(h);
      const e = new THREE.LineSegments(new THREE.EdgesGeometry(hGeo), hEdge); e.position.copy(h.position); sel.add(e);
    }
    const pill = plane(1.3, .3, canvasTex(340, 80, (x, w, h) => { x.fillStyle = BLUE; x.beginPath(); x.roundRect(0, 0, w, h, 16); x.fill(); x.font = UI; x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(p.size || '1440 × 900', w / 2, h / 2 + 2); }));
    pill.position.set(0, -FH / 2 - .32, .01); sel.add(pill);
    g.add(sel); sel.visible = false;
    // a FigJam sticky in Anish's handwriting
    const sticky = plane(1.5, 1.5, canvasTex(400, 400, (x, w, h) => {
      x.fillStyle = ['#ffe58f', '#ffc0cb', '#b7f0c8', '#cbd8ff', '#ffd6a5'][i % 5]; x.shadowColor = 'rgba(0,0,0,.18)'; x.shadowBlur = 18; x.shadowOffsetY = 8;
      x.fillRect(18, 14, w - 36, h - 40); x.shadowColor = 'transparent';
      x.fillStyle = INK; x.font = '44px "Anish Hand"'; x.textBaseline = 'top';
      const words = (p.note || '').split(' '); let line = '', y = 50;
      for (const wd of words) { const t = line ? line + ' ' + wd : wd; if (x.measureText(t).width > w - 90) { x.fillText(line, 44, y); y += 54; line = wd; } else line = t; }
      x.fillText(line, 44, y);
    }));
    sticky.position.set(FW / 2 + .35, -FH / 2 + .25, .25); sticky.rotation.z = (i % 2 ? -1 : 1) * .07; g.add(sticky);
    const a = i * step;
    g.position.set(Math.sin(a) * R, .4, Math.cos(a) * R); g.rotation.y = a;
    ring.add(g);
    return { g, mat, sel, sticky, img, p };
  });

  // ---------- floating Figma bits around the world ----------
  const bits = [];
  function float(mesh, x, y, z, spin = 0) { mesh.position.set(x, y, z); mesh.userData = { y, spin, t: Math.random() * 6 }; scene.add(mesh); bits.push(mesh); return mesh; }
  // toolbar
  float(plane(4.2, .7, canvasTex(1200, 200, (x, w, h) => {
    x.fillStyle = '#2c2c2c'; x.beginPath(); x.roundRect(0, 0, w, h, 60); x.fill();
    x.strokeStyle = '#fff'; x.lineWidth = 7; x.lineCap = 'round'; x.lineJoin = 'round'; const cy = h / 2;
    x.fillStyle = BLUE; x.beginPath(); x.roundRect(60, 40, 120, 120, 26); x.fill();
    x.beginPath(); x.moveTo(100, 70); x.lineTo(100, 130); x.lineTo(115, 115); x.lineTo(135, 140); x.lineTo(142, 132); x.lineTo(124, 108); x.lineTo(145, 104); x.closePath(); x.stroke();
    x.strokeRect(250, 60, 80, 80); x.beginPath(); x.moveTo(250, 85); x.lineTo(330, 85); x.moveTo(275, 60); x.lineTo(275, 140); x.stroke();
    x.beginPath(); x.roundRect(410, 60, 80, 80, 6); x.stroke();
    x.beginPath(); x.moveTo(570, 140); x.bezierCurveTo(580, 60, 640, 60, 650, 80); x.stroke(); x.beginPath(); x.arc(650, 80, 10, 0, 7); x.stroke();
    x.font = 'bold 90px Georgia'; x.fillStyle = '#fff'; x.fillText('T', 730, 135);
    x.beginPath(); x.arc(890, cy, 40, Math.PI * .2, Math.PI * 1.9); x.stroke();
    x.beginPath(); x.moveTo(1010, 60); x.lineTo(1050, 100); x.lineTo(1010, 140); x.lineTo(970, 100); x.closePath(); x.stroke();
  }), { depthWrite: false }), 0, 5.9, -6, 0);
  // layers panel
  float(plane(2.6, 3.4, canvasTex(520, 680, (x, w, h) => {
    x.fillStyle = '#fff'; x.beginPath(); x.roundRect(0, 0, w, h, 26); x.fill(); x.strokeStyle = '#e6e6e6'; x.lineWidth = 3; x.stroke();
    x.font = UI; x.fillStyle = '#222'; x.fillText('Layers', 32, 62); x.fillStyle = '#eee'; x.fillRect(0, 90, w, 2);
    projects.forEach((p, i) => { const y = 150 + i * 92; x.fillStyle = i === 0 ? '#e5f4ff' : 'transparent'; x.fillRect(12, y - 46, w - 24, 76); x.fillStyle = '#999'; x.fillText('#', 36, y + 4); x.fillStyle = '#222'; x.fillText(p.name, 78, y + 4); });
  })), -9.5, 1.6, -3, .2);
  // pink auto-layout spacing guide + component diamond + pen path
  float(plane(2.2, .9, canvasTex(600, 240, (x, w, h) => {
    x.strokeStyle = '#f24e1e'; x.fillStyle = 'rgba(242,78,30,.12)'; x.lineWidth = 4; x.setLineDash([12, 10]);
    x.fillRect(40, 70, 220, 100); x.strokeRect(40, 70, 220, 100); x.fillRect(340, 70, 220, 100); x.strokeRect(340, 70, 220, 100);
    x.setLineDash([]); x.fillStyle = '#ff24bd'; x.fillRect(262, 110, 76, 20); x.font = UI; x.fillText('24', 278, 60);
  })), 9.4, 2.6, -2, -.25);
  const diamond = new THREE.Mesh(new THREE.OctahedronGeometry(.55, 0), new THREE.MeshBasicMaterial({ color: 0x9747ff, wireframe: true }));
  float(diamond, -6.5, 4.2, 2, 1);
  const diamond2 = new THREE.Mesh(new THREE.OctahedronGeometry(.35, 0), new THREE.MeshBasicMaterial({ color: 0x9747ff }));
  float(diamond2, 7.5, -0.2, 3.5, 1.4);
  float(plane(3, 1.6, canvasTex(750, 400, (x, w, h) => {
    x.strokeStyle = INK; x.lineWidth = 5; x.beginPath(); x.moveTo(40, 320); x.bezierCurveTo(200, 40, 420, 380, 700, 80); x.stroke();
    x.strokeStyle = BLUE; x.lineWidth = 3; [[40, 320], [370, 210], [700, 80]].forEach(([a, b]) => { x.fillStyle = '#fff'; x.beginPath(); x.rect(a - 12, b - 12, 24, 24); x.fill(); x.stroke(); });
    x.beginPath(); x.moveTo(250, 140); x.lineTo(490, 280); x.stroke(); [[250, 140], [490, 280]].forEach(([a, b]) => { x.beginPath(); x.arc(a, b, 10, 0, 7); x.fillStyle = '#fff'; x.fill(); x.stroke(); });
  })), 5.5, 5.2, -6, .1);
  // the big handwritten title floating in the middle of the ring
  const title = plane(5.2, 2.4, canvasTex(1300, 600, (x, w, h) => { x.font = '360px "Anish Hand"'; x.fillStyle = INK; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('UX', w / 2, h / 2 + 20); }), { depthWrite: false });
  title.position.set(0, 3.6, 0); scene.add(title);

  // ---------- multiplayer cursors ----------
  function cursor(name, color) {
    const g = new THREE.Group();
    const shape = new THREE.Shape(); shape.moveTo(0, 0); shape.lineTo(0, -.62); shape.lineTo(.16, -.47); shape.lineTo(.29, -.74); shape.lineTo(.38, -.7); shape.lineTo(.26, -.43); shape.lineTo(.46, -.43); shape.closePath();
    const arrow = new THREE.Mesh(new THREE.ShapeGeometry(shape), new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }));
    const edge = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(shape.getPoints().map(p => new THREE.Vector3(p.x, p.y, .002))), new THREE.LineBasicMaterial({ color: 0xffffff }));
    g.add(arrow, edge);
    const tag = plane(.9 * Math.max(1, name.length / 5), .3, canvasTex(Math.max(260, name.length * 52), 84, (x, w, h) => { x.fillStyle = color; x.beginPath(); x.roundRect(0, 0, w, h, 18); x.fill(); x.font = UI; x.fillStyle = '#fff'; x.textBaseline = 'middle'; x.fillText(name, 22, h / 2 + 2); }));
    tag.position.set(.55 + tag.geometry.parameters.width / 2, -.82, 0); g.add(tag);
    scene.add(g); return g;
  }
  const others = [
    { g: cursor('Anish', '#f24e1e'), a: 0, r: 4.2, y: 2.2, s: .25 },
    { g: cursor('recruiter', '#14ae5c'), a: 2.4, r: 8.2, y: 1, s: -.18 },
    { g: cursor('teammate', '#9747ff'), a: 4.1, r: 5.4, y: 3.4, s: .14 },
  ];
  const you = cursor('you', BLUE);

  // ---------- state ----------
  let progress = 0, drag = 0, dragV = 0, angle = 0, vel = 0, active = -1, mx = 0, my = 0;
  const ndc = new THREE.Vector2(), ray = new THREE.Raycaster(), youPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -2.5), tmp = new THREE.Vector3();

  function size() { const r = canvas.getBoundingClientRect(); renderer.setSize(r.width, r.height, false); camera.aspect = r.width / r.height; camera.fov = camera.aspect < .8 ? 58 : 38; camera.updateProjectionMatrix(); }
  size(); addEventListener('resize', size);

  // drag to spin the orbit, click a frame to select it, click the selected one to open it
  let down = null, moved = 0;
  canvas.addEventListener('pointerdown', e => { down = { x: e.clientX, d: drag }; moved = 0; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => {
    const r = canvas.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width * 2 - 1; my = -((e.clientY - r.top) / r.height * 2 - 1);
    if (!down) return; const dx = e.clientX - down.x; moved = Math.max(moved, Math.abs(dx)); const nd = down.d - dx / r.width * 2.4; dragV = nd - drag; drag = nd;
  });
  canvas.addEventListener('pointercancel', () => { down = null; });
  canvas.addEventListener('pointerup', e => {
    if (down && moved < 6) {
      ray.setFromCamera(new THREE.Vector2(mx, my), camera);
      const hit = ray.intersectObjects(frames.map(f => f.img))[0];
      if (hit) { const i = frames.findIndex(f => f.img === hit.object); if (i === active) onOpen(projects[i]); else goTo(i); }
    }
    down = null; snapTimer = 0;
  });
  let snapTimer = 0;
  function goTo(i) { const cur = targetIndex(); drag += (i - cur); }
  function targetIndex() { return progress * (n - 1) + drag; }

  function setProgress(p) { progress = p; }

  const clock = new THREE.Clock();
  function frame() {
    const dt = Math.min(.05, clock.getDelta()), t = clock.elapsedTime;
    if (!down) { drag += dragV; dragV *= .9; snapTimer += dt; if (snapTimer > .25) { const ti = targetIndex(), sn = Math.round(Math.max(0, Math.min(n - 1, ti))); drag += (sn - ti) * .08; } }
    const goal = -Math.max(-.4, Math.min(n - .6, targetIndex())) * step;
    const prev = angle; angle += (goal - angle) * (RM ? 1 : .09); vel = vel * .85 + (angle - prev) * 6;
    ring.rotation.y = angle;
    const idx = ((Math.round(-angle / step) % n) + n) % n;
    if (idx !== active) { active = idx; onActive(projects[idx], idx); }
    frames.forEach((f, i) => {
      const on = i === active; f.sel.visible = on;
      f.mat.uniforms.uDim.value += ((on ? 0 : 1) - f.mat.uniforms.uDim.value) * .1;
      f.mat.uniforms.uBend.value = RM ? 0 : Math.max(-1.6, Math.min(1.6, vel * 6));
      f.sticky.position.z = .25 + (on ? .25 : 0) + Math.sin(t * 1.3 + i) * .03;
      f.g.scale.setScalar(f.g.scale.x + ((on ? 1.08 : .92) - f.g.scale.x) * .1);
    });
    bits.forEach(b => { b.position.y = b.userData.y + Math.sin(t * .7 + b.userData.t) * .18; if (b.userData.spin) b.rotation.y += dt * b.userData.spin * .5; });
    title.position.y = 3.6 + Math.sin(t * .6) * .1;
    others.forEach(o => { o.a += dt * o.s; o.g.position.set(Math.sin(o.a) * o.r, o.y + Math.sin(t * 1.1 + o.r) * .4, Math.cos(o.a) * o.r * .6 + 1.5); o.g.lookAt(camera.position); });
    ray.setFromCamera(new THREE.Vector2(mx, my), camera); if (ray.ray.intersectPlane(youPlane, tmp)) { you.position.lerp(tmp, .25); you.lookAt(camera.position); }
    // camera sits outside the ring and leans with the pointer
    camera.position.set(mx * .9, 2.2 + my * .5, R + (camera.aspect < .8 ? 10.5 : 7.4));
    camera.lookAt(0, camera.aspect < .8 ? -.9 : 1.2, 0);
    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  return { setProgress, goTo };
}
