// Denge botu: makul bir oyuncuyu taklit eder, kilometre taşlarının dakikasını yazar.
import * as M from '../src/sim.js'; import { STATIONS, ZONES } from '../src/data.js';
const g = M.fresh(); let t = 0; const log = (...a) => console.log((t / 60).toFixed(1).padStart(6) + ' dk', ...a);
const max = +(process.argv[2] || 180) * 60; let q = 0, dn = 0;
while (t < max) {
  for (let i = 0; i < 4; i++) M.step(g, .25); t++;
  if (t % 3) for (let i = 0; i < 4; i++) M.tap(g, 'laptop');
  for (const s of STATIONS) if (s.out && g.st[s.id].lv && !g.st[s.id].eng && t % 2) M.tap(g, s.id);
  if (t % 4 == 0) { // merge
    for (let a = 0; a < 16; a++) for (let b = a + 1; b < 16; b++) if (g.board[a] && g.board[a] === g.board[b] && !g.orders.some(o => o.t === g.board[a])) { M.move(g, a, b); a = 16; break; }
    const i = g.board.findIndex(v => v && g.orders.some(o => o.t === v)); if (i >= 0) M.feed(g, i); M.spawn(g) === 'full' && M.feed(g, g.board.indexOf(Math.min(...g.board)));
  }
  let c; while ((c = M.claim(g))) q++;
  for (let z = 1; z < 4; z++) if (M.openZone(g, z)) log('BÖLGE', ZONES[z].name);
  for (const s of STATIONS) { if (M.build(g, s.id)) log('kur', s.name); }
  while (M.hire(g)) log('  mühendis', g.pool); for (let n = 1; n < 4; n++) for (const s of [...STATIONS].reverse()) if (s.out && g.st[s.id].eng < n) M.assign(g, s.id, 1);
  const nz = [1, 2, 3].find(z => !g.zones[z]); const r = M.rate(g) || 1;
  for (let k = 0; k < 8; k++) {
    const o = STATIONS.filter(s => g.st[s.id].lv && !(s.max && g.st[s.id].lv >= s.max)).map(s => [s, M.upCost(g, s.id) * (s.infra && s.id !== 'core' ? (s.id === 'tower' || s.id === 'pool' ? (g.heat > 65 || g.water > 55 ? .2 : 9) : 4) : s.out?.[0] === 'compute' && g.compute < 100 ? .2 : s.out?.[0] === 'data' && g.data < 100 ? .2 : 1)]).sort((a, b) => a[1] - b[1]);
    const cheap = o.find(([s]) => { const c = M.upCost(g, s.id); return s.upRes ? g.token >= c : g.cash >= c && (c < r * 40 || !nz); }); if (!cheap) break; M.upgrade(g, cheap[0].id);
  }
  if (t % 900 == 0) log('  $' + M.fmt(g.cash), '/sn', M.fmt(M.rate(g)), 'ısı', g.heat | 0, 'su', g.water | 0, 'pr', g.pr | 0, 'aria', g.aria.lv, 'görev', g.quest, STATIONS.map(s => s.id + g.st[s.id].lv).join(' '));
  if (M.canDistill(g) && M.distillGain(g) >= 5) { log('DAMITMA +' + M.distill(g)); if (++dn >= (+process.argv[3] || 2)) break; }
}
