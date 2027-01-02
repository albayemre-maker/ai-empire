// Saf ekonomi: DOM ve 3D bilmez, node içinde de çalışır.
import { STATIONS, ZONES, CHAPTERS, MONS, CAP, ZCH } from './data.js';
export const S = Object.fromEntries(STATIONS.map(s => [s.id, s]));
export const MERGE_N = 16, EMAX = 20, ESEC = 9, CSEC = 22, CMAX = 5, RITE = 3.4;
const rnd = (r = Math.random) => r();

export function fresh() {
  const st = {}; for (const s of STATIONS) st[s.id] = { lv: s.free ? 1 : 0, eng: 0, p: [0, 0, 0, 0], eff: 1, syn: false };
  const g = { v: 3, cash: 0, compute: 0, data: 0, token: 0, weight: 0, hype: 0, fb: 0, pool: 2, cand: 2, cT: 0, rite: null, earned: 0, got: { cash: 0, compute: 0, data: 0, token: 0 }, st, zones: [true, false, false, false],
    mon: { mug: 0, duck: 0, fan: 0, rocket: 0 }, ch: 0, done: [], gen: null, aria: { lv: 1, xp: 0 }, board: Array(MERGE_N).fill(0), energy: EMAX, eT: 0, orders: [],
    heat: 20, water: 0, pr: 75, prBoost: 0, boost: 0, capT: 420, guide: 0, story: {}, stat: { taps: 0, merges: 0, feeds: 0, distills: 0, betas: 0 }, t: Date.now(), opt: { snd: true, q: 'auto' } };
  g.board[5] = g.board[6] = g.board[9] = g.board[10] = 1; while (g.orders.length < 3) g.orders.push(newOrder(g)); g.orders[0] = { t: 2 }; return g;
}
// ---- kademe ----
export const STEPS = 5;
export const rankOf = lv => lv < 1 ? 0 : 1 + Math.floor((lv - 1) / STEPS), stepOf = lv => (lv - 1) % STEPS;
export const power = lv => 3.2 ** (rankOf(lv) - 1) * (1 + .15 * stepOf(lv));
export const isRankUp = lv => stepOf(lv) === STEPS - 1;
export const upCost = (g, id) => { const lv = Math.max(1, g.st[id].lv); return S[id].up * (S[id].infra ? 7 : 9) ** (rankOf(lv) - 1) * (1 + .35 * stepOf(lv)) * (isRankUp(lv) ? 3 : 1); };
export const slots = (id, lv) => lv < 1 || !S[id].out ? 0 : Math.min(4, S[id].slots + (lv >= 3) + (lv >= 8));
// ---- çarpanlar ----
const mon = (g, id) => 1 + g.mon[id] * MONS.find(m => m.id === id).k / 100;
export const monBonus = mon;
export const ariaMult = g => 1 + .2 * (g.aria.lv - 1), prMult = g => .85 + .3 * g.pr / 100;
export const mult = g => ariaMult(g) * (1 + .2 * g.st.core.lv) * (1 + .1 * g.weight) * prMult(g) * mon(g, 'duck') * (g.boost > 0 ? 2 : 1);
export const heatEff = g => g.heat > 70 ? Math.max(.5, 1 - (g.heat - 70) / 60) : 1;
export const spd = g => heatEff(g) * mon(g, 'rocket');
export const ops = g => { const L = id => g.st[id].lv; let load = 0; for (const s of STATIONS) if (s.heat) load += s.heat * L(s.id); return { load, cool: 24 + L('solar') + L('tower') * 6 + L('pool') * 2, use: L('rack') * .4 + L('tower') + L('edge') * .3, cap: 10 + L('pool') * 4 }; };
export const botData = g => 1 + .2 * g.st.rack.lv; // veriyle eğitilen botlar daha pahalıya satılır
export function perTrip(g, id, lv = Math.max(1, g.st[id].lv)) { const s = S[id]; if (!s.out) return 0; const [r, n] = s.out; if (r === 'hype') return (n + .9 * (lv - 1)) * mon(g, 'mug'); const o = n * power(lv); return r === 'cash' ? o * mult(g) * (id === 'bot' ? botData(g) : 1) : r === 'token' ? o : o * mon(g, 'fan') * (r === 'compute' ? 1 + .08 * g.st.solar.lv : 1); }
export const needs = (g, id) => Object.entries(S[id].in || {}).map(([r, n]) => [r, n * power(Math.max(1, g.st[id].lv))]);
export const earn = (g, r, n) => { if (r === 'hype') { g.hype = Math.min(100, g.hype + n); return; } g[r] += n; if (r in g.got) g.got[r] += n; if (r === 'cash') g.earned += n; };
function finish(g, id, k, ev) {
  const s = S[id], x = g.st[id]; let f = 1, full = true; for (const [r, n] of needs(g, id)) { f = Math.min(f, g[r] / n); if (g[r] < n * 3) full = false; } for (const [r, n] of needs(g, id)) g[r] = Math.max(0, g[r] - n * f);
  x.eff = s.in ? x.eff * .6 + f * .4 : 1; x.syn = !!s.in && full; const o = perTrip(g, id) * f * (x.syn ? 1.25 : 1); if (o > 0) { earn(g, s.out[0], o); ev && ev('out', id, o, s.out[0], k); }
}
const adv = (g, id, k, d, ev) => { const x = g.st[id]; x.p[k] += d; while (x.p[k] >= 1) { x.p[k] -= 1; finish(g, id, k, ev); } };
// dokunuş: atölyede patron da yazar; diğer tesislerde çalışan ekip hızlanır
export function tap(g, id, ev) { const s = S[id], x = g.st[id]; if (!s.out || !x.lv) return 0; if (id === 'laptop') { g.stat.taps++; const o = perTrip(g, id) * .12; earn(g, 'cash', o); return o; } if (!x.eng) return 0; for (let k = 0; k < x.eng; k++) adv(g, id, k, .1, ev); return 1; }
export function step(g, dt, ev) {
  const e = spd(g); for (const s of STATIONS) { const x = g.st[s.id]; if (s.out && x.lv) for (let k = 0; k < x.eng; k++) adv(g, s.id, k, dt * e / s.T, ev); }
  if (g.cand < CMAX) { g.cT += dt; while (g.cT >= CSEC && g.cand < CMAX) { g.cT -= CSEC; g.cand++; ev && ev('cand'); } } else g.cT = 0;
  if (g.rite) { g.rite.t += dt; if (g.rite.t >= RITE) { const k = g.rite.k; g.rite = null; if (k === 'hire') g.pool++; else { g.fb++; g.stat.betas++; const c = incomeFor(g, 60); earn(g, 'cash', c); ev && ev('beta', 'beta', c); } ev && ev('rite', k); } }
  const o = ops(g), k = 1 - Math.exp(-dt / 6); g.heat += (Math.min(100, 20 + 50 * o.load / o.cool) - g.heat) * k; g.water += (Math.min(100, 70 * o.use / o.cap) - g.water) * k; g.prBoost = Math.max(0, g.prBoost - dt * .05);
  const pr = 75 - Math.max(0, g.heat - 60) * .9 - Math.max(0, g.water - 55) * 1.1 + Math.min(45, g.st.park.lv * 5) + g.prBoost; g.pr += (Math.max(0, Math.min(100, pr)) - g.pr) * k;
  g.boost = Math.max(0, g.boost - dt); g.capT = Math.max(0, g.capT - dt); if (g.energy < EMAX) { g.eT += dt; while (g.eT >= ESEC) { g.eT -= ESEC; g.energy = Math.min(EMAX, g.energy + 1); } } else g.eT = 0;
}
export const rate = (g, res = 'cash') => { let r = 0; for (const s of STATIONS) { const x = g.st[s.id]; if (s.out && s.out[0] === res && x.lv) r += perTrip(g, s.id) * x.eff * (x.syn ? 1.25 : 1) * x.eng / s.T * spd(g); } return r; };
export const incomeFor = (g, sec) => Math.max(30 * ariaMult(g), rate(g) * sec);
// ---- ekip ----
export const freeCrew = g => g.pool - Object.values(g.st).reduce((a, x) => a + x.eng, 0), cap = g => CAP[Math.min(g.ch, CAP.length - 1)];
export function assign(g, id, d) { const x = g.st[id]; if (!S[id].out || !x.lv) return 'yok'; if (d > 0) { if (x.eng >= slots(id, x.lv)) return 'dolu'; if (freeCrew(g) < 1) return 'bos'; } else if (x.eng < 1) return 'yok'; x.eng += d; if (d > 0) x.p[x.eng - 1] = 0; return true; }
// Hype %100 + bekleyen aday: işe alım ya da beta testi
export function riteBlock(g, k) { const id = k === 'hire' ? 'gate' : 'beta'; return !g.st[id].lv ? 'yok' : g.rite ? 'mesgul' : k === 'hire' && g.pool >= cap(g) ? 'kapasite' : g.cand < 1 ? 'aday' : g.hype < 100 ? 'hype' : null; }
export function rite(g, k) { if (riteBlock(g, k)) return false; g.hype = 0; g.cand--; g.rite = { k, t: 0 }; return true; }
// ---- inşa ----
export function build(g, id) { const s = S[id]; if (g.st[id].lv || !g.zones[s.zone] || g.cash < s.build) return false; g.cash -= s.build; g.st[id].lv = 1; return true; }
export const canUp = (g, id) => { const s = S[id], x = g.st[id]; return !!s.up && x.lv > 0 && !(s.max && x.lv >= s.max) && g[s.upRes || 'cash'] >= upCost(g, id); };
export function upgrade(g, id) { if (!canUp(g, id)) return false; g[S[id].upRes || 'cash'] -= upCost(g, id); g.st[id].lv++; return true; }
export const zoneReady = (g, z) => g.ch >= ZCH[z] && (z < 2 || g.zones[z - 1]);
export function openZone(g, z) { if (g.zones[z] || !zoneReady(g, z) || g.cash < ZONES[z].cost) return false; g.cash -= ZONES[z].cost; g.zones[z] = true; return true; }
export const monCost = (g, id) => 1 + Math.floor(g.mon[id] / 3);
export function monAdd(g, id) { const c = monCost(g, id); if (g.fb < c) return false; g.fb -= c; g.mon[id]++; return true; }
// ---- bölümler ----
export function goals(g) {
  if (g.ch < CHAPTERS.length) return CHAPTERS[g.ch].goals; if (!g.gen || g.gen.ch !== g.ch) { const open = STATIONS.filter(s => s.out && s.out[0] !== 'hype' && g.st[s.id].lv), s = open[g.ch % open.length]; g.gen = { ch: g.ch, goals: [{ k: 'got', r: 'cash', n: Math.max(g.got.cash * 3, 1e6) }, { k: 'rank', id: s.id, n: rankOf(g.st[s.id].lv) + 1 }, { k: 'aria', n: g.aria.lv + 1 }, { k: 'beta', n: g.stat.betas + 3 }] }; } return g.gen.goals;
}
export function prog(g, o) { const v = { got: () => g.got[o.r], build: () => g.st[o.id].lv > 0 ? 1 : 0, rank: () => rankOf(g.st[o.id].lv), pool: () => g.pool, aria: () => g.aria.lv, zone: () => g.zones[o.id] ? 1 : 0, beta: () => g.stat.betas, mon: () => Object.values(g.mon).reduce((a, b) => a + b, 0), merge: () => g.stat.merges, feed: () => g.stat.feeds, distill: () => g.stat.distills }[o.k](); return Math.min(v, o.n); }
export function checkGoals(g) { const G = goals(g), fresh = []; G.forEach((o, i) => { if (!g.done[i] && prog(g, o) >= o.n) { g.done[i] = true; fresh.push(i); } }); return fresh; }
export const chapterDone = g => goals(g).every((_, i) => g.done[i]);
export function nextChapter(g) { if (!chapterDone(g)) return null; const r = { fb: g.ch >= 3 ? 2 : 0, cash: incomeFor(g, 45), cap: cap(g) }; g.fb += r.fb; earn(g, 'cash', r.cash); g.energy = EMAX; g.ch++; g.done = []; r.cap2 = cap(g); return r; }
// ---- merge ----
export const ariaNeed = lv => Math.round(12 * 1.55 ** (lv - 1)), pieceXp = t => [0, 1, 3, 8, 20, 50, 130][t];
export function newOrder(g, r) { const top = Math.min(6, 2 + Math.floor(g.aria.lv / 3)), t = 1 + Math.min(top - 1, Math.floor(rnd(r) ** .8 * top)); return { t, fb: t > 2 && rnd(r) < .25 ? 1 : 0 }; }
export function spawn(g, r) { const free = g.board.flatMap((v, i) => v ? [] : [i]); if (!free.length) return 'full'; if (g.energy < 1) return 'energy'; g.energy--; const i = free[Math.floor(rnd(r) * free.length)]; g.board[i] = rnd(r) < Math.min(.35, .05 + g.aria.lv * .02) ? 2 : 1; return i; }
export function move(g, a, b) { const A = g.board[a], B = g.board[b]; if (a === b || !A) return null; if (A === B && A < 6) { g.board[a] = 0; g.board[b] = A + 1; g.stat.merges++; return 'merge'; } g.board[a] = B; g.board[b] = A; return B ? 'swap' : 'move'; }
export function feed(g, i) { const t = g.board[i]; if (!t) return null; g.board[i] = 0; g.stat.feeds++; const k = g.orders.findIndex(o => o.t === t); let xp = pieceXp(t), cash = 0, fb = 0; if (k >= 0) { xp *= 3; cash = incomeFor(g, 2.5 * 1.8 ** t); earn(g, 'cash', cash); fb = g.orders[k].fb || 0; g.fb += fb; g.orders[k] = newOrder(g); if (t > 2) g.energy = Math.min(EMAX, g.energy + 2); } g.aria.xp += xp; let up = 0; while (g.aria.xp >= ariaNeed(g.aria.lv)) { g.aria.xp -= ariaNeed(g.aria.lv); g.aria.lv++; up++; } return { t, xp, cash, fb, order: k, up }; }
export function trash(g, i) { const t = g.board[i]; if (!t) return 0; g.board[i] = 0; g.energy = Math.min(EMAX, g.energy + 1); const c = incomeFor(g, t); earn(g, 'cash', c); return c; }
// ---- operasyon, kapsül, prestij ----
export const wifiCost = g => Math.max(5000, rate(g) * 60);
export function wifi(g) { const c = wifiCost(g); if (g.cash < c || g.prBoost > 30) return false; g.cash -= c; g.prBoost += 30; return true; }
export function capsule(g, kind) { if (g.capT > 0) return 0; g.capT = 3600; if (kind === 'boost') { g.boost += 600; return 1; } const c = incomeFor(g, 480); earn(g, 'cash', c); return c; }
export const distillGain = g => Math.floor(5 * (g.earned / 2e12) ** .3), canDistill = g => rankOf(g.st.core.lv) >= 2 && distillGain(g) >= 1;
export function distill(g) { if (!canDistill(g)) return 0; const n = distillGain(g), f = fresh(); Object.assign(g, { cash: 0, compute: 0, data: 0, token: 0, earned: 0, hype: 0, rite: null, st: f.st, zones: f.zones, heat: 20, water: 0, pr: 75, prBoost: 0 }); g.st.hype.lv = 1; g.weight += n; g.stat.distills++; return n; }
export function offline(g, sec) { sec = Math.min(sec, 8 * 3600); if (sec < 60) return null; const c = g.cash, n = Math.min(1500, Math.ceil(sec / 5)), d = sec / n, k = g.capT; for (let i = 0; i < n; i++) step(g, d); g.capT = Math.max(0, k - sec); return { sec, cash: g.cash - c }; }
const U = ['', ' Bin', ' Mn', ' Mr', ' Tn', ' Kd', ' Kn', ' Sk', ' Sp', ' Ok'];
export function fmt(n) { if (!(n >= 0)) n = 0; if (n < 1000) return n < 10 && n % 1 > .05 ? n.toFixed(1).replace('.', ',') : String(Math.floor(n + 1e-6)); const e = Math.min(U.length - 1, Math.floor(Math.log10(n) / 3 + 1e-9)), v = n / 1000 ** e; return (v >= 100 ? String(Math.floor(v)) : v.toFixed(v >= 10 ? 1 : 2).replace(/0+$/, '').replace(/\.$/, '').replace('.', ',')) + U[e]; }
export function load(raw) { const g = fresh(); if (!raw) return g; const o = JSON.parse(raw); if (o.v !== 3) return g; const st = g.st; for (const id in st) Object.assign(st[id], o.st && o.st[id]); const d = {}; for (const k of ['aria', 'stat', 'opt', 'got', 'mon']) d[k] = Object.assign(g[k], o[k]); return Object.assign(g, o, d, { st }); }
