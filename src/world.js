// 3D ada haritası: adalar, köprüler, tesisler, karakterler, kamera.
import * as T from 'three';
import { ZONES, BRIDGES, STATIONS, MILES } from './data.js';
import { kit, dev, robot, lit, faceScreen, plane, screen } from './kit.js';
import { MODELS, scr } from './models.js';
const QP = { A: [-4.15, -4.15], B: [4.15, -4.15], C: [-4.15, 4.15], D: [4.15, 4.15] };
const PAL = [[0x8ed65c, 0xb9774a, 0xf0dca8], [0xf6c473, 0xc86d3d, 0xffeabd], [0xbdeed9, 0x62a5b6, 0xf4fdff], [0xa18ded, 0x574696, 0xdcd3ff]];
export const TIERC = [0, 0xffb02e, 0x4f9dff, 0x56c93f, 0xff6fae, 0xa45bff, 0x2fe0e6];
const ease = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const pop = x => x >= 1 ? 1 : 1 + 2.2 * (x - 1) ** 3 + 1.2 * (x - 1) ** 2;
export const stageOf = lv => [10, 25, 50, 100, 200].filter(m => lv >= m).length;
export const posOf = id => { if (id === 'aria') return new T.Vector3(4.15, 0, 4.15); const s = STATIONS.find(s => s.id === id), z = ZONES[s.zone], q = QP[s.q]; return new T.Vector3(z.x + q[0], 0, z.z + q[1]); };

