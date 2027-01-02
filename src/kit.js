// Oyuncak görünümlü parça kiti: her şey renkli yuvarlak kutu/silindir, tek mesh'e birleştirilir.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
export const lit = new T.MeshLambertMaterial({ vertexColors: true });
export const glow = new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
const C = new T.Color(), M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), P = new T.Vector3(), I = new T.Vector3(1, 1, 1);
export class Kit {
  constructor() { this.a = []; this.b = []; this.ox = this.oy = this.oz = 0; }
  at(x = 0, y = 0, z = 0) { this.ox = x; this.oy = y; this.oz = z; return this; }
  add(geo, x, y, z, col, o = {}) {
    let g = geo.index ? geo.toNonIndexed() : geo; g.deleteAttribute('uv');
    E.set(o.rx || 0, o.ry || 0, o.rz || 0); Q.setFromEuler(E); P.set(x + this.ox, y + this.oy, z + this.oz); M.compose(P, Q, o.s ? new T.Vector3(...o.s) : I); g.applyMatrix4(M);
    const n = g.attributes.position.count, c = new Float32Array(n * 3); C.set(col); for (let i = 0; i < n; i++) { c[i * 3] = C.r; c[i * 3 + 1] = C.g; c[i * 3 + 2] = C.b; }
    g.setAttribute('color', new T.BufferAttribute(c, 3)); (o.glow ? this.b : this.a).push(g); return this;
  }
  // y: alt yüzey
  box(x, y, z, w, h, d, col, o = {}) {
    const m = Math.min(w, h, d), r = o.r ?? Math.min(.14, m * .3);
    return this.add(m < .16 || o.r === 0 ? new T.BoxGeometry(w, h, d) : new RoundedBoxGeometry(w, h, d, m > .9 ? 2 : 1, r), x, y + h / 2, z, col, o);
  }
  cyl(x, y, z, r, h, col, o = {}) { return this.add(new T.CylinderGeometry(o.top ?? r, r, h, o.seg || 14), x, y + h / 2, z, col, o); }
  ball(x, y, z, r, col, o = {}) { return this.add(new T.SphereGeometry(r, o.seg || 14, o.seg ? Math.ceil(o.seg * .7) : 10), x, y, z, col, o); }
  ico(x, y, z, r, col, o = {}) { const g = new T.IcosahedronGeometry(r, 1); return this.add(g, x, y, z, col, o); }
  tor(x, y, z, r, t, col, o = {}) { return this.add(new T.TorusGeometry(r, t, 6, 22, o.arc || Math.PI * 2), x, y, z, col, o); }
  // nokta halkasından yüzey ve kuşak (düzensiz kaya adalar)
  poly(pts, y, col, o) { const v = [], n = pts.length; let cx = 0, cz = 0; for (const p of pts) cx += p[0] / n, cz += p[1] / n; for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; v.push(cx, 0, cz, b[0], 0, b[1], a[0], 0, a[1]); } return this.raw(v, y, col, o); }
  band(A, ya, B, yb, col, o) { const v = [], n = A.length, h = (y, i) => typeof y === 'function' ? y(i) : y; for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = A[i], b = A[j], c = B[i], d = B[j]; v.push(a[0], h(ya, i), a[1], b[0], h(ya, j), b[1], c[0], h(yb, i), c[1], b[0], h(ya, j), b[1], d[0], h(yb, j), d[1], c[0], h(yb, i), c[1]); } return this.raw(v, 0, col, o); }
  raw(v, y, col, o) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); return this.add(g, 0, y, 0, col, o); }
  blob(x, z, r, y, col, seed = 1, n = 10, o) { const p = []; for (let i = 0; i < n; i++) { const a = i / n * 6.283, q = r * (.86 + .28 * ((Math.sin(seed * 12.9 + i * 78.2) * 43758.5) % 1 + 1) % 1 * 1); p.push([x + Math.cos(a) * (r * .84 + q * .2), z + Math.sin(a) * (r * .84 + q * .2)]); } return this.poly(p, y, col, o); }
  // kablo ağacı: kıvrık gövde, ucunda ışıklı meyveler
  wire(x, z, s = 1, led = 0xffa63c, c = 0x5a3550) { const w = Math.sin(x * 3 + z) * .25; this.cyl(x, 0, z, .24 * s, 1.1 * s, c, { top: .15 * s, seg: 6, rz: w }); for (let i = 0; i < 5; i++) { const a = i * 1.35 + x, h = (1 + i * .28) * s, l = (.9 - i * .08) * s, dx = Math.cos(a), dz = Math.sin(a) * .6; this.cyl(x + dx * l * .35, h, z + dz * l * .35, .07 * s, l, c, { top: .03, seg: 5, rz: -dx * .9, rx: dz * .9 }); this.ball(x + dx * l * .82, h + l * .86, z + dz * l * .82, .12 * s, led, { glow: 1, seg: 7 }); } return this; }
  lamp(x, z, c = 0xffc46b) { return this.cyl(x, 0, z, .09, 1.5, 0x2a2f55, { seg: 6 }).box(x, 1.45, z, .32, .4, .32, c, { glow: 1, r: 0 }).box(x, 1.85, z, .42, .08, .42, 0x2a2f55, { r: 0 }); }
  tree(x, z, s = 1, c = 0x2fae6a, y = 0) { this.cyl(x, y, z, .13 * s, .7 * s, 0x8a5a3c, { seg: 7 }); this.ico(x, y + 1.15 * s, z, .68 * s, c); this.ico(x + .25 * s, y + 1.65 * s, z - .1 * s, .45 * s, c); return this; }
  pine(x, z, s = 1, c = 0x1f7f78, y = 0) { this.cyl(x, y, z, .12 * s, .5 * s, 0x7a5138, { seg: 7 }); for (let i = 0; i < 3; i++) this.cyl(x, y + (.4 + i * .5) * s, z, (.75 - i * .18) * s, .75 * s, c, { top: .04, seg: 8 }); return this; }
  rock(x, z, s, c, y = 0) { return this.ico(x, y + s * .35, z, s, c, { s: [1, .75, .9], ry: x * 3 }); }
  done(shadow = true) {
    const g = new T.Group();
    for (const [l, m] of [[this.a, lit], [this.b, glow]]) if (l.length) { const e = new T.Mesh(mergeGeometries(l), m); e.castShadow = shadow && m === lit; e.receiveShadow = m === lit; g.add(e); l.forEach(q => q.dispose()); }
    return g;
  }
}
export const kit = () => new Kit();

