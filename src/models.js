// Tesis modelleri. Her biri (kademe 0..5) alır, { g, spin, blink, screens, seat } döner. Merkez (0,0), ön yüz +x+z.
import * as T from 'three';
import { kit, plane, codeScreen, dramaScreen, chartScreen } from './kit.js';
const out = (k, x = {}) => ({ g: k.done(), spin: [], ...x });
const fan = (m, x, y, z, r, axis = 'z', col = 0xe9f4ff) => { const f = new T.Group(), k = kit(); for (let i = 0; i < 4; i++) k.box(0, 0, 0, r * .42, r * .95, .05, col, { r: 0 }); k.a.forEach((g, i) => { g.rotateZ(i * Math.PI / 2); }); f.add(k.done(false)); f.position.set(x, y, z); if (axis === 'x') f.rotation.y = Math.PI / 2; if (axis === 'y') f.rotation.x = -Math.PI / 2; m.g.add(f); m.spin.push(f); };
const desk = (k, x, z, w, d, c = 0xc98b55) => { k.box(x, .72, z, w, .12, d, c); for (const a of [-1, 1]) for (const b of [-1, 1]) k.box(x + a * (w / 2 - .12), 0, z + b * (d / 2 - .12), .12, .72, .12, 0x8a5a3c); };
const S = {}; export const scr = () => S.code ? S : Object.assign(S, { code: codeScreen(), drama: dramaScreen(), chart: chartScreen() });
const mon = (m, k, s, x, y, z, w, h, ry) => { // +z'ye bakan monitör, ry ile döner
  k.box(x, y + .12, z, w + .1, h + .1, .1, 0x2f2a4a, { ry }).cyl(x - Math.sin(ry) * .06, y - .02, z - Math.cos(ry) * .06, .16, .05, 0x2f2a4a, { seg: 10 }); const n = .062; m.push(plane(s, w, h, x + Math.sin(ry) * n, y + .17 + h / 2, z + Math.cos(ry) * n, ry)); };
const withScreens = (k, m, x) => { const o = out(k, x); m.forEach(p => o.g.add(p)); return o; };

