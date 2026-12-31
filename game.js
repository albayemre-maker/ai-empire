/* AI Empire — Idle Cult & Data Center Tycoon Game Logic
 * Clean Idle Cult Empire Tycoon UX: 3D Garage -> Data Center, Vibe-Coding Tap,
 * Speech Bubbles, Cultist Managers, Sacrifice Altar, and R&D Boosts.
 */
(function (global) {
  "use strict";

  const SAVE_KEY = "ai_empire_v4_save";
  const AD_2X_MS = 4 * 3600 * 1000;
  const AD_WARP_COOLDOWN_MS = 15 * 60 * 1000;
  const PRESTIGE_DIVISOR = 2e6;

  const TIERS = [
    { id: 0, baseCost: 4,      growth: 1.07, baseRev: 1.2,    cycle: 0.7 },
    { id: 1, baseCost: 60,     growth: 1.15, baseRev: 18,     cycle: 3.0 },
    { id: 2, baseCost: 720,    growth: 1.14, baseRev: 140,    cycle: 6.0 },
    { id: 3, baseCost: 8640,   growth: 1.13, baseRev: 1100,   cycle: 12.0 },
    { id: 4, baseCost: 103680, growth: 1.12, baseRev: 8800,   cycle: 22.0 },
    { id: 5, baseCost: 1.24e6, growth: 1.11, baseRev: 72000,  cycle: 38.0 },
    { id: 6, baseCost: 1.49e7, growth: 1.10, baseRev: 580000, cycle: 65.0 },
    { id: 7, baseCost: 1.79e8, growth: 1.09, baseRev: 4.8e6,  cycle: 110.0 },
    { id: 8, baseCost: 2.15e9, growth: 1.08, baseRev: 4.0e7,  cycle: 190.0 },
    { id: 9, baseCost: 2.58e10,growth: 1.07, baseRev: 3.6e8,  cycle: 320.0 }
  ];

  const SPEED_MILESTONES = [25, 50, 100, 200, 300, 400];
  const PROFIT_MILESTONES = [150, 250, 500];

  const ALTAR_PERKS = [
    { id: "ap0", cost: 2,  name: "Vibe Coding Overdrive", nameTr: "Vibe Coding Ustalığı", desc: "3× Tap & Garage Profit", descTr: "3× Tıklama ve Garaj Kârı", type: "tap", mult: 3 },
    { id: "ap1", cost: 5,  name: "Zero-Sleep Espresso",   nameTr: "Uykusuzluk Kahvesi",   desc: "2× All Station Speed",  descTr: "Tüm İstasyonlarda 2× Hız", type: "speed", mult: 2 },
    { id: "ap2", cost: 10, name: "Cult Recruitment Drive",nameTr: "Tarikat Mıknatısı",    desc: "50% Cheaper Cultists",  descTr: "%50 Ucuz Mürit Çağırma",   type: "recruit", mult: 0.5 },
    { id: "ap3", cost: 22, name: "Production Bug Blessing",nameTr: "Prod Bug Bereketi",   desc: "3× All Profit",         descTr: "Tüm Kârlarda 3×",          type: "all", mult: 3 },
    { id: "ap4", cost: 45, name: "Crit Bug Multiplier",   nameTr: "Kritik Bug Patlaması", desc: "Crit = 6× Payout",      descTr: "Kritik Vuruş 6× Öder",     type: "crit", mult: 6 },
    { id: "ap5", cost: 100,name: "Singularity Doctrine",  nameTr: "Tekillik Doktrini",    desc: "5× Global Profit",      descTr: "5× Küresel Kâr",           type: "all", mult: 5 }
  ];

  const RESEARCH_UPGRADES = [
    { id: "r0", cost: 150,   tier: 0, mult: 3, name: "Alt+Tab Macro",       nameTr: "Alt+Tab Makrosu" },
    { id: "r1", cost: 1200,  tier: 1, mult: 3, name: "RGB Cooling Fans",    nameTr: "RGB Soğutma Fanları" },
    { id: "r2", cost: 6500,  tier: -1,mult: 2, name: "Dark Mode IDE",       nameTr: "Karanlık Tema IDE (2× Tümü)" },
    { id: "r3", cost: 28000, tier: 2, mult: 3, name: "Mineral Oil Bath",    nameTr: "Mineral Yağ Banyosu" },
    { id: "r4", cost: 180000,tier: -1,mult: 2, name: "Prompt Engineering",  nameTr: "Prompt Mühendisliği (2× Tümü)" },
    { id: "r5", cost: 1.5e6, tier: 3, mult: 3, name: "Fiber Backbone",      nameTr: "Fiber Omurga" },
    { id: "r6", cost: 1.2e7, tier: -1,mult: 3, name: "AGI Hype Press",      nameTr: "AGI Basın Bülteni (3× Tümü)" },
    { id: "r7", cost: 1.1e8, tier: 4, mult: 3, name: "Self-Healing Bots",   nameTr: "Kendi Kendini Onaran Botlar" },
    { id: "r8", cost: 9.5e8, tier: -1,mult: 3, name: "Neural Overclock",    nameTr: "Nöral Hız Aşırtma (3× Tümü)" }
  ];

  const SUFFIXES = ["", "K", "M", "B", "T", "Qa", "Qi", "Sx", "Sp", "Oc", "No", "Dc"];
  function fmtMoney(n) {
    if (!Number.isFinite(n) || n < 0) return "$0";
    if (n < 1000) return "$" + (n < 10 && n % 1 !== 0 ? n.toFixed(1) : Math.floor(n));
    const exp = Math.floor(Math.log10(n) / 3);
    if (exp < SUFFIXES.length) {
      const val = n / Math.pow(10, exp * 3);
      return "$" + (val >= 100 ? val.toFixed(0) : val >= 10 ? val.toFixed(1) : val.toFixed(2)) + SUFFIXES[exp];
    }
    return "$" + n.toExponential(2).replace("+", "");
  }
  function fmtInt(n) {
    if (!Number.isFinite(n) || n < 0) return "0";
    if (n < 1000) return String(Math.floor(n));
    return fmtMoney(n).slice(1);
  }
  function fmtTime(sec) {
    sec = Math.max(0, Math.floor(sec));
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    if (h > 0) return `${h}h ${m}m`;
    if (m > 0) return `${m}m ${s}s`;
    return `${s}s`;
  }

  function createDefaultState() {
    return {
      cash: 4,
      runEarned: 4,
      lifetimeEarned: 4,
      levels: [1, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      managers: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      progress: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      cultists: 0,
      cultistsRecruited: 0,
      sacrificedTotal: 0,
      params: 0,
      angelUpgrades: {},
      upgrades: {},
      prestigeCount: 0,
      tapsTotal: 0,
      cyclesTotal: 0,
      dronesCaught: 0,
      missionIdx: 0,
      ftueStep: "tap_vibe",
      ftueDone: false,
      ad2xEnd: 0,
      adWarpEnd: 0,
      buyMode: 1,
      quality: "high",
      muted: false,
      lang: global.I18N.detectDefault(),
      lastSaved: Date.now()
    };
  }

  const OBJECTIVES = [
    { kind: "taps", target: 3, reward: 20, labelTr: "3 kez Vibe Code yap", labelEn: "Vibe Code 3 times" },
    { kind: "tier", tier: 0, target: 5, reward: 55, labelTr: "Garaj Laptopu Lv.5 yap", labelEn: "Garage Laptop Lv.5" },
    { kind: "cultists", target: 1, reward: 120, labelTr: "İlk Prompt Müritini çağır", labelEn: "Recruit 1st Cultist" },
    { kind: "mgr", tier: 0, target: 1, reward: 240, labelTr: "Laptop'a Mürit Menajer ata", labelEn: "Assign Garage Manager" },
    { kind: "sacrifice", target: 1, reward: 500, labelTr: "Sunakta 1 Mürit feda et", labelEn: "Sacrifice 1 Cultist" },
    { kind: "tier", tier: 1, target: 5, reward: 1800, labelTr: "GPU Maden Rig'i Lv.5 yap", labelEn: "GPU Mining Rig Lv.5" },
    { kind: "tier", tier: 2, target: 5, reward: 15000, labelTr: "Sıvı Soğutma Lv.5 yap", labelEn: "Liquid Rack Lv.5" },
    { kind: "sacrifice", target: 5, reward: 65000, labelTr: "Toplam 5 Mürit feda et", labelEn: "Sacrifice 5 Cultists" },
    { kind: "tier", tier: 3, target: 10, reward: 350000, labelTr: "Uç Veri Merkezi Lv.10", labelEn: "Edge Data Center Lv.10" },
    { kind: "tier", tier: 4, target: 10, reward: 3.5e6, labelTr: "Bot Fabrikası Lv.10", labelEn: "Bot Foundry Lv.10" }
  ];

  const Game = {
    state: createDefaultState(),
    activeDrawer: null,
    lastFrame: performance.now(),
    uiAccum: 0,
    saveAccum: 0,
    bubbleAccum: 0,
    jokeTimer: 0,
    jokeIdx: 0,
    droneActive: false,
    droneTimer: 35,
    droneLife: 30,
    overclockEnd: 0,
    _holdTimer: null,
    _lastTapBubbleTs: 0,
    _lastFtueKey: null,

    init() {
      this.loadState();
      global.I18N.setLang(this.state.lang);
      global.AudioFX.setMuted(this.state.muted);

      const canvas = document.getElementById("gl-canvas");
      this.engine = new global.Engine3D(canvas);
      this.engine.setQuality(this.state.quality || "high");

      this.bindCanvasInteractions(canvas);
      this.bindUI();
      this.applyTranslations();
      this.showNextJoke(true);
      this.checkOfflineEarnings();
      this.evaluateFtue();
      this.updateHUD();

      const loop = (ts) => {
        this.tick(ts);
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    },

    /* ==================== Economy & Multipliers ==================== */
    getMilestoneSpeedMult(level) {
      let m = 1;
      for (const ms of SPEED_MILESTONES) if (level >= ms) m *= 2;
      return m;
    },
    getMilestoneProfitMult(level) {
      let m = 1;
      for (const ms of PROFIT_MILESTONES) if (level >= ms) m *= 3;
      return m;
    },
    getGlobalProfitMult() {
      let m = 1 + (this.state.sacrificedTotal || 0) * 0.25;
      m *= (1 + (this.state.params || 0) * 0.05);
      if (Date.now() < this.state.ad2xEnd) m *= 2;
      if (Date.now() < this.overclockEnd) m *= 5;
      for (const u of RESEARCH_UPGRADES) {
        if (u.tier === -1 && this.state.upgrades[u.id]) m *= u.mult;
      }
      for (const ap of ALTAR_PERKS) {
        if (ap.type === "all" && this.state.angelUpgrades[ap.id]) m *= ap.mult;
      }
      return m;
    },
    getGlobalSpeedMult() {
      let m = 1 + (this.state.cultists || 0) * 0.1;
      for (const ap of ALTAR_PERKS) {
        if (ap.type === "speed" && this.state.angelUpgrades[ap.id]) m *= ap.mult;
      }
      return m;
    },
    getTierCycle(i) {
      const lv = this.state.levels[i];
      if (lv <= 0) return TIERS[i].cycle;
      return Math.max(0.12, TIERS[i].cycle / (this.getMilestoneSpeedMult(lv) * this.getGlobalSpeedMult()));
    },
    getTierPayout(i) {
      const lv = this.state.levels[i];
      if (lv <= 0) return 0;
      let m = this.getMilestoneProfitMult(lv) * this.getGlobalProfitMult();
      for (const u of RESEARCH_UPGRADES) {
        if (u.tier === i && this.state.upgrades[u.id]) m *= u.mult;
      }
      if (i === 0 && this.state.angelUpgrades.ap0) m *= 3;
      return TIERS[i].baseRev * lv * m;
    },
    getTapPower() {
      let p = Math.max(1.2, this.getTierPayout(0) * 1.15);
      if (this.state.angelUpgrades.ap0) p *= 1.5;
      return p;
    },
    getAutoRate() {
      let total = 0;
      for (let i = 0; i < TIERS.length; i++) {
        if (this.state.levels[i] > 0 && this.state.managers[i] > 0) {
          total += this.getTierPayout(i) / this.getTierCycle(i);
        }
      }
      return total;
    },
    getRecruitCost() {
      let cost = Math.round(18 * Math.pow(1.48, this.state.cultistsRecruited || 0));
      if (this.state.angelUpgrades.ap2) cost = Math.max(5, Math.round(cost * 0.5));
      return cost;
    },
    getPendingGrandCores() {
      return Math.max(0, Math.floor(Math.sqrt(this.state.lifetimeEarned / PRESTIGE_DIVISOR)) - (this.state.prestigeCount > 0 ? 0 : 0));
    },
    getNextMilestone(lv) {
      for (const m of SPEED_MILESTONES) if (lv < m) return { target: m, label: "2× Speed" };
      for (const m of PROFIT_MILESTONES) if (lv < m) return { target: m, label: "3× Profit" };
      return null;
    },
    getBulkCost(i, qty) {
      const t = TIERS[i];
      const lv = this.state.levels[i];
      if (qty === -1) {
        let count = 0, cost = 0, cur = t.baseCost * Math.pow(t.growth, lv);
        while (count < 200 && cost + cur <= this.state.cash) {
          cost += cur;
          cur *= t.growth;
          count++;
        }
        return { qty: Math.max(1, count), cost: count > 0 ? cost : cur };
      }
      let cost = 0, cur = t.baseCost * Math.pow(t.growth, lv);
      for (let k = 0; k < qty; k++) { cost += cur; cur *= t.growth; }
      return { qty, cost };
    },

    /* ==================== Actions ==================== */
    addCash(amt) {
      this.state.cash += amt;
      this.state.runEarned += amt;
      this.state.lifetimeEarned += amt;
    },

    vibeTap(clientX, clientY) {
      let amt = this.getTapPower();
      const crit = Math.random() < 0.08;
      if (crit) amt *= (this.state.angelUpgrades.ap4 ? 6 : 3);
      this.addCash(amt);
      this.state.tapsTotal += 1;
      this.state.cyclesTotal += 1;

      global.AudioFX.playTap();
      this.engine.triggerPlayerWork();

      let px = clientX, py = clientY;
      if (px == null || py == null) {
        if (this.engine.playerScreen && this.engine.playerScreen.visible) {
          px = this.engine.playerScreen.x + (Math.random() - 0.5) * 32;
          py = this.engine.playerScreen.y - 16;
        } else {
          px = window.innerWidth * 0.5;
          py = window.innerHeight * 0.65;
        }
      }
      this.spawnFloatPop(px, py, `+${fmtMoney(amt)}`, crit);

      const now = Date.now();
      if (this.state.tapsTotal === 1 || (now - this._lastTapBubbleTs > 3200 && Math.random() < 0.45)) {
        this._lastTapBubbleTs = now;
        this.spawnSpeechBubble(global.I18N.playerBubble(), false, 0);
      }

      this.evaluateFtue();
      this.updateHUD();
    },

    buyStation(i) {
      const { qty, cost } = this.getBulkCost(i, this.state.buyMode);
      if (this.state.cash < cost) return;
      this.state.cash -= cost;
      const wasZero = this.state.levels[i] === 0;
      this.state.levels[i] += qty;
      global.AudioFX.playBuy();
      this.engine.triggerVFX(i, wasZero);
      if (wasZero) {
        this.showToast(`${global.I18N.tierName(i)}!`);
        global.PortalSDK.happytime();
      }
      this.renderDrawer();
      this.evaluateFtue();
      this.updateHUD();
      this.saveState();
    },

    recruitCultist() {
      const cost = this.getRecruitCost();
      if (this.state.cash < cost) return;
      this.state.cash -= cost;
      this.state.cultists += 1;
      this.state.cultistsRecruited += 1;
      global.AudioFX.playMilestone();
      this.engine.triggerVFX(0, true);
      this.spawnSpeechBubble(global.I18N.workerBubble(), true, 0);
      this.renderDrawer();
      this.evaluateFtue();
      this.updateHUD();
      this.saveState();
    },

    assignManager(i) {
      if (this.state.levels[i] <= 0 || this.state.managers[i] > 0) return;
      if (this.state.cultists < 1) return;
      this.state.cultists -= 1;
      this.state.managers[i] = 1;
      global.AudioFX.playMilestone();
      this.engine.triggerVFX(i, true);
      this.showToast(`${global.I18N.tierName(i)} → ${global.I18N.t("stationAuto")}!`);
      if (!this.state.ftueDone && this.state.ftueStep === "assign_mgr" && this.state.cultists === 0) {
        // Gift 1 bonus cultist after automating Garage so player can immediately try Sacrifice!
        this.state.cultists += 1;
      }
      this.renderDrawer();
      this.evaluateFtue();
      this.updateHUD();
      this.saveState();
    },

    sacrificeCultists(count) {
      const n = Math.min(this.state.cultists, count || 1);
      if (n <= 0) return;
      this.state.cultists -= n;
      this.state.sacrificedTotal += n;
      this.state.params += n;
      global.AudioFX.playPrestige();
      global.PortalSDK.happytime();
      this.engine.triggerSacrifice();
      this.showToast(`🔥 +${n} 🔮 · ×${(1 + this.state.sacrificedTotal * 0.25).toFixed(2)}`);
      this.renderDrawer();
      this.evaluateFtue();
      this.updateHUD();
      this.saveState();
    },

    buyAltarPerk(id) {
      const ap = ALTAR_PERKS.find((x) => x.id === id);
      if (!ap || this.state.angelUpgrades[id] || this.state.params < ap.cost) return;
      this.state.params -= ap.cost;
      this.state.angelUpgrades[id] = true;
      global.AudioFX.playPrestige();
      this.engine.triggerSacrifice();
      this.renderDrawer();
      this.updateHUD();
      this.saveState();
    },

    grandAscend() {
      const gain = this.getPendingGrandCores();
      if (gain < 1) return;
      this.state.params += gain;
      this.state.prestigeCount += 1;
      this.state.cash = 4;
      this.state.runEarned = 4;
      this.state.levels = [1, 0, 0, 0, 0, 0, 0, 0, 0, 0];
      this.state.managers = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
      this.state.progress = new Array(10).fill(0);
      this.state.upgrades = {};
      global.AudioFX.playPrestige();
      global.PortalSDK.happytime();
      this.engine.triggerSacrifice();
      this.showToast(`🌌 +${gain} 🔮!`);
      this.renderDrawer();
      this.updateHUD();
      this.saveState();
    },

    buyResearch(id) {
      const u = RESEARCH_UPGRADES.find((x) => x.id === id);
      if (!u || this.state.upgrades[id] || this.state.cash < u.cost) return;
      this.state.cash -= u.cost;
      this.state.upgrades[id] = true;
      global.AudioFX.playBuy();
      this.engine.triggerVFX(u.tier >= 0 ? u.tier : -1, true);
      this.renderDrawer();
      this.updateHUD();
      this.saveState();
    },

    async triggerAd2x() {
      if (Date.now() < this.state.ad2xEnd) return;
      const ok = await global.PortalSDK.showRewardedAd("2x Profit");
      if (!ok) return;
      this.state.ad2xEnd = Date.now() + AD_2X_MS;
      global.AudioFX.playMilestone();
      this.renderDrawer();
      this.updateHUD();
      this.saveState();
    },

    async triggerAdWarp() {
      if (Date.now() < this.state.adWarpEnd) return;
      const ok = await global.PortalSDK.showRewardedAd("15m Warp");
      if (!ok) return;
      this.state.adWarpEnd = Date.now() + AD_WARP_COOLDOWN_MS;
      const gain = Math.max(50, this.getAutoRate() * 900);
      this.addCash(gain);
      global.AudioFX.playMilestone();
      this.showToast(`⚡ +${fmtMoney(gain)}!`);
      this.renderDrawer();
      this.updateHUD();
      this.saveState();
    },

    /* ==================== Objectives ==================== */
    getCurrentObjective() {
      const idx = Math.min(this.state.missionIdx || 0, OBJECTIVES.length - 1);
      const o = OBJECTIVES[idx];
      let cur = 0;
      if (o.kind === "taps") cur = this.state.tapsTotal;
      else if (o.kind === "tier") cur = this.state.levels[o.tier] || 0;
      else if (o.kind === "cultists") cur = this.state.cultistsRecruited || 0;
      else if (o.kind === "mgr") cur = this.state.managers[o.tier] || 0;
      else if (o.kind === "sacrifice") cur = this.state.sacrificedTotal || 0;
      return { ...o, cur, ready: cur >= o.target, idx };
    },

    claimObjective() {
      const obj = this.getCurrentObjective();
      if (!obj.ready) {
        if (obj.kind === "tier") this.openDrawer("stations");
        else if (obj.kind === "cultists" || obj.kind === "mgr") this.openDrawer("cultists");
        else if (obj.kind === "sacrifice") this.openDrawer("altar");
        return;
      }
      this.addCash(obj.reward);
      this.state.missionIdx = (this.state.missionIdx || 0) + 1;
      global.AudioFX.playMission();
      global.PortalSDK.happytime();
      this.showToast(`🎯 +${fmtMoney(obj.reward)}!`);
      this.updateHUD();
      this.saveState();
    },

    /* ==================== 5-Step Guided Onboarding ==================== */
    evaluateFtue() {
      const box = document.getElementById("tut-coach");
      if (this.state.ftueDone) {
        box.classList.remove("visible");
        document.querySelectorAll(".tut-highlight").forEach((el) => el.classList.remove("tut-highlight"));
        return;
      }
      const st = this.state;
      const steps = [
        { id: "tap_vibe", sel: "#btn-vibe-tap", done: () => st.tapsTotal >= 1 },
        { id: "buy_station", sel: this.activeDrawer === "stations" ? '[data-buy-station="0"]' : '[data-drawer="stations"]', done: () => st.levels[0] >= 2 || st.levels[1] >= 1 },
        { id: "recruit_cultist", sel: this.activeDrawer === "cultists" ? "#btn-recruit-cultist" : '[data-drawer="cultists"]', done: () => st.cultistsRecruited >= 1 },
        { id: "assign_mgr", sel: this.activeDrawer === "cultists" ? '[data-assign-mgr="0"]' : '[data-drawer="cultists"]', done: () => st.managers[0] >= 1 },
        { id: "sacrifice_altar", sel: this.activeDrawer === "altar" ? "#btn-sacrifice-one" : '[data-drawer="altar"]', done: () => st.sacrificedTotal >= 1 }
      ];
      let idx = steps.findIndex((s) => s.id === st.ftueStep);
      if (idx < 0) idx = 0;
      while (idx < steps.length && steps[idx].done()) idx++;
      if (idx >= steps.length) {
        st.ftueDone = true;
        st.ftueStep = null;
        box.classList.remove("visible");
        document.querySelectorAll(".tut-highlight").forEach((el) => el.classList.remove("tut-highlight"));
        this.showToast(global.I18N.t("ftueDoneToast"));
        this.saveState();
        return;
      }
      const step = steps[idx];
      if (st.ftueStep !== step.id) { st.ftueStep = step.id; this.saveState(); }
      const T = global.I18N;
      const key = step.id + "|" + T.current;
      if (this._lastFtueKey !== key) {
        const txt = T.ftueStep(step.id);
        document.getElementById("tut-badge").textContent = T.t("tipBadge");
        document.getElementById("tut-step-label").textContent = T.t("ftueStep", { n: idx + 1, total: steps.length });
        document.getElementById("btn-tut-dismiss").textContent = T.t("ftueSkip");
        document.getElementById("tut-title").textContent = txt.title;
        document.getElementById("tut-body").textContent = txt.body;
        this._lastFtueKey = key;
      }
      document.getElementById("tut-step-bar").style.width = `${((idx + 1) / steps.length) * 100}%`;
      box.classList.add("visible");

      document.querySelectorAll(".tut-highlight").forEach((el) => el.classList.remove("tut-highlight"));
      const target = document.querySelector(step.sel);
      if (target) target.classList.add("tut-highlight");
    },

    /* ==================== Drawer Management ==================== */
    openDrawer(name) {
      if (this.activeDrawer === name) {
        this.closeDrawer();
        return;
      }
      this.activeDrawer = name;
      document.querySelectorAll(".dock-btn").forEach((b) => b.classList.toggle("active", b.dataset.drawer === name));
      document.getElementById("drawer-sheet").classList.add("open");
      this.renderDrawer();
      this.evaluateFtue();
    },
    closeDrawer() {
      this.activeDrawer = null;
      document.querySelectorAll(".dock-btn").forEach((b) => b.classList.remove("active"));
      document.getElementById("drawer-sheet").classList.remove("open");
      this.evaluateFtue();
    },

    renderDrawer() {
      if (!this.activeDrawer) return;
      const T = global.I18N;
      const isTr = T.current === "tr";
      const sheet = document.getElementById("drawer-sheet");
      if (!sheet.classList.contains("open")) return;

      const meta = {
        stations: { ico: "🖥️", title: T.t("dockStations"), buy: true },
        cultists: { ico: "🧙", title: T.t("dockCultists"), buy: false },
        altar:    { ico: "🔥", title: T.t("dockAltar"),    buy: false },
        boosts:   { ico: "⚡", title: T.t("dockBoosts"),   buy: false }
      }[this.activeDrawer];

      document.getElementById("drawer-icon").textContent = meta.ico;
      document.getElementById("drawer-title").textContent = meta.title;
      document.getElementById("drawer-buymode").style.display = meta.buy ? "inline-flex" : "none";

      const body = document.getElementById("drawer-body");
      let html = "";

      if (this.activeDrawer === "stations") {
        TIERS.forEach((t, i) => {
          const lv = this.state.levels[i];
          const prevUnlocked = i === 0 || this.state.levels[i - 1] > 0;
          if (!prevUnlocked && lv === 0) return;
          const { qty, cost } = this.getBulkCost(i, this.state.buyMode);
          const canBuy = this.state.cash >= cost;
          const ms = this.getNextMilestone(lv);
          const msPct = ms ? Math.min(100, (lv / ms.target) * 100) : 100;
          const auto = this.state.managers[i] > 0;
          const rateTxt = lv > 0 ? `${fmtMoney(this.getTierPayout(i) / this.getTierCycle(i))}/s` : T.t("stationLocked");
          const iconSvg = global.AI_ICONS ? global.AI_ICONS.tier(i) : "";

          html += `
            <div class="cult-card ${lv === 0 ? "locked" : ""}">
              <div class="card-left">
                <div class="art-box">${iconSvg}</div>
                <div class="card-info">
                  <div class="card-title-row">
                    <span class="card-name">${T.tierName(i)}</span>
                    ${lv > 0 ? `<span class="card-lv tabular">Lv.${lv}</span>` : ""}
                    ${lv > 0 ? `<span class="card-auto">${auto ? T.t("stationAuto") : T.t("stationManual")}</span>` : ""}
                  </div>
                  <div class="card-meta tabular">${rateTxt}${ms ? ` · ${ms.target} → ${ms.label}` : ""}</div>
                  ${lv > 0 && ms ? `<div class="mini-prog"><div class="mini-prog-fill" style="width:${msPct}%"></div></div>` : ""}
                </div>
              </div>
              <button class="btn ${canBuy ? "btn-primary" : ""} card-action-btn tabular" data-buy-station="${i}" type="button" ${canBuy ? "" : "disabled"}>
                <span>${lv === 0 ? T.t("stationUnlock") : `${T.t("stationUpgrade")} +${qty}`}</span>
                <small>${fmtMoney(cost)}</small>
              </button>
            </div>`;
        });
      } else if (this.activeDrawer === "cultists") {
        const recCost = this.getRecruitCost();
        const canRec = this.state.cash >= recCost;
        html += `
          <div class="cult-card altar-hero">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
              <div>
                <div style="font-size:15px;font-weight:800;">🧙 ${T.t("recruitTitle")}</div>
                <div style="font-size:12px;color:var(--text-secondary);margin-top:2px;">${T.t("recruitDesc")}</div>
              </div>
              <span class="card-lv tabular" style="font-size:14px;padding:4px 10px;">👥 ${this.state.cultists}</span>
            </div>
            <button class="btn ${canRec ? "btn-cult" : ""} tabular" id="btn-recruit-cultist" type="button" style="margin-top:10px;width:100%;" ${canRec ? "" : "disabled"}>
              ${T.t("recruitBtn")} · ${fmtMoney(recCost)}
            </button>
          </div>
          <div class="settings-label" style="margin-top:4px;">${T.t("mgrSectionTitle")}</div>`;

        TIERS.forEach((t, i) => {
          if (this.state.levels[i] <= 0) return;
          const hired = this.state.managers[i] > 0;
          const canHire = !hired && this.state.cultists >= 1;
          const iconSvg = global.AI_ICONS ? global.AI_ICONS.tier(i) : "";
          html += `
            <div class="cult-card">
              <div class="card-left">
                <div class="art-box">${iconSvg}</div>
                <div class="card-info">
                  <div class="card-name">${T.tierName(i)}</div>
                  <div class="card-meta">${hired ? T.t("mgrAssigned") : (isTr ? "1 Mürit atayarak otomatize et" : "Assign 1 Cultist to automate")}</div>
                </div>
              </div>
              <button class="btn ${hired ? "btn-ad" : (canHire ? "btn-primary" : "")} tabular" data-assign-mgr="${i}" type="button" ${hired || !canHire ? "disabled" : ""}>
                ${hired ? `✓ ${T.t("stationAuto")}` : `${T.t("mgrAssignBtn")} (1 👥)`}
              </button>
            </div>`;
        });
      } else if (this.activeDrawer === "altar") {
        const cultCount = this.state.cultists;
        const mult = (1 + (this.state.sacrificedTotal || 0) * 0.25).toFixed(2);
        const grandGain = this.getPendingGrandCores();
        html += `
          <div class="cult-card altar-hero">
            <div style="font-size:16px;font-weight:900;">🔥 ${T.t("altarTitle")}</div>
            <div style="font-size:12.5px;color:var(--text-secondary);margin:4px 0 8px;">${T.t("altarDesc")}</div>
            <div class="card-lv tabular" style="align-self:flex-start;margin-bottom:10px;">
              ${T.t("altarBonusStat", { mult, count: this.state.sacrificedTotal || 0 })}
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button class="btn ${cultCount >= 1 ? "btn-cult" : ""} tabular" id="btn-sacrifice-one" type="button" style="flex:1;" ${cultCount >= 1 ? "" : "disabled"}>
                ${cultCount >= 1 ? T.t("altarSacrificeBtn", { n: 1, cores: 1 }) : T.t("altarNeedCultist")}
              </button>
              ${cultCount > 1 ? `<button class="btn btn-gold tabular" id="btn-sacrifice-all" type="button">${T.t("altarSacrificeBtn", { n: cultCount, cores: cultCount })}</button>` : ""}
            </div>
          </div>

          <div class="cult-card">
            <div class="card-info">
              <div class="card-name">🌌 ${T.t("altarGrandTitle")}</div>
              <div class="card-meta">${grandGain >= 1 ? T.t("altarGrandDesc", { gain: fmtInt(grandGain) }) : T.t("altarGrandNeed", { need: fmtMoney(PRESTIGE_DIVISOR) })}</div>
            </div>
            <button class="btn ${grandGain >= 1 ? "btn-gold" : ""} tabular" id="btn-grand-ascend" type="button" ${grandGain >= 1 ? "" : "disabled"}>
              ${grandGain >= 1 ? T.t("altarGrandBtn", { gain: fmtInt(grandGain) }) : "🔒"}
            </button>
          </div>

          <div class="settings-label" style="margin-top:4px;">${T.t("altarPerksTitle")} · 🔮 ${fmtInt(this.state.params)}</div>`;

        ALTAR_PERKS.forEach((ap) => {
          const owned = !!this.state.angelUpgrades[ap.id];
          const canBuy = !owned && this.state.params >= ap.cost;
          html += `
            <div class="cult-card">
              <div class="card-info">
                <div class="card-name">${isTr ? ap.nameTr : ap.name}</div>
                <div class="card-meta">${isTr ? ap.descTr : ap.desc}</div>
              </div>
              <button class="btn ${owned ? "btn-ad" : (canBuy ? "btn-cult" : "")} tabular" data-altar-perk="${ap.id}" type="button" ${owned || !canBuy ? "disabled" : ""}>
                ${owned ? `✓ ${T.t("ownedTag")}` : `🔮 ${ap.cost}`}
              </button>
            </div>`;
        });
      } else if (this.activeDrawer === "boosts") {
        const now = Date.now();
        const ad2xRem = Math.max(0, (this.state.ad2xEnd - now) / 1000);
        const warpRem = Math.max(0, (this.state.adWarpEnd - now) / 1000);
        html += `
          <div class="settings-label">${T.t("boostsAdTitle")}</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn btn-ad tabular" id="btn-drawer-2x" type="button" style="flex:1;" ${ad2xRem > 0 ? "disabled" : ""}>
              ${ad2xRem > 0 ? T.t("ad2xActive", { t: fmtTime(ad2xRem) }) : T.t("ad2x")}
            </button>
            <button class="btn btn-gold tabular" id="btn-drawer-warp" type="button" style="flex:1;" ${warpRem > 0 ? "disabled" : ""}>
              ${warpRem > 0 ? T.t("adWarpCd", { t: fmtTime(warpRem) }) : T.t("adWarp")}
            </button>
          </div>
          <div class="settings-label" style="margin-top:6px;">${T.t("boostsResTitle")}</div>`;

        RESEARCH_UPGRADES.forEach((u) => {
          const owned = !!this.state.upgrades[u.id];
          const canBuy = !owned && this.state.cash >= u.cost;
          html += `
            <div class="cult-card">
              <div class="card-info">
                <div class="card-name">${isTr ? u.nameTr : u.name}</div>
                <div class="card-meta">${u.tier >= 0 ? T.tierName(u.tier) : (isTr ? "Tüm İstasyonlar" : "All Stations")} · ×${u.mult}</div>
              </div>
              <button class="btn ${owned ? "btn-ad" : (canBuy ? "btn-primary" : "")} tabular" data-buy-res="${u.id}" type="button" ${owned || !canBuy ? "disabled" : ""}>
                ${owned ? `✓ ${T.t("ownedTag")}` : fmtMoney(u.cost)}
              </button>
            </div>`;
        });
      }

      body.innerHTML = html;

      body.querySelectorAll("[data-buy-station]").forEach((b) => b.addEventListener("click", () => this.buyStation(Number(b.dataset.buyStation))));
      const recBtn = document.getElementById("btn-recruit-cultist");
      if (recBtn) recBtn.addEventListener("click", () => this.recruitCultist());
      body.querySelectorAll("[data-assign-mgr]").forEach((b) => b.addEventListener("click", () => this.assignManager(Number(b.dataset.assignMgr))));
      const sac1 = document.getElementById("btn-sacrifice-one");
      if (sac1) sac1.addEventListener("click", () => this.sacrificeCultists(1));
      const sacAll = document.getElementById("btn-sacrifice-all");
      if (sacAll) sacAll.addEventListener("click", () => this.sacrificeCultists(this.state.cultists));
      const grandBtn = document.getElementById("btn-grand-ascend");
      if (grandBtn) grandBtn.addEventListener("click", () => this.grandAscend());
      body.querySelectorAll("[data-altar-perk]").forEach((b) => b.addEventListener("click", () => this.buyAltarPerk(b.dataset.altarPerk)));
      const b2x = document.getElementById("btn-drawer-2x");
      if (b2x) b2x.addEventListener("click", () => this.triggerAd2x());
      const bWarp = document.getElementById("btn-drawer-warp");
      if (bWarp) bWarp.addEventListener("click", () => this.triggerAdWarp());
      body.querySelectorAll("[data-buy-res]").forEach((b) => b.addEventListener("click", () => this.buyResearch(b.dataset.buyRes)));
    },

    /* ==================== VFX & Speech Bubbles ==================== */
    spawnFloatPop(x, y, text, crit) {
      const layer = document.getElementById("vfx-layer");
      if (!layer || layer.childElementCount > 18) return;
      const el = document.createElement("div");
      el.className = "float-pop tabular" + (crit ? " crit" : "");
      el.textContent = text;
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
      layer.appendChild(el);
      setTimeout(() => el.remove(), 950);
    },

    spawnSpeechBubble(text, isWorker, tierIdx) {
      const layer = document.getElementById("bubble-layer");
      if (!layer || layer.childElementCount > 3) return;
      let x = window.innerWidth * 0.5;
      let y = window.innerHeight * 0.48;
      if (tierIdx === 0 && this.engine.playerScreen && this.engine.playerScreen.visible) {
        x = this.engine.playerScreen.x;
        y = this.engine.playerScreen.y - 12;
      } else if (tierIdx > 0 && this.engine.workerScreens[tierIdx] && this.engine.workerScreens[tierIdx].visible) {
        x = this.engine.workerScreens[tierIdx].x;
        y = this.engine.workerScreens[tierIdx].y - 12;
      }
      x = Math.max(120, Math.min(window.innerWidth - 120, x));
      y = Math.max(110, Math.min(window.innerHeight - 200, y));

      const el = document.createElement("div");
      el.className = "speech-bubble" + (isWorker ? " worker" : "");
      el.textContent = text;
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
      layer.appendChild(el);
      setTimeout(() => el.remove(), 3400);
    },

    showToast(msg) {
      const stack = document.getElementById("toast-stack");
      if (!stack) return;
      if (stack.childElementCount > 2) stack.firstElementChild.remove();
      const el = document.createElement("div");
      el.className = "toast";
      el.textContent = msg;
      stack.appendChild(el);
      setTimeout(() => el.remove(), 2800);
    },

    showNextJoke(initial) {
      const list = global.I18N.jokes();
      if (!list || !list.length) return;
      if (initial) this.jokeIdx = Math.floor(Math.random() * list.length);
      else this.jokeIdx = (this.jokeIdx + 1) % list.length;
      const el = document.getElementById("ticker-text");
      if (el) el.textContent = list[this.jokeIdx];
    },

    /* ==================== Investor Drone ==================== */
    spawnDrone() {
      if (this.droneActive) return;
      this.droneActive = true;
      this.droneLife = 28;
      document.getElementById("drone-alert").classList.add("visible");
      global.AudioFX.playDrone();
    },
    openDroneModal() {
      if (!this.droneActive) return;
      this.droneActive = false;
      this.droneTimer = 42 + Math.random() * 20;
      document.getElementById("drone-alert").classList.remove("visible");
      document.getElementById("drone-hitbox").classList.remove("visible");

      const cash = Math.max(40, this.getAutoRate() * 45 + this.getTapPower() * 14);
      this._pendingDroneCash = cash;
      document.getElementById("drone-quote").textContent = global.I18N.droneJoke();
      document.getElementById("drone-cash-val").textContent = `+${fmtMoney(cash)}`;
      document.getElementById("btn-drone-claim").textContent = global.I18N.t("droneFreeCultBtn", { cash: fmtMoney(cash) });
      document.getElementById("btn-drone-ad").textContent = global.I18N.t("droneAdCultBtn");
      document.getElementById("modal-drone").classList.add("open");
    },
    claimDrone(withAd) {
      document.getElementById("modal-drone").classList.remove("open");
      this.state.dronesCaught += 1;
      const mult = withAd ? 3 : 1;
      this.addCash((this._pendingDroneCash || 50) * mult);
      if (withAd) this.state.cultists += 2;
      global.AudioFX.playMilestone();
      this.engine.triggerVFX(-1, true);
      this.updateHUD();
      this.saveState();
    },

    /* ==================== Main Loop & HUD ==================== */
    tick(ts) {
      const dt = Math.min(0.1, (ts - this.lastFrame) / 1000);
      this.lastFrame = ts;

      // Passive automated station cycles
      for (let i = 0; i < TIERS.length; i++) {
        if (this.state.levels[i] > 0 && this.state.managers[i] > 0) {
          this.state.progress[i] += dt;
          const cyc = this.getTierCycle(i);
          if (this.state.progress[i] >= cyc) {
            const count = Math.floor(this.state.progress[i] / cyc);
            this.state.progress[i] -= count * cyc;
            this.addCash(this.getTierPayout(i) * count);
            this.state.cyclesTotal += count;
          }
        }
      }

      // Drone spawn/lifetime
      if (!this.droneActive) {
        this.droneTimer -= dt;
        if (this.droneTimer <= 0) this.spawnDrone();
      } else {
        this.droneLife -= dt;
        if (this.droneLife <= 0) {
          this.droneActive = false;
          this.droneTimer = 45;
          document.getElementById("drone-alert").classList.remove("visible");
          document.getElementById("drone-hitbox").classList.remove("visible");
        }
      }

      // Periodic funny worker chatter
      this.bubbleAccum += dt;
      if (this.bubbleAccum >= 6.8) {
        this.bubbleAccum = 0;
        const autoWorkers = [];
        for (let i = 1; i < 9; i++) if (this.state.levels[i] > 0 && this.state.managers[i] > 0) autoWorkers.push(i);
        if (autoWorkers.length > 0 && Math.random() < 0.72) {
          const pick = autoWorkers[Math.floor(Math.random() * autoWorkers.length)];
          this.spawnSpeechBubble(global.I18N.workerBubble(), true, pick);
        }
      }

      // Joke ticker rotation
      this.jokeTimer += dt;
      if (this.jokeTimer >= 7.0) {
        this.jokeTimer = 0;
        this.showNextJoke(false);
      }

      // Update 3D engine
      this.engine.updateState({
        levels: this.state.levels,
        managers: this.state.managers,
        overclock: Date.now() < this.overclockEnd,
        prestigeTier: this.state.prestigeCount,
        droneActive: this.droneActive
      });
      this.engine.render(ts);

      // Update 3D drone hit target
      const hb = document.getElementById("drone-hitbox");
      if (this.droneActive && this.engine.droneScreen.visible) {
        hb.classList.add("visible");
        hb.style.left = `${this.engine.droneScreen.x}px`;
        hb.style.top = `${this.engine.droneScreen.y}px`;
      } else {
        hb.classList.remove("visible");
      }

      this.uiAccum += dt;
      if (this.uiAccum >= 0.1) {
        this.uiAccum = 0;
        this.updateHUD();
        if (this.activeDrawer) this.renderDrawer();
      }

      this.saveAccum += dt;
      if (this.saveAccum >= 5) {
        this.saveAccum = 0;
        this.saveState();
      }
    },

    updateHUD() {
      const T = global.I18N;
      const isTr = T.current === "tr";
      document.getElementById("val-cash").textContent = fmtMoney(this.state.cash);
      document.getElementById("val-rate").textContent = `${fmtMoney(this.getAutoRate())}/s`;
      document.getElementById("val-cultists").textContent = fmtInt(this.state.cultists);
      const pct = (this.state.params || 0) * 5 + (this.state.sacrificedTotal || 0) * 25;
      document.getElementById("val-params").textContent = `${fmtInt(this.state.params)} (+${fmtInt(pct)}%)`;
      document.getElementById("vibe-btn-sub").textContent = T.t("vibeBtnSub", { amt: fmtMoney(this.getTapPower()) });

      const fpsEl = document.getElementById("hud-fps");
      if (fpsEl) fpsEl.textContent = `${this.engine.fps} FPS · ${this.state.quality.toUpperCase()}`;

      // Objective pill
      const obj = this.getCurrentObjective();
      const pill = document.getElementById("objective-pill");
      pill.classList.toggle("claimable", obj.ready);
      document.getElementById("obj-title").textContent = `${isTr ? obj.labelTr : obj.labelEn} (${fmtInt(Math.min(obj.cur, obj.target))}/${fmtInt(obj.target)})`;
      document.getElementById("obj-bar-fill").style.width = `${Math.min(100, (obj.cur / obj.target) * 100)}%`;
      document.getElementById("obj-reward").textContent = obj.ready ? T.t("objComplete") : `+${fmtMoney(obj.reward)}`;

      // Dock badges
      const buyableStations = TIERS.filter((_, i) => (i === 0 || this.state.levels[i - 1] > 0) && this.state.cash >= this.getBulkCost(i, this.state.buyMode).cost).length;
      const bSt = document.getElementById("badge-stations");
      bSt.style.display = buyableStations > 0 ? "inline-flex" : "none";
      bSt.textContent = buyableStations;

      const canRec = this.state.cash >= this.getRecruitCost() ? 1 : 0;
      const canAssign = this.state.cultists > 0 && TIERS.some((_, i) => this.state.levels[i] > 0 && this.state.managers[i] === 0) ? 1 : 0;
      const bCul = document.getElementById("badge-cultists");
      bCul.style.display = (canRec + canAssign) > 0 ? "inline-flex" : "none";
      bCul.textContent = canRec + canAssign;

      const bAlt = document.getElementById("badge-altar");
      bAlt.style.display = this.state.cultists > 0 ? "inline-flex" : "none";
      bAlt.textContent = this.state.cultists;

      const resAvail = RESEARCH_UPGRADES.filter((u) => !this.state.upgrades[u.id] && this.state.cash >= u.cost).length;
      const bBst = document.getElementById("badge-boosts");
      bBst.style.display = resAvail > 0 ? "inline-flex" : "none";
      bBst.textContent = resAvail;
    },

    /* ==================== Bindings & Localization ==================== */
    bindCanvasInteractions(canvas) {
      let dragging = false, moved = false, startX = 0, startY = 0;
      canvas.addEventListener("pointerdown", (e) => {
        dragging = true; moved = false; startX = e.clientX; startY = e.clientY;
        canvas.setPointerCapture(e.pointerId);
      });
      canvas.addEventListener("pointermove", (e) => {
        if (!dragging) return;
        const dx = e.clientX - startX, dy = e.clientY - startY;
        if (Math.hypot(dx, dy) > 6) moved = true;
        this.engine.targetYaw -= dx * 0.008;
        this.engine.pitch = Math.max(0.22, Math.min(1.05, this.engine.pitch + dy * 0.006));
        startX = e.clientX; startY = e.clientY;
      });
      canvas.addEventListener("pointerup", (e) => {
        if (!moved) {
          if (this.activeDrawer) this.closeDrawer();
          this.vibeTap(e.clientX, e.clientY);
        }
        dragging = false;
      });
      canvas.addEventListener("wheel", (e) => {
        e.preventDefault();
        this.engine.targetDist = Math.max(7.5, Math.min(20, this.engine.targetDist + e.deltaY * 0.01));
      }, { passive: false });
    },

    bindUI() {
      const tapBtn = document.getElementById("btn-vibe-tap");
      const stopHold = () => {
        tapBtn.classList.remove("pressing");
        if (this._holdTimer) { clearInterval(this._holdTimer); this._holdTimer = null; }
      };
      tapBtn.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        tapBtn.classList.add("pressing");
        this.vibeTap();
        stopHold();
        tapBtn.classList.add("pressing");
        this._holdTimer = setInterval(() => this.vibeTap(), 120);
      });
      tapBtn.addEventListener("pointerup", stopHold);
      tapBtn.addEventListener("pointercancel", stopHold);
      tapBtn.addEventListener("pointerleave", stopHold);

      document.querySelectorAll("[data-drawer]").forEach((b) => {
        b.addEventListener("click", () => this.openDrawer(b.dataset.drawer));
      });
      document.getElementById("btn-close-drawer").addEventListener("click", () => this.closeDrawer());
      document.querySelectorAll("[data-buymode]").forEach((b) => {
        b.addEventListener("click", () => {
          this.state.buyMode = Number(b.dataset.buymode);
          document.querySelectorAll("[data-buymode]").forEach((x) => x.classList.toggle("active", x === b));
          this.renderDrawer();
          this.saveState();
        });
      });

      document.getElementById("objective-pill").addEventListener("click", () => this.claimObjective());
      document.getElementById("news-ticker").addEventListener("click", () => { this.showNextJoke(false); this.jokeTimer = 0; });
      document.getElementById("drone-hitbox").addEventListener("click", () => this.openDroneModal());
      document.getElementById("drone-alert").addEventListener("click", () => this.openDroneModal());
      document.getElementById("btn-close-drone").addEventListener("click", () => document.getElementById("modal-drone").classList.remove("open"));
      document.getElementById("btn-drone-claim").addEventListener("click", () => this.claimDrone(false));
      document.getElementById("btn-drone-ad").addEventListener("click", async () => {
        if (await global.PortalSDK.showRewardedAd("Drone 3x")) this.claimDrone(true);
      });

      document.getElementById("btn-tut-dismiss").addEventListener("click", () => {
        this.state.ftueDone = true;
        this.state.ftueStep = null;
        this.evaluateFtue();
        this.saveState();
      });

      document.getElementById("btn-mute").addEventListener("click", () => {
        this.state.muted = !this.state.muted;
        global.AudioFX.setMuted(this.state.muted);
        this.updateMuteIcon();
        this.saveState();
      });

      document.getElementById("btn-lang").addEventListener("click", () => document.getElementById("modal-settings").classList.add("open"));
      document.getElementById("btn-settings").addEventListener("click", () => {
        document.getElementById("modal-fps-readout").textContent = `${this.engine.fps} FPS · WebGL2 PBR`;
        document.getElementById("modal-settings").classList.add("open");
      });
      document.getElementById("btn-close-settings").addEventListener("click", () => document.getElementById("modal-settings").classList.remove("open"));

      document.querySelectorAll("[data-quality]").forEach((b) => {
        b.addEventListener("click", () => {
          this.state.quality = b.dataset.quality;
          this.engine.setQuality(this.state.quality);
          document.querySelectorAll("[data-quality]").forEach((x) => x.classList.toggle("active", x === b));
          this.saveState();
        });
      });

      document.getElementById("btn-replay-tut").addEventListener("click", () => {
        this.state.ftueDone = false;
        this.state.ftueStep = "tap_vibe";
        this._lastFtueKey = null;
        document.getElementById("modal-settings").classList.remove("open");
        this.evaluateFtue();
        this.saveState();
      });

      document.getElementById("btn-reset-save").addEventListener("click", () => {
        if (!confirm(global.I18N.t("gfxResetConfirm"))) return;
        const keepLang = this.state.lang;
        this.state = createDefaultState();
        this.state.lang = keepLang;
        this._lastFtueKey = null;
        this.closeDrawer();
        document.getElementById("modal-settings").classList.remove("open");
        this.evaluateFtue();
        this.updateHUD();
        this.saveState();
      });
    },

    applyTranslations() {
      const T = global.I18N;
      document.documentElement.lang = T.current;
      document.getElementById("btn-lang-label").textContent = T.current.toUpperCase();
      document.getElementById("brand-sub-text").textContent = T.t("cultSub");
      document.getElementById("lbl-cash").textContent = T.t("cash");
      document.getElementById("lbl-rate").textContent = T.t("autoOut");
      document.getElementById("lbl-cultists").textContent = T.t("cultists");
      document.getElementById("lbl-params").textContent = T.t("cores");
      document.getElementById("vibe-btn-title").textContent = T.t("vibeBtnTitle");
      document.getElementById("dock-lbl-stations").textContent = T.t("dockStations");
      document.getElementById("dock-lbl-cultists").textContent = T.t("dockCultists");
      document.getElementById("dock-lbl-altar").textContent = T.t("dockAltar");
      document.getElementById("dock-lbl-boosts").textContent = T.t("dockBoosts");
      document.getElementById("drone-alert-title").textContent = T.t("droneAlertShort");
      document.getElementById("btn-replay-tut").textContent = T.t("gfxReplayTut");
      document.getElementById("btn-reset-save").textContent = T.t("gfxResetSave");
      this.updateMuteIcon();

      const grid = document.getElementById("lang-grid");
      grid.innerHTML = T.languages.map((l) => `
        <button class="btn btn-compact lang-btn ${l.code === T.current ? "active" : ""}" data-set-lang="${l.code}" type="button">
          <span>${l.flag}</span><span>${l.label}</span>
        </button>`).join("");
      grid.querySelectorAll("[data-set-lang]").forEach((b) => {
        b.addEventListener("click", () => {
          this.state.lang = b.dataset.setLang;
          T.setLang(this.state.lang);
          this._lastFtueKey = null;
          this.applyTranslations();
          this.showNextJoke(true);
          this.renderDrawer();
          this.evaluateFtue();
          this.updateHUD();
          this.saveState();
        });
      });
    },

    updateMuteIcon() {
      document.getElementById("btn-mute").innerHTML = this.state.muted ? "🔇" : "🔊";
    },

    checkOfflineEarnings() {
      const elapsed = Math.min(4 * 3600, Math.max(0, (Date.now() - (this.state.lastSaved || Date.now())) / 1000));
      const rate = this.getAutoRate();
      if (elapsed < 45 || rate <= 0) return;
      const earned = rate * elapsed * 0.65;
      if (earned < 5) return;
      const T = global.I18N;
      document.getElementById("offline-modal-title").textContent = T.t("offlineTitle");
      document.getElementById("offline-sub").textContent = T.t("offlineSub", { time: fmtTime(elapsed) });
      document.getElementById("offline-cash-val").textContent = `+${fmtMoney(earned)}`;
      const modal = document.getElementById("modal-offline");
      modal.classList.add("open");
      document.getElementById("btn-offline-claim").onclick = () => { this.addCash(earned); modal.classList.remove("open"); this.updateHUD(); };
      document.getElementById("btn-offline-ad").onclick = async () => {
        if (await global.PortalSDK.showRewardedAd("Offline 2x")) { this.addCash(earned * 2); modal.classList.remove("open"); this.updateHUD(); }
      };
    },

    saveState() {
      try {
        this.state.lastSaved = Date.now();
        localStorage.setItem(SAVE_KEY, JSON.stringify(this.state));
      } catch (_) {}
    },

    loadState() {
      try {
        const raw = localStorage.getItem(SAVE_KEY);
        if (!raw) return;
        const saved = JSON.parse(raw);
        if (saved && typeof saved === "object") {
          this.state = { ...createDefaultState(), ...saved };
          if (!Array.isArray(this.state.levels)) this.state.levels = [1,0,0,0,0,0,0,0,0,0];
          if (!Array.isArray(this.state.managers)) this.state.managers = new Array(10).fill(0);
          if (!Array.isArray(this.state.progress)) this.state.progress = new Array(10).fill(0);
          if (typeof this.state.cultists !== "number") this.state.cultists = 0;
          if (typeof this.state.cultistsRecruited !== "number") this.state.cultistsRecruited = 0;
          if (typeof this.state.sacrificedTotal !== "number") this.state.sacrificedTotal = 0;
          if (saved.ftueStep && !["tap_vibe","buy_station","recruit_cultist","assign_mgr","sacrifice_altar"].includes(saved.ftueStep)) {
            this.state.ftueDone = this.state.prestigeCount > 0 || this.state.levels[1] > 0;
            this.state.ftueStep = this.state.ftueDone ? null : "tap_vibe";
          }
        }
      } catch (_) {}
    }
  };

  window.addEventListener("DOMContentLoaded", () => Game.init());
  global.AIEmpireGame = Game;
})(window);