// Ekran dokuları (kod, pembe dizi, grafik, A.R.I.A. yüzü)
export function screen(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = T.LinearFilter;
  const s = { tex: t, mat: new T.MeshBasicMaterial({ map: t, toneMapped: false }), paint(...a) { draw(x, w, h, ...a); t.needsUpdate = true; } }; s.paint(0); return s;
}
export const plane = (s, w, h, x, y, z, ry = 0, rx = 0) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), s.mat); m.position.set(x, y, z); m.rotation.set(rx, ry, 0, 'YXZ'); return m; };
export const codeScreen = () => screen(64, 40, (x, w, h, k) => { x.fillStyle = '#1d2140'; x.fillRect(0, 0, w, h); const c = ['#7ef29a', '#ffd35c', '#6cc8ff', '#ff8fb5']; for (let i = 0; i < 7; i++) { const s = (i + k) * 7919 % 97; x.fillStyle = c[s % 4]; x.fillRect(4 + s % 3 * 6, 4 + i * 5, 12 + s % 30, 3); } });
export const dramaScreen = () => screen(64, 44, (x, w, h, k) => {
  x.fillStyle = '#ff7fb6'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffb3d3'; x.beginPath(); x.arc(48, 12, 9, 0, 7); x.fill(); const d = k % 2 * 2;
  for (const [px, hair, sk] of [[22 + d, '#4a2530', '#ffd9b8'], [40 - d, '#2b2b45', '#e9b48c']]) { x.fillStyle = hair; x.beginPath(); x.arc(px, 23, 9, 0, 7); x.fill(); x.fillStyle = sk; x.beginPath(); x.arc(px, 25, 6.5, 0, 7); x.fill(); x.fillStyle = hair; x.fillRect(px - 9, 34, 18, 12); }
  x.fillStyle = '#e8264f'; x.font = 'bold 14px sans-serif'; x.fillText('♥', 26, 12 + d);
});
export const chartScreen = () => screen(64, 40, (x, w, h, k) => { x.fillStyle = '#123a2c'; x.fillRect(0, 0, w, h); x.strokeStyle = '#4dff9a'; x.lineWidth = 3; x.beginPath(); for (let i = 0; i < 9; i++) x.lineTo(i * 8, 30 - i * 2 - ((i * 13 + k * 5) % 11)); x.stroke(); });
export const faceScreen = () => screen(128, 96, (x, w, h, mood = 'idle', blink = 0) => {
  x.fillStyle = '#241a4d'; x.fillRect(0, 0, w, h); x.fillStyle = x.strokeStyle = mood === 'hungry' ? '#ffd35c' : mood === 'eat' ? '#ff8fd0' : '#6ff7ff'; x.lineWidth = 6; x.lineCap = 'round';
  for (const e of [38, 90]) { x.beginPath(); if (mood === 'happy') x.arc(e, 42, 11, Math.PI, 0); else if (blink) { x.moveTo(e - 10, 38); x.lineTo(e + 10, 38); } else { x.ellipse(e, 36, 8, 13, 0, 0, 7); x.fill(); x.beginPath(); } x.stroke(); }
  x.beginPath(); if (mood === 'eat') { x.ellipse(64, 70, 18, 16, 0, 0, 7); x.fill(); } else if (mood === 'hungry') { x.ellipse(64, 72, 9, 8, 0, 0, 7); x.stroke(); } else { x.arc(64, 60, 15, .2, Math.PI - .2); x.stroke(); }
});