export const MODELS = {
  laptop(s) { // üstü açık garaj
    const k = kit(), m = [], W = 0xf6e3c5, T1 = 0xe2674a; scr();
    k.box(0, .02, 0, 6, .1, 6, 0xc9c6d6, { r: 0 }); k.box(-1.2, .12, .1, 3, .03, 2.9, 0x7d6bd0, { r: 0 }).box(-1.2, .13, .1, 2.6, .03, 2.5, 0x9a88ea, { r: 0 });
    k.box(-2.95, .1, 0, .25, 2.7, 6, W).box(0, .1, -2.95, 6, 2.7, .25, W).box(-2.95, 2.75, 0, .45, .22, 6.3, T1).box(0, 2.75, -2.95, 6.3, .22, .45, T1);
    k.box(-2.8, .1, 0, .08, .5, 5.8, 0xd9b98c, { r: 0 }).box(0, .1, -2.8, 5.8, .5, .08, 0xd9b98c, { r: 0 });
    k.box(1.6, 1.75, -2.76, 1.7, .7, .08, 0xb5b9cc).box(1.2, 1.9, -2.7, .5, .35, .04, 0xffcf4a, { r: 0 }).box(1.95, 1.9, -2.7, .5, .35, .04, 0xff8fb5, { r: 0 });
    k.box(-2.76, 1.55, 1.9, .06, .8, .65, 0xffcf4a, { r: 0 }).box(-2.72, 1.7, 1.9, .05, .4, .35, 0xff5d8f, { r: 0 }).box(-1.8, 1.7, -2.77, .8, .6, .05, 0x59c7f0, { r: 0 }).box(-1.8, 1.8, -2.74, .5, .25, .04, 0xffffff, { r: 0 });
    desk(k, -2.15, -.1, 1.05, 2.9); // masa sol duvara dayalı, ekranlar +x'e bakar
    const r = Math.PI / 2; mon(m, k, S.code, -2.3, .84, -.2, 1.05, .66, r); mon(m, k, S.drama, -2.2, .84, 1.0, .82, .56, r + .35); if (s > 0) mon(m, k, S.code, -2.2, .84, -1.25, .82, .56, r - .35);
    k.box(-1.8, .85, -.2, .3, .05, .75, 0xf4f1ff, { r: 0 }).cyl(-1.85, .84, .5, .09, .17, 0xffffff, { seg: 10 }).cyl(-1.85, .84, -.85, .07, .2, 0x37c871, { seg: 8 });
    k.cyl(-2.4, .12, 2.5, .3, .6, 0xe2674a, { top: .36 }).ico(-2.4, 1.05, 2.5, .5, 0x4fb84a);
    if (s > 1) { k.box(-2.5, .1, -2.3, .6, 1.5, .7, 0x4a4470); for (let i = 0; i < 4; i++) k.box(-2.18, .35 + i * .32, -2.3, .04, .08, .45, [0x6ff7ff, 0x7ef29a][i % 2], { glow: 1, r: 0 }); }
    if (s > 2) k.box(-1, .12, 2.4, 1.4, .4, .7, 0x3fb6a8).box(-1, .5, 2.66, 1.4, .45, .2, 0x3fb6a8);
    if (s > 3) k.box(0, 2.1, -2.72, 1.7, .32, .06, 0xff5d8f, { glow: 1, r: 0 });
    for (let i = 0; i < 3; i++) { desk(k, -.35 + i * 1.3, -2.25, 1.15, .8, 0xe0b27c); mon(m, k, S.code, -.35 + i * 1.3, .84, -2.4, .78, .52, 0); } desk(k, 2.35, .1, .8, 1.15, 0xe0b27c); mon(m, k, S.code, 2.5, .84, .1, .78, .52, -r);
    return withScreens(k, m, { hero: [-1.25, -.1, -r], seats: [[-.35, -1.35, Math.PI], [.95, -1.35, Math.PI], [2.25, -1.35, Math.PI], [1.5, .1, r]], pile: [1.75, 1.75], top: 3.3 });
  },
  hype(s) { // stand-up çemberi: ortada Hype çekirdeği, çevresinde ekip
    const k = kit(); k.cyl(0, .02, 0, 2.75, .12, 0x6a4bd8, { seg: 30 }).cyl(0, .12, 0, 2.35, .06, 0x8b6cf5, { seg: 30 }).tor(0, .2, 0, 2.55, .06, 0xff9a3c, { rx: Math.PI / 2, glow: 1 }).cyl(0, .15, 0, .75, .3, 0x3a2f6b, { seg: 16 }).cyl(0, .45, 0, .5, .12, 0xffc233, { seg: 16 });
    k.box(-1.2, .1, -2.35, .1, 2, .1, 0x8a5a3c).box(1.2, .1, -2.35, .1, 2, .1, 0x8a5a3c).box(0, 1, -2.35, 2.7, 1.25, .1, 0xfff6e6); for (let i = 0; i < 9; i++) k.box(-.95 + (i % 3) * .95, 1.75 - Math.floor(i / 3) * .36, -2.27, .36, .27, .04, [0xffd93b, 0xff8fb5, 0x6ff7ff, 0x7ef29a][(i * 7 + 2) % 4], { r: 0 }); // kanban tahtası
    for (let i = 0; i < Math.min(8, 4 + s); i++) { const a = i / Math.min(8, 4 + s) * 6.283 + .5; k.ball(Math.cos(a) * 2.55, .32, Math.sin(a) * 2.55, .13, 0xffc46b, { glow: 1, seg: 8 }); }
    if (s > 0) k.box(2.2, .1, -1.9, .6, .2, .6, 0xe2674a, { r: 0 }).box(2.2, .3, -1.9, .6, .2, .6, 0xffcf4a, { r: 0 }); if (s > 1) k.cyl(-2.3, .1, -1.8, .3, 1.1, 0x59c7f0).cyl(-2.3, 1.2, -1.8, .26, .5, 0xbfefff); if (s > 2) k.tor(0, 1.2, -2.3, 1.9, .06, 0xff5d8f, { glow: 1, arc: Math.PI });
    const m = out(k, { seats: [[-1.5, .55, 1.9], [1.5, .55, -1.9], [.6, -1.45, -.4], [-.8, -1.4, .5]], top: 2.9 }), f = new T.Group(); f.add(kit().ico(0, 0, 0, .46, 0xff7a2c, { glow: 1 }).done(false)); const q = new T.Group(); q.add(kit().ico(0, 0, 0, .28, 0xffe45c, { glow: 1 }).done(false)); q.position.set(0, .15, .3); f.add(q); f.position.y = 1.15; m.g.add(f); m.flame = f; return m;
  },
  gate() { // işe alım kapısı
    const k = kit(); k.cyl(0, .02, 0, 2.6, .18, 0x2a3a78, { seg: 28 }).cyl(0, .2, 0, 2.15, .12, 0x3d54a6, { seg: 28 }).tor(0, .34, 0, 1.75, .07, 0x6ff7ff, { rx: Math.PI / 2, glow: 1 }).tor(0, .34, 0, .9, .05, 0xff8fd0, { rx: Math.PI / 2, glow: 1 });
    for (const x of [-1.35, 1.35]) k.box(x, .2, -1.35, .5, 2.5, .5, 0xfff6e6).box(x, .4, -1.08, .2, 2, .05, 0x6ff7ff, { glow: 1, r: 0 }); k.box(0, 2.6, -1.35, 3.5, .7, .6, 0xff5d8f).box(0, 2.75, -1.03, 2.9, .4, .05, 0xfff2a8, { glow: 1, r: 0 }); for (const x of [-.9, -.45, 0, .45, .9]) k.box(x, 2.84, -1, .2, .22, .04, 0xff5d8f, { r: 0 });
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; k.box(Math.cos(a) * 1.35, .32, Math.sin(a) * 1.35, .3, .04, .3, 0x6ff7ff, { glow: 1, r: 0, ry: -a }); } k.box(2, .15, 1.2, .5, 1, .4, 0x4a4470).box(2, 1.15, 1.2, .55, .1, .45, 0xffc233).cyl(2, 1.25, 1.2, .1, .14, 0xff5b4a, { glow: 1 });
    const m = out(k, { top: 3.6 }), p = new T.Mesh(new T.PlaneGeometry(2.1, 2.3), new T.MeshBasicMaterial({ color: 0x59d8ff, transparent: true, opacity: .45, depthWrite: false })); p.position.set(0, 1.45, -1.35); m.g.add(p); m.portal = p; return m;
  },
  beta() { // beta sahnesi
    const k = kit(); k.cyl(0, .02, 0, 2.6, .3, 0x6b3038, { seg: 26 }).cyl(0, .32, 0, 2.2, .1, 0xff9a3c, { seg: 26 }).cyl(0, .42, 0, 1.5, .05, 0xffd35c, { seg: 26 }).tor(0, .45, 0, 2.3, .07, 0xff5d8f, { rx: Math.PI / 2, glow: 1 });
    for (const x of [-2, 2]) k.box(x, 0, -1.4, .18, 3, .18, 0x4a2a3a).ball(x, 3.1, -1.4, .2, 0xffe79a, { glow: 1 }); k.box(0, 2.6, -1.4, 4, .55, .2, 0x3a2f6b).box(0, 2.72, -1.28, 3.5, .3, .04, 0x7ef29a, { glow: 1, r: 0 }); for (let i = 0; i < 5; i++) k.box(-1.6 + i * .8, 1.6, -1.4, .8, 1, .08, i % 2 ? 0xffffff : 0xff5d8f, { r: 0 });
    for (let i = 0; i < 5; i++) k.ball(-1.2 + i * .6, .62, -1.25, .08, [0xff5d8f, 0x6ff7ff][i % 2], { glow: 1, seg: 7 }); return out(k, { top: 3.7 });
  },
  gpu(s) { // kanyonda kristal gibi yetişen GPU'lar
    const k = kit(); k.rock(-1.9, -2, 1.4, 0xd98a52).rock(-.3, -2.5, 1.1, 0xc9773f).rock(-2.6, -.4, 1, 0xe39a60).rock(-1.2, -2.2, 1.7, 0xcf7f48); k.box(.1, .02, .1, 4.4, .08, 4, 0x8c7fb8, { r: 0 });
    const n = 3 + s, o = []; for (let i = 0; i < Math.min(6, n); i++) { const x = -1.3 + (i % 3) * 1.35, z = i > 2 ? -1.55 : -.35; k.box(x, .1, z, 1.1, .18, .7, 0x4a4470).box(x, .28, z, 1.05, .55, .42, [0x3a3560, 0x2c6e55, 0x6b3a8a][i % 3]).box(x, .86, z, 1.05, .07, .12, [0x7ef29a, 0xffd35c, 0xff8fd0][i % 3], { glow: 1, r: 0 }); o.push([x, .56, z]); }
    k.box(2.45, .1, -1.6, .5, 1.6, .6, 0xffc233).box(2.45, .9, -1.28, .3, .4, .05, 0x3a3560, { r: 0 }); if (s > 3) k.cyl(-1.2, 1.4, -2.2, .12, 1.6, 0xb5b9cc).ball(-1.2, 3.1, -2.2, .25, 0xff5d8f, { glow: 1 });
    const m = out(k, { seats: [[-1.3, .55, Math.PI], [.05, .55, Math.PI], [1.4, .55, Math.PI], [2.35, -.6, -1.6]], pile: [1.7, 2.2], top: 2.9 }); o.forEach(([x, y, z]) => { fan(m, x - .26, y, z + .24, .2); fan(m, x + .26, y, z + .24, .2); }); return m;
  },
  solar(s) {
    const k = kit(); for (let i = 0; i < Math.min(9, 2 + s * 2); i++) { const x = -1.7 + (i % 3) * 1.7, z = -1.5 + Math.floor(i / 3) * 1.5; k.cyl(x, 0, z, .08, .6, 0xb5b9cc, { seg: 7 }).box(x, .62, z, 1.4, .08, 1, 0xf4f8ff, { rx: .5, r: 0 }).box(x, .67, z + .02, 1.28, .06, .88, 0x2f62c9, { rx: .5, r: 0 }); }
    if (s > 1) { k.cyl(2.5, 0, -2.3, .14, 3.6, 0xffffff, { top: .08, seg: 8 }); } const m = out(k, { top: 2 }); if (s > 1) { const f = new T.Group(), q = kit(); for (let i = 0; i < 3; i++) q.box(0, .1, 0, .2, 1.3, .06, 0xffffff, { r: 0 }); q.a.forEach((g, i) => g.rotateZ(i * 2.094)); f.add(q.done()); f.position.set(2.5, 3.6, -2.1); m.g.add(f); m.spin.push(f); f.userData.slow = 1; } return m;
  },
  bot(s) {
    const k = kit(); k.box(0, .02, 0, 5, .08, 5, 0xb9aee0, { r: 0 }).box(-1, .1, -1.1, 2.7, 1.7, 2.3, 0xff5d8f).box(-1, 1.75, -1.1, 2.95, .25, 2.55, 0xfff6e6); for (let i = 0; i < 3; i++) k.box(-1.9 + i * .9, .75, .07, .5, .5, .05, 0xffe79a, { glow: 1, r: 0 });
    k.box(-1, 2.1, -.9, 1, .6, .7, 0xffffff).box(-1, 2.22, -.52, .8, .35, .04, 0x2a2244, { r: 0 }).box(-1.2, 2.3, -.5, .12, .2, .04, 0x6ff7ff, { glow: 1, r: 0 }).box(-.8, 2.3, -.5, .12, .2, .04, 0x6ff7ff, { glow: 1, r: 0 });
    for (let i = 0; i < 1 + Math.min(2, s); i++) k.cyl(-2 + i * .8, 1.9, -1.9, .2, 1.3 + i * .2, 0xe2674a, { top: .16 }).cyl(-2 + i * .8, 3.0 + i * .2, -1.9, .22, .14, 0xffffff);
    k.box(.6, .1, 1.25, 3.6, .4, .9, 0x4a4470).box(.6, .5, 1.25, 3.5, .06, .7, 0x7d78a0, { r: 0 }); if (s > 2) k.box(1.5, .1, -1.3, 1.6, 1.2, 1.6, 0x8b7bff).box(1.5, 1.3, -1.3, 1.75, .18, 1.75, 0xfff6e6);
    return out(k, { seats: [[2.1, 2.1, Math.PI], [1.15, 2.1, Math.PI], [.2, 2.1, Math.PI], [-.75, 2.1, Math.PI]], pile: [-2.1, 1.5], top: 3.4 });
  },
  rack(s) {
    const k = kit(); k.box(0, .02, 0, 5.2, .1, 5, 0xe6f6ff, { r: 0 }); for (let i = 0; i < Math.min(6, 2 + s); i++) { const x = -1.6 + (i % 3) * 1.5, z = i > 2 ? .2 : -1.5; k.box(x, .12, z, 1.15, 2, .95, 0x35406e).box(x, .25, z + .47, .95, 1.75, .04, 0x1f2750, { r: 0 }); for (let j = 0; j < 5; j++) k.box(x - .1, .4 + j * .32, z + .5, .6, .09, .03, [0x6ff7ff, 0x59a7ff][j % 2], { glow: 1, r: 0 }).box(x + .36, .4 + j * .32, z + .5, .1, .09, .03, 0x7ef29a, { glow: 1, r: 0 }); k.cyl(x - .35, 2.1, z, .07, .5, 0x38c7d9, { seg: 8 }).cyl(x + .35, 2.1, z, .07, .5, 0xff7a8a, { seg: 8 }); }
    k.box(-.1, 2.5, -1.5, 4.2, .16, .16, 0x38c7d9).box(-.1, 2.5, -1.2, 4.2, .16, .16, 0xff7a8a); return out(k, { seats: [[-1.6, 1.25, Math.PI], [-.1, 1.25, Math.PI], [1.4, 1.25, Math.PI], [2.45, -.8, -1.6]], pile: [1.9, 2.5], top: 3.1 });
  },
  tower(s) {
    const k = kit(); k.box(0, .02, 0, 5, .08, 5, 0xd5ecf2, { r: 0 }); const t = []; for (let i = 0; i < 1 + Math.min(2, s > 3 ? 2 : s > 1 ? 1 : 0); i++) { const [x, z] = [[-.6, -.8], [1.6, .9], [-1.6, 1.5]][i], h = i ? 2 : 2.8, r = i ? .85 : 1.3; k.cyl(x, .1, z, r, h * .6, 0xffffff, { top: r * .7, seg: 20 }).cyl(x, .1 + h * .6, z, r * .7, h * .4, 0xffffff, { top: r * .82, seg: 20 }).cyl(x, .1 + h * .75, z, r * .76, .2, 0xff7a59, { top: r * .78, seg: 20 }).cyl(x, h + .08, z, r * .7, .04, 0x8fd8ea, { seg: 20 }); t.push([x, h + .2, z]); }
    k.box(1.7, .1, -1.6, 1.1, .8, .9, 0x59c7f0); return out(k, { top: 3.7, steam: t });
  },
  pool(s) {
    const k = kit(), w = 3.6 + Math.min(1.4, s * .35); k.box(0, .02, 0, w + .6, .35, w + .2, 0xf2e2c0, { r: .16 }).box(0, .3, 0, w, .1, w - .4, 0x2fb7ea, { r: 0 }).box(-.5, .36, -.6, 1, .06, .1, 0xbff2ff, { glow: 1, r: 0 }).box(.7, .36, .5, .8, .06, .1, 0xbff2ff, { glow: 1, r: 0 });
    k.tor(.9, .45, -.9, .3, .11, 0xff5d8f, { rx: Math.PI / 2 }).ball(-.9, .5, .8, .2, 0xffd93b).ball(-.9, .72, .88, .13, 0xffd93b).box(-.9, .68, 1.03, .1, .05, .1, 0xff8a3b, { r: 0 }); // simit ve ördek
    k.box(-w / 2 - .1, .3, -1.6, .7, .9, .7, 0x38c7d9).cyl(-w / 2 - .1, 1.2, -1.6, .16, .4, 0xffffff); if (s > 2) k.box(w / 2, .3, -1.5, .5, 1.3, .5, 0xffffff).box(w / 2 - .5, 1.55, -1.5, 1.3, .1, .45, 0x59c7f0, { r: 0 }); return out(k, { top: 1.6 });
  },
  park(s) {
    const k = kit(); k.cyl(0, .02, 0, 2.7, .1, 0x86d66a, { seg: 28 }).cyl(0, .08, 0, 1, .22, 0xf2e2c0, { seg: 18 }).cyl(0, .25, 0, .85, .08, 0x2fb7ea, { seg: 18 }).cyl(0, .2, 0, .15, .9, 0xffffff).ball(0, 1.2, 0, .22, 0x6ff7ff, { glow: 1 });
    const p = [[-1.8, -1.2], [1.7, -1.5], [-1.9, 1], [0, -2.1], [1.9, .9], [-.5, 2], [1, 2], [-2.2, 0]]; p.slice(0, 3 + s).forEach(([x, z], i) => k.tree(x, z, .85 + (i % 3) * .12, [0x4fb84a, 0xff9ec4, 0x6cc85a][i % 3])); k.box(1.3, .1, .9, 1, .3, .35, 0xc98b55).box(1.3, .35, .75, 1, .35, .08, 0xc98b55, { r: 0 }); return out(k, { top: 2.4 });
  },
  edge(s) {
    const k = kit(); k.box(0, .02, 0, 5, .1, 5, 0x6f62b8, { r: 0 }); const h = 1.8 + s * .5; k.box(-.3, .1, -.6, 3.2, h, 2.8, 0x4b3fa0).box(-.3, .1 + h, -.6, 3.4, .22, 3, 0xbdb0ff); for (let i = 0; i < Math.floor(h / .6); i++) { k.box(-.3, .4 + i * .58, .82, 2.7, .2, .05, [0x6ff7ff, 0xff8fd0][i % 2], { glow: 1, r: 0 }).box(1.32, .4 + i * .58, -.6, .05, .2, 2.3, [0x6ff7ff, 0xff8fd0][i % 2], { glow: 1, r: 0 }); }
    k.cyl(-1.2, h + .3, -1.2, .1, 1, 0xffffff, { seg: 8 }).ball(-1.2, h + 1.35, -1.2, .16, 0xff5d8f, { glow: 1 }); const m = out(k, { seats: [[-1.5, 1.45, Math.PI], [-.3, 1.45, Math.PI], [.9, 1.45, Math.PI], [2, -.3, -1.6]], pile: [1.8, 2.3], top: h + 1 }); fan(m, .5, h + .36, -.8, .6, 'y'); if (s > 1) fan(m, .5, h + .36, .2, .4, 'y'); return m;
  },
  exch(s) {
    const k = kit(), m = []; scr(); k.box(0, .02, 0, 5, .1, 5, 0x8a7bd8, { r: 0 }).box(0, .1, -.7, 3.8, .35, 2.8, 0xfff6e6); for (let i = 0; i < 4; i++) k.cyl(-1.5 + i, .45, .4, .17, 1.5, 0xffffff, { seg: 10 }); k.box(0, .45, -1, 3.4, 1.5, 1.8, 0x3ddc84).box(0, 1.95, -.6, 4, .25, 3, 0xfff6e6).box(0, 2.2, -.6, 2.6, .3, 2.2, 0xfff6e6);
    k.cyl(0, 2.95, -.4, .6, .18, 0xffc233, { rx: Math.PI / 2, seg: 20 }).box(0, 2.72, -.3, .14, .6, .1, 0xfff2a8, { glow: 1, r: 0 }); k.box(1.9, .1, 1.6, .2, .9, .2, 0x3a3560); mon(m, k, S.chart, 1.9, 1, 1.6, 1.2, .75, .6); if (s > 1) { k.box(-1.9, .1, 1.6, .2, .9, .2, 0x3a3560); mon(m, k, S.chart, -1.9, 1, 1.6, 1.2, .75, .3); }
    return withScreens(k, m, { seats: [[-.9, 1.25, Math.PI], [.1, 1.25, Math.PI], [1.05, 1.25, Math.PI], [2.35, .2, -1.6]], pile: [0, 2.6], top: 3.9 });
  },
  hyper(s) {
    const k = kit(); k.box(0, .02, 0, 5.4, .12, 5.4, 0x5a4da6, { r: 0 }); const n = 3 + Math.min(3, s); for (let i = 0; i < n; i++) { const x = -1.8 + (i % 3) * 1.8, z = i > 2 ? 1 : -1.1; k.box(x, .14, z, 1.35, 1.5, 1.5, 0xf25f5c).box(x, 1.64, z, 1.45, .2, 1.6, 0xfff6e6); for (let j = 0; j < 3; j++) k.box(x, .4 + j * .4, z + .76, 1, .13, .04, 0xffe79a, { glow: 1, r: 0 }); } const m = out(k, { seats: [[-1.8, 2.3, Math.PI], [-.7, 2.3, Math.PI], [.4, 2.3, Math.PI], [1.4, 2.3, Math.PI]], pile: [2.5, 2.5], top: 2.7 }); for (let i = 0; i < n; i++) fan(m, -1.8 + (i % 3) * 1.8, 1.88, i > 2 ? 1 : -1.1, .5, 'y', 0x59c7f0); return m;
  },
  core(s) {
    const k = kit(); k.cyl(0, .02, 0, 2.7, .25, 0x4b3fa0, { seg: 28 }).cyl(0, .27, 0, 2.2, .2, 0xbdb0ff, { seg: 28 }).tor(0, .5, 0, 2, .07, 0xff8fd0, { rx: Math.PI / 2, glow: 1 }); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .78; k.box(Math.cos(a) * 1.9, .3, Math.sin(a) * 1.9, .45, 2.4 + s * .2, .45, 0x6f62b8, { ry: -a }).box(Math.cos(a) * 1.9, 2.7 + s * .2, Math.sin(a) * 1.9, .3, .2, .3, 0x6ff7ff, { glow: 1, ry: -a }); }
    const m = out(k, { top: 4.2 }); const r = new T.Group(); r.add(kit().ico(0, 0, 0, .85 + s * .1, 0xb44dff, { glow: 1 }).done(false)); r.position.y = 2; m.g.add(r); m.orb = r; for (let i = 0; i < 2 + (s > 2); i++) { const q = new T.Group(); q.add(kit().tor(0, 0, 0, 1.3 + i * .22, .05, [0x6ff7ff, 0xff8fd0, 0xffd35c][i], { glow: 1 }).done(false)); q.position.y = 2; q.rotation.x = 1 + i * .8; m.g.add(q); m.spin.push(q); q.userData.slow = 1; } return m;
  },
};

