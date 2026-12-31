/* AI Empire — Pure Map-Driven 3D Data Center Tycoon
 * Everything happens directly on the 3D map via world-space pins & compact contextual popovers.
 */
(function (global) {
  "use strict";

  const SAVE_KEY = "ai_empire_v4_save";
  const AD_2X_MS = 4 * 3600 * 1000;
  const PRESTIGE_DIVISOR = 2e6;

  const TIERS = [
    { id: 0, baseCost: 4,       growth: 1.07, baseRev: 1.2,    cycle: 0.7,   heat: 2.0, water: 0.1, icon: "💻" },
    { id: 1, baseCost: 60,      growth: 1.15, baseRev: 18,     cycle: 3.0,   heat: 7.5, water: 0.9, icon: "🎮" },
    { id: 2, baseCost: 720,     growth: 1.14, baseRev: 140,    cycle: 6.0,   heat: 9.0, water: 2.6, icon: "💧" },
    { id: 3, baseCost: 8640,    growth: 1.13, baseRev: 1100,   cycle: 12.0,  heat: 11,  water: 5.5, icon: "🏢" },
    { id: 4, baseCost: 103680,  growth: 1.12, baseRev: 8800,   cycle: 22.0,  heat: 13,  water: 9.0, icon: "🤖" },
    { id: 5, baseCost: 1.24e6,  growth: 1.11, baseRev: 72000,  cycle: 38.0,  heat: 16,  water: 15,  icon: "🏭" },
    { id: 6, baseCost: 1.49e7,  growth: 1.10, baseRev: 580000, cycle: 65.0,  heat: 20,  water: 24,  icon: "☢️" },
    { id: 7, baseCost: 1.79e8,  growth: 1.09, baseRev: 4.8e6,  cycle: 110.0, heat: 24,  water: 38,  icon: "🛰️" },
    { id: 8, baseCost: 2.15e9,  growth: 1.08, baseRev: 4.0e7,  cycle: 190.0, heat: 28,  water: 55,  icon: "⚛️" },
    { id: 9, baseCost: 2.58e10, growth: 1.07, baseRev: 3.6e8,  cycle: 320.0, heat: 32,  water: 80,  icon: "🌞" }
  ];

  const SPEED_MS = [25, 50, 100, 200];
  const COOLING_TECH = [
    { id: "cool0", cost: 120,    cool: 14, waterSave: 0,    prBonus: 0,  name: "Open Case + Fan",   nameTr: "Kasa Kapağı + Vantilatör" },
    { id: "eco0",  cost: 480,    cool: 0,  waterSave: 0.30, prBonus: 18, name: "Rainwater Loop",    nameTr: "Yağmur Suyu Geri Kazanım" },
    { id: "cool1", cost: 2400,   cool: 26, waterSave: 0.25, prBonus: 10, name: "Liquid Loop",       nameTr: "Sıvı Soğutma Döngüsü" },
    { id: "eco1",  cost: 9500,   cool: 8,  waterSave: 0.25, prBonus: 25, name: "Solar Roof Farm",   nameTr: "Güneş Paneli Tarlası" },
    { id: "cool2", cost: 35000,  cool: 42, waterSave: 0.40, prBonus: 20, name: "District Heating",  nameTr: "Mahalleye Bedava Isıtma" }
  ];

  const OBJECTIVES = [
    { kind: "taps", target: 3, reward: 20, labelTr: "Laptopa 3 kez tıkla", labelEn: "Tap Laptop 3 times" },
    { kind: "tier", tier: 0, target: 5, reward: 55, labelTr: "Garaj Laptopu Lv.5", labelEn: "Garage Laptop Lv.5" },
    { kind: "tier", tier: 1, target: 1, reward: 120, labelTr: "Haritada GPU Rig aç", labelEn: "Build GPU Rig on map" },
    { kind: "mgr", tier: 0, target: 1, reward: 220, labelTr: "Laptopa mühendis ata", labelEn: "Assign Dev to Laptop" },
    { kind: "distill", target: 1, reward: 500, labelTr: "Çekirdek'te 1 dev damıt", labelEn: "Distill 1 Dev in Core" },
    { kind: "cool", target: 1, reward: 1200, labelTr: "Soğutma kulesini geliştir", labelEn: "Upgrade Cooling Tower" },
    { kind: "tier", tier: 2, target: 1, reward: 2500, labelTr: "Sıvı Soğutma istasyonu aç", labelEn: "Build Liquid Rack" }
  ];

  const SUFFIXES = ["", "K", "M", "B", "T", "Qa", "Qi"];
  function fmtMoney(n) {
    if (!Number.isFinite(n) || n < 0) return "$0";
    if (n < 1000) return "$" + (n < 10 && n % 1 !== 0 ? n.toFixed(1) : Math.floor(n));
    const e = Math.floor(Math.log10(n) / 3);
    if (e < SUFFIXES.length) {
      const v = n / Math.pow(10, e * 3);
      return "$" + (v >= 100 ? v.toFixed(0) : v >= 10 ? v.toFixed(1) : v.toFixed(2)) + SUFFIXES[e];
    }
    return "$" + n.toExponential(1).replace("+", "");
  }
  function fmtInt(n) {
    if (!Number.isFinite(n) || n < 0) return "0";
    return n < 1000 ? String(Math.floor(n)) : fmtMoney(n).slice(1);
  }

  function createDefaultState() {
    return {
      cash: 4, tokens: 0, tokensBurnedCount: 0,
      runEarned: 4, lifetimeEarned: 4,
      levels: [1, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      managers: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      progress: new Array(10).fill(0),
      cultists: 0, cultistsRecruited: 0, sacrificedTotal: 0, params: 0,
      opsTech: {}, tempBoostOffset: 0, prBoostOffset: 0,
      prestigeCount: 0, tapsTotal: 0, cyclesTotal: 0, dronesCaught: 0,
      missionIdx: 0, ad2xEnd: 0, quality: "high", muted: false,
      lang: global.I18N.detectDefault(), lastSaved: Date.now()
    };
  }

  const Game = {
    state: createDefaultState(),
    selectedNode: null, // null | { kind: 'pad', i } | { kind: 'core' } | { kind: 'cool' }
    lastFrame: performance.now(),
    uiAccum: 0, saveAccum: 0, bubbleAccum: 0, tokenAccum: 0,
    jokeTimer: 0, jokeIdx: 0,
    droneActive: false, droneTimer: 32, droneLife: 28,
    tokenPrice: 1.15, tokenPhase: 0,
    tokenHistory: Array.from({ length: 20 }, (_, i) => 1.1 + Math.sin(i * 0.45) * 0.2),
    _lastTapBubbleTs: 0,
    _pinEls: {},

    init() {
      this.loadState();
      global.I18N.setLang(this.state.lang);
      global.AudioFX.setMuted(this.state.muted);

      const canvas = document.getElementById("gl-canvas");
      this.engine = new global.Engine3D(canvas);
      this.engine.setQuality(this.state.quality || "high");

      this.buildMapPins();
      this.bindCanvas(canvas);
      this.bindUI();
      this.applyLang();
      this.showNextJoke(true);
      this.updateHUD();

      const loop = (ts) => { this.tick(ts); requestAnimationFrame(loop); };
      requestAnimationFrame(loop);
    },

    /* ==================== Economy & Ops ==================== */
    getCurrentTemp() {
      let h = 36;
      for (let i = 0; i < TIERS.length; i++) {
        if (this.state.levels[i] > 0) h += TIERS[i].heat * (0.7 + Math.log10(this.state.levels[i] + 1) * 0.5);
      }
      let red = this.state.tempBoostOffset || 0;
      for (const ct of COOLING_TECH) if (this.state.opsTech[ct.id]) red += ct.cool;
      return Math.max(30, Math.min(99, h - red));
    },
    getWaterUsage() {
      let w = 0.1;
      for (let i = 0; i < TIERS.length; i++) {
        if (this.state.levels[i] > 0) w += TIERS[i].water * (0.65 + Math.log10(this.state.levels[i] + 1) * 0.45);
      }
      let save = 0;
      for (const ct of COOLING_TECH) if (this.state.opsTech[ct.id]) save += ct.waterSave;
      return Math.max(0.05, w * Math.max(0.18, 1 - save));
    },
    getPrRating() {
      const w = this.getWaterUsage(), temp = this.getCurrentTemp();
      let bonus = this.state.prBoostOffset || 0;
      for (const ct of COOLING_TECH) if (this.state.opsTech[ct.id]) bonus += ct.prBonus;
      const pr = 100 - Math.min(55, w * 1.15) - (temp > 70 ? (temp - 70) * 0.85 : 0) + bonus;
      return Math.max(35, Math.min(125, Math.round(pr)));
    },
    getOpsMult() {
      const temp = this.getCurrentTemp(), pr = this.getPrRating();
      const tm = temp < 60 ? 1.2 : (temp <= 82 ? 1.0 : 0.8);
      const pm = pr >= 95 ? 1.2 : (pr >= 70 ? 1.0 : 0.85);
      return tm * pm;
    },
    getGlobalMult() {
      let m = (1 + (this.state.sacrificedTotal || 0) * 0.25) * (1 + (this.state.params || 0) * 0.05) * this.getOpsMult();
      if (Date.now() < this.state.ad2xEnd) m *= 2;
      return m;
    },
    getTierCycle(i) {
      const lv = this.state.levels[i];
      let spd = 1 + (this.state.cultists || 0) * 0.08;
      for (const ms of SPEED_MS) if (lv >= ms) spd *= 2;
      return Math.max(0.12, TIERS[i].cycle / spd);
    },
    getTierPayout(i) {
      const lv = this.state.levels[i];
      return lv <= 0 ? 0 : TIERS[i].baseRev * lv * this.getGlobalMult();
    },
    getTapPower() { return Math.max(1.2, this.getTierPayout(0) * 1.25); },
    getAutoRate() {
      let t = 0;
      for (let i = 0; i < TIERS.length; i++) {
        if (this.state.levels[i] > 0 && this.state.managers[i] > 0) t += this.getTierPayout(i) / this.getTierCycle(i);
      }
      return t;
    },
    getTokenMintRate() {
      let r = 0;
      for (let i = 0; i < TIERS.length; i++) {
        if (this.state.levels[i] > 0 && this.state.managers[i] > 0) r += (0.25 + i * 0.45) * (1 + Math.log10(this.state.levels[i] + 1));
      }
      return r;
    },
    getTokenUnitCash() { return Math.max(1.5, this.getAutoRate() * 0.14 + this.getTapPower() * 0.35) * this.tokenPrice; },
    getTokenBurnCost() { return Math.round(60 * Math.pow(1.45, this.state.tokensBurnedCount || 0)); },
    getUpgradeCost(i) { return TIERS[i].baseCost * Math.pow(TIERS[i].growth, this.state.levels[i]); },
    getRecruitCost() { return Math.round(18 * Math.pow(1.44, this.state.cultistsRecruited || 0)); },
    getPendingGrandCores() { return Math.max(0, Math.floor(Math.sqrt(this.state.lifetimeEarned / PRESTIGE_DIVISOR))); },

    /* ==================== Actions ==================== */
    addCash(amt) { this.state.cash += amt; this.state.runEarned += amt; this.state.lifetimeEarned += amt; },

    tapStation(i, x, y) {
      const hint = document.getElementById("micro-hint");
      if (hint) hint.classList.add("hide");
      const crit = Math.random() < 0.08;
      const amt = (i === 0 ? this.getTapPower() : Math.max(this.getTapPower(), this.getTierPayout(i) * 0.45)) * (crit ? 3 : 1);
      this.addCash(amt);
      this.state.tokens += crit ? 2.2 : 0.45;
      this.state.tapsTotal += 1;
      this.state.cyclesTotal += 1;
      global.AudioFX.playTap();
      if (i === 0) this.engine.triggerPlayerWork();
      else this.engine.triggerVFX(i, false);

      const s = i === 0 ? this.engine.playerScreen : this.engine.padScreens[i];
      const px = x ?? (s && s.visible ? s.x : window.innerWidth * 0.5);
      const py = y ?? (s && s.visible ? s.y - 12 : window.innerHeight * 0.55);
      this.spawnFloatPop(px, py, `+${fmtMoney(amt)}`, crit);

      const now = Date.now();
      if (this.state.tapsTotal === 1 || (now - this._lastTapBubbleTs > 3400 && Math.random() < 0.45)) {
        this._lastTapBubbleTs = now;
        this.spawnSpeechBubble(i === 0 ? global.I18N.playerBubble() : global.I18N.workerBubble(), i !== 0, i);
      }
      this.updateHUD();
    },

    buildOrUpgrade(i) {
      const cost = this.getUpgradeCost(i);
      if (this.state.cash < cost) return false;
      this.state.cash -= cost;
      const wasZero = this.state.levels[i] === 0;
      this.state.levels[i] += 1;
      global.AudioFX.playBuy();
      this.engine.triggerVFX(i, wasZero);
      if (wasZero) {
        this.showToast(`${TIERS[i].icon} ${global.I18N.tierName(i)}!`);
        global.PortalSDK.happytime();
      }
      this.renderPopover();
      this.updateHUD();
      this.saveState();
      return true;
    },

    hireOrAssign(i) {
      if (this.state.levels[i] <= 0 || this.state.managers[i] > 0) return;
      if (this.state.cultists < 1) {
        const cost = this.getRecruitCost();
        if (this.state.cash < cost) return;
        this.state.cash -= cost;
        this.state.cultistsRecruited += 1;
      } else {
        this.state.cultists -= 1;
      }
      this.state.managers[i] = 1;
      global.AudioFX.playMilestone();
      this.engine.triggerVFX(i, true);
      this.spawnSpeechBubble(global.I18N.workerBubble(), true, i);
      this.renderPopover();
      this.updateHUD();
      this.saveState();
    },

    hireSpareDev() {
      const cost = this.getRecruitCost();
      if (this.state.cash < cost) return;
      this.state.cash -= cost;
      this.state.cultists += 1;
      this.state.cultistsRecruited += 1;
      global.AudioFX.playBuy();
      this.engine.triggerVFX(0, true);
      this.renderPopover();
      this.updateHUD();
      this.saveState();
    },

    distillDev() {
      if (this.state.cultists < 1) return;
      this.state.cultists -= 1;
      this.state.sacrificedTotal += 1;
      this.state.params += 1;
      global.AudioFX.playPrestige();
      this.engine.triggerSacrifice();
      this.showToast(`⚡ +1 🔮 · ×${(1 + this.state.sacrificedTotal * 0.25).toFixed(2)}`);
      this.renderPopover();
      this.updateHUD();
      this.saveState();
    },

    sellTokens() {
      const q = Math.floor(this.state.tokens);
      if (q < 1) return;
      const g = q * this.getTokenUnitCash();
      this.state.tokens -= q;
      this.addCash(g);
      global.AudioFX.playBuy();
      this.showToast(`🪙 ${fmtInt(q)} $AI → +${fmtMoney(g)}`);
      this.renderPopover();
      this.updateHUD();
      this.saveState();
    },

    burnTokens() {
      const c = this.getTokenBurnCost();
      if (this.state.tokens < c) return;
      this.state.tokens -= c;
      this.state.tokensBurnedCount = (this.state.tokensBurnedCount || 0) + 1;
      this.state.params += 1;
      global.AudioFX.playPrestige();
      this.engine.triggerSacrifice();
      this.showToast(`🔥 -${c} $AI → +1 🔮`);
      this.renderPopover();
      this.updateHUD();
      this.saveState();
    },

    flushCool() {
      this.state.tempBoostOffset = Math.min(28, (this.state.tempBoostOffset || 0) + 18);
      global.AudioFX.playTap();
      this.engine.triggerVFX(-1, false);
      this.showToast("❄️ -18°C!");
      this.renderPopover();
      this.updateHUD();
    },
    boostPr() {
      this.state.prBoostOffset = Math.min(35, (this.state.prBoostOffset || 0) + 20);
      global.AudioFX.playMilestone();
      this.spawnSpeechBubble(global.I18N.ecoBubble(), true, 0);
      this.renderPopover();
      this.updateHUD();
    },
    buyOpsTech(id) {
      const ct = COOLING_TECH.find((x) => x.id === id);
      if (!ct || this.state.opsTech[id] || this.state.cash < ct.cost) return;
      this.state.cash -= ct.cost;
      this.state.opsTech[id] = true;
      global.AudioFX.playBuy();
      this.engine.triggerVFX(-1, true);
      this.renderPopover();
      this.updateHUD();
      this.saveState();
    },
    shipModel() {
      const g = this.getPendingGrandCores();
      if (g < 1) return;
      this.state.params += g; this.state.prestigeCount += 1;
      this.state.cash = 4; this.state.runEarned = 4;
      this.state.levels = [1,0,0,0,0,0,0,0,0,0];
      this.state.managers = new Array(10).fill(0);
      this.state.progress = new Array(10).fill(0);
      global.AudioFX.playPrestige();
      this.engine.triggerSacrifice();
      this.showToast(`🚀 v${this.state.prestigeCount + 1}.0 (+${g} 🔮)`);
      this.closePopover();
      this.updateHUD();
      this.saveState();
    },

    /* ==================== World-Space Map Pins ==================== */
    buildMapPins() {
      const layer = document.getElementById("map-pins");
      layer.innerHTML = "";
      this._pinEls = {};
      for (let i = 0; i < 9; i++) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "map-pin";
        b.addEventListener("click", (e) => {
          e.stopPropagation();
          if (this.state.levels[i] === 0) {
            if (this.state.cash >= this.getUpgradeCost(i)) this.buildOrUpgrade(i);
            else this.openPopover({ kind: "pad", i });
          } else {
            this.tapStation(i, e.clientX, e.clientY);
            this.openPopover({ kind: "pad", i });
          }
        });
        layer.appendChild(b);
        this._pinEls[`p${i}`] = b;
      }

      const coreBtn = document.createElement("button");
      coreBtn.type = "button";
      coreBtn.className = "map-pin core-pin";
      coreBtn.addEventListener("click", (e) => { e.stopPropagation(); this.openPopover({ kind: "core" }); });
      layer.appendChild(coreBtn);
      this._pinEls.core = coreBtn;

      const coolBtn = document.createElement("button");
      coolBtn.type = "button";
      coolBtn.className = "map-pin cool-pin";
      coolBtn.addEventListener("click", (e) => { e.stopPropagation(); this.openPopover({ kind: "cool" }); });
      layer.appendChild(coolBtn);
      this._pinEls.cool = coolBtn;
    },

    updateMapPins() {
      const T = global.I18N;
      for (let i = 0; i < 9; i++) {
        const el = this._pinEls[`p${i}`];
        const scr = this.engine.padScreens[i];
        const lv = this.state.levels[i];
        const prevOpen = i === 0 || this.state.levels[i - 1] > 0;
        if (!scr || !scr.visible || (!prevOpen && lv === 0)) { el.style.display = "none"; continue; }
        el.style.display = "inline-flex";
        el.style.left = `${scr.x}px`;
        el.style.top = `${scr.y}px`;
        const cost = this.getUpgradeCost(i);
        const canBuy = this.state.cash >= cost;

        if (lv === 0) {
          el.className = "map-pin locked" + (canBuy ? " affordable" : "");
          el.innerHTML = `${TIERS[i].icon} +${fmtMoney(cost)}`;
        } else if (i === 0) {
          const auto = this.state.managers[0] > 0;
          el.className = "map-pin garage" + (canBuy ? " can-upg" : "");
          el.innerHTML = `<span class="pin-dot ${auto ? "" : "manual"}"></span> 💻 <span class="pin-lv tabular">Lv.${lv}</span>${canBuy ? `<span class="pin-badge">▲</span>` : ""}`;
        } else {
          const auto = this.state.managers[i] > 0;
          el.className = "map-pin active-node" + (canBuy ? " can-upg" : "");
          el.innerHTML = `<span class="pin-dot ${auto ? "" : "manual"}"></span> ${TIERS[i].icon} <span class="pin-lv tabular">Lv.${lv}</span>${canBuy ? `<span class="pin-badge">▲</span>` : ""}`;
        }
      }

      const cs = this.engine.coreScreen;
      const coreEl = this._pinEls.core;
      if (cs && cs.visible) {
        coreEl.style.display = "inline-flex";
        coreEl.style.left = `${cs.x}px`;
        coreEl.style.top = `${cs.y}px`;
        const ready = this.state.cultists > 0 || this.state.tokens >= this.getTokenBurnCost();
        coreEl.innerHTML = `🔮 AI Core${ready ? ` <span class="pin-badge">●</span>` : ""}`;
      } else coreEl.style.display = "none";

      const ks = this.engine.coolingScreen;
      const coolEl = this._pinEls.cool;
      if (ks && ks.visible) {
        const temp = Math.round(this.getCurrentTemp());
        coolEl.style.display = "inline-flex";
        coolEl.style.left = `${ks.x}px`;
        coolEl.style.top = `${ks.y}px`;
        coolEl.className = "map-pin cool-pin" + (temp > 80 ? " hot" : "");
        coolEl.innerHTML = `🌡️ ${temp}°C · ${this.getPrRating()}%`;
      } else coolEl.style.display = "none";
    },

    /* ==================== Compact Contextual Popover ==================== */
    openPopover(node) {
      this.selectedNode = node;
      document.getElementById("map-popover").classList.add("open");
      this.renderPopover();
    },
    closePopover() {
      this.selectedNode = null;
      document.getElementById("map-popover").classList.remove("open");
    },

    buildSparklineSVG() {
      const pts = this.tokenHistory, min = 0.65, max = 2.45, w = 260, h = 40;
      const poly = pts.map((v, i) => `${((i / (pts.length - 1)) * w).toFixed(1)},${(h - ((v - min) / (max - min)) * (h - 6) - 3).toFixed(1)}`).join(" ");
      const col = pts[pts.length - 1] >= pts[pts.length - 2] ? "#2ee59d" : "#fb7185";
      return `<svg class="sparkline-svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><polyline fill="none" stroke="${col}" stroke-width="2.5" points="${poly}"/></svg>`;
    },

    renderPopover() {
      const n = this.selectedNode;
      if (!n) return;
      const T = global.I18N, isTr = T.current === "tr";
      const titleEl = document.getElementById("pop-title");
      const body = document.getElementById("pop-body");

      if (n.kind === "pad") {
        const i = n.i, lv = this.state.levels[i], auto = this.state.managers[i] > 0;
        const cost = this.getUpgradeCost(i), canBuy = this.state.cash >= cost;
        const mgrCost = this.state.cultists >= 1 ? 0 : this.getRecruitCost();
        const canMgr = lv > 0 && !auto && (this.state.cultists >= 1 || this.state.cash >= mgrCost);
        titleEl.textContent = `${TIERS[i].icon} ${T.tierName(i)}`;
        body.innerHTML = `
          <div class="pop-stat"><span>${isTr ? "Seviye" : "Level"}</span><strong>Lv.${lv} (${auto ? "AUTO" : "TAP"})</strong></div>
          <div class="pop-stat"><span>${isTr ? "Gelir" : "Output"}</span><strong class="tabular">${fmtMoney(this.getTierPayout(i) / this.getTierCycle(i))}/s</strong></div>
          <button class="btn ${canBuy ? "btn-primary" : ""} tabular" id="pop-upg" type="button" ${canBuy ? "" : "disabled"}>
            ${lv === 0 ? (isTr ? "İNŞA ET" : "BUILD") : (isTr ? "YÜKSELT +1" : "UPGRADE +1")} · ${fmtMoney(cost)}
          </button>
          ${lv > 0 && !auto ? `<button class="btn ${canMgr ? "btn-ad" : ""} tabular" id="pop-mgr" type="button" ${canMgr ? "" : "disabled"}>
            🧑‍💻 ${isTr ? "MÜHENDİS ATA" : "ASSIGN DEV"} ${mgrCost === 0 ? (isTr ? "(Boşta 1)" : "(1 Free)") : `· ${fmtMoney(mgrCost)}`}
          </button>` : ""}
          ${lv > 0 ? `<button class="btn" id="pop-tap" type="button">💻 ${isTr ? "ÇALIŞTIR" : "RUN"} (+${fmtMoney(i === 0 ? this.getTapPower() : this.getTierPayout(i) * 0.45)})</button>` : ""}`;

        const bu = document.getElementById("pop-upg"); if (bu) bu.onclick = () => this.buildOrUpgrade(i);
        const bm = document.getElementById("pop-mgr"); if (bm) bm.onclick = () => this.hireOrAssign(i);
        const bt = document.getElementById("pop-tap"); if (bt) bt.onclick = () => this.tapStation(i);
      } else if (n.kind === "core") {
        const tok = Math.floor(this.state.tokens), sellVal = tok * this.getTokenUnitCash(), burn = this.getTokenBurnCost();
        const recCost = this.getRecruitCost(), grand = this.getPendingGrandCores();
        titleEl.textContent = isTr ? "🔮 Nöral Çekirdek & $AI" : "🔮 Neural Core & $AI";
        body.innerHTML = `
          <div class="pop-stat"><span>$AI Piyasa</span><strong class="tabular">${this.tokenPrice.toFixed(2)}× · ${fmtInt(tok)} $AI</strong></div>
          ${this.buildSparklineSVG()}
          <div style="display:flex;gap:6px;">
            <button class="btn ${tok >= 1 ? "btn-ad" : ""} tabular" id="pop-sell" type="button" style="flex:1;" ${tok >= 1 ? "" : "disabled"}>${isTr ? "SAT" : "SELL"} ${fmtMoney(sellVal)}</button>
            <button class="btn ${this.state.tokens >= burn ? "btn-gold" : ""} tabular" id="pop-burn" type="button" style="flex:1;" ${this.state.tokens >= burn ? "" : "disabled"}>🔥 ${burn} → 🔮</button>
          </div>
          <div style="display:flex;gap:6px;">
            <button class="btn ${this.state.cash >= recCost ? "btn-primary" : ""} tabular" id="pop-hire" type="button" style="flex:1;" ${this.state.cash >= recCost ? "" : "disabled"}>+1 🧑‍💻 ${fmtMoney(recCost)}</button>
            <button class="btn ${this.state.cultists >= 1 ? "btn-gold" : ""} tabular" id="pop-distill" type="button" style="flex:1;" ${this.state.cultists >= 1 ? "" : "disabled"}>⚡ ${isTr ? "DAMIT" : "DISTILL"} (${this.state.cultists})</button>
          </div>
          ${grand >= 1 ? `<button class="btn btn-gold" id="pop-ship" type="button">🚀 v${this.state.prestigeCount + 2}.0 (+${grand} 🔮)</button>` : ""}`;

        const bs = document.getElementById("pop-sell"); if (bs) bs.onclick = () => this.sellTokens();
        const bb = document.getElementById("pop-burn"); if (bb) bb.onclick = () => this.burnTokens();
        const bh = document.getElementById("pop-hire"); if (bh) bh.onclick = () => this.hireSpareDev();
        const bd = document.getElementById("pop-distill"); if (bd) bd.onclick = () => this.distillDev();
        const bp = document.getElementById("pop-ship"); if (bp) bp.onclick = () => this.shipModel();
      } else if (n.kind === "cool") {
        const temp = Math.round(this.getCurrentTemp()), pr = this.getPrRating(), w = this.getWaterUsage();
        titleEl.textContent = isTr ? "🌡️ Soğutma & Çevre PR" : "🌡️ Cooling & Eco PR";
        let html = `
          <div class="pop-stat"><span>${isTr ? "Sıcaklık / Su" : "Temp / Water"}</span><strong class="tabular">${temp}°C · ${w.toFixed(1)} L/s</strong></div>
          <div class="pop-stat"><span>${isTr ? "Halk PR / Verim" : "Eco PR / Mult"}</span><strong class="tabular">${pr}% · ×${this.getOpsMult().toFixed(2)}</strong></div>
          <div style="display:flex;gap:6px;">
            <button class="btn btn-primary" id="pop-cool" type="button" style="flex:1;">❄️ -18°C</button>
            <button class="btn btn-ad" id="pop-pr" type="button" style="flex:1;">🌱 +20% PR</button>
          </div>`;
        COOLING_TECH.forEach((ct) => {
          if (this.state.opsTech[ct.id]) return;
          const ok = this.state.cash >= ct.cost;
          html += `<button class="btn ${ok ? "btn-primary" : ""} tabular" data-ops="${ct.id}" type="button" ${ok ? "" : "disabled"}>${isTr ? ct.nameTr : ct.name} · ${fmtMoney(ct.cost)}</button>`;
        });
        body.innerHTML = html;
        document.getElementById("pop-cool").onclick = () => this.flushCool();
        document.getElementById("pop-pr").onclick = () => this.boostPr();
        body.querySelectorAll("[data-ops]").forEach((b) => b.onclick = () => this.buyOpsTech(b.dataset.ops));
      }
    },

    /* ==================== Objectives & Drone ==================== */
    getCurrentObjective() {
      const idx = Math.min(this.state.missionIdx || 0, OBJECTIVES.length - 1);
      const o = OBJECTIVES[idx];
      let cur = 0;
      if (o.kind === "taps") cur = this.state.tapsTotal;
      else if (o.kind === "tier") cur = this.state.levels[o.tier] || 0;
      else if (o.kind === "mgr") cur = this.state.managers[o.tier] || 0;
      else if (o.kind === "distill") cur = this.state.sacrificedTotal || 0;
      else if (o.kind === "cool") cur = Object.keys(this.state.opsTech || {}).length;
      return { ...o, cur, ready: cur >= o.target };
    },
    claimObjective() {
      const o = this.getCurrentObjective();
      if (!o.ready) {
        if (o.kind === "tier" || o.kind === "mgr") this.openPopover({ kind: "pad", i: o.tier ?? 0 });
        else if (o.kind === "distill") this.openPopover({ kind: "core" });
        else if (o.kind === "cool") this.openPopover({ kind: "cool" });
        return;
      }
      this.addCash(o.reward);
      this.state.missionIdx = (this.state.missionIdx || 0) + 1;
      global.AudioFX.playMission();
      this.showToast(`🎯 +${fmtMoney(o.reward)}!`);
      this.updateHUD();
      this.saveState();
    },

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
      document.getElementById("modal-drone").classList.add("open");
    },
    claimDrone(withAd) {
      document.getElementById("modal-drone").classList.remove("open");
      this.addCash((this._pendingDroneCash || 50) * (withAd ? 3 : 1));
      if (withAd) { this.state.tokens += 25; this.state.cultists += 1; }
      global.AudioFX.playMilestone();
      this.engine.triggerVFX(-1, true);
      this.updateHUD(); this.saveState();
    },

    /* ==================== VFX & Speech Bubbles ==================== */
    spawnFloatPop(x, y, text, crit) {
      const layer = document.getElementById("vfx-layer");
      if (!layer || layer.childElementCount > 18) return;
      const el = document.createElement("div");
      el.className = "float-pop tabular" + (crit ? " crit" : "");
      el.textContent = text; el.style.left = `${x}px`; el.style.top = `${y}px`;
      layer.appendChild(el);
      setTimeout(() => el.remove(), 900);
    },
    spawnSpeechBubble(text, isWorker, tierIdx) {
      const layer = document.getElementById("bubble-layer");
      if (!layer || layer.childElementCount > 3) return;
      const s = tierIdx === 0 ? this.engine.playerScreen : this.engine.workerScreens[tierIdx];
      let x = s && s.visible ? s.x : window.innerWidth * 0.5;
      let y = s && s.visible ? s.y - 34 : window.innerHeight * 0.45;
      x = Math.max(115, Math.min(window.innerWidth - 115, x));
      y = Math.max(100, Math.min(window.innerHeight - 160, y));
      const el = document.createElement("div");
      el.className = "speech-bubble" + (isWorker ? " worker" : "");
      el.textContent = text; el.style.left = `${x}px`; el.style.top = `${y}px`;
      layer.appendChild(el);
      setTimeout(() => el.remove(), 3200);
    },
    showToast(msg) {
      const stack = document.getElementById("toast-stack");
      if (!stack) return;
      if (stack.childElementCount > 2) stack.firstElementChild.remove();
      const el = document.createElement("div"); el.className = "toast"; el.textContent = msg;
      stack.appendChild(el);
      setTimeout(() => el.remove(), 2600);
    },
    showNextJoke(initial) {
      const list = global.I18N.jokes();
      if (!list || !list.length) return;
      this.jokeIdx = initial ? Math.floor(Math.random() * list.length) : (this.jokeIdx + 1) % list.length;
      document.getElementById("ticker-text").textContent = list[this.jokeIdx];
    },

    /* ==================== Loop ==================== */
    tick(ts) {
      const dt = Math.min(0.1, (ts - this.lastFrame) / 1000);
      this.lastFrame = ts;

      for (let i = 0; i < TIERS.length; i++) {
        if (this.state.levels[i] > 0 && this.state.managers[i] > 0) {
          this.state.progress[i] += dt;
          const cyc = this.getTierCycle(i);
          if (this.state.progress[i] >= cyc) {
            const c = Math.floor(this.state.progress[i] / cyc);
            this.state.progress[i] -= c * cyc;
            this.addCash(this.getTierPayout(i) * c);
            this.state.cyclesTotal += c;
          }
        }
      }
      this.state.tokens += this.getTokenMintRate() * dt;
      if (this.state.tempBoostOffset > 0) this.state.tempBoostOffset = Math.max(0, this.state.tempBoostOffset - dt * 0.45);
      if (this.state.prBoostOffset > 0) this.state.prBoostOffset = Math.max(0, this.state.prBoostOffset - dt * 0.35);

      this.tokenAccum += dt;
      if (this.tokenAccum >= 2.5) {
        this.tokenAccum = 0; this.tokenPhase += 0.5;
        this.tokenPrice = Math.max(0.7, Math.min(2.4, 1.35 + Math.sin(this.tokenPhase) * 0.55 + (Math.random() - 0.5) * 0.3));
        this.tokenHistory.push(this.tokenPrice);
        if (this.tokenHistory.length > 20) this.tokenHistory.shift();
      }

      if (!this.droneActive) { this.droneTimer -= dt; if (this.droneTimer <= 0) this.spawnDrone(); }
      else { this.droneLife -= dt; if (this.droneLife <= 0) { this.droneActive = false; this.droneTimer = 45; document.getElementById("drone-alert").classList.remove("visible"); } }

      this.bubbleAccum += dt;
      if (this.bubbleAccum >= 7.5) {
        this.bubbleAccum = 0;
        if (this.getPrRating() < 75 && Math.random() < 0.6) this.spawnSpeechBubble(global.I18N.ecoBubble(), true, 0);
        else {
          const w = []; for (let i = 1; i < 9; i++) if (this.state.levels[i] > 0 && this.state.managers[i] > 0) w.push(i);
          if (w.length > 0 && Math.random() < 0.7) this.spawnSpeechBubble(global.I18N.workerBubble(), true, w[Math.floor(Math.random() * w.length)]);
        }
      }

      this.jokeTimer += dt;
      if (this.jokeTimer >= 7.0) { this.jokeTimer = 0; this.showNextJoke(false); }

      this.engine.updateState({
        levels: this.state.levels, managers: this.state.managers,
        overclock: false, prestigeTier: this.state.prestigeCount,
        droneActive: this.droneActive,
        heatLevel: Math.max(0, Math.min(1, (this.getCurrentTemp() - 35) / 60)),
        prLevel: this.getPrRating() / 100
      });
      this.engine.render(ts);
      this.updateMapPins();

      const hb = document.getElementById("drone-hitbox");
      if (this.droneActive && this.engine.droneScreen.visible) {
        hb.classList.add("visible");
        hb.style.left = `${this.engine.droneScreen.x}px`; hb.style.top = `${this.engine.droneScreen.y}px`;
      } else hb.classList.remove("visible");

      this.uiAccum += dt;
      if (this.uiAccum >= 0.16) {
        this.uiAccum = 0;
        this.updateHUD();
        if (this.selectedNode) this.renderPopover();
      }
      this.saveAccum += dt;
      if (this.saveAccum >= 5) { this.saveAccum = 0; this.saveState(); }
    },

    updateHUD() {
      const isTr = global.I18N.current === "tr";
      document.getElementById("pill-cash").textContent = fmtMoney(this.state.cash);
      document.getElementById("pill-tokens").textContent = `🪙 ${fmtInt(this.state.tokens)}`;
      document.getElementById("pill-devs").textContent = `🧑‍💻 ${fmtInt(this.state.cultists)}`;
      document.getElementById("pill-weights").textContent = `🔮 ${fmtInt(this.state.params)}`;
      document.getElementById("pill-rate").textContent = `${fmtMoney(this.getAutoRate())}/s`;

      const o = this.getCurrentObjective();
      const pill = document.getElementById("objective-pill");
      pill.classList.toggle("claimable", o.ready);
      document.getElementById("obj-title").textContent = `${isTr ? o.labelTr : o.labelEn} (${Math.min(o.cur, o.target)}/${o.target})`;
      document.getElementById("obj-reward").textContent = o.ready ? "TOPLA!" : `+${fmtMoney(o.reward)}`;
    },

    /* ==================== Bindings ==================== */
    bindCanvas(canvas) {
      let down = false, moved = false, sx = 0, sy = 0;
      canvas.addEventListener("pointerdown", (e) => { down = true; moved = false; sx = e.clientX; sy = e.clientY; canvas.setPointerCapture(e.pointerId); });
      canvas.addEventListener("pointermove", (e) => {
        if (!down) return;
        const dx = e.clientX - sx, dy = e.clientY - sy;
        if (Math.hypot(dx, dy) > 6) moved = true;
        this.engine.targetYaw -= dx * 0.007;
        this.engine.pitch = Math.max(0.28, Math.min(1.08, this.engine.pitch + dy * 0.005));
        sx = e.clientX; sy = e.clientY;
      });
      canvas.addEventListener("pointerup", (e) => {
        if (!moved) {
          if (this.selectedNode) this.closePopover();
          else this.tapStation(0, e.clientX, e.clientY);
        }
        down = false;
      });
      canvas.addEventListener("wheel", (e) => {
        e.preventDefault();
        this.engine.targetDist = Math.max(8.5, Math.min(22, this.engine.targetDist + e.deltaY * 0.01));
      }, { passive: false });
    },

    bindUI() {
      document.getElementById("pop-close").onclick = () => this.closePopover();
      document.getElementById("objective-pill").onclick = () => this.claimObjective();
      document.getElementById("news-ticker").onclick = () => { this.showNextJoke(false); this.jokeTimer = 0; };
      document.getElementById("drone-hitbox").onclick = () => this.openDroneModal();
      document.getElementById("drone-alert").onclick = () => this.openDroneModal();
      document.getElementById("btn-close-drone").onclick = () => document.getElementById("modal-drone").classList.remove("open");
      document.getElementById("btn-drone-claim").onclick = () => this.claimDrone(false);
      document.getElementById("btn-drone-ad").onclick = async () => { if (await global.PortalSDK.showRewardedAd("Drone 3x")) this.claimDrone(true); };

      document.getElementById("btn-mute").onclick = () => {
        this.state.muted = !this.state.muted; global.AudioFX.setMuted(this.state.muted);
        document.getElementById("btn-mute").textContent = this.state.muted ? "🔇" : "🔊"; this.saveState();
      };
      document.getElementById("btn-lang").onclick = () => document.getElementById("modal-settings").classList.add("open");
      document.getElementById("btn-settings").onclick = () => document.getElementById("modal-settings").classList.add("open");
      document.getElementById("btn-close-settings").onclick = () => document.getElementById("modal-settings").classList.remove("open");
      document.querySelectorAll("[data-quality]").forEach((b) => {
        b.onclick = () => {
          this.state.quality = b.dataset.quality; this.engine.setQuality(this.state.quality);
          document.querySelectorAll("[data-quality]").forEach((x) => x.classList.toggle("active", x === b)); this.saveState();
        };
      });
      document.getElementById("btn-ad-2x").onclick = async () => {
        if (await global.PortalSDK.showRewardedAd("2x Profit")) { this.state.ad2xEnd = Date.now() + AD_2X_MS; this.showToast("⚡ 2× Kâr (4s)!"); this.saveState(); }
      };
      document.getElementById("btn-reset-save").onclick = () => {
        if (!confirm(global.I18N.t("gfxResetConfirm"))) return;
        const lang = this.state.lang; this.state = createDefaultState(); this.state.lang = lang;
        this.closePopover(); document.getElementById("modal-settings").classList.remove("open");
        this.updateHUD(); this.saveState();
      };
    },

    applyLang() {
      const T = global.I18N;
      document.documentElement.lang = T.current;
      document.getElementById("btn-lang-label").textContent = T.current.toUpperCase();
      document.getElementById("btn-mute").textContent = this.state.muted ? "🔇" : "🔊";
      const grid = document.getElementById("lang-grid");
      grid.innerHTML = T.languages.map((l) => `<button class="btn lang-btn ${l.code === T.current ? "active" : ""}" data-l="${l.code}" type="button" style="min-height:36px;padding:0 8px;font-size:12px;">${l.flag} ${l.label}</button>`).join("");
      grid.querySelectorAll("[data-l]").forEach((b) => {
        b.onclick = () => { this.state.lang = b.dataset.l; T.setLang(this.state.lang); this.applyLang(); this.showNextJoke(true); this.renderPopover(); this.updateHUD(); this.saveState(); };
      });
    },

    saveState() { try { this.state.lastSaved = Date.now(); localStorage.setItem(SAVE_KEY, JSON.stringify(this.state)); } catch (_) {} },
    loadState() {
      try {
        const s = JSON.parse(localStorage.getItem(SAVE_KEY) || "null");
        if (s && typeof s === "object") {
          this.state = { ...createDefaultState(), ...s };
          if (!Array.isArray(this.state.levels)) this.state.levels = [1,0,0,0,0,0,0,0,0,0];
          if (!Array.isArray(this.state.managers)) this.state.managers = new Array(10).fill(0);
          if (!Array.isArray(this.state.progress)) this.state.progress = new Array(10).fill(0);
          if (!this.state.opsTech || typeof this.state.opsTech !== "object") this.state.opsTech = {};
          if (typeof this.state.tokens !== "number") this.state.tokens = 0;
        }
      } catch (_) {}
    }
  };

  window.addEventListener("DOMContentLoaded", () => Game.init());
  global.AIEmpireGame = Game;
})(window);
