// Saf ekonomi: DOM ve 3D bilmez, node içinde de çalışır.
import { STATIONS, ZONES, MILES, QUESTS } from './data.js';
export const S = Object.fromEntries(STATIONS.map(s => [s.id, s]));
export const MERGE_N = 16, EMAX = 20, ESEC = 9;
// ekip: tesiste çalışan sayısı hızı belirler; yuva seviye ile açılır
export const spd = n => [1, 1, 1.6, 2.1][n || 0], slots = lv => lv < 1 ? 0 : 1 + (lv >= 10) + (lv >= 25);
export const freeCrew = g => g.pool - Object.values(g.st).reduce((a, x) => a + x.eng, 0), crewCost = g => 400 * 3.4 ** g.pool;
const rnd = (r = Math.random) => r();

export function fresh() {
  const st = {};
  for (const s of STATIONS) st[s.id] = { lv: s.free ? 1 : 0, eng: 0, p: 0, run: false, eff: 1, syn: false };
  const g = { v: 1, cash: 0, compute: 0, data: 0, token: 0, weight: 0, pool: 0, earned: 0, total: 0, st, zones: [true, false, false, false],
    aria: { lv: 1, xp: 0, seen: false }, board: Array(MERGE_N).fill(0), energy: EMAX, eT: 0, orders: [],
    heat: 20, water: 0, pr: 75, prBoost: 0, boost: 0, capT: 180, quest: 0, story: {}, stat: { taps: 0, merges: 0, feeds: 0, distills: 0 }, t: Date.now(), opt: { snd: true, q: 'auto' } };
  g.board[5] = g.board[6] = 1; g.board[9] = 1; g.board[10] = 1;
  while (g.orders.length < 3) g.orders.push(newOrder(g));
  g.orders[0] = { t: 2 };
  return g;
}
export const miles = lv => MILES.filter(m => lv >= m).length;
export const nextMile = lv => MILES.find(m => lv < m) || lv + 100;
export const prevMile = lv => [...MILES].reverse().find(m => lv >= m) || 0;
export const power = lv => lv * 2 ** miles(lv);
export const upCost = (g, id) => S[id].up * S[id].g ** (Math.max(1, g.st[id].lv) - 1);
export const ariaMult = g => 1 + .2 * (g.aria.lv - 1);
export const prMult = g => .85 + .3 * g.pr / 100;
export const mult = g => ariaMult(g) * (1 + .15 * g.st.core.lv) * (1 + .1 * g.weight) * prMult(g) * (g.boost > 0 ? 2 : 1);
export const heatEff = g => g.heat > 70 ? Math.max(.5, 1 - (g.heat - 70) / 60) : 1;
export const ops = g => {
  const L = id => g.st[id].lv;
  let load = 0; for (const s of STATIONS) if (s.heat) load += s.heat * L(s.id);
  const cool = 60 + L('solar') * 2 + L('tower') * 9 + L('pool') * 3;
  const use = L('rack') * .25 + L('tower') + L('edge') * .15, cap = 14 + L('pool') * 4;
  return { load, cool, use, cap };
};
export const botData = g => 1 + .25 * g.st.rack.lv; // veriyle eğitilen botlar daha pahalıya satılır
export function perCycle(g, id) {
  const s = S[id], lv = Math.max(1, g.st[id].lv); if (!s.out) return 0;
  const o = s.out[1] * power(lv);
  return s.out[0] === 'cash' ? o * mult(g) * (id === 'bot' ? botData(g) : 1) : s.out[0] === 'compute' ? o * (1 + .05 * g.st.solar.lv) : o;
}
export const needs = (g, id) => Object.entries(S[id].in || {}).map(([r, n]) => [r, n * power(Math.max(1, g.st[id].lv))]);
const earn = (g, r, n) => { g[r] += n; if (r === 'cash') { g.earned += n; g.total += n; } };
export { earn };