// Parça parça kurulan anıtlar: her biri 5 grup döner.
export const MONU = {
  mug: () => [k => k.cyl(0, .5, 0, 1.15, .14, 0xffffff), k => k.cyl(0, .64, 0, .62, .6, 0xff7a59, { top: .74 }), k => k.cyl(0, 1.24, 0, .74, .6, 0xff7a59, { top: .8 }).box(0, 1.2, .74, .5, .3, .08, 0xfff6e6, { r: 0 }), k => k.tor(.95, 1.25, 0, .36, .11, 0xff7a59), k => k.cyl(0, 1.84, 0, .7, .06, 0x6b4030).ball(-.2, 2.2, 0, .16, 0xffffff).ball(.1, 2.5, 0, .2, 0xffffff).ball(-.1, 2.85, 0, .14, 0xffffff)],
  duck: () => [k => k.cyl(0, .5, 0, 1.15, .14, 0x2fb7ea).tor(0, .64, 0, .9, .05, 0xbff2ff, { rx: Math.PI / 2 }), k => k.ball(0, 1.1, -.1, .75, 0xffd93b, { s: [1, .8, 1.15] }).ball(0, 1.45, -.95, .22, 0xffd93b), k => k.ball(0, 2, .3, .5, 0xffd93b), k => k.box(0, 1.85, .82, .42, .14, .36, 0xff8a3b), k => k.box(-.2, 2.05, .74, .3, .2, .08, 0x2a2244).box(.2, 2.05, .74, .3, .2, .08, 0x2a2244).box(0, 2.18, .74, .8, .05, .08, 0x2a2244, { r: 0 })],
  fan: () => [k => k.cyl(0, .5, 0, .9, .16, 0x35406e), k => k.cyl(0, .66, 0, .13, 1, 0xffffff), k => k.tor(0, 2.2, .1, .95, .1, 0x59c7f0).box(0, 1.9, -.25, .5, .5, .4, 0xffffff), k => { for (const [x, y] of [[.42, 0], [-.42, 0], [0, .42], [0, -.42]]) k.ball(x, 2.2 + y, .1, .36, 0xe9f4ff, { s: [x ? 1 : .55, x ? .55 : 1, .15] }); return k; }, k => k.ball(0, 2.2, .18, .2, 0x6ff7ff, { glow: 1 })],
  rocket: () => [k => k.cyl(0, .5, 0, 1, .18, 0x5a4da6), k => k.cyl(0, .95, 0, .48, 1.3, 0xffffff, { top: .52 }), k => { for (let i = 0; i < 3; i++) { const a = i * 2.094 + 1.57; k.box(Math.cos(a) * .6, .75, Math.sin(a) * .6, .5, .75, .1, 0xff5d8f, { ry: -a }); } return k; }, k => k.cyl(0, 2.25, 0, .52, .85, 0xff5d8f, { top: .04 }), k => k.ball(0, 1.75, .46, .2, 0x6ff7ff, { glow: 1 }).cyl(0, .68, 0, .3, .28, 0xffb02e, { glow: 1, top: .42 })],
};
