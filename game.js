/* AI Empire — Data Center, Thermal/Eco Ops & Tokenomics Idle Tycoon
 * Sleek full-screen 3D world with 4 drawers: Stations, Team, Core (Distill + $AI Tokenomics), Ops & PR.
 */
(function (global) {
  "use strict";

  const SAVE_KEY = "ai_empire_v4_save";
  const AD_2X_MS = 4 * 3600 * 1000;
  const AD_WARP_COOLDOWN_MS = 15 * 60 * 1000;
  const PRESTIGE_DIVISOR = 2e6;

  const TIERS = [
    { id: 0, baseCost: 4,       growth: 1.07, baseRev: 1.2,    cycle: 0.7,   heat: 2.0, water: 0.1 },
    { id: 1, baseCost: 60,      growth: 1.15, baseRev: 18,     cycle: 3.0,   heat: 7.5, water: 0.9 },
    { id: 2, baseCost: 720,     growth: 1.14, baseRev: 140,    cycle: 6.0,   heat: 9.0, water: 2.6 },
    { id: 3, baseCost: 8640,    growth: 1.13, baseRev: 1100,   cycle: 12.0,  heat: 11,  water: 5.5 },
    { id: 4, baseCost: 103680,  growth: 1.12, baseRev: 8800,   cycle: 22.0,  heat: 13,  water: 9.0 },
    { id: 5, baseCost: 1.24e6,  growth: 1.11, baseRev: 72000,  cycle: 38.0,  heat: 16,  water: 15  },
    { id: 6, baseCost: 1.49e7,  growth: 1.10, baseRev: 580000, cycle: 65.0,  heat: 20,  water: 24  },
    { id: 7, baseCost: 1.79e8,  growth: 1.09, baseRev: 4.8e6,  cycle: 110.0, heat: 24,  water: 38  },
    { id: 8, baseCost: 2.15e9,  growth: 1.08, baseRev: 4.0e7,  cycle: 190.0, heat: 28,  water: 55  },
    { id: 9, baseCost: 2.58e10, growth: 1.07, baseRev: 3.6e8,  cycle: 320.0, heat: 32,  water: 80  }
  ];

  const SPEED_MILESTONES = [25, 50, 100, 200, 300, 400];
  const PROFIT_MILESTONES = [150, 250, 500];

  const CORE_PERKS = [
    { id: "ap0", cost: 2,  name: "Vibe Coding Engine",    nameTr: "Vibe Coding Motoru",    desc: "3× Tap & Garage Profit", descTr: "3× Tıklama ve Garaj Kârı", type: "tap", mult: 3 },
    { id: "ap1", cost: 5,  name: "Low-Latency Fabrics",   nameTr: "Düşük Gecikme Ağı",     desc: "2× All Station Speed",   descTr: "Tüm İstasyonlarda 2× Hız", type: "speed", mult: 2 },
    { id: "ap2", cost: 10, name: "Automated Recruiting",  nameTr: "Otomatik İşe Alım",     desc: "50% Cheaper Engineers",  descTr: "%50 Ucuz Mühendis Alımı",  type: "recruit", mult: 0.5 },
    { id: "ap3", cost: 22, name: "Speculative Decoding",  nameTr: "Spekülatif Kodlama",    desc: "3× Cash & $AI Mint",     descTr: "3× Nakit & $AI Üretimi",   type: "all", mult: 3 },
    { id: "ap4", cost: 45, name: "Token Hype Algorithm",  nameTr: "Token Hype Algoritması",desc: "Crit = 6× Payout",       descTr: "Kritik Vuruş 6× Öder",     type: "crit", mult: 6 },
    { id: "ap5", cost: 100,name: "Frontier Architecture", nameTr: "Sınır Ötesi Mimari",    desc: "5× Global Profit",       descTr: "5× Küresel Kâr",           type: "all", mult: 5 }
  ];

  const COOLING_TECH = [
    { id: "cool0", cost: 120,    cool: 14, waterSave: 0.0,  prBonus: 0,  name: "Open Case & Box Fan",   nameTr: "Kasa Kapağı + Vantilatör" },
    { id: "cool1", cost: 2400,   cool: 26, waterSave: 0.25, prBonus: 10, name: "Closed-Loop Liquid",    nameTr: "Kapalı Devre Sıvı Soğutma" },
    { id: "cool2", cost: 35000,  cool: 42, waterSave: 0.40, prBonus: 20, name: "District Heat Sharing", nameTr: "Mahalleye Bedava Isıtma" },
    { id: "cool3", cost: 450000, cool: 68, waterSave: 0.55, prBonus: 30, name: "Subsea Arctic Pods",    nameTr: "Deniz Altı Arktik Kabinler" },
    { id: "eco0",  cost: 480,    cool: 0,  waterSave: 0.30, prBonus: 18, name: "Rainwater Recovery",    nameTr: "Yağmur Suyu Geri Kazanımı" },
    { id: "eco1",  cost: 9500,   cool: 8,  waterSave: 0.25, prBonus: 25, name: "Solar Roof Farm",       nameTr: "Güneş Paneli Tarlası" },
    { id: "eco2",  cost: 120000, cool: 12, waterSave: 0.30, prBonus: 35, name: "Carbon-Neutral Audit",  nameTr: "Karbon Nötr Sertifikası" }
  ];

  const RESEARCH_UPGRADES = [
    { id: "r0", cost: 150,   tier: 0,  mult: 3, name: "Alt+Tab Macro",       nameTr: "Alt+Tab Makrosu" },
    { id: "r1", cost: 1200,  tier: 1,  mult: 3, name: "RGB Cooling Fans",    nameTr: "RGB Soğutma Fanları" },
    { id: "r2", cost: 6500,  tier: -1, mult: 2, name: "Dark Mode IDE",       nameTr: "Karanlık Tema IDE (2× Tümü)" },
    { id: "r3", cost: 28000, tier: 2,  mult: 3, name: "Mineral Oil Bath",    nameTr: "Mineral Yağ Banyosu" },
    { id: "r4", cost: 180000,tier: -1, mult: 2, name: "Prompt Engineering",  nameTr: "Prompt Mühendisliği (2× Tümü)" },
    { id: "r5", cost: 1.5e6, tier: 3,  mult: 3, name: "Fiber Backbone",      nameTr: "Fiber Omurga" },
    { id: "r6", cost: 1.2e7, tier: -1, mult: 3, name: "AGI Hype Press",      nameTr: "AGI Basın Bülteni (3× Tümü)" },
    { id: "r7", cost: 1.1e8, tier: 4,  mult: 3, name: "Self-Healing Bots",   nameTr: "Kendi Kendini Onaran Botlar" },
    { id: "r8", cost: 9.5e8, tier: -1, mult: 3, name: "Neural Overclock",    nameTr: "Nöral Hız Aşırtma (3× Tümü)" }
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
    const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    if (h > 0) return `${h}h ${m}m`;
    if (m > 0) return `${m}m ${s}s`;
    return `${s}s`;
  }

  function createDefaultState() {
    return {
      cash: 4,
      tokens: 0,
      tokensBurnedCount: 0,
      runEarned: 4,
      lifetimeEarned: 4,
      levels: [1, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      managers: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      progress: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      cultists: 0,          // Engineers / Devs (kept key name for save compatibility)
      cultistsRecruited: 0,
      sacrificedTotal: 0,   // Distilled / Uploaded to Model
      params: 0,            // Model Weights
      angelUpgrades: {},    // Core Architecture Perks
      upgrades: {},         // R&D Upgrades
      opsTech: {},          // Cooling & Green PR Upgrades
      tempBoostOffset: 0,   // Temporary cooling flush offset
      prBoostOffset: 0,     // Temporary PR campaign boost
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
    { kind: "devs", target: 1, reward: 120, labelTr: "İlk Mühendisini işe al", labelEn: "Hire 1st Engineer" },
    { kind: "mgr", tier: 0, target: 1, reward: 240, labelTr: "Laptop'a Menajer ata", labelEn: "Assign Garage Manager" },
    { kind: "distill", target: 1, reward: 500, labelTr: "1 Mühendisi Modele Damıt", labelEn: "Distill 1 Engineer" },
    { kind: "tier", tier: 1, target: 5, reward: 1800, labelTr: "GPU Maden Rig'i Lv.5", labelEn: "GPU Mining Rig Lv.5" },
    { kind: "cool", target: 1, reward: 3200, labelTr: "İlk Soğutma / Yeşil Tek. al", labelEn: "Buy Cooling / Green Tech" },
    { kind: "tier", tier: 2, target: 5, reward: 15000, labelTr: "Sıvı Soğutma Lv.5 yap", labelEn: "Liquid Rack Lv.5" },
    { kind: "distill", target: 5, reward: 65000, labelTr: "Toplam 5 Mühendis Damıt", labelEn: "Distill 5 Engineers" },
    { kind: "tier", tier: 3, target: 10, reward: 350000, labelTr: "Uç Veri Merkezi Lv.10", labelEn: "Edge Data Center Lv.10" }
  ];

  const Game = {
    state: createDefaultState(),
    activeDrawer: null,
    lastFrame: performance.now(),
    uiAccum: 0,
    saveAccum: 0,
    bubbleAccum: 0,
    tokenAccum: 0,
    jokeTimer: 0,
    jokeIdx: 0,
    droneActive: false,
    droneTimer: 35,
    droneLife: 30,
    overclockEnd: 0,
    tokenPrice: 1.0,
    tokenPhase: 0,
    tokenHistory: Array.from({ length: 22 }, (_, i) => 1.0 + Math.sin(i * 0.4) * 0.18),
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

    /* ==================== Thermal, Water & PR Simulation ==================== */
    getRawHeat() {
      let h = 36;
      for (let i = 0; i < TIERS.length; i++) {
        const lv = this.state.levels[i] || 0;
        if (lv > 0) h += TIERS[i].heat * (0.7 + Math.log10(lv + 1) * 0.55);
      }
      return h;
    },
    getCoolingReduction() {
      let r = 0;
      for (const ct of COOLING_TECH) if (this.state.opsTech[ct.id]) r += ct.cool;
      return r;
    },
    getCurrentTemp() {
      const t = this.getRawHeat() - this.getCoolingReduction() - (this.state.tempBoostOffset || 0);
      return Math.max(30, Math.min(99, t));
    },
    getWaterUsage() {
      let w = 0.1;
      for (let i = 0; i < TIERS.length; i++) {
        const lv = this.state.levels[i] || 0;
        if (lv > 0) w += TIERS[i].water * (0.65 + Math.log10(lv + 1) * 0.5);
      }
      let save = 0;
      for (const ct of COOLING_TECH) if (this.state.opsTech[ct.id]) save += ct.waterSave;
      return Math.max(0.05, w * Math.max(0.18, 1 - save));
    },
    getPrRating() {
      const w = this.getWaterUsage();
      const temp = this.getCurrentTemp();
      let bonus = 0;
      for (const ct of COOLING_TECH) if (this.state.opsTech[ct.id]) bonus += ct.prBonus;
      const waterPen = Math.min(55, w * 1.15);
      const heatPen = temp > 70 ? (temp - 70) * 0.9 : 0;
      const pr = 100 - waterPen - heatPen + bonus + (this.state.prBoostOffset || 0);
      return Math.max(35, Math.min(125, Math.round(pr)));
    },
    getOpsMultiplier() {
      const temp = this.getCurrentTemp();
      const pr = this.getPrRating();
      const tempMult = temp < 60 ? 1.2 : (temp <= 82 ? 1.0 : 0.8);
      const prMult = pr >= 95 ? 1.2 : (pr >= 70 ? 1.0 : 0.85);
      return { tempMult, prMult, total: tempMult * prMult };
    },

    /* ==================== Economy & Tokenomics ==================== */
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
      m *= this.getOpsMultiplier().total;
      if (Date.now() < this.state.ad2xEnd) m *= 2;
      if (Date.now() < this.overclockEnd) m *= 5;
      for (const u of RESEARCH_UPGRADES) if (u.tier === -1 && this.state.upgrades[u.id]) m *= u.mult;
      for (const ap of CORE_PERKS) if (ap.type === "all" && this.state.angelUpgrades[ap.id]) m *= ap.mult;
      return m;
    },
    getGlobalSpeedMult() {
      let m = 1 + (this.state.cultists || 0) * 0.08;
      for (const ap of CORE_PERKS) if (ap.type === "speed" && this.state.angelUpgrades[ap.id]) m *= ap.mult;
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
      for (const u of RESEARCH_UPGRADES) if (u.tier === i && this.state.upgrades[u.id]) m *= u.mult;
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
    getTokenMintRate() {
      let rate = 0;
      for (let i = 0; i < TIERS.length; i++) {
        if (this.state.levels[i] > 0 && this.state.managers[i] > 0) {
          rate += (0.25 + i * 0.45) * (1 + Math.log10(this.state.levels[i] + 1));
        }
      }
      if (this.state.angelUpgrades.ap3) rate *= 3;
      return rate;
    },
    getTokenUnitCashValue() {
      const base = Math.max(1.5, this.getAutoRate() * 0.14 + this.getTapPower() * 0.35);
      return base * this.tokenPrice;
    },
    getTokenBurnCost() {
      return Math.round(60 * Math.pow(1.45, this.state.tokensBurnedCount || 0));
    },
    getRecruitCost() {
      let cost = Math.round(18 * Math.pow(1.46, this.state.cultistsRecruited || 0));
      if (this.state.angelUpgrades.ap2) cost = Math.max(5, Math.round(cost * 0.5));
      return cost;
    },
    getPendingGrandCores() {
      return Math.max(0, Math.floor(Math.sqrt(this.state.lifetimeEarned / PRESTIGE_DIVISOR)));
    },
    getNextMilestone(lv) {
      for (const m of SPEED_MILESTONES) if (lv < m) return { target: m, label: "2× Speed" };
      for (const m of PROFIT_MILESTONES) if (lv < m) return { target: m, label: "3× Profit" };
      return null;
    },
    getBulkCost(i, qty) {
      const t = TIERS[i], lv = this.state.levels[i];
      if (qty === -1) {
        let count = 0, cost = 0, cur = t.baseCost * Math.pow(t.growth, lv);
        while (count < 200 && cost + cur <= this.state.cash) {
          cost += cur; cur *= t.growth; count++;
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
      this.state.tokens += crit ? 2.5 : 0.45;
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

    recruitEngineer() {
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
        this.state.cultists += 1; // Onboarding gift so player can test distillation immediately
      }
      this.renderDrawer();
      this.evaluateFtue();
      this.updateHUD();
      this.saveState();
    },

    distillEngineers(count) {
      const n = Math.min(this.state.cultists, count || 1);
      if (n <= 0) return;
      this.state.cultists -= n;
      this.state.sacrificedTotal += n;
      this.state.params += n;
      global.AudioFX.playPrestige();
      global.PortalSDK.happytime();
      this.engine.triggerSacrifice();
      this.showToast(`⚡ +${n} 🔮 · ×${(1 + this.state.sacrificedTotal * 0.25).toFixed(2)}`);
      this.renderDrawer();
      this.evaluateFtue();
      this.updateHUD();
      this.saveState();
    },

    sellAllTokens() {
      const qty = Math.floor(this.state.tokens);
      if (qty < 1) return;
      const gain = qty * this.getTokenUnitCashValue();
      this.state.tokens -= qty;
      this.addCash(gain);
      global.AudioFX.playBuy();
      this.showToast(`🪙 ${fmtInt(qty)} $AI → +${fmtMoney(gain)}`);
      this.renderDrawer();
      this.updateHUD();
      this.saveState();
    },

    burnTokensForWeight() {
      const cost = this.getTokenBurnCost();
      if (this.state.tokens < cost) return;
      this.state.tokens -= cost;
      this.state.tokensBurnedCount = (this.state.tokensBurnedCount || 0) + 1;
      this.state.params += 1;
      global.AudioFX.playPrestige();
      this.engine.triggerSacrifice();
      this.showToast(`🔥 -${fmtInt(cost)} $AI → +1 🔮`);
      this.renderDrawer();
      this.updateHUD();
      this.saveState();
    },

    buyCorePerk(id) {
      const ap = CORE_PERKS.find((x) => x.id === id);
      if (!ap || this.state.angelUpgrades[id] || this.state.params < ap.cost) return;
      this.state.params -= ap.cost;
      this.state.angelUpgrades[id] = true;
      global.AudioFX.playPrestige();
      this.engine.triggerSacrifice();
      this.renderDrawer();
      this.updateHUD();
      this.saveState();
    },

    grandShipModel() {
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
      this.showToast(`🚀 v${this.state.prestigeCount + 1}.0 (+${gain} 🔮)!`);
      this.renderDrawer();
      this.updateHUD();
      this.saveState();
    },

    flushCoolant() {
      this.state.tempBoostOffset = Math.min(28, (this.state.tempBoostOffset || 0) + 18);
      global.AudioFX.playTap();
      this.engine.triggerVFX(-1, false);
      this.showToast("❄️ -18°C!");
      this.renderDrawer();
      this.updateHUD();
    },

    runGreenPR() {
      this.state.prBoostOffset = Math.min(35, (this.state.prBoostOffset || 0) + 20);
      global.AudioFX.playMilestone();
      this.spawnSpeechBubble(global.I18N.ecoBubble(), true, 0);
      this.renderDrawer();
      this.updateHUD();
    },

    buyOpsTech(id) {
      const ct = COOLING_TECH.find((x) => x.id === id);
      if (!ct || this.state.opsTech[id] || this.state.cash < ct.cost) return;
      this.state.cash -= ct.cost;
      this.state.opsTech[id] = true;
      global.AudioFX.playBuy();
      this.engine.triggerVFX(-1, true);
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
      if (!await global.PortalSDK.showRewardedAd("2x Profit")) return;
      this.state.ad2xEnd = Date.now() + AD_2X_MS;
      global.AudioFX.playMilestone();
      this.renderDrawer();
      this.updateHUD();
      this.saveState();
    },

    async triggerAdWarp() {
      if (Date.now() < this.state.adWarpEnd) return;
      if (!await global.PortalSDK.showRewardedAd("15m Warp")) return;
      this.state.adWarpEnd = Date.now() + AD_WARP_COOLDOWN_MS;
      const gain = Math.max(50, this.getAutoRate() * 900);
      this.addCash(gain);
      this.state.tokens += Math.max(15, this.getTokenMintRate() * 180);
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
      else if (o.kind === "devs") cur = this.state.cultistsRecruited || 0;
      else if (o.kind === "mgr") cur = this.state.managers[o.tier] || 0;
      else if (o.kind === "distill") cur = this.state.sacrificedTotal || 0;
      else if (o.kind === "cool") cur = Object.keys(this.state.opsTech || {}).length;
      return { ...o, cur, ready: cur >= o.target, idx };
    },

    claimObjective() {
      const obj = this.getCurrentObjective();
      if (!obj.ready) {
        if (obj.kind === "tier") this.openDrawer("stations");
        else if (obj.kind === "devs" || obj.kind === "mgr") this.openDrawer("team");
        else if (obj.kind === "distill") this.openDrawer("core");
        else if (obj.kind === "cool") this.openDrawer("ops");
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
        { id: "recruit_dev", sel: this.activeDrawer === "team" ? "#btn-recruit-dev" : '[data-drawer="team"]', done: () => st.cultistsRecruited >= 1 },
        { id: "assign_mgr", sel: this.activeDrawer === "team" ? '[data-assign-mgr="0"]' : '[data-drawer="team"]', done: () => st.managers[0] >= 1 },
        { id: "distill_core", sel: this.activeDrawer === "core" ? "#btn-distill-one" : '[data-drawer="core"]', done: () => st.sacrificedTotal >= 1 }
      ];
      let idx = steps.findIndex((s) => s.id === st.ftueStep);
      if (idx < 0) idx = 0;
      while (idx < steps.length && steps[idx].done()) idx++;
      if (idx >= steps.length) {
        st.ftueDone = true; st.ftueStep = null;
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
      if (this.activeDrawer === name) { this.closeDrawer(); return; }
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

    buildSparklineSVG() {
      const pts = this.tokenHistory;
      const min = 0.65, max = 2.45;
      const w = 320, h = 48;
      const poly = pts.map((v, i) => {
        const x = (i / (pts.length - 1)) * w;
        const y = h - ((v - min) / (max - min)) * (h - 8) - 4;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      }).join(" ");
      const up = pts[pts.length - 1] >= pts[pts.length - 2];
      const stroke = up ? "#2ee59d" : "#fb7185";
      return `<svg class="sparkline-svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">
        <polyline fill="none" stroke="${stroke}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" points="${poly}" />
      </svg>`;
    },

    renderDrawer() {
      if (!this.activeDrawer) return;
      const T = global.I18N;
      const isTr = T.current === "tr";
      const sheet = document.getElementById("drawer-sheet");
      if (!sheet.classList.contains("open")) return;

      const meta = {
        stations: { ico: "🖥️", title: T.t("dockStations"), buy: true },
        team:     { ico: "🧑‍💻", title: T.t("dockTeam"),     buy: false },
        core:     { ico: "⚙️", title: T.t("dockCore"),     buy: false },
        ops:      { ico: "🌡️", title: T.t("dockOps"),      buy: false }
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
      } else if (this.activeDrawer === "team") {
        const recCost = this.getRecruitCost();
        const canRec = this.state.cash >= recCost;
        html += `
          <div class="cult-card core-hero">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
              <div>
                <div style="font-size:15px;font-weight:800;">🧑‍💻 ${T.t("recruitTitle")}</div>
                <div style="font-size:12px;color:var(--text-secondary);margin-top:2px;">${T.t("recruitDesc")}</div>
              </div>
              <span class="card-lv tabular" style="font-size:14px;padding:4px 10px;">👥 ${this.state.cultists}</span>
            </div>
            <button class="btn ${canRec ? "btn-tech" : ""} tabular" id="btn-recruit-dev" type="button" style="margin-top:10px;width:100%;" ${canRec ? "" : "disabled"}>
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
                  <div class="card-meta">${hired ? T.t("mgrAssigned") : (isTr ? "1 Mühendis atayarak otomatize et" : "Assign 1 Engineer to automate")}</div>
                </div>
              </div>
              <button class="btn ${hired ? "btn-ad" : (canHire ? "btn-primary" : "")} tabular" data-assign-mgr="${i}" type="button" ${hired || !canHire ? "disabled" : ""}>
                ${hired ? `✓ ${T.t("stationAuto")}` : `${T.t("mgrAssignBtn")} (1)`}
              </button>
            </div>`;
        });
      } else if (this.activeDrawer === "core") {
        const devCount = this.state.cultists;
        const mult = (1 + (this.state.sacrificedTotal || 0) * 0.25).toFixed(2);
        const grandGain = this.getPendingGrandCores();
        const tokInt = Math.floor(this.state.tokens);
        const sellVal = tokInt * this.getTokenUnitCashValue();
        const burnCost = this.getTokenBurnCost();
        const up = this.tokenHistory[this.tokenHistory.length - 1] >= this.tokenHistory[this.tokenHistory.length - 2];

        html += `
          <div class="cult-card token-card">
            <div class="token-head">
              <div>
                <div style="font-size:15px;font-weight:800;">🪙 ${T.t("tokTitle")}</div>
                <div style="font-size:11.5px;color:var(--text-secondary);">${T.t("tokRate", { rate: this.getTokenMintRate().toFixed(1) })} · ${fmtInt(tokInt)} $AI</div>
              </div>
              <span class="token-price-pill tabular ${up ? "" : "down"}">${up ? "▲" : "▼"} ${this.tokenPrice.toFixed(2)}×</span>
            </div>
            ${this.buildSparklineSVG()}
            <div style="display:flex;gap:8px;">
              <button class="btn ${tokInt >= 1 ? "btn-ad" : ""} tabular" id="btn-sell-tok" type="button" style="flex:1;" ${tokInt >= 1 ? "" : "disabled"}>
                ${T.t("tokSellAll", { cash: fmtMoney(sellVal) })}
              </button>
              <button class="btn ${this.state.tokens >= burnCost ? "btn-gold" : ""} tabular" id="btn-burn-tok" type="button" style="flex:1;" ${this.state.tokens >= burnCost ? "" : "disabled"}>
                ${T.t("tokBurn", { cost: fmtInt(burnCost) })}
              </button>
            </div>
          </div>

          <div class="cult-card core-hero">
            <div style="font-size:15px;font-weight:900;">⚙️ ${T.t("distillTitle")}</div>
            <div style="font-size:12px;color:var(--text-secondary);margin:4px 0 8px;">${T.t("distillDesc")}</div>
            <div class="card-lv tabular" style="align-self:flex-start;margin-bottom:8px;">
              ${T.t("distillBonusStat", { mult, count: this.state.sacrificedTotal || 0 })}
            </div>
            <div style="display:flex;gap:8px;">
              <button class="btn ${devCount >= 1 ? "btn-tech" : ""} tabular" id="btn-distill-one" type="button" style="flex:1;" ${devCount >= 1 ? "" : "disabled"}>
                ${devCount >= 1 ? T.t("distillBtn", { n: 1, cores: 1 }) : T.t("distillNeedDev")}
              </button>
              ${devCount > 1 ? `<button class="btn btn-gold tabular" id="btn-distill-all" type="button">${T.t("distillBtn", { n: devCount, cores: devCount })}</button>` : ""}
            </div>
          </div>

          <div class="cult-card">
            <div class="card-info">
              <div class="card-name">🚀 ${T.t("altarGrandTitle", { v: this.state.prestigeCount + 2 })}</div>
              <div class="card-meta">${grandGain >= 1 ? T.t("altarGrandDesc", { gain: fmtInt(grandGain) }) : T.t("altarGrandNeed", { need: fmtMoney(PRESTIGE_DIVISOR) })}</div>
            </div>
            <button class="btn ${grandGain >= 1 ? "btn-gold" : ""} tabular" id="btn-grand-ascend" type="button" ${grandGain >= 1 ? "" : "disabled"}>
              ${grandGain >= 1 ? T.t("altarGrandBtn", { gain: fmtInt(grandGain) }) : "🔒"}
            </button>
          </div>

          <div class="settings-label" style="margin-top:4px;">${T.t("altarPerksTitle")} · 🔮 ${fmtInt(this.state.params)}</div>`;

        CORE_PERKS.forEach((ap) => {
          const owned = !!this.state.angelUpgrades[ap.id];
          const canBuy = !owned && this.state.params >= ap.cost;
          html += `
            <div class="cult-card">
              <div class="card-info">
                <div class="card-name">${isTr ? ap.nameTr : ap.name}</div>
                <div class="card-meta">${isTr ? ap.descTr : ap.desc}</div>
              </div>
              <button class="btn ${owned ? "btn-ad" : (canBuy ? "btn-primary" : "")} tabular" data-core-perk="${ap.id}" type="button" ${owned || !canBuy ? "disabled" : ""}>
                ${owned ? `✓ ${T.t("ownedTag")}` : `🔮 ${ap.cost}`}
              </button>
            </div>`;
        });
      } else if (this.activeDrawer === "ops") {
        const temp = Math.round(this.getCurrentTemp());
        const water = this.getWaterUsage();
        const pr = this.getPrRating();
        const opsM = this.getOpsMultiplier();
        const tempCol = temp < 60 ? "#2ee59d" : (temp <= 82 ? "#fbbf24" : "#fb7185");
        const prCol = pr >= 95 ? "#38bdf8" : (pr >= 70 ? "#fbbf24" : "#fb7185");
        const now = Date.now();
        const ad2xRem = Math.max(0, (this.state.ad2xEnd - now) / 1000);
        const warpRem = Math.max(0, (this.state.adWarpEnd - now) / 1000);

        html += `
          <div class="ops-gauge-grid">
            <div class="ops-gauge">
              <div class="metric-label">${T.t("opsTempLabel")}</div>
              <div class="tabular" style="font-size:18px;font-weight:900;color:${tempCol};">${temp}°C · ×${opsM.tempMult.toFixed(2)}</div>
              <div class="ops-gauge-bar"><div class="ops-gauge-fill" style="width:${Math.min(100, temp)}%;background:${tempCol};"></div></div>
            </div>
            <div class="ops-gauge">
              <div class="metric-label">${T.t("opsPrLabel")}</div>
              <div class="tabular" style="font-size:18px;font-weight:900;color:${prCol};">${pr}% · ×${opsM.prMult.toFixed(2)}</div>
              <div class="ops-gauge-bar"><div class="ops-gauge-fill" style="width:${Math.min(100, pr)}%;background:${prCol};"></div></div>
            </div>
          </div>
          <div style="font-size:12px;color:var(--text-secondary);">💧 ${T.t("opsWaterLabel")}: <strong class="tabular">${water.toFixed(1)} L/s</strong></div>
          <div style="display:flex;gap:8px;">
            <button class="btn btn-primary" id="btn-flush-cool" type="button" style="flex:1;">${T.t("opsCoolBtn")}</button>
            <button class="btn btn-tech" id="btn-green-pr" type="button" style="flex:1;">${T.t("opsPrBtn")}</button>
          </div>
          <div class="settings-label" style="margin-top:4px;">${T.t("opsGreenTitle")}</div>`;

        COOLING_TECH.forEach((ct) => {
          const owned = !!this.state.opsTech[ct.id];
          const canBuy = !owned && this.state.cash >= ct.cost;
          const tags = [];
          if (ct.cool) tags.push(`-${ct.cool}°C`);
          if (ct.waterSave) tags.push(`-${Math.round(ct.waterSave * 100)}% 💧`);
          if (ct.prBonus) tags.push(`+${ct.prBonus}% PR`);
          html += `
            <div class="cult-card">
              <div class="card-info">
                <div class="card-name">${isTr ? ct.nameTr : ct.name}</div>
                <div class="card-meta tabular">${tags.join(" · ")}</div>
              </div>
              <button class="btn ${owned ? "btn-ad" : (canBuy ? "btn-primary" : "")} tabular" data-buy-ops="${ct.id}" type="button" ${owned || !canBuy ? "disabled" : ""}>
                ${owned ? `✓ ${T.t("ownedTag")}` : fmtMoney(ct.cost)}
              </button>
            </div>`;
        });

        html += `
          <div class="settings-label" style="margin-top:6px;">${T.t("opsAdTitle")}</div>
          <div style="display:flex;gap:8px;">
            <button class="btn btn-ad tabular" id="btn-drawer-2x" type="button" style="flex:1;" ${ad2xRem > 0 ? "disabled" : ""}>
              ${ad2xRem > 0 ? T.t("ad2xActive", { t: fmtTime(ad2xRem) }) : T.t("ad2x")}
            </button>
            <button class="btn btn-gold tabular" id="btn-drawer-warp" type="button" style="flex:1;" ${warpRem > 0 ? "disabled" : ""}>
              ${warpRem > 0 ? T.t("adWarpCd", { t: fmtTime(warpRem) }) : T.t("adWarp")}
            </button>
          </div>
          <div class="settings-label" style="margin-top:6px;">${T.t("opsResTitle")}</div>`;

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
      const recBtn = document.getElementById("btn-recruit-dev");
      if (recBtn) recBtn.addEventListener("click", () => this.recruitEngineer());
      body.querySelectorAll("[data-assign-mgr]").forEach((b) => b.addEventListener("click", () => this.assignManager(Number(b.dataset.assignMgr))));
      const d1 = document.getElementById("btn-distill-one");
      if (d1) d1.addEventListener("click", () => this.distillEngineers(1));
      const dAll = document.getElementById("btn-distill-all");
      if (dAll) dAll.addEventListener("click", () => this.distillEngineers(this.state.cultists));
      const sellT = document.getElementById("btn-sell-tok");
      if (sellT) sellT.addEventListener("click", () => this.sellAllTokens());
      const burnT = document.getElementById("btn-burn-tok");
      if (burnT) burnT.addEventListener("click", () => this.burnTokensForWeight());
      const grandBtn = document.getElementById("btn-grand-ascend");
      if (grandBtn) grandBtn.addEventListener("click", () => this.grandShipModel());
      body.querySelectorAll("[data-core-perk]").forEach((b) => b.addEventListener("click", () => this.buyCorePerk(b.dataset.corePerk)));
      const bCool = document.getElementById("btn-flush-cool");
      if (bCool) bCool.addEventListener("click", () => this.flushCoolant());
      const bPr = document.getElementById("btn-green-pr");
      if (bPr) bPr.addEventListener("click", () => this.runGreenPR());
      body.querySelectorAll("[data-buy-ops]").forEach((b) => b.addEventListener("click", () => this.buyOpsTech(b.dataset.buyOps)));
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
      el.style.left = `${x}px`; el.style.top = `${y}px`;
      layer.appendChild(el);
      setTimeout(() => el.remove(), 950);
    },
    spawnSpeechBubble(text, isWorker, tierIdx) {
      const layer = document.getElementById("bubble-layer");
      if (!layer || layer.childElementCount > 3) return;
      let x = window.innerWidth * 0.5, y = window.innerHeight * 0.48;
      if (tierIdx === 0 && this.engine.playerScreen && this.engine.playerScreen.visible) {
        x = this.engine.playerScreen.x; y = this.engine.playerScreen.y - 12;
      } else if (tierIdx > 0 && this.engine.workerScreens[tierIdx] && this.engine.workerScreens[tierIdx].visible) {
        x = this.engine.workerScreens[tierIdx].x; y = this.engine.workerScreens[tierIdx].y - 12;
      }
      x = Math.max(120, Math.min(window.innerWidth - 120, x));
      y = Math.max(110, Math.min(window.innerHeight - 200, y));
      const el = document.createElement("div");
      el.className = "speech-bubble" + (isWorker ? " worker" : "");
      el.textContent = text;
      el.style.left = `${x}px`; el.style.top = `${y}px`;
      layer.appendChild(el);
      setTimeout(() => el.remove(), 3400);
    },
    showToast(msg) {
      const stack = document.getElementById("toast-stack");
      if (!stack) return;
      if (stack.childElementCount > 2) stack.firstElementChild.remove();
      const el = document.createElement("div");
      el.className = "toast"; el.textContent = msg;
      stack.appendChild(el);
      setTimeout(() => el.remove(), 2800);
    },
    showNextJoke(initial) {
      const list = global.I18N.jokes();
      if (!list || !list.length) return;
      this.jokeIdx = initial ? Math.floor(Math.random() * list.length) : (this.jokeIdx + 1) % list.length;
      const el = document.getElementById("ticker-text");
      if (el) el.textContent = list[this.jokeIdx];
    },

    /* ==================== Investor Drone ==================== */
    spawnDrone() {
      if (this.droneActive) return;
      this.droneActive = true; this.droneLife = 28;
      document.getElementById("drone-alert").classList.add("visible");
      global.AudioFX.playDrone();
    },
    openDroneModal() {
      if (!this.droneActive) return;
      this.droneActive = false; this.droneTimer = 42 + Math.random() * 20;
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
      this.addCash((this._pendingDroneCash || 50) * (withAd ? 3 : 1));
      if (withAd) { this.state.tokens += 25; this.state.cultists += 1; }
      global.AudioFX.playMilestone();
      this.engine.triggerVFX(-1, true);
      this.updateHUD();
      this.saveState();
    },

    /* ==================== Main Loop & HUD ==================== */
    tick(ts) {
      const dt = Math.min(0.1, (ts - this.lastFrame) / 1000);
      this.lastFrame = ts;

      // Passive stations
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
      // Passive $AI Token minting
      this.state.tokens += this.getTokenMintRate() * dt;

      // Temporary coolant & PR decay gently back to baseline
      if (this.state.tempBoostOffset > 0) this.state.tempBoostOffset = Math.max(0, this.state.tempBoostOffset - dt * 0.45);
      if (this.state.prBoostOffset > 0) this.state.prBoostOffset = Math.max(0, this.state.prBoostOffset - dt * 0.35);

      // Token market price cycle (~every 2.5s)
      this.tokenAccum += dt;
      if (this.tokenAccum >= 2.5) {
        this.tokenAccum = 0;
        this.tokenPhase += 0.48 + Math.random() * 0.2;
        const hype = Math.sin(this.tokenPhase) * 0.55 + (Math.random() - 0.5) * 0.35;
        this.tokenPrice = Math.max(0.7, Math.min(2.4, 1.35 + hype));
        this.tokenHistory.push(this.tokenPrice);
        if (this.tokenHistory.length > 22) this.tokenHistory.shift();
      }

      // Drone spawn/life
      if (!this.droneActive) {
        this.droneTimer -= dt;
        if (this.droneTimer <= 0) this.spawnDrone();
      } else {
        this.droneLife -= dt;
        if (this.droneLife <= 0) {
          this.droneActive = false; this.droneTimer = 45;
          document.getElementById("drone-alert").classList.remove("visible");
          document.getElementById("drone-hitbox").classList.remove("visible");
        }
      }

      // Funny engineer / eco protest chatter
      this.bubbleAccum += dt;
      if (this.bubbleAccum >= 7.2) {
        this.bubbleAccum = 0;
        const pr = this.getPrRating();
        if (pr < 75 && Math.random() < 0.6) {
          this.spawnSpeechBubble(global.I18N.ecoBubble(), true, 0);
        } else {
          const autoWorkers = [];
          for (let i = 1; i < 9; i++) if (this.state.levels[i] > 0 && this.state.managers[i] > 0) autoWorkers.push(i);
          if (autoWorkers.length > 0 && Math.random() < 0.7) {
            this.spawnSpeechBubble(global.I18N.workerBubble(), true, autoWorkers[Math.floor(Math.random() * autoWorkers.length)]);
          }
        }
      }

      this.jokeTimer += dt;
      if (this.jokeTimer >= 7.0) { this.jokeTimer = 0; this.showNextJoke(false); }

      const temp = this.getCurrentTemp();
      this.engine.updateState({
        levels: this.state.levels,
        managers: this.state.managers,
        overclock: Date.now() < this.overclockEnd,
        prestigeTier: this.state.prestigeCount,
        droneActive: this.droneActive,
        heatLevel: Math.max(0, Math.min(1, (temp - 35) / 60)),
        prLevel: this.getPrRating() / 100
      });
      this.engine.render(ts);

      const hb = document.getElementById("drone-hitbox");
      if (this.droneActive && this.engine.droneScreen.visible) {
        hb.classList.add("visible");
        hb.style.left = `${this.engine.droneScreen.x}px`; hb.style.top = `${this.engine.droneScreen.y}px`;
      } else hb.classList.remove("visible");

      this.uiAccum += dt;
      if (this.uiAccum >= 0.14) {
        this.uiAccum = 0;
        this.updateHUD();
        if (this.activeDrawer) this.renderDrawer();
      }
      this.saveAccum += dt;
      if (this.saveAccum >= 5) { this.saveAccum = 0; this.saveState(); }
    },

    updateHUD() {
      const T = global.I18N, isTr = T.current === "tr";
      document.getElementById("val-cash").textContent = fmtMoney(this.state.cash);
      document.getElementById("val-tokens").textContent = fmtInt(this.state.tokens);
      document.getElementById("val-rate").textContent = `${fmtMoney(this.getAutoRate())}/s`;
      const pct = (this.state.params || 0) * 5 + (this.state.sacrificedTotal || 0) * 25;
      document.getElementById("val-params").textContent = `${fmtInt(this.state.params)} (+${fmtInt(pct)}%)`;
      document.getElementById("vibe-btn-sub").textContent = T.t("vibeBtnSub", { amt: fmtMoney(this.getTapPower()) });

      const temp = Math.round(this.getCurrentTemp());
      const water = this.getWaterUsage();
      const pr = this.getPrRating();
      const ct = document.getElementById("chip-temp");
      ct.textContent = `🌡️ ${temp}°C`;
      ct.className = "ops-chip tabular " + (temp < 60 ? "temp-ok" : (temp <= 82 ? "temp-warn" : "temp-hot"));
      document.getElementById("chip-water").textContent = `💧 ${water.toFixed(1)} L/s`;
      const cp = document.getElementById("chip-pr");
      cp.textContent = `🌱 ${pr}% PR`;
      cp.className = "ops-chip tabular " + (pr >= 95 ? "pr-ok" : (pr >= 70 ? "pr-warn" : "pr-low"));

      const fpsEl = document.getElementById("hud-fps");
      if (fpsEl) fpsEl.textContent = `${this.engine.fps} FPS · ${this.state.quality.toUpperCase()}`;

      const obj = this.getCurrentObjective();
      const pill = document.getElementById("objective-pill");
      pill.classList.toggle("claimable", obj.ready);
      document.getElementById("obj-title").textContent = `${isTr ? obj.labelTr : obj.labelEn} (${fmtInt(Math.min(obj.cur, obj.target))}/${fmtInt(obj.target)})`;
      document.getElementById("obj-bar-fill").style.width = `${Math.min(100, (obj.cur / obj.target) * 100)}%`;
      document.getElementById("obj-reward").textContent = obj.ready ? T.t("objComplete") : `+${fmtMoney(obj.reward)}`;

      const bSt = document.getElementById("badge-stations");
      const buyable = TIERS.filter((_, i) => (i === 0 || this.state.levels[i - 1] > 0) && this.state.cash >= this.getBulkCost(i, this.state.buyMode).cost).length;
      bSt.style.display = buyable > 0 ? "inline-flex" : "none"; bSt.textContent = buyable;

      const bTm = document.getElementById("badge-team");
      const tmAct = (this.state.cash >= this.getRecruitCost() ? 1 : 0) + (this.state.cultists > 0 && TIERS.some((_, i) => this.state.levels[i] > 0 && this.state.managers[i] === 0) ? 1 : 0);
      bTm.style.display = tmAct > 0 ? "inline-flex" : "none"; bTm.textContent = tmAct;

      const bCr = document.getElementById("badge-core");
      const crAct = this.state.cultists > 0 || this.state.tokens >= this.getTokenBurnCost();
      bCr.style.display = crAct ? "inline-flex" : "none"; bCr.textContent = this.state.cultists > 0 ? this.state.cultists : "!";

      const bOp = document.getElementById("badge-ops");
      const opAct = COOLING_TECH.filter((c) => !this.state.opsTech[c.id] && this.state.cash >= c.cost).length
                  + RESEARCH_UPGRADES.filter((u) => !this.state.upgrades[u.id] && this.state.cash >= u.cost).length;
      bOp.style.display = opAct > 0 ? "inline-flex" : "none"; bOp.textContent = opAct;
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
        if (!moved) { if (this.activeDrawer) this.closeDrawer(); this.vibeTap(e.clientX, e.clientY); }
        dragging = false;
      });
      canvas.addEventListener("wheel", (e) => {
        e.preventDefault();
        this.engine.targetDist = Math.max(7.5, Math.min(20, this.engine.targetDist + e.deltaY * 0.01));
      }, { passive: false });
    },

    bindUI() {
      const tapBtn = document.getElementById("btn-vibe-tap");
      const stopHold = () => { tapBtn.classList.remove("pressing"); if (this._holdTimer) { clearInterval(this._holdTimer); this._holdTimer = null; } };
      tapBtn.addEventListener("pointerdown", (e) => {
        e.preventDefault(); tapBtn.classList.add("pressing"); this.vibeTap(); stopHold();
        tapBtn.classList.add("pressing"); this._holdTimer = setInterval(() => this.vibeTap(), 120);
      });
      tapBtn.addEventListener("pointerup", stopHold);
      tapBtn.addEventListener("pointercancel", stopHold);
      tapBtn.addEventListener("pointerleave", stopHold);

      document.querySelectorAll("[data-drawer]").forEach((b) => b.addEventListener("click", () => this.openDrawer(b.dataset.drawer)));
      document.getElementById("ops-mini-bar").addEventListener("click", () => this.openDrawer("ops"));
      document.getElementById("btn-close-drawer").addEventListener("click", () => this.closeDrawer());
      document.querySelectorAll("[data-buymode]").forEach((b) => {
        b.addEventListener("click", () => {
          this.state.buyMode = Number(b.dataset.buymode);
          document.querySelectorAll("[data-buymode]").forEach((x) => x.classList.toggle("active", x === b));
          this.renderDrawer(); this.saveState();
        });
      });

      document.getElementById("objective-pill").addEventListener("click", () => this.claimObjective());
      document.getElementById("news-ticker").addEventListener("click", () => { this.showNextJoke(false); this.jokeTimer = 0; });
      document.getElementById("drone-hitbox").addEventListener("click", () => this.openDroneModal());
      document.getElementById("drone-alert").addEventListener("click", () => this.openDroneModal());
      document.getElementById("btn-close-drone").addEventListener("click", () => document.getElementById("modal-drone").classList.remove("open"));
      document.getElementById("btn-drone-claim").addEventListener("click", () => this.claimDrone(false));
      document.getElementById("btn-drone-ad").addEventListener("click", async () => { if (await global.PortalSDK.showRewardedAd("Drone 3x")) this.claimDrone(true); });

      document.getElementById("btn-tut-dismiss").addEventListener("click", () => {
        this.state.ftueDone = true; this.state.ftueStep = null; this.evaluateFtue(); this.saveState();
      });
      document.getElementById("btn-mute").addEventListener("click", () => {
        this.state.muted = !this.state.muted; global.AudioFX.setMuted(this.state.muted); this.updateMuteIcon(); this.saveState();
      });
      document.getElementById("btn-lang").addEventListener("click", () => document.getElementById("modal-settings").classList.add("open"));
      document.getElementById("btn-settings").addEventListener("click", () => {
        document.getElementById("modal-fps-readout").textContent = `${this.engine.fps} FPS · WebGL2 PBR`;
        document.getElementById("modal-settings").classList.add("open");
      });
      document.getElementById("btn-close-settings").addEventListener("click", () => document.getElementById("modal-settings").classList.remove("open"));
      document.querySelectorAll("[data-quality]").forEach((b) => {
        b.addEventListener("click", () => {
          this.state.quality = b.dataset.quality; this.engine.setQuality(this.state.quality);
          document.querySelectorAll("[data-quality]").forEach((x) => x.classList.toggle("active", x === b)); this.saveState();
        });
      });
      document.getElementById("btn-replay-tut").addEventListener("click", () => {
        this.state.ftueDone = false; this.state.ftueStep = "tap_vibe"; this._lastFtueKey = null;
        document.getElementById("modal-settings").classList.remove("open"); this.evaluateFtue(); this.saveState();
      });
      document.getElementById("btn-reset-save").addEventListener("click", () => {
        if (!confirm(global.I18N.t("gfxResetConfirm"))) return;
        const keepLang = this.state.lang;
        this.state = createDefaultState(); this.state.lang = keepLang; this._lastFtueKey = null;
        this.closeDrawer(); document.getElementById("modal-settings").classList.remove("open");
        this.evaluateFtue(); this.updateHUD(); this.saveState();
      });
    },

    applyTranslations() {
      const T = global.I18N;
      document.documentElement.lang = T.current;
      document.getElementById("btn-lang-label").textContent = T.current.toUpperCase();
      document.getElementById("brand-sub-text").textContent = T.t("cultSub");
      document.getElementById("lbl-cash").textContent = T.t("cashLbl");
      document.getElementById("lbl-tokens").textContent = T.t("tokensLbl");
      document.getElementById("lbl-rate").textContent = T.t("autoOut");
      document.getElementById("lbl-params").textContent = T.t("weightsLbl");
      document.getElementById("vibe-btn-title").textContent = T.t("vibeBtnTitle");
      document.getElementById("dock-lbl-stations").textContent = T.t("dockStations");
      document.getElementById("dock-lbl-team").textContent = T.t("dockTeam");
      document.getElementById("dock-lbl-core").textContent = T.t("dockCore");
      document.getElementById("dock-lbl-ops").textContent = T.t("dockOps");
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
          this.state.lang = b.dataset.setLang; T.setLang(this.state.lang); this._lastFtueKey = null;
          this.applyTranslations(); this.showNextJoke(true); this.renderDrawer(); this.evaluateFtue(); this.updateHUD(); this.saveState();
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
      try { this.state.lastSaved = Date.now(); localStorage.setItem(SAVE_KEY, JSON.stringify(this.state)); } catch (_) {}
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
          if (!this.state.opsTech || typeof this.state.opsTech !== "object") this.state.opsTech = {};
          if (typeof this.state.tokens !== "number") this.state.tokens = 0;
          if (typeof this.state.tokensBurnedCount !== "number") this.state.tokensBurnedCount = 0;
          if (saved.ftueStep && !["tap_vibe","buy_station","recruit_dev","assign_mgr","distill_core"].includes(saved.ftueStep)) {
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
