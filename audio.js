/* Procedural Web Audio Synthesizer — Zero external assets (Poki/CrazyGames compliant) */
(function (global) {
  "use strict";

  const AudioFX = {
    ctx: null,
    muted: false,
    adSuspended: false,
    comboStep: 0,
    lastTapTime: 0,

    ensureContext() {
      if (this.muted || this.adSuspended) return null;
      if (!this.ctx) {
        const AC = global.AudioContext || global.webkitAudioContext;
        if (!AC) return null;
        this.ctx = new AC();
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    },

    setMuted(flag) {
      this.muted = !!flag;
    },

    suspendForAd(flag) {
      this.adSuspended = !!flag;
    },

    tone(freq, dur, type, gainVal, slideTo, delay) {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime + (delay || 0);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type || "triangle";
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + dur);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(gainVal || 0.08, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    },

    playTap() {
      const now = performance.now();
      if (now - this.lastTapTime < 750) {
        this.comboStep = Math.min(10, this.comboStep + 1);
      } else {
        this.comboStep = 0;
      }
      this.lastTapTime = now;
      const base = 360 * Math.pow(1.055, this.comboStep);
      this.tone(base, 0.085, "triangle", 0.075, base * 1.25);
      this.tone(base * 2, 0.05, "sine", 0.03, base * 2.15, 0.01);
    },

    playBuy() {
      this.tone(440, 0.09, "triangle", 0.07, 554);
      this.tone(659, 0.12, "sine", 0.06, 784, 0.045);
    },

    playMilestone() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => {
        this.tone(n, 0.22, "triangle", 0.08, n * 1.01, i * 0.065);
      });
    },

    playMission() {
      this.tone(587.33, 0.14, "sine", 0.08, 880);
      this.tone(880, 0.24, "triangle", 0.075, 1174.66, 0.08);
    },

    playDrone() {
      this.tone(740, 0.12, "sine", 0.055, 987.77);
      this.tone(987.77, 0.16, "sine", 0.05, 1174.66, 0.11);
    },

    playPrestige() {
      const chord = [261.63, 329.63, 392.0, 523.25, 659.25, 783.99];
      chord.forEach((n, i) => {
        this.tone(n, 0.55, "sawtooth", 0.032, n * 1.02, i * 0.07);
        this.tone(n * 2, 0.45, "sine", 0.035, n * 2, i * 0.07 + 0.03);
      });
    }
  };

  global.AudioFX = AudioFX;
})(window);