function finish(g, id, ev) {
  const s = S[id], x = g.st[id]; let f = 1, full = true;
  for (const [r, n] of needs(g, id)) { f = Math.min(f, g[r] / n); if (g[r] < n * 2) full = false; }
  for (const [r, n] of needs(g, id)) g[r] = Math.max(0, g[r] - n * f);
  x.eff = s.in ? x.eff * .5 + f * .5 : 1; x.syn = !!s.in && full;
  const o = perCycle(g, id) * f * (x.syn ? 1.25 : 1);
  if (o > 0) { earn(g, s.out[0], o); ev && ev('out', id, o, s.out[0]); }
}
export function tap(g, id, ev) {
  const s = S[id], x = g.st[id]; if (!s.out || !x.lv) return false;
  if (id === 'laptop') g.stat.taps++;
  x.run = true; x.p += s.tap;
  while (x.p >= 1) { x.p -= 1; finish(g, id, ev); if (!x.eng) { x.p = 0; x.run = false; } }
  return true;
}
export function step(g, dt, ev) {
  const e = heatEff(g);
  for (const s of STATIONS) {
    const x = g.st[s.id]; if (!s.out || !x.lv || !(x.eng || x.run)) continue;
    x.p += dt * e * spd(x.eng) / s.T;
    let n = Math.floor(x.p); if (n > 0) { x.p -= n; if (!x.eng) { n = 1; x.p = 0; x.run = false; } while (n--) finish(g, s.id, ev); }
  }
  const o = ops(g), k = 1 - Math.exp(-dt / 6);
  g.heat += (Math.min(100, 20 + 50 * o.load / o.cool) - g.heat) * k;
  g.water += (Math.min(100, 70 * o.use / o.cap) - g.water) * k;
  g.prBoost = Math.max(0, g.prBoost - dt * .05);
  const pr = 75 - Math.max(0, g.heat - 60) * .9 - Math.max(0, g.water - 55) * 1.1 + Math.min(45, g.st.park.lv * 3) + g.prBoost;
  g.pr += (Math.max(0, Math.min(100, pr)) - g.pr) * k;
  g.boost = Math.max(0, g.boost - dt); g.capT = Math.max(0, g.capT - dt);
  if (g.energy < EMAX) { g.eT += dt; while (g.eT >= ESEC) { g.eT -= ESEC; g.energy = Math.min(EMAX, g.energy + 1); } } else g.eT = 0;
}
export const rate = g => { // tahmini nakit/sn
  let r = 0; for (const s of STATIONS) { const x = g.st[s.id]; if (s.out && s.out[0] === 'cash' && x.eng && x.lv) r += perCycle(g, s.id) * x.eff * (x.syn ? 1.25 : 1) / s.T * spd(x.eng) * heatEff(g); } return r;
};
export function build(g, id) { const s = S[id]; if (g.st[id].lv || !g.zones[s.zone] || g.cash < s.build) return false; g.cash -= s.build; g.st[id].lv = 1; if (s.out && freeCrew(g) > 0) g.st[id].eng = 1; return true; }
export function upgrade(g, id) { const s = S[id], x = g.st[id], c = upCost(g, id), r = s.upRes || 'cash'; if (!x.lv || (s.max && x.lv >= s.max) || g[r] < c) return false; g[r] -= c; x.lv++; return true; }
export function hire(g) { const c = crewCost(g); if (g.cash < c) return false; g.cash -= c; g.pool++; return true; }
export function assign(g, id, d) { const s = S[id], x = g.st[id]; if (!s.out || !x.lv) return 'yok'; if (d > 0) { if (x.eng >= slots(x.lv)) return 'dolu'; if (freeCrew(g) < 1) return 'bos'; } else if (x.eng < 1) return 'yok'; x.eng += d; return true; }
export const zoneReady = (g, z) => z < 2 ? true : g.zones[z - 1];
export function openZone(g, z) { if (g.zones[z] || !zoneReady(g, z) || g.cash < ZONES[z].cost) return false; g.cash -= ZONES[z].cost; g.zones[z] = true; return true; }

// ---- merge ----
export const ariaNeed = lv => Math.round(12 * 1.55 ** (lv - 1));
export const pieceXp = t => [0, 1, 3, 8, 20, 50, 130][t];
export function newOrder(g, r) { const top = Math.min(6, 2 + Math.floor(g.aria.lv / 3)); return { t: 1 + Math.min(top - 1, Math.floor(rnd(r) ** .8 * top)) }; }
export const incomeFor = (g, sec) => Math.max(20 * ariaMult(g), rate(g) * sec, perCycle(g, 'laptop') * sec * .6);
export function spawn(g, r) {
  const free = g.board.flatMap((v, i) => v ? [] : [i]); if (!free.length) return 'full'; if (g.energy < 1) return 'energy';
  g.energy--; const i = free[Math.floor(rnd(r) * free.length)]; g.board[i] = rnd(r) < Math.min(.35, .05 + g.aria.lv * .02) ? 2 : 1; return i;
}
export function move(g, a, b) {
  const A = g.board[a], B = g.board[b]; if (a === b || !A) return null;
  if (A === B && A < 6) { g.board[a] = 0; g.board[b] = A + 1; g.stat.merges++; return 'merge'; }
  g.board[a] = B; g.board[b] = A; return B ? 'swap' : 'move';
}
export function feed(g, i) {
  const t = g.board[i]; if (!t) return null; g.board[i] = 0; g.stat.feeds++;
  const k = g.orders.findIndex(o => o.t === t); let xp = pieceXp(t), cash = 0;
  if (k >= 0) { xp *= 3; cash = incomeFor(g, 2.5 * 1.8 ** t); earn(g, 'cash', cash); g.orders[k] = newOrder(g); if (t > 2) g.energy = Math.min(EMAX, g.energy + 2); }
  g.aria.xp += xp; let up = 0; while (g.aria.xp >= ariaNeed(g.aria.lv)) { g.aria.xp -= ariaNeed(g.aria.lv); g.aria.lv++; up++; }
  return { t, xp, cash, order: k, up };
}
export function trash(g, i) { const t = g.board[i]; if (!t) return 0; g.board[i] = 0; g.energy = Math.min(EMAX, g.energy + 1); const c = incomeFor(g, t); earn(g, 'cash', c); return c; }