export class World {
  constructor(canvas) {
    this.r = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); const r = this.r;
    r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.toneMapping = T.NoToneMapping;
    const s = this.s = new T.Scene(); s.background = new T.Color(0x49c5dd); s.fog = new T.Fog(0x8fe0ea, 120, 260);
    this.cam = new T.PerspectiveCamera(30, 1, 1, 400); this.hemi = new T.HemisphereLight(0xfff4e0, 0x9a86d8, 2.1); s.add(this.hemi);
    const sun = this.sun = new T.DirectionalLight(0xffeecb, 2.5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); const c = sun.shadow.camera; c.left = c.bottom = -26; c.right = c.top = 26; c.near = 1; c.far = 120; sun.shadow.bias = -.0008; sun.shadow.normalBias = .05; s.add(sun, sun.target);
    this.portraits = this.makePortraits();
    this.t = 0; this.tg = new T.Vector3(0, 0, 0); this.goal = { x: 0, z: 0, d: 50 }; this.d = 50; this.bias = 0; this.biasGoal = 0; this.vel = new T.Vector3(); this.q = 2;
    this.st = {}; this.hit = []; this.anim = []; this.carriers = []; this.bots = []; this.prot = []; this.ray = new T.Raycaster();
    this.water(); this.islands = ZONES.map((z, i) => this.island(z, i)); this.bridges = BRIDGES.map(b => this.bridge(b)); this.makeAria(); this.particles(); this.capsule();
    for (const q of STATIONS) { const p = posOf(q.id), g = new T.Group(); g.position.copy(p); s.add(g); const h = new T.Mesh(new T.BoxGeometry(5.6, 3, 5.6), new T.MeshBasicMaterial({ visible: false })); h.position.set(p.x, 1.5, p.z); h.userData.id = q.id; s.add(h); this.hit.push(h); this.st[q.id] = { g, p, stage: -2, sq: 0, workers: [], act: 0, top: 1.2 }; }
    this.hero = dev({ hoodie: 0x6a5cff, glasses: true, beard: 0x5b3a2a, skin: 0xf2c19a }); this.heroWork = 0;
  }
  makePortraits() {
    const r = this.r, s = new T.Scene(), c = new T.PerspectiveCamera(24, 1, .1, 20), o = {}; s.add(new T.HemisphereLight(0xffffff, 0xa08ae0, 2.4)); const l = new T.DirectionalLight(0xffffff, 2.2); l.position.set(2, 3, 4); s.add(l); r.setPixelRatio(1); r.setSize(144, 144, false); r.setClearColor(0, 0); r.shadowMap.enabled = false;
    const snap = (id, g, y = 1.05, d = 3) => { s.add(g); c.position.set(.7, y + .25, d); c.lookAt(0, y, 0); r.render(s, c); const k = document.createElement('canvas'); k.width = k.height = 144; k.getContext('2d').drawImage(r.domElement, 0, 0); o[id] = k.toDataURL(); s.remove(g); };
    snap('hero', dev({ hoodie: 0x6a5cff, glasses: true, beard: 0x5b3a2a }).g); snap('rival', dev({ hoodie: 0xdfe6f5, suit: true, hood: false, hair: 0xf4f7ff, glasses: true }).g); snap('neighbor', dev({ hoodie: 0xd94f7a, hood: false, scarf: 0xffcf4a, hair: 0x8d5bd6 }).g);
    STATIONS.forEach((q, i) => q.eng && snap(q.id, dev({ hoodie: q.hoodie, glasses: i % 2 === 1, skin: [0xf2c19a, 0xe0a478, 0xc98a5e, 0xffd9b8][i % 4], beard: [2, 5].includes(i) ? 0x4a3528 : 0 }).g));
    const a = this.ariaModel(); a.g.scale.setScalar(.8); snap('aria', a.g, .95, 4.2); r.shadowMap.enabled = true; return o;
  }
  water() {
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#35bcd8'; x.fillRect(0, 0, 128, 128); x.strokeStyle = '#6ad8e8'; x.lineWidth = 3; x.lineCap = 'round'; for (const [a, b, l] of [[14, 20, 22], [70, 44, 28], [30, 80, 18], [92, 104, 20], [100, 14, 14]]) { x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + l / 2, b - 6, a + l, b); x.stroke(); }
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(46, 46); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; const m = new T.Mesh(new T.PlaneGeometry(400, 400), new T.MeshBasicMaterial({ map: t })); m.rotation.x = -Math.PI / 2; m.position.set(-12, -3.2, -12); this.s.add(m); this.wt = t;
  }
  rr(h, r = 2.6) { const s = new T.Shape(); s.moveTo(-h + r, -h); s.lineTo(h - r, -h); s.quadraticCurveTo(h, -h, h, -h + r); s.lineTo(h, h - r); s.quadraticCurveTo(h, h, h - r, h); s.lineTo(-h + r, h); s.quadraticCurveTo(-h, h, -h, h - r); s.lineTo(-h, -h + r); s.quadraticCurveTo(-h, -h, -h + r, -h); return s; }
  island(z, i) {
    const g = new T.Group(), [top, cliff, path] = PAL[i]; g.position.set(z.x, 0, z.z); const k = kit();
    const ex = (h, d, y, c, b = .25) => { const q = new T.ExtrudeGeometry(this.rr(h), { depth: d, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 2, curveSegments: 5 }); k.add(q, 0, y, 0, c, { rx: -Math.PI / 2 }); };
    ex(7.9, .45, -.71, top); ex(7.5, 1.0, -1.9, cliff); ex(6.9, 1.4, -3.5, new T.Color(cliff).multiplyScalar(.78).getHex());
    k.box(0, -.02, 0, 1.9, .07, 16, path, { r: 0 }).box(0, -.02, 0, 16, .07, 1.9, path, { r: 0 }).cyl(0, 0, 0, 1.55, .07, path, { seg: 24 });
    const E = 7.3; if (i === 0) { k.tree(7, -6.9, 1).tree(6.9, 1.9, .9, 0x6cc85a).tree(-6.9, 1.8, 1).tree(-7, 7, 1.1).tree(1.9, 7.2, .9, 0x6cc85a).tree(7.2, 7.1, 1); for (let n = 0; n < 8; n++) k.box(-6.2 + n * .55, 0, 7.5, .12, .55, .1, 0xffffff, { r: 0 }); k.box(-4.3, .25, 7.5, 4.4, .1, .06, 0xffffff, { r: 0 }).box(7.3, 0, 2.2, .1, .8, .1, 0x8a5a3c, { r: 0 }).box(7.3, .75, 2.2, .35, .35, .6, 0xd8344c); }
    if (i === 1) { k.rock(7, -7, 1.3, 0xd98a52).rock(-7.1, 1.9, .8, 0xe39a60).rock(7.2, 2.2, .7, 0xd98a52).rock(2, 7.2, .6, 0xe39a60); for (const [x, y] of [[7, 6.9], [-7, 7], [1.9, -7.2], [5, 3]]) k.cyl(x, 0, y, .22, 1.3, 0x4fae5a, { top: .2, seg: 9 }).ball(x, 1.3, y, .2, 0x4fae5a).cyl(x + .4, .55, y, .13, .55, 0x4fae5a, { seg: 8 }).box(x + .2, .5, y, .4, .18, .18, 0x4fae5a);
      k.cyl(4.2, 0, 4.4, 1.5, .25, 0xffeabd, { seg: 22 }).tor(4.2, .27, 4.4, 1.15, .07, 0xff5d8f, { rx: Math.PI / 2 }).box(4.2, .22, 4.4, .25, .08, 1, 0xff5d8f, { r: 0 }); for (const x of [2.2, 6.6]) k.box(x, 0, 6.8, .16, 3, .16, 0x8a5a3c).box(x, 2.5, 6.8, 1.3, .12, .12, 0x8a5a3c).cyl(x - .5, 2.62, 6.8, .07, .2, 0x59c7f0, { seg: 6 }).cyl(x + .5, 2.62, 6.8, .07, .2, 0x59c7f0, { seg: 6 }); }
    if (i === 2) { for (const [x, y, q] of [[7, -7, 1], [-7.1, -7, 1.1], [7.1, 1.9, .8], [-7.1, 1.9, .9], [1.9, -7.1, .9], [-1.9, 7.1, .8], [7.2, 7.1, 1]]) k.pine(x, y, q); k.rock(-1.9, -7, .5, 0xffffff).rock(7.1, -1.9, .6, 0xffffff); }
    if (i === 3) { for (const [x, y] of [[7.1, -7.1], [-7.1, -7.1], [7.1, 7.1], [-7.1, 7.1], [1.8, 7.1], [-7.1, 1.8], [7.1, 1.8], [1.8, -7.1]]) k.cyl(x, 0, y, .16, 1.5, 0x574696, { seg: 8 }).ball(x, 1.65, y, .27, 0xffb7f0, { glow: 1 }); for (const s of [-1, 1]) k.box(0, .05, s * 4.2, .12, .02, 5.5, 0xff8fd0, { glow: 1, r: 0 }).box(s * 4.2, .05, 0, 5.5, .02, .12, 0x6ff7ff, { glow: 1, r: 0 }); }
    const m = k.done(); m.children[0].castShadow = true; g.add(m);
    const foam = new T.Mesh(new T.ShapeGeometry(this.rr(8)), new T.MeshBasicMaterial({ color: 0xc9f6fb, transparent: true, opacity: .7 })); foam.rotation.x = -Math.PI / 2; foam.position.y = -3.12; g.add(foam);
    const cl = new T.Group(), cm = new T.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: .93, emissive: 0x8f86c8, emissiveIntensity: .35 }), cg = new T.IcosahedronGeometry(1, 2); for (let a = 0; a < 26; a++) { const b = new T.Mesh(cg, cm), q = (a % 5 - 2) * 3.3, w = (Math.floor(a / 5) - 2) * 3.3; b.position.set(q + Math.sin(a * 5) * .8, .9 + Math.sin(a * 3) * .5, w + Math.cos(a * 7) * .8); b.scale.set(2.5, 1.5, 2.5).multiplyScalar(.85 + (a % 3) * .14); b.userData.p = b.position.clone(); cl.add(b); } g.add(cl);
    this.s.add(g); return { g, foam, cl, cm, open: false, k: 0 };
  }
  bridge(b) {
    const A = ZONES[b.a], B = ZONES[b.b], g = new T.Group(), dx = Math.sign(B.x - A.x), dz = Math.sign(B.z - A.z); g.position.set((A.x + B.x) / 2, 0, (A.z + B.z) / 2); g.rotation.y = dx ? Math.PI / 2 : 0;
    const planks = []; for (let i = 0; i < 13; i++) { const z = -4.5 + i * .75, k = kit(); k.box(0, -.16, 0, 2, .16, .62, i % 2 ? 0xd79a5f : 0xc98b55); if (i % 3 === 0) k.box(-1, 0, 0, .18, .8, .18, 0x8a5a3c).box(1, 0, 0, .18, .8, .18, 0x8a5a3c); k.box(-1, .68, 0, .1, .1, .76, 0xfff6e6, { r: 0 }).box(1, .68, 0, .1, .1, .76, 0xfff6e6, { r: 0 }); const p = k.done(); p.position.set(0, Math.sin(i / 12 * Math.PI) * .5, z); p.userData.y = p.position.y; g.add(p); planks.push(p); p.visible = false; }
    const k = kit(); for (const s of [-1, 1]) k.box(-1.15, -.1, s * 4.6, .3, 1.3, .3, 0x8a5a3c).box(1.15, -.1, s * 4.6, .3, 1.3, .3, 0x8a5a3c); const st = kit(); st.box(0, .1, 4.5, 2.4, .25, .12, 0xffc233, { rz: .2 }).box(0, .1, 4.5, 2.4, .25, .1, 0xff5d8f, { rz: -.2 }); g.add(k.done()); const stop = st.done(); g.add(stop); this.s.add(g); return { ...b, planks, stop, k: 0 };
  }
  ariaModel() { const g = new T.Group(), f = faceScreen(), k = kit(); k.box(0, 0, 0, 1.1, .5, .9, 0x6a5cff).box(0, .5, 0, 1.9, 1.45, 1.35, 0xf4f1ff, { r: .3 }).box(0, .63, .66, 1.6, 1.18, .06, 0x241a4d, { r: 0 }).cyl(-.45, 1.9, 0, .04, .5, 0x8f8aa8, { seg: 6, rz: .2 }).cyl(.45, 1.9, 0, .04, .5, 0x8f8aa8, { seg: 6, rz: -.2 }).ball(-.52, 2.42, 0, .13, 0xff5d8f, { glow: 1 }).ball(.52, 2.42, 0, .13, 0x6ff7ff, { glow: 1 }).box(-1.05, .85, 0, .25, .7, .6, 0x6a5cff).box(1.05, .85, 0, .25, .7, .6, 0x6a5cff); g.add(k.done()); g.add(plane(f, 1.5, 1.1, 0, 1.18, .7)); return { g, f }; }
  makeAria() {
    const g = new T.Group(); g.position.copy(posOf('aria')); const k = kit(); k.box(0, .02, 0, 5, .08, 5, 0x6a5ab8, { r: 0 }).box(0, .1, 1.1, 3.2, .55, 1.9, 0xc98b55).box(0, .62, 1.1, 2.9, .08, 1.75, 0x3a2f6b, { r: 0 }).box(0, .1, -1.1, 2.9, .55, 1.9, 0x3a2f6b).box(-2.1, .1, -1.3, .7, 1.7, .8, 0x4a4470); for (let j = 0; j < 4; j++) k.box(-2.1, .4 + j * .33, -.89, .45, .1, .03, [0x6ff7ff, 0xff8fd0][j % 2], { glow: 1, r: 0 }); k.tor(1.6, .2, -.6, .5, .06, 0xff5d8f, { rx: Math.PI / 2 }).cyl(2.1, .1, 1.8, .22, .45, 0x37c871).cyl(2.1, .55, 1.8, .22, .05, 0xffffff); g.add(k.done());
    const a = this.aria = this.ariaModel(); a.g.position.set(0, .65, -1); a.g.rotation.y = .5; g.add(a.g); a.mood = 'idle'; a.until = 0; a.root = g; a.size = 1; a.bits = []; const bg = new T.BoxGeometry(.3, .3, .3);
    for (let i = 0; i < 16; i++) { const m = new T.Mesh(bg, new T.MeshLambertMaterial({ color: 0xffffff })); m.position.set(-.95 + i % 4 * .63, .8, .5 + Math.floor(i / 4) * .4); m.castShadow = true; m.visible = false; g.add(m); a.bits.push(m); }
    const h = new T.Mesh(new T.BoxGeometry(5.6, 3.6, 5.6), new T.MeshBasicMaterial({ visible: false })); h.position.copy(g.position).setY(1.8); h.userData.id = 'aria'; this.s.add(h, g); this.hit.push(h);
  }
  ariaMood(m, sec = 1) { this.aria.mood = m; this.aria.until = this.t + sec; }
  capsule() { const g = new T.Group(), k = kit(); k.ball(0, 2.4, 0, 1.1, 0xff5d8f).ball(0, 2.4, 0, 1.13, 0xffffff, { s: [.45, 1, 1.01] }).box(0, .1, 0, .8, .6, .8, 0xc98b55); for (const a of [-1, 1]) for (const b of [-1, 1]) k.cyl(a * .35, .65, b * .35, .03, .95, 0x8a5a3c, { seg: 5 }); k.box(0, .7, 0, .5, .3, .4, 0x56c93f); g.add(k.done()); g.visible = false; const h = new T.Mesh(new T.BoxGeometry(2.8, 4.4, 2.8), new T.MeshBasicMaterial({ visible: false })); h.position.y = 1.9; h.userData.id = 'capsule'; g.add(h); this.hit.push(h); this.s.add(g); this.cap = g; }
  particles() {
    const mk = (geo, n, mat) => { const m = new T.InstancedMesh(geo, mat, n); m.instanceMatrix.setUsage(T.DynamicDrawUsage); m.frustumCulled = false; m.setColorAt(0, new T.Color(1, 1, 1)); this.s.add(m); const a = Array.from({ length: n }, () => ({ l: 0, p: new T.Vector3(), v: new T.Vector3(), s: 1 })); const z = new T.Matrix4().makeScale(0, 0, 0); for (let i = 0; i < n; i++) m.setMatrixAt(i, z); return { m, a, i: 0 }; };
    this.fx = { coin: mk(new T.CylinderGeometry(.2, .2, .07, 10), 70, new T.MeshLambertMaterial({ emissive: 0x553300 })), puff: mk(new T.IcosahedronGeometry(.4, 1), 70, new T.MeshLambertMaterial({ emissive: 0x444455 })) };
  }
  burst(kind, p, n, col, pow = 1) { const f = this.fx[kind]; for (let i = 0; i < n; i++) { const a = f.a[f.i], an = Math.random() * 6.3, r = (1 + Math.random() * 2) * pow; a.l = a.L = kind === 'coin' ? .9 : .7 + Math.random() * .4; a.p.copy(p); a.v.set(Math.cos(an) * r, (kind === 'coin' ? 5 : 1.6) * (0.7 + Math.random() * .6), Math.sin(an) * r); a.s = .7 + Math.random() * .6; f.m.setColorAt(f.i, new T.Color(col)); f.m.instanceColor.needsUpdate = true; f.i = (f.i + 1) % f.a.length; } }

  // ---- durum -> sahne ----
  sync(g, instant) {
    ZONES.forEach((z, i) => { const q = this.islands[i]; if (g.zones[i] !== q.open) { q.open = g.zones[i]; if (instant) q.k = q.open ? 1 : 0; else if (q.open) q.delay = this.t + 1.5; else q.k = 0; } });
    for (const b of this.bridges) { const o = g.zones[b.zone]; if (o !== !!b.open) { b.open = o; b.k = instant || !o ? (o ? 99 : 0) : 0; b.stop.visible = !o; if (!o) b.planks.forEach(p => p.visible = false); } }
    for (const q of STATIONS) {
      const v = this.st[q.id], x = g.st[q.id], stage = !x.lv ? -1 : stageOf(x.lv), ek = stage + (x.eng ? 'e' : ''); v.g.visible = g.zones[q.zone]; if (v.ek === ek) continue; const up = stage > v.stage && !instant; v.ek = ek; v.stage = stage;
      v.g.traverse(o => { if (o.isMesh && o.geometry) o.geometry.dispose(); }); v.g.clear(); v.workers = []; v.m = null;
      if (stage < 0) { const k = kit(); k.box(0, .02, 0, 4.6, .06, 4.6, 0xffffff, { r: 0 }).box(0, .04, 0, 4.25, .06, 4.25, [0x74bd49, 0xe3a955, 0x9adcc4, 0x8871d8][q.zone], { r: 0 }).box(-1.9, 0, -1.9, .2, .8, .2, 0xffc233).box(1.9, 0, -1.9, .2, .8, .2, 0xffc233).box(-1.9, 0, 1.9, .2, .8, .2, 0xffc233).box(0, .55, -1.9, 3.8, .16, .08, 0xff5d8f, { r: 0 }).box(-1.9, .55, 0, .08, .16, 3.8, 0xff5d8f, { r: 0 }).box(.9, .08, -.8, .9, .7, .7, 0xd8a26a).box(.2, .08, -1.1, .6, .5, .5, 0xc98b55).cyl(-1, .08, .9, .28, .5, 0xff7a59, { top: .05, seg: 10 }); v.g.add(k.done()); v.top = 1.2; continue; }
      const m = v.m = MODELS[q.id](stage); v.g.add(m.g); v.top = m.top; if (m.screens) m.screens.forEach(s => v.g.add(s));
      const i = STATIONS.indexOf(q), seat = (c, [sx, sz, ry], pose) => { c.g.position.set(sx, pose === 'type' ? .16 : .1, sz); c.g.rotation.y = ry; c.pose = pose; v.g.add(c.g); if (pose === 'type') { const s = kit(); s.box(0, .1, 0, .55, .36, .55, 0x3a3560).box(0, .4, -.32, .55, .55, .12, 0x3a3560); const e = s.done(); e.position.set(sx, 0, sz); e.rotation.y = ry; v.g.add(e); c.chair = e; } };
      if (q.id === 'laptop') { seat(this.hero, m.seats[0], 'type'); v.heroRy = m.seats[0][2]; }
      if (x.eng) { const seats = q.id === 'laptop' ? [m.seats[1]] : m.seats; seats.forEach((s, n) => { const c = dev({ hoodie: n ? [0xffc233, 0x38c7d9][n - 1] : q.hoodie, glasses: (i + n) % 2 === 1, skin: [0xf2c19a, 0xe0a478, 0xc98a5e, 0xffd9b8][(i + n) % 4], beard: [2, 5].includes(i) ? 0x4a3528 : 0 }); seat(c, s, m.stand ? 'idle' : 'type'); v.workers.push(c); }); }
      if (up) { v.born = this.t; this.burst('puff', v.p.clone().setY(.6), 18, 0xffffff, 1.6); }
    }
    const a = this.aria; g.board.forEach((t, i) => { const b = a.bits[i]; b.visible = t > 0; if (t) { b.material.color.setHex(TIERC[t]); b.scale.setScalar(.65 + t * .09); } }); a.sizeGoal = 1 + Math.min(.45, (g.aria.lv - 1) * .035);
    this.crew(g);
  }
  route(a, b) {
    const z = id => STATIONS.find(s => s.id === id).zone, c = i => [ZONES[i].x, ZONES[i].z], f = id => { const p = posOf(id), [x, y] = c(z(id)), sx = Math.sign(p.x - x), sz = Math.sign(p.z - y); return [[x + sx * 2.9, y + sz * 1.35], [x + sx * 2.9, y + sz * .45]]; };
    const za = z(a), zb = z(b), mid = [za]; if (za !== zb) { if (za + zb === 3) mid.push(za === 1 && zb === 2 || za === 2 ? 0 : 1); mid.push(zb); } const p = [...f(a), ...mid.map(c), ...f(b).reverse()]; return p.map(([x, y]) => new T.Vector3(x, 0, y));
  }
  crew(g) {
    const R = [['gpu', 'bot', 0xffd93b], ['gpu', 'rack', 0xffd93b], ['rack', 'edge', 0x59a7ff], ['edge', 'exch', 0xffc233], ['rack', 'hyper', 0x59a7ff]]; const want = []; for (const [a, b, c] of R) if (g.st[a].lv && g.st[b].lv) for (let i = 0; i < (g.st[a].lv >= 25 ? 2 : 1); i++) want.push([a + b + i, a, b, c, i]);
    for (const c of this.carriers.filter(c => !want.some(w => w[0] === c.key))) { this.s.remove(c.d.g); } this.carriers = this.carriers.filter(c => want.some(w => w[0] === c.key));
    for (const [key, a, b, col, i] of want) if (!this.carriers.some(c => c.key === key)) { const d = dev({ hoodie: [0xff9f43, 0x59c7f0, 0x8b7bff, 0x5fd08a][(this.carriers.length) % 4], scale: .82 }), box = kit().box(0, .55, .5, .5, .42, .42, 0xfff6e6).box(0, .6, .72, .3, .28, .03, col, { glow: 1, r: 0 }).done(); d.body.add(box); this.s.add(d.g); const pts = this.route(a, b); this.carriers.push({ key, d, box, pts, i: 0, dir: 1, src: a, pos: pts[0].clone(), wait: i * 5, off: .3 }); }
    const n = g.st.bot.lv ? Math.min(7, 1 + stageOf(g.st.bot.lv) * 2) : 0; while (this.bots.length > n) this.s.remove(this.bots.pop().r.g); while (this.bots.length < n) { const r = robot([0xffffff, 0xffe79a, 0xffc4dc][this.bots.length % 3]); const z = ZONES[1]; r.g.position.set(z.x + 1, 0, z.z); this.s.add(r.g); this.bots.push({ r, to: r.g.position.clone(), zone: 1 }); } this.open = ZONES.map((_, i) => i).filter(i => g.zones[i]);
  }
  protest(on) { if (on && !this.prot.length) { [['#e8264f', 'SU!'], ['#2f62c9', 'HUZUR'], ['#2f8f4a', 'GÖL']].forEach(([c, tx], i) => { const d = dev({ hoodie: [0xd94f7a, 0x4fa36b, 0xe0a040][i], hood: false, hair: [0x8d5bd6, 0x3a2a22, 0xcfcfd8][i], scale: .95 }); const s = screen(64, 40, (x, w, h) => { x.fillStyle = '#fff8e8'; x.fillRect(0, 0, w, h); x.fillStyle = c; x.font = '900 20px sans-serif'; x.textAlign = 'center'; x.fillText(tx, 32, 27, 60); }); d.g.add(kit().cyl(.45, .9, .2, .04, 1.3, 0x8a5a3c, { seg: 6 }).box(.45, 1.95, .2, 1.1, .7, .06, 0xfff8e8, { r: 0 }).done(), plane(s, 1.05, .65, .45, 2.3, .24)); d.pose = 'protest'; d.g.position.set(3 + i * 1.5, 0, -.3 + (i % 2) * .7); d.g.rotation.y = .7; this.s.add(d.g); const h = new T.Mesh(new T.BoxGeometry(1.5, 3, 1.5), new T.MeshBasicMaterial({ visible: false })); h.position.y = 1.3; h.userData.id = 'protest'; d.g.add(h); this.hit.push(h); this.prot.push({ d, h }); }); } else if (!on && this.prot.length) { this.prot.forEach(p => { this.s.remove(p.d.g); this.hit.splice(this.hit.indexOf(p.h), 1); }); this.prot = []; } }

  // ---- kamera ----
  size(w, h) { this.w = w; this.h = h; this.r.setPixelRatio(Math.min(devicePixelRatio || 1, [1, 1.5, 2][this.q])); this.r.setSize(w, h, false); this.cam.aspect = w / h; this.fit = Math.max(16 / (.536 * w / h), 25 / .536); }
  quality(q) { this.q = q; this.sun.castShadow = q > 0; this.size(this.w, this.h); }
  focusZone(i, now) { const z = ZONES[i]; Object.assign(this.goal, { x: z.x, z: z.z, d: this.fit }); this.free = false; if (now) this.snap(); }
  focus(id, d = .72) { const p = typeof id === 'string' ? posOf(id) : id; Object.assign(this.goal, { x: p.x, z: p.z, d: this.fit * d }); this.free = false; }
  overview() { Object.assign(this.goal, { x: -12, z: -12, d: Math.max(52 / (.536 * this.w / this.h), 60 / .536) }); this.free = false; }
  snap() { this.tg.set(this.goal.x, 0, this.goal.z); this.d = this.goal.d; }
  pan(dx, dy) { const k = this.d * .536 / this.h, c = Math.SQRT1_2, sx = -dx * k, sy = -dy * k / Math.sin(.74); this.goal.x = Math.max(-36, Math.min(12, this.tg.x + c * sx + c * sy)); this.goal.z = Math.max(-36, Math.min(12, this.tg.z - c * sx + c * sy)); this.tg.x = this.goal.x; this.tg.z = this.goal.z; }
  zoom(f) { this.goal.d = Math.max(22, Math.min(Math.max(150, this.fit * 2.6), this.goal.d * f)); }
  pick(x, y) { this.ray.setFromCamera(new T.Vector2(x / this.w * 2 - 1, 1 - y / this.h * 2), this.cam); const h = this.ray.intersectObjects(this.hit).filter(h => h.object.userData.id !== 'capsule' || this.cap.visible); return h[0]?.object.userData.id; }
  ground(x, y) { this.ray.setFromCamera(new T.Vector2(x / this.w * 2 - 1, 1 - y / this.h * 2), this.cam); const o = this.ray.ray, t = -o.origin.y / o.direction.y; return o.origin.clone().addScaledVector(o.direction, t); }
  proj(v) { const p = v.clone().project(this.cam); return [(p.x + 1) / 2 * this.w, (1 - p.y) / 2 * this.h, p.z < 1]; }
  zoneAt() { let b = 0, m = 1e9; ZONES.forEach((z, i) => { const d = (z.x - this.tg.x) ** 2 + (z.z - this.tg.z) ** 2; if (d < m) m = d, b = i; }); return b; }

  frame(dt, g) {
    const t = this.t += dt, S = scr(); this.wt.offset.set(Math.sin(t * .2) * .1, t * .012);
    this.tg.x = ease(this.tg.x, this.goal.x, 5, dt); this.tg.z = ease(this.tg.z, this.goal.z, 5, dt); this.d = ease(this.d, this.goal.d, 5, dt); this.bias = ease(this.bias, this.biasGoal, 6, dt);
    const d = this.d, ph = .74, c = Math.cos(ph) * Math.SQRT1_2; this.cam.position.set(this.tg.x + d * c, d * Math.sin(ph), this.tg.z + d * c); this.cam.lookAt(this.tg.x, .8, this.tg.z); this.cam.far = d + 220; this.cam.near = Math.max(1, d - 60); this.s.fog.near = d + 40; this.s.fog.far = d + 190; this.cam.setViewOffset(this.w, this.h, 0, this.bias * this.h, this.w, this.h); this.cam.updateMatrixWorld();
    this.sun.target.position.set(this.tg.x, 0, this.tg.z); this.sun.position.set(this.tg.x + 6, 34, this.tg.z + 24); const sh = Math.min(40, Math.max(16, d * .36)), sc = this.sun.shadow.camera; if (Math.abs(sc.right - sh) > 1) { sc.left = sc.bottom = -sh; sc.right = sc.top = sh; sc.updateProjectionMatrix(); }
    const tick = Math.floor(t * 4); if (tick !== this.lt) { this.lt = tick; if (this.heroWork > 0 || g.st.laptop.eng) S.code.paint(tick); if (tick % 2) S.drama.paint(tick >> 1); S.chart.paint(tick >> 1); }
    // hero: çalışırken ekrana, boşta diziye bakar
    this.heroWork = Math.max(0, this.heroWork - dt); const H = this.hero, hr = this.st.laptop.heroRy || 0, ry = this.heroWork > 0 ? hr : hr + .95; H.g.rotation.y = ease(H.g.rotation.y, ry, 9, dt); if (H.chair) H.chair.rotation.y = H.g.rotation.y; H.pose = this.heroWork > 0 ? 'type' : 'type'; H.tick(t, this.heroWork > 0 ? 1.4 : 0); if (this.heroWork <= 0) { H.la.rotation.x = H.ra.rotation.x = -.5; H.head.rotation.x = Math.sin(t * 2) * .05; }
    for (const q of STATIONS) { const v = this.st[q.id], x = g.st[q.id]; if (!v.m || !g.zones[q.zone]) continue; const on = x.eng || x.run || q.infra; v.sq = Math.max(0, v.sq - dt * 4); const b = v.born ? pop(Math.min(1, (t - v.born) / .55)) : 1, w = Math.sin(v.sq * Math.PI) * .09; v.g.scale.set(b * (1 + w), b * (1 - w), b * (1 + w));
      for (const s of v.m.spin) if (on) s.rotation.z += dt * (s.userData.slow ? 1.3 : 13); if (v.m.orb) { v.m.orb.position.y = 2 + Math.sin(t * 1.6) * .18; v.m.orb.rotation.y = t; }
      if (v.m.steam && Math.random() < dt * 5) for (const [sx, sy, sz] of v.m.steam) this.burst('puff', new T.Vector3(v.p.x + sx, sy, v.p.z + sz), 1, 0xffffff, .2); for (const w of v.workers) w.tick(t); }
    const a = this.aria; if (a.mood !== 'idle' && t > a.until) a.mood = 'idle'; const hung = a.mood === 'idle' && g.orders.some(o => g.board.includes(o.t)), key = (a.mood === 'idle' && hung ? 'hungry' : a.mood) + (t % 3.4 < .14 ? 1 : 0); if (key !== a.key) { a.key = key; a.f.paint(key.replace(/\d/, ''), +key.slice(-1)); } a.size = ease(a.size, a.sizeGoal || 1, 4, dt); const e = a.mood === 'eat' ? Math.abs(Math.sin(t * 16)) * .1 : Math.sin(t * 2) * .02; a.g.scale.set(a.size * (1 + e), a.size * (1 - e), a.size * (1 + e)); a.g.rotation.z = Math.sin(t * 1.4) * .03;
    for (const c of this.carriers) { c.d.pose = c.dir > 0 ? 'carry' : 'walk'; c.box.visible = c.dir > 0; if (c.wait > 0) { c.wait -= dt; c.d.pose = 'idle'; } else { const n = c.pts[c.i + c.dir]; if (!n) { c.dir *= -1; c.wait = .7; } else { const dx = n.x - c.pos.x, dz = n.z - c.pos.z, l = Math.hypot(dx, dz), s = dt * 2.6; if (l <= s) { c.pos.copy(n); c.i += c.dir; } else { c.pos.x += dx / l * s; c.pos.z += dz / l * s; c.ang = Math.atan2(dx, dz); } } } c.d.g.rotation.y += Math.atan2(Math.sin(c.ang - c.d.g.rotation.y), Math.cos(c.ang - c.d.g.rotation.y)) * Math.min(1, dt * 10) || 0; c.d.g.position.set(c.pos.x + Math.cos(c.ang || 0) * c.off, this.bump(c.pos), c.pos.z - Math.sin(c.ang || 0) * c.off); c.d.tick(t); }
    for (const b of this.bots) { const p = b.r.g.position, dx = b.to.x - p.x, dz = b.to.z - p.z, l = Math.hypot(dx, dz), s = dt * 1.5; if (l < .1) { const z = ZONES[1], k = Math.random(); b.to = Math.hypot(p.x - z.x, p.z - z.z) > .6 && l >= 0 && !b.home ? (b.home = 1, new T.Vector3(z.x, 0, z.z)) : (b.home = 0, k < .5 ? new T.Vector3(z.x + (Math.random() - .5) * 12, 0, z.z) : new T.Vector3(z.x, 0, z.z + (Math.random() - .5) * 12)); } else { p.x += dx / l * s; p.z += dz / l * s; b.r.g.rotation.y = Math.atan2(dx, dz); } b.r.tick(t); }
    for (const p of this.prot) p.d.tick(t);
    this.islands.forEach((q, i) => { const s = 1.03 + Math.sin(t * 1.3 + i) * .012; q.foam.scale.set(s, s, 1); if (q.open && q.k < 1 && t > (q.delay || 0)) q.k = Math.min(1, q.k + dt * .7); q.cl.visible = q.k < 1; if (q.cl.visible) q.cl.children.forEach((b, n) => { const e = q.k * q.k * 16, o = b.userData.p, l = Math.hypot(o.x, o.z) || 1; b.position.set(o.x + o.x / l * e + Math.sin(t * .5 + n) * .15, o.y + q.k * 3 + Math.sin(t * .8 + n) * .1, o.z + o.z / l * e); }); q.cm.opacity = .93 * (1 - q.k); });
    for (const b of this.bridges) if (b.open && b.k < 20) { b.k += dt; b.planks.forEach((p, i) => { const u = Math.min(1, Math.max(0, (b.k - .4 - i * .09) / .35)); p.visible = u > 0; p.position.y = p.userData.y + (1 - u) ** 2 * 5; }); }
    const C2 = this.cap; if (C2.visible) { const z = this.capAt; C2.position.set(z.x, 1.2 + Math.sin(t * 1.5) * .25 + Math.max(0, 1 - (t - this.capBorn) / 2) ** 2 * 16, z.z); C2.rotation.y = Math.sin(t * .6) * .4; }
    const M = this._m ||= new T.Matrix4(), Q = this._q ||= new T.Quaternion(), E = this._e ||= new T.Euler(), V = this._v ||= new T.Vector3(); for (const k in this.fx) { const f = this.fx[k]; let any = false; f.a.forEach((p, i) => { if (p.l <= 0) return; any = true; p.l -= dt; p.v.y -= (k === 'coin' ? 13 : 0) * dt; p.p.addScaledVector(p.v, dt); const u = Math.max(0, p.l / p.L), s = p.s * (k === 'coin' ? Math.min(1, u * 3) : Math.sin(u * Math.PI) * 1.3); E.set(t * 9 + i, i, 0); Q.setFromEuler(E); M.compose(p.p, Q, V.set(s, s, s)); f.m.setMatrixAt(i, M); }); if (any) f.m.instanceMatrix.needsUpdate = true; }
    this.r.render(this.s, this.cam);
  }
  bump(p) { for (const b of this.bridges) { const A = ZONES[b.a], B = ZONES[b.b], al = A.x !== B.x ? p.x - (A.x + B.x) / 2 : p.z - (A.z + B.z) / 2, ac = A.x !== B.x ? p.z - A.z : p.x - A.x; if (Math.abs(al) < 4.6 && Math.abs(ac) < 1.5) return Math.cos(al / 4.6 * Math.PI / 2) * .5; } return 0; }
}
