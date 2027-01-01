let c, on = true; export const setSound = v => { on = v; };
const note = (f, d = .1, type = 'sine', v = .12, to = f, at = 0) => { if (!on) return; try { c ||= new (window.AudioContext || window.webkitAudioContext)(); if (c.state === 'suspended') c.resume(); const t = c.currentTime + at, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(c.destination); o.start(t); o.stop(t + d); } catch { } };
export const sfx = {
  key: () => note(900 + Math.random() * 500, .035, 'square', .035), coin: () => { note(990, .07, 'triangle', .07); note(1480, .12, 'triangle', .07, 1480, .05); },
  up: () => note(420, .12, 'triangle', .13, 760), build: () => { note(120, .22, 'sine', .3, 50); [523, 659, 784, 1046].forEach((f, i) => note(f, .18, 'triangle', .1, f, .1 + i * .08)); },
  merge: t => { note(300 + t * 90, .14, 'triangle', .15, 600 + t * 150); note(900 + t * 120, .16, 'sine', .08, 900 + t * 120, .08); }, eat: () => { [0, .1, .2].forEach(a => note(190, .07, 'square', .06, 90, a)); note(660, .2, 'triangle', .1, 990, .3); },
  no: () => note(200, .12, 'square', .05, 140), pick: () => note(520, .05, 'sine', .1, 640), plank: i => note(260 + i * 28, .07, 'square', .05, 180, i * .09), win: () => [523, 659, 784, 1046, 1318].forEach((f, i) => note(f, .25, 'triangle', .12, f, i * .1)),
};