// Kapüşonlu mühendis. Büyük kafa, kısa bacak.
export function dev({ hoodie = 0x6a5cff, skin = 0xf2c19a, glasses = false, beard = 0, hair = 0, hood = true, cap = 0, suit = false, scarf = 0, scale = 1 } = {}) {
  const g = new T.Group(), body = new T.Group(); g.add(body); const dark = new T.Color(hoodie).multiplyScalar(.72).getHex();
  const k = kit(); k.cyl(0, .32, 0, .34, .55, hoodie, { top: .25 }).box(0, .42, .27, .34, .2, .1, dark, { r: 0 }); if (suit) k.box(0, .5, .28, .1, .34, .06, 0xffffff, { r: 0 }).box(0, .5, .31, .05, .28, .04, 0xd8344c, { r: 0 }); if (scarf) k.tor(0, .86, 0, .23, .08, scarf, { rx: Math.PI / 2 });
  body.add(k.done());
  const head = new T.Group(); head.position.y = 1.12; const h = kit();
  if (hood) h.ball(0, .03, -.05, .41, hoodie).ball(0, 0, .09, .335, skin).cyl(0, .36, -.17, .12, .2, hoodie, { top: .02, rx: -.5 }); else h.ball(0, 0, .03, .36, skin);
  if (hair) h.ball(0, .1, -.05, .37, hair).box(0, .2, .2, .5, .12, .22, hair);
  if (cap) h.ball(0, .1, 0, .375, cap).box(0, .1, .36, .46, .06, .3, cap);
  if (glasses) h.box(-.13, -.05, .39, .19, .15, .05, 0x6ff7ff, { glow: 1 }).box(.13, -.05, .39, .19, .15, .05, 0x6ff7ff, { glow: 1 }).box(0, 0, .4, .5, .035, .04, 0x2a2244); else h.box(-.12, -.06, .4, .075, .13, .05, 0x2a2244).box(.12, -.06, .4, .075, .13, .05, 0x2a2244);
  if (beard) h.box(0, -.28, .28, .36, .16, .2, beard); else h.box(0, -.18, .4, .1, .03, .04, 0xa85a4a);
  head.add(h.done()); body.add(head);
  const limb = (x, y, w, len, c, tip) => { const p = new T.Group(); p.position.set(x, y, 0); const q = kit(); q.box(0, -len, 0, w, len, w, c); q.box(0, -len - .07, tip === skin ? 0 : .05, w * 1.05, .13, tip === skin ? w : w * 1.6, tip); p.add(q.done()); return p; };
  const la = limb(-.34, .8, .16, .32, hoodie, skin), ra = limb(.34, .8, .16, .32, hoodie, skin), ll = limb(-.14, .36, .19, .23, 0x3a3560, 0xf4f1ff), rl = limb(.14, .36, .19, .23, 0x3a3560, 0xf4f1ff);
  la.rotation.z = -.25; ra.rotation.z = .25; body.add(la, ra); g.add(ll, rl); g.scale.setScalar(scale);
  return { g, body, head, la, ra, ll, rl, ph: Math.random() * 9, pose: 'idle',
    tick(t, sp = 1) {
      const p = this.pose, a = t * sp + this.ph;
      const walk = p === 'walk' || p === 'carry', sit = p === 'type';
      ll.rotation.x = sit ? -1.4 : walk ? Math.sin(a * 9) * .7 : 0; rl.rotation.x = sit ? -1.4 : walk ? -Math.sin(a * 9) * .7 : 0;
      body.position.y = walk ? Math.abs(Math.sin(a * 9)) * .07 : p === 'cheer' ? Math.abs(Math.sin(a * 7)) * .22 : Math.sin(a * 2.2) * .018;
      body.rotation.z = walk ? Math.sin(a * 9) * .06 : 0; body.rotation.x = sit ? .08 : 0;
      if (p === 'type') { la.rotation.x = -1.15 + Math.sin(a * 22) * .16; ra.rotation.x = -1.15 - Math.sin(a * 22 + 1) * .16; head.rotation.y = 0; }
      else if (p === 'work') { la.rotation.x = -1.2 + Math.sin(a * 13) * .45; ra.rotation.x = -1.2 - Math.sin(a * 13) * .45; body.position.y = Math.abs(Math.sin(a * 13)) * .03; head.rotation.y = 0; }
      else if (p === 'sit') { la.rotation.x = ra.rotation.x = -.9; }
      else if (p === 'carry') la.rotation.x = ra.rotation.x = -1.35;
      else if (p === 'cheer' || p === 'protest') { la.rotation.x = -2.8 + Math.sin(a * 7) * .25; ra.rotation.x = -2.8 - Math.sin(a * 7) * .25; }
      else if (walk) { la.rotation.x = -Math.sin(a * 9) * .6; ra.rotation.x = Math.sin(a * 9) * .6; }
      else { la.rotation.x = Math.sin(a * 2) * .06; ra.rotation.x = -la.rotation.x; }
      if (p !== 'type' && p !== 'work') head.rotation.y = Math.sin(a * .7) * .3; head.rotation.z = Math.sin(a * 1.3) * .04;
    } };
}
export function robot(col = 0xffffff, eye = 0x6ff7ff) {
  const g = new T.Group(), k = kit(); k.box(0, .18, 0, .5, .42, .42, col).box(0, .62, 0, .58, .42, .46, col).box(0, .68, .235, .44, .28, .04, 0x2a2244, { r: 0 }).box(-.1, .76, .26, .08, .13, .03, eye, { glow: 1 }).box(.1, .76, .26, .08, .13, .03, eye, { glow: 1 }).cyl(0, 1.02, 0, .025, .2, 0x8f8aa8, { seg: 6 }).ball(0, 1.26, 0, .07, 0xff5d8f, { glow: 1, seg: 8 }).cyl(-.17, .1, 0, .12, .1, 0x3a3560, { rz: Math.PI / 2, seg: 10 }).cyl(.17, .1, 0, .12, .1, 0x3a3560, { rz: Math.PI / 2, seg: 10 });
  g.add(k.done()); return { g, ph: Math.random() * 9, tick(t) { g.children[0].position.y = Math.abs(Math.sin(t * 6 + this.ph)) * .05; } };
}