// ---- operasyon, kapsül, prestij ----
export const wifiCost = g => Math.max(5000, rate(g) * 60);
export function wifi(g) { const c = wifiCost(g); if (g.cash < c || g.prBoost > 30) return false; g.cash -= c; g.prBoost += 30; return true; }
export function capsule(g, kind) { if (g.capT > 0) return 0; g.capT = 3600; if (kind === 'boost') { g.boost += 600; return 1; } const c = incomeFor(g, 480); earn(g, 'cash', c); return c; }
export const distillGain = g => Math.floor(5 * (g.earned / 3e11) ** .4);
export const canDistill = g => g.st.core.lv >= 5 && distillGain(g) >= 1;
export function distill(g) {
  if (!canDistill(g)) return 0; const n = distillGain(g), f = fresh();
  f.st.laptop.eng = g.pool > 0 ? 1 : 0;
  Object.assign(g, { cash: 0, compute: 0, data: 0, token: 0, earned: 0, st: f.st, zones: f.zones, heat: 20, water: 0, pr: 75, prBoost: 0 });
  g.weight += n; g.stat.distills++; return n;
}
export function quest(g) {
  if (g.quest < QUESTS.length) { const q = QUESTS[g.quest], [a, b] = q.p(g); return { ...q, a, b, i: g.quest }; }
  const total = Object.values(g.st).reduce((a, x) => a + x.lv, 0), goal = g.qGoal || (g.qGoal = Math.ceil((total + 40) / 25) * 25);
  const open = STATIONS.filter(s => g.st[s.id].lv && !s.upRes && !(s.max && g.st[s.id].lv >= s.max)).sort((a, b) => upCost(g, a.id) - upCost(g, b.id))[0];
  return { t: `Toplam tesis seviyesi ${goal} olsun`, a: Math.min(goal, total), b: goal, at: open ? open.id : 'laptop', r: 0, i: g.quest };
}
export function claim(g) {
  const q = quest(g); if (q.a < q.b) return null;
  const r = Math.max(q.r, g.quest > 12 ? rate(g) * 45 : 0); earn(g, 'cash', r); g.energy = Math.min(EMAX, g.energy + 3); g.quest++; g.qGoal = 0; return { q, r };
}
export function offline(g, sec) {
  sec = Math.min(sec, 8 * 3600); if (sec < 60) return null; const c = g.cash, n = Math.min(1500, Math.ceil(sec / 5)), d = sec / n;
  const cap = g.capT; for (let i = 0; i < n; i++) step(g, d); g.capT = Math.max(0, cap - sec); return { sec, cash: g.cash - c };
}
const U = ['', ' Bin', ' Mn', ' Mr', ' Tn', ' Kd', ' Kn', ' Sk', ' Sp', ' Ok'];
export function fmt(n) {
  if (!(n >= 0)) n = 0; if (n < 1000) return n < 10 && n % 1 > .05 ? n.toFixed(1).replace('.', ',') : String(Math.floor(n));
  const e = Math.min(U.length - 1, Math.floor(Math.log10(n) / 3 + 1e-9)), v = n / 1000 ** e;
  return (v >= 100 ? String(Math.floor(v)) : v.toFixed(v >= 10 ? 1 : 2).replace(/0+$/, '').replace(/\.$/, '').replace('.', ',')) + U[e];
}
export function load(raw) {
  const g = fresh(); if (!raw) return g; const o = JSON.parse(raw); if (o.v !== 1) return g;
  const st = g.st; for (const id in st) { Object.assign(st[id], o.st && o.st[id]); st[id].eng = Math.min(3, +st[id].eng || 0); } if (o.pool == null) o.pool = Object.values(st).reduce((a, x) => a + x.eng, 0);
  const out = Object.assign(g, o, { st }); for (const k of ['aria', 'stat', 'opt']) out[k] = Object.assign(fresh()[k], o[k]);
  return out;
}
