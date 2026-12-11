// Real 3D text: glyph outlines (exported from the font files) extruded into geometry.
import * as THREE from './three.module.min.js';

export async function loadFont(url) {
  const j = await (await fetch(url)).json();
  return { j, cache: new Map() };
}

const TOK = /[MLHVQCZ]|-?\d*\.?\d+(?:e-?\d+)?/g;
function shapesFor(font, ch) {
  const key = 's' + ch; if (font.cache.has(key)) return font.cache.get(key);
  const g = font.j.g[ch]; if (!g) return null;
  const up = font.j.upm, t = g[1].match(TOK) || [], sp = new THREE.ShapePath();
  let i = 0, cmd = '', cx = 0, cy = 0;
  const num = () => +t[i++] / up;
  while (i < t.length) {
    if (/[MLHVQCZ]/.test(t[i])) cmd = t[i++];
    if (cmd === 'M') { cx = num(); cy = num(); sp.moveTo(cx, cy); cmd = 'L'; }
    else if (cmd === 'L') { cx = num(); cy = num(); sp.lineTo(cx, cy); }
    else if (cmd === 'H') { cx = num(); sp.lineTo(cx, cy); }
    else if (cmd === 'V') { cy = num(); sp.lineTo(cx, cy); }
    else if (cmd === 'Q') { const a = num(), b = num(); cx = num(); cy = num(); sp.quadraticCurveTo(a, b, cx, cy); }
    else if (cmd === 'C') { const a = num(), b = num(), c = num(), d = num(); cx = num(); cy = num(); sp.bezierCurveTo(a, b, c, d, cx, cy); }
    else if (cmd === 'Z') { cmd = ''; }
    else i++;
  }
  // decide solids and holes by nesting (a contour inside an odd number of others is a hole)
  const subs = sp.subPaths.map(p => { const pts = p.getPoints(6); let A = 0; for (let k = 0, j = pts.length - 1; k < pts.length; j = k++) A += (pts[j].x - pts[k].x) * (pts[j].y + pts[k].y); return { p, pts, area: Math.abs(A / 2) }; }).filter(o => o.pts.length > 2 && o.area > 1e-7);
  const inside = (pt, poly) => { let c = false; for (let k = 0, j = poly.length - 1; k < poly.length; j = k++) { const a = poly[k], b = poly[j]; if ((a.y > pt.y) !== (b.y > pt.y) && pt.x < (b.x - a.x) * (pt.y - a.y) / (b.y - a.y) + a.x) c = !c; } return c; };
  subs.forEach(o => { o.parents = subs.filter(q => q !== o && q.area > o.area && inside(o.pts[0], q.pts)); o.depth = o.parents.length; });
  const shapes = [];
  subs.filter(o => o.depth % 2 === 0).forEach(o => { const sh = new THREE.Shape(); sh.curves = o.p.curves; sh.currentPoint = o.p.currentPoint; o.shape = sh; shapes.push(sh); });
  subs.filter(o => o.depth % 2 === 1).forEach(o => { const host = o.parents.filter(q => q.shape).sort((x, y) => x.area - y.area)[0]; if (host) { const h = new THREE.Path(); h.curves = o.p.curves; host.shape.holes.push(h); } });
  font.cache.set(key, shapes); return shapes;
}

export function advance(font, ch) { const g = font.j.g[ch]; return g ? g[0] / 1000 : .3; }
export function measure(font, str, size) { let w = 0; for (const ch of str) w += advance(font, ch); return w * size; }

export function wrap(font, text, size, maxW) {
  const lines = []; let line = '';
  for (const word of text.split(' ')) { const t = line ? line + ' ' + word : word; if (measure(font, t, size) > maxW && line) { lines.push(line); line = word; } else line = t; }
  if (line) lines.push(line); return lines;
}

function glyphGeo(font, ch, depth, curve) {
  const key = `g${ch}|${depth}|${curve}`; if (font.cache.has(key)) return font.cache.get(key);
  const shapes = shapesFor(font, ch); let geo = null;
  if (shapes && shapes.length) { geo = new THREE.ExtrudeGeometry(shapes, { depth, bevelEnabled: false, curveSegments: curve }); if (geo.index) geo = geo.toNonIndexed(); }
  font.cache.set(key, geo); return geo;
}

// one merged geometry per string: cheap to draw, easy to dispose
export function textGeometry(font, str, { size = .2, depth = .06, curve = 4, align = 'left' } = {}) {
  const d = depth / size, parts = []; let x = 0;
  for (const ch of str) {
    const g = ch === ' ' ? null : glyphGeo(font, ch, d, curve);
    if (g) parts.push([g, x]);
    x += advance(font, ch);
  }
  let count = 0; for (const [g] of parts) count += g.attributes.position.count;
  const pos = new Float32Array(count * 3), nor = new Float32Array(count * 3);
  const off = align === 'center' ? -x / 2 : align === 'right' ? -x : 0;
  let k = 0;
  for (const [g, gx] of parts) {
    const p = g.attributes.position.array, n = g.attributes.normal.array;
    for (let i = 0; i < p.length; i += 3) {
      pos[k] = (p[i] + gx + off) * size; pos[k + 1] = p[i + 1] * size; pos[k + 2] = p[i + 2] * size;
      nor[k] = n[i]; nor[k + 1] = n[i + 1]; nor[k + 2] = n[i + 2]; k += 3;
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  geo.userData.width = x * size;
  return geo;
}

export function text3D(font, str, mat, opts) {
  const m = new THREE.Mesh(textGeometry(font, str, opts), mat); m.castShadow = !!(opts && opts.shadow); return m;
}
