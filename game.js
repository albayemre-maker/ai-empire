/* AI Empire — Multi-Zone 3D Overworld, 4x4 Merge Workshop & Data Center Tycoon
 * 4 Separate Bridged Zones + 4x4 Merge Board + A.R.I.A. Feeding + Connected Supply Chains + Story + Map Guide.
 */
(function (global) {
  "use strict";

  const SAVE_KEY = "ai_empire_v4_save";
  const AD_2X_MS = 4 * 3600 * 1000;
  const PRESTIGE_DIVISOR = 2e6;

  const ZONES = [
    { id: 0, cost: 0,    ico: "🏠", nameTr: "Garaj",        nameEn: "Garage" },
    { id: 1, cost: 50,   ico: "🎮", nameTr: "GPU Vadisi",   nameEn: "GPU Valley" },
    { id: 2, cost: 550,  ico: "💧", nameTr: "Soğutma Parkı",nameEn: "Cooling Park" },
    { id: 3, cost: 4800, ico: "🏢", nameTr: "Veri Merkezi", nameEn: "Data Center" }
  ];

  // 6 Building Pads distributed across the 4 separate zones
  const TIERS = [
    { id: 0, zone: 0, baseCost: 4,      growth: 1.07, baseRev: 1.3,   cycle: 0.7,  heat: 2.0, water: 0.1, icon: "💻", prod: null,      need: null },
    { id: 1, zone: 1, baseCost: 60,     growth: 1.14, baseRev: 18,    cycle: 3.0,  heat: 7.5, water: 0.9, icon: "🎮", prod: "compute", need: null },
    { id: 2, zone: 2, baseCost: 720,    growth: 1.13, baseRev: 145,   cycle: 5.5,  heat: 9.0, water: 2.6, icon: "💧", prod: "data",    need: "compute" },
    { id: 3, zone: 3, baseCost: 6500,   growth: 1.12, baseRev: 1200,  cycle: 10.0, heat: 11,  water: 5.5, icon: "🏢", prod: "token",   need: "data" },
    { id: 4, zone: 1, baseCost: 1400,   growth: 1.12, baseRev: 260,   cycle: 8.0,  heat: 10,  water: 2.0, icon: "🤖", prod: "compute", need: "data" },
    { id: 5, zone: 3, baseCost: 48000,  growth: 1.11, baseRev: 9800,  cycle: 18.0, heat: 15,  water: 9.5, icon: "🏭", prod: "token",   need: "both" }
  ];

  const MERGE_ITEMS = [
    null,
    { lv: 1, ico: "📄", nameTr: "Spagetti",  nameEn: "Spaghetti" },
    { lv: 2, ico: "🐍", nameTr: "Python",    nameEn: "Python" },
    { lv: 3, ico: "⚡", nameTr: "CUDA",      nameEn: "CUDA" },
    { lv: 4, ico: "🧠", nameTr: "Model",     nameEn: "Model" },
    { lv: 5, ico: "🔮", nameTr: "AGI",       nameEn: "AGI" },
    { lv: 6, ico: "🌌", nameTr: "Kuantum",   nameEn: "Quantum" }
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
    { kind: "taps", target: 3, reward: 20, labelTr: "Garajda 3 kez kod yaz", labelEn: "Code 3 times in Garage" },
    { kind: "merges", target: 1, reward: 35, labelTr: "Merge Atölyesinde birleştir", labelEn: "Merge 2 items in Workshop" },
    { kind: "feeds", target: 1, reward: 55, labelTr: "A.R.I.A.'yı 1 kez besle", labelEn: "Feed A.R.I.A. once" },
    { kind: "zone", target: 2, reward: 90, labelTr: "2. Bölge: GPU Vadisini aç", labelEn: "Unlock Zone 2: GPU Valley" },
    { kind: "tier", tier: 1, target: 1, reward: 160, labelTr: "GPU Rig (⚡) inşa et", labelEn: "Build GPU Rig (⚡)" },
    { kind: "mgr", tier: 0, target: 1, reward: 260, labelTr: "Laptopa mühendis ata", labelEn: "Automate Garage Laptop" },
    { kind: "zone", target: 3, reward: 650, labelTr: "3. Bölge: Soğutma Parkını aç", labelEn: "Unlock Zone 3: Cooling Park" },
    { kind: "tier", tier: 2, target: 1, reward: 1200, labelTr: "Sıvı Soğutma (⚡→📦) kur", labelEn: "Build Liquid Rack (⚡→📦)" },
    { kind: "zone", target: 4, reward: 4500, labelTr: "4. Bölge: Veri Merkezini aç", labelEn: "Unlock Zone 4: Data Center" }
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

  function bindHoldAction(el, fn, intervalMs) {
    if (!el) return;
    let timer = null;
    const stop = () => { if (timer) { clearInterval(timer); timer = null; } };
    el.addEventListener("pointerdown", (e) => {
      if (el.disabled) return;
      e.stopPropagation();
      fn();
      stop();
      timer = setInterval(() => { if (el.disabled || !el.isConnected) { stop(); return; } fn(); }, intervalMs || 140);
    });
    el.addEventListener("pointerup", stop);
    el.addEventListener("pointercancel", stop);
    el.addEventListener("pointerleave", stop);
  }

  function createDefaultState() {
    const grid = new Array(16).fill(0);
    grid[5] = 1; grid[6] = 1; // 2 starter Lv.1 tiles ready to merge immediately!
    return {
      cash: 4, tokens: 0, compute: 0, data: 0, tokensBurnedCount: 0,
      runEarned: 4, lifetimeEarned: 4,
      unlockedZones: 1, activeZone: 0,
      levels: [1, 0, 0, 0, 0, 0],
      managers: [0, 0, 0, 0, 0, 0],
      progress: [0, 0, 0, 0, 0, 0],
      cultists: 0, cultistsRecruited: 0, sacrificedTotal: 0, params: 0,
      opsTech: {}, tempBoostOffset: 0, prBoostOffset: 0,
      // 4x4 Merge Board & A.R.I.A. Feeder
      mergeGrid: grid, mergeEnergy: 12, mergeMaxEnergy: 12,
      mergesTotal: 0, feedsTotal: 0, ariaLv: 1, ariaXp: 0,
      ariaOrders: [{ lv: 2, xp: 18, cash: 35, tok: 8 }, { lv: 3, xp: 35, cash: 95, tok: 20 }],
      storySeen: {}, guideDone: false, guideStep: 0,
      prestigeCount: 0, tapsTotal: 0, cyclesTotal: 0, dronesCaught: 0,
      missionIdx: 0, ad2xEnd: 0, quality: "high", muted: false,
      lang: global.I18N.detectDefault(), lastSaved: Date.now()
    };
  }

  const Game = {
    state: createDefaultState(),
    selectedNode: null,
    selectedMergeIdx: -1,
    lastFrame: performance.now(),
    uiAccum: 0, saveAccum: 0, bubbleAccum: 0, tokenAccum: 0, energyAccum: 0,
    jokeTimer: 0, jokeIdx: 0,
    droneActive: false, droneTimer: 36, droneLife: 28,
    tokenPrice: 1.15, tokenPhase: 0,
    tokenHistory: Array.from({ length: 20 }, (_, i) => 1.1 + Math.sin(i * 0.45) * 0.2),
    _lastTapBubbleTs: 0,
    _pins: {},
    _lastGuideKey: null,

    init() {
      this.loadState();
      global.I18N.setLang(this.state.lang);
      global.AudioFX.setMuted(this.state.muted);

      const canvas = document.getElementById("gl-canvas");
      this.engine = new global.Engine3D(canvas);
      this.engine.setQuality(this.state.quality || "high");
      this.engine.focusZone(this.state.activeZone || 0);

      this.buildMapPins();
      this.buildMergeGridDOM();
      this.bindCanvas(canvas);
      this.bindUI();
      this.applyLang();
      this.showNextJoke(true);
      this.updateHUD();
      this.updateZoneNav();
      this.checkStoryTriggers();
      this.evaluateGuide();

      const loop = (ts) => { this.tick(ts); requestAnimationFrame(loop); };
      requestAnimationFrame(loop);
    },

    /* ==================== Zone Unlocking & Camera ==================== */
    selectZone(zIdx) {
      this.closePopover();
      if (zIdx < this.state.unlockedZones) {
        this.state.activeZone = zIdx;
        this.engine.focusZone(zIdx);
        this.updateZoneNav();
        this.saveState();
        return;
      }
      // Next unlockable zone
      if (zIdx === this.state.unlockedZones) {
        const z = ZONES[zIdx];
        if (this.state.cash >= z.cost) {
          this.unlockZone(zIdx);
        } else {
          this.engine.focusZone(zIdx);
          this.showToast(`🔒 ${global.I18N.current === "tr" ? z.nameTr : z.nameEn}: ${fmtMoney(z.cost)}`);
        }
      } else {
        this.showToast(global.I18N.current === "tr" ? "🔒 Önce önceki bölgeyi aç!" : "🔒 Unlock previous zone first!");
      }
    },

    unlockZone(zIdx) {
      if (zIdx !== this.state.unlockedZones) return;
      const z = ZONES[zIdx];
      if (this.state.cash < z.cost) return;
      this.state.cash -= z.cost;
      this.state.unlockedZones = zIdx + 1;
      this.state.activeZone = zIdx;
      this.engine.focusZone(zIdx);
      global.AudioFX.playPrestige();
      global.PortalSDK.happytime();
      this.engine.triggerVFX(-1, true);
      this.showToast(`🎉 ${z.ico} ${global.I18N.current === "tr" ? z.nameTr : z.nameEn}!`);
      this.updateZoneNav();
      this.updateHUD();
      this.checkStoryTriggers();
      this.evaluateGuide();
      this.saveState();
    },

    updateZoneNav() {
      const isTr = global.I18N.current === "tr";
      document.querySelectorAll(".zone-pill").forEach((b) => {
        const zIdx = Number(b.dataset.zone);
        const z = ZONES[zIdx];
        const unlocked = zIdx < this.state.unlockedZones;
        const isNext = zIdx === this.state.unlockedZones;
        const canUnlock = isNext && this.state.cash >= z.cost;
        b.className = "zone-pill" + (unlocked ? (this.state.activeZone === zIdx ? " active" : "") : (canUnlock ? " unlockable" : " locked"));
        const name = isTr ? z.nameTr : z.nameEn;
        b.textContent = unlocked ? `${z.ico} ${name}` : (isNext ? `🔓 ${name} (${fmtMoney(z.cost)})` : `🔒 ${name}`);
      });
    },

    /* ==================== 4x4 Merge Workshop & A.R.I.A. Feeder ==================== */
    openMergeModal() {
      this.closePopover();
      this.selectedMergeIdx = -1;
      document.getElementById("modal-merge").classList.add("open");
      this.renderMergeBoard();
      this.evaluateGuide();
    },
    closeMergeModal() {
      this.selectedMergeIdx = -1;
      document.getElementById("modal-merge").classList.remove("open");
      this.evaluateGuide();
    },

    buildMergeGridDOM() {
      const gridEl = document.getElementById("merge-grid");
      gridEl.innerHTML = "";
      for (let i = 0; i < 16; i++) {
        const cell = document.createElement("button");
        cell.type = "button";
        cell.className = "merge-cell";
        cell.dataset.cell = String(i);
        cell.draggable = true;
        cell.innerHTML = `<span class="merge-ico"></span><span class="merge-lv tabular"></span>`;
        cell.addEventListener("click", () => this.onMergeCellClick(i));
        cell.addEventListener("dragstart", (e) => {
          if (!this.state.mergeGrid[i]) { e.preventDefault(); return; }
          this.selectedMergeIdx = i;
          e.dataTransfer.setData("text/plain", String(i));
        });
        cell.addEventListener("dragover", (e) => e.preventDefault());
        cell.addEventListener("drop", (e) => {
          e.preventDefault();
          const from = Number(e.dataTransfer.getData("text/plain"));
          if (Number.isInteger(from) && from !== i) this.tryMergeOrMove(from, i);
        });
        gridEl.appendChild(cell);
      }
    },

    spawnMergeItem() {
      if (this.state.mergeEnergy < 1) {
        this.showToast(global.I18N.current === "tr" ? "⚡ Enerji doluyor! Garajda kod yaz!" : "⚡ Recharging! Code in Garage!");
        return;
      }
      const empty = [];
      for (let i = 0; i < 16; i++) if (!this.state.mergeGrid[i]) empty.push(i);
      if (empty.length === 0) {
        this.showToast(global.I18N.current === "tr" ? "Tahta dolu! Birleştir veya Sil!" : "Board full! Merge or Trash!");
        return;
      }
      this.state.mergeEnergy -= 1;
      const idx = empty[Math.floor(Math.random() * empty.length)];
      this.state.mergeGrid[idx] = Math.random() < 0.14 ? 2 : 1;
      global.AudioFX.playTap();
      this.renderMergeBoard();
      this.saveState();
    },

    onMergeCellClick(i) {
      const lv = this.state.mergeGrid[i];
      if (this.selectedMergeIdx === -1) {
        if (lv > 0) { this.selectedMergeIdx = i; this.renderMergeBoard(); }
        return;
      }
      if (this.selectedMergeIdx === i) {
        this.selectedMergeIdx = -1; this.renderMergeBoard(); return;
      }
      this.tryMergeOrMove(this.selectedMergeIdx, i);
    },

    tryMergeOrMove(from, to) {
      const g = this.state.mergeGrid;
      const a = g[from], b = g[to];
      if (!a) { this.selectedMergeIdx = -1; this.renderMergeBoard(); return; }
      if (!b) {
        g[to] = a; g[from] = 0;
        this.selectedMergeIdx = -1;
        global.AudioFX.playTap();
      } else if (a === b && a < 6) {
        g[to] = a + 1; g[from] = 0;
        this.state.mergesTotal += 1;
        this.selectedMergeIdx = -1;
        global.AudioFX.playMilestone();
        this.engine.triggerVFX(-2, true);
        const it = MERGE_ITEMS[a + 1];
        this.showToast(`✨ ${it.ico} Lv.${a + 1} ${global.I18N.current === "tr" ? it.nameTr : it.nameEn}!`);
        this.evaluateGuide();
      } else {
        this.selectedMergeIdx = to;
      }
      this.renderMergeBoard();
      this.saveState();
    },

    trashSelectedMerge() {
      const idx = this.selectedMergeIdx;
      if (idx < 0 || !this.state.mergeGrid[idx]) return;
      const lv = this.state.mergeGrid[idx];
      const refund = Math.round(3 * Math.pow(2.4, lv - 1));
      this.state.mergeGrid[idx] = 0;
      this.selectedMergeIdx = -1;
      this.addCash(refund);
      global.AudioFX.playBuy();
      this.showToast(`🗑️ +${fmtMoney(refund)}`);
      this.renderMergeBoard();
      this.updateHUD();
      this.saveState();
    },

    feedAriaOrder(orderIdx) {
      const ord = this.state.ariaOrders[orderIdx];
      if (!ord) return;
      const cellIdx = this.state.mergeGrid.findIndex((x) => x === ord.lv);
      if (cellIdx < 0) return;

      this.state.mergeGrid[cellIdx] = 0;
      this.selectedMergeIdx = -1;
      this.state.feedsTotal += 1;
      this.addCash(ord.cash);
      this.state.tokens += ord.tok;
      this.state.ariaXp += ord.xp;

      const reqXp = this.getAriaReqXp();
      if (this.state.ariaXp >= reqXp) {
        this.state.ariaXp -= reqXp;
        this.state.ariaLv += 1;
        this.state.mergeEnergy = this.state.mergeMaxEnergy;
        global.AudioFX.playPrestige();
        this.showToast(`🤖 A.R.I.A. Lv.${this.state.ariaLv}! (+20% Kâr)`);
      } else {
        global.AudioFX.playMission();
        this.showToast(`🤖 +${fmtMoney(ord.cash)} · +${ord.tok} 🪙`);
      }
      this.engine.triggerVFX(-2, true);

      // Generate fresh replacement craving
      const maxReq = Math.min(6, Math.max(2, this.state.ariaLv + 1));
      const newLv = Math.max(2, Math.min(maxReq, 2 + Math.floor(Math.random() * (maxReq - 1))));
      const scale = Math.pow(2.6, newLv - 2) * (1 + (this.state.ariaLv - 1) * 0.45);
      this.state.ariaOrders[orderIdx] = {
        lv: newLv,
        xp: Math.round(16 * Math.pow(1.7, newLv - 2)),
        cash: Math.round(32 * scale),
        tok: Math.round(8 * Math.pow(1.9, newLv - 2))
      };
      this.renderMergeBoard();
      this.updateHUD();
      this.evaluateGuide();
      this.saveState();
    },

    getAriaReqXp() { return Math.round(30 * Math.pow(1.55, (this.state.ariaLv || 1) - 1)); },

    renderMergeBoard() {
      const isTr = global.I18N.current === "tr";
      const reqXp = this.getAriaReqXp();
      document.getElementById("merge-aria-stat").textContent = `A.R.I.A. Lv.${this.state.ariaLv} · XP ${this.state.ariaXp}/${reqXp} (+${(this.state.ariaLv - 1) * 20}%)`;
      document.getElementById("aria-xp-fill").style.width = `${Math.min(100, (this.state.ariaXp / reqXp) * 100)}%`;
      document.getElementById("merge-energy-txt").textContent = `${Math.floor(this.state.mergeEnergy)}/${this.state.mergeMaxEnergy}`;

      // Orders
      const ordEl = document.getElementById("aria-orders");
      ordEl.innerHTML = this.state.ariaOrders.map((o, idx) => {
        const it = MERGE_ITEMS[o.lv];
        const has = this.state.mergeGrid.includes(o.lv);
        return `<button class="order-chip ${has ? "ready" : ""}" data-feed="${idx}" type="button" ${has ? "" : "disabled"}>
          <span>${it.ico} Lv.${o.lv} ${isTr ? it.nameTr : it.nameEn}</span>
          <span class="order-rew tabular">${has ? (isTr ? "BESLE!" : "FEED!") : fmtMoney(o.cash)}</span>
        </button>`;
      }).join("");
      ordEl.querySelectorAll("[data-feed]").forEach((b) => b.addEventListener("click", () => this.feedAriaOrder(Number(b.dataset.feed))));

      // 4x4 Cells (in-place update)
      const selLv = this.selectedMergeIdx >= 0 ? this.state.mergeGrid[this.selectedMergeIdx] : 0;
      const cells = document.querySelectorAll("#merge-grid .merge-cell");
      cells.forEach((cell, i) => {
        const lv = this.state.mergeGrid[i] || 0;
        const ico = cell.querySelector(".merge-ico");
        const tag = cell.querySelector(".merge-lv");
        if (lv > 0) {
          const it = MERGE_ITEMS[lv];
          ico.textContent = it.ico;
          tag.textContent = `Lv.${lv}`;
          tag.style.display = "inline-block";
          const isMatch = selLv > 0 && i !== this.selectedMergeIdx && lv === selLv && lv < 6;
          cell.className = "merge-cell filled" + (i === this.selectedMergeIdx ? " selected" : (isMatch ? " match-hint" : ""));
        } else {
          ico.textContent = "";
          tag.style.display = "none";
          cell.className = "merge-cell";
        }
      });

      const trashBtn = document.getElementById("btn-merge-trash");
      if (this.selectedMergeIdx >= 0 && this.state.mergeGrid[this.selectedMergeIdx] > 0) {
        const lv = this.state.mergeGrid[this.selectedMergeIdx];
        trashBtn.disabled = false;
        trashBtn.textContent = `🗑️ ${isTr ? "Sil" : "Sell"} (+${fmtMoney(Math.round(3 * Math.pow(2.4, lv - 1)))})`;
      } else {
        trashBtn.disabled = true;
        trashBtn.textContent = `🗑️ ${isTr ? "Sil" : "Sell"}`;
      }
    },

    /* ==================== Connected Supply Chains ==================== */
    getChainNeedCost(i) { return Math.max(1, 1 + (this.state.levels[i] || 1) * 0.35); },
    isTierFed(i) {
      const need = TIERS[i].need;
      if (!need) return true;
      const req = this.getChainNeedCost(i);
      if (need === "compute") return (this.state.compute || 0) >= req;
      if (need === "data") return (this.state.data || 0) >= req;
      if (need === "both") return (this.state.compute || 0) >= req && (this.state.data || 0) >= req;
      return true;
    },
    consumeAndProduceChain(i, cycles) {
      const t = TIERS[i], lv = this.state.levels[i] || 1;
      let mult = 1.0;
      if (t.need) {
        const req = this.getChainNeedCost(i) * cycles;
        if (t.need === "compute" && this.state.compute >= req) { this.state.compute -= req; mult = 2.5; }
        else if (t.need === "data" && this.state.data >= req) { this.state.data -= req; mult = 2.5; }
        else if (t.need === "both" && this.state.compute >= req && this.state.data >= req) { this.state.compute -= req; this.state.data -= req; mult = 3.0; }
        else mult = 0.35;
      }
      if (t.prod === "compute") this.state.compute += (2.5 + lv * 0.8) * cycles;
      else if (t.prod === "data") this.state.data += (2.0 + lv * 0.7) * cycles * (mult >= 2 ? 1.5 : 0.4);
      else if (t.prod === "token") this.state.tokens += (3.0 + lv * 0.9) * cycles * (mult >= 2 ? 1.8 : 0.4);
      return mult;
    },
    getChainBadgeText(i) {
      const t = TIERS[i], isTr = global.I18N.current === "tr", fed = this.isTierFed(i);
      if (t.id === 0) return { ok: true, text: isTr ? "⛓️ Garaj Geliri + Merge Enerjisi" : "⛓️ Garage Cash + Merge Energy" };
      if (t.id === 1) return { ok: true, text: isTr ? "⛓️ Üretir: ⚡ İşlem Gücü → Soğutma Parkı" : "⛓️ Produces: ⚡ Compute → Cooling Park" };
      if (t.need === "compute") return fed ? { ok: true, text: isTr ? "⛓️ ⚡ GPU Akıyor → 📦 Veri + 2.5× Sinerji!" : "⛓️ ⚡ Flowing → 📦 Data + 2.5×!" } : { ok: false, text: isTr ? "⚠️ ⚡ Eksik! GPU Vadisini büyüt" : "⚠️ Needs ⚡ from GPU Valley" };
      if (t.need === "data") return fed ? { ok: true, text: isTr ? "⛓️ 📦 Veri Akıyor → 🪙 $AI + 2.5×!" : "⛓️ 📦 Flowing → 🪙 $AI + 2.5×!" } : { ok: false, text: isTr ? "⚠️ 📦 Eksik! Soğutma Parkını besle" : "⚠️ Needs 📦 from Cooling Park" };
      return fed ? { ok: true, text: isTr ? "⛓️ ⚡ + 📦 Tam Zincir → 3× Sinerji!" : "⛓️ ⚡ + 📦 Full Chain → 3×!" } : { ok: false, text: isTr ? "⚠️ ⚡ & 📦 Eksik!" : "⚠️ Needs ⚡ & 📦!" };
    },

    /* ==================== Economy & Ops ==================== */
    getCurrentTemp() {
      let h = 36;
      for (let i = 0; i < TIERS.length; i++) if (this.state.levels[i] > 0) h += TIERS[i].heat * (0.7 + Math.log10(this.state.levels[i] + 1) * 0.5);
      let red = this.state.tempBoostOffset || 0;
      for (const ct of COOLING_TECH) if (this.state.opsTech[ct.id]) red += ct.cool;
      return Math.max(30, Math.min(99, h - red));
    },
    getWaterUsage() {
      let w = 0.1;
      for (let i = 0; i < TIERS.length; i++) if (this.state.levels[i] > 0) w += TIERS[i].water * (0.65 + Math.log10(this.state.levels[i] + 1) * 0.45);
      let save = 0;
      for (const ct of COOLING_TECH) if (this.state.opsTech[ct.id]) save += ct.waterSave;
      return Math.max(0.05, w * Math.max(0.18, 1 - save));
    },
    getPrRating() {
      const w = this.getWaterUsage(), temp = this.getCurrentTemp();
      let bonus = this.state.prBoostOffset || 0;
      for (const ct of COOLING_TECH) if (this.state.opsTech[ct.id]) bonus += ct.prBonus;
      return Math.max(35, Math.min(125, Math.round(100 - Math.min(55, w * 1.15) - (temp > 70 ? (temp - 70) * 0.85 : 0) + bonus)));
    },
    getOpsMult() {
      const temp = this.getCurrentTemp(), pr = this.getPrRating();
      return (temp < 60 ? 1.2 : (temp <= 82 ? 1.0 : 0.8)) * (pr >= 95 ? 1.2 : (pr >= 70 ? 1.0 : 0.85));
    },
    getGlobalMult() {
      let m = (1 + (this.state.sacrificedTotal || 0) * 0.25) * (1 + (this.state.params || 0) * 0.05) * (1 + ((this.state.ariaLv || 1) - 1) * 0.20) * this.getOpsMult();
      if (Date.now() < this.state.ad2xEnd) m *= 2;
      return m;
    },
    getTierCycle(i) {
      const lv = this.state.levels[i];
      let spd = 1 + (this.state.cultists || 0) * 0.08;
      for (const ms of SPEED_MS) if (lv >= ms) spd *= 2;
      return Math.max(0.12, TIERS[i].cycle / spd);
    },
    getTierPayout(i) { const lv = this.state.levels[i]; return lv <= 0 ? 0 : TIERS[i].baseRev * lv * this.getGlobalMult(); },
    getTapPower() { return Math.max(1.2, this.getTierPayout(0) * 1.25); },
    getAutoRate() {
      let t = 0;
      for (let i = 0; i < TIERS.length; i++) {
        if (this.state.levels[i] > 0 && this.state.managers[i] > 0) {
          const syn = TIERS[i].need ? (this.isTierFed(i) ? 2.5 : 0.35) : 1.0;
          t += (this.getTierPayout(i) * syn) / this.getTierCycle(i);
        }
      }
      return t;
    },
    getTokenMintRate() {
      let r = 0;
      for (let i = 0; i < TIERS.length; i++) if (this.state.levels[i] > 0 && this.state.managers[i] > 0) r += (0.25 + i * 0.45) * (1 + Math.log10(this.state.levels[i] + 1));
      return r;
    },
    getTokenUnitCash() { return Math.max(1.5, this.getAutoRate() * 0.14 + this.getTapPower() * 0.35) * this.tokenPrice; },
    getTokenBurnCost() { return Math.round(60 * Math.pow(1.45, this.state.tokensBurnedCount || 0)); },
    getUpgradeCost(i) { return TIERS[i].baseCost * Math.pow(TIERS[i].growth, this.state.levels[i]); },
    getRecruitCost() { return Math.round(18 * Math.pow(1.44, this.state.cultistsRecruited || 0)); },
    getPendingGrandCores() { return Math.max(0, Math.floor(Math.sqrt(this.state.lifetimeEarned / PRESTIGE_DIVISOR))); },

    /* ==================== Story & 5-Step Map Guide ==================== */
    showStory(id) {
      const ch = global.I18N.storyChapter(id);
      if (!ch) return;
      this.state.storySeen[id] = true;
      document.getElementById("story-avatar").textContent = ch.avatar;
      document.getElementById("story-ch-tag").textContent = ch.num;
      document.getElementById("story-title").textContent = ch.title;
      document.getElementById("story-speaker").textContent = ch.speaker;
      document.getElementById("story-text").textContent = ch.text;
      const tipEl = document.getElementById("story-tip");
      if (ch.tip) { tipEl.style.display = "block"; tipEl.textContent = ch.tip; } else tipEl.style.display = "none";
      document.getElementById("btn-story-ok").textContent = global.I18N.current === "tr" ? "Devam Et" : "Continue";
      document.getElementById("modal-story").classList.add("open");
      global.AudioFX.playMission();
      this.saveState();
    },
    openLatestStory() {
      const chs = global.I18N.storyChapters();
      let latest = chs[0].id;
      for (const c of chs) if (this.state.storySeen[c.id]) latest = c.id;
      this.showStory(latest);
    },
    checkStoryTriggers() {
      if (document.querySelector(".modal-backdrop.open")) return;
      const s = this.state;
      if (!s.storySeen.ch1) { this.showStory("ch1"); return; }
      if (!s.storySeen.ch2 && s.unlockedZones >= 2) { this.showStory("ch2"); return; }
      if (!s.storySeen.ch3 && s.unlockedZones >= 3) { this.showStory("ch3"); return; }
      if (!s.storySeen.ch4 && (this.getPrRating() < 80 || s.unlockedZones >= 4)) { this.showStory("ch4"); return; }
      if (!s.storySeen.ch5 && (s.sacrificedTotal >= 1 || s.tokens >= 100)) { this.showStory("ch5"); return; }
      if (!s.storySeen.ch6 && this.getPendingGrandCores() >= 1) { this.showStory("ch6"); return; }
    },

    evaluateGuide() {
      const box = document.getElementById("map-guide");
      const storyOpen = document.getElementById("modal-story").classList.contains("open");
      const mergeOpen = document.getElementById("modal-merge").classList.contains("open");
      if (this.state.guideDone || storyOpen) {
        box.classList.remove("visible");
        document.querySelectorAll(".tut-highlight").forEach((el) => el.classList.remove("tut-highlight"));
        return;
      }
      const s = this.state, list = global.I18N.mapGuideList();
      const checks = [
        () => s.tapsTotal >= 3,
        () => s.mergesTotal >= 1,
        () => s.feedsTotal >= 1,
        () => s.unlockedZones >= 2,
        () => s.managers[0] >= 1 || s.managers[1] >= 1
      ];
      let idx = s.guideStep || 0;
      while (idx < checks.length && checks[idx]()) idx++;
      if (idx >= checks.length) {
        s.guideDone = true; box.classList.remove("visible");
        document.querySelectorAll(".tut-highlight").forEach((el) => el.classList.remove("tut-highlight"));
        this.showToast(global.I18N.t("ftueDoneToast")); this.saveState(); return;
      }
      if (s.guideStep !== idx) { s.guideStep = idx; this.saveState(); }
      const step = list[idx], key = `${idx}|${global.I18N.current}`;
      if (this._lastGuideKey !== key) {
        document.getElementById("guide-badge").textContent = global.I18N.t("tipBadge");
        document.getElementById("guide-step").textContent = `${idx + 1}/${list.length}`;
        document.getElementById("btn-guide-skip").textContent = global.I18N.t("ftueSkip");
        document.getElementById("guide-title").textContent = step.title;
        document.getElementById("guide-body").textContent = step.body;
        document.getElementById("guide-bar-fill").style.width = `${((idx + 1) / list.length) * 100}%`;
        this._lastGuideKey = key;
      }
      box.classList.toggle("visible", !mergeOpen);

      let sel = null;
      if (idx === 0) sel = '[data-pin="pad-0"]';
      else if (idx === 1) sel = mergeOpen ? "#btn-merge-spawn" : '[data-pin="merge"]';
      else if (idx === 2) sel = mergeOpen ? ".order-chip.ready" : '[data-pin="merge"]';
      else if (idx === 3) sel = '[data-zone="1"]';
      else if (idx === 4) sel = (this.selectedNode && this.selectedNode.kind === "pad") ? "#pop-mgr" : '[data-pin="pad-0"]';

      const target = sel ? document.querySelector(sel) : null;
      document.querySelectorAll(".tut-highlight").forEach((el) => { if (el !== target) el.classList.remove("tut-highlight"); });
      if (target) target.classList.add("tut-highlight");
    },

    /* ==================== Core Actions ==================== */
    addCash(amt) { this.state.cash += amt; this.state.runEarned += amt; this.state.lifetimeEarned += amt; },

    tapStation(i, x, y) {
      const crit = Math.random() < 0.08;
      const chainMult = i === 0 ? 1.0 : this.consumeAndProduceChain(i, 1);
      const base = i === 0 ? this.getTapPower() : Math.max(this.getTapPower(), this.getTierPayout(i) * 0.45 * chainMult);
      const amt = base * (crit ? 3 : 1);
      this.addCash(amt);
      this.state.tokens += crit ? 2.2 : 0.45;
      if (i === 0) {
        this.state.compute += 0.35;
        if (this.state.tapsTotal % 3 === 0) this.state.mergeEnergy = Math.min(this.state.mergeMaxEnergy, this.state.mergeEnergy + 1);
      }
      this.state.tapsTotal += 1; this.state.cyclesTotal += 1;
      global.AudioFX.playTap();
      if (i === 0) this.engine.triggerPlayerWork(); else this.engine.triggerVFX(i, false);

      const s = i === 0 ? this.engine.playerScreen : this.engine.padScreens[i];
      const px = x ?? (s && s.visible ? s.x : window.innerWidth * 0.5);
      const py = y ?? (s && s.visible ? s.y - 12 : window.innerHeight * 0.55);
      const tag = TIERS[i].prod === "compute" ? " ⚡" : (TIERS[i].prod === "data" ? " 📦" : "");
      this.spawnFloatPop(px, py, `+${fmtMoney(amt)}${tag}`, crit);

      const now = Date.now();
      if (this.state.tapsTotal === 1 || (now - this._lastTapBubbleTs > 3400 && Math.random() < 0.45)) {
        this._lastTapBubbleTs = now;
        this.spawnSpeechBubble(i === 0 ? global.I18N.playerBubble() : global.I18N.workerBubble(), i !== 0, i);
      }
      this.updateHUD(); this.updatePopoverLive(); this.updateZoneNav(); this.evaluateGuide();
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
        if (this.selectedNode && this.selectedNode.kind === "pad" && this.selectedNode.i === i) this.buildPopoverDOM();
      } else this.updatePopoverLive();
      this.updateHUD(); this.updateZoneNav(); this.evaluateGuide(); this.saveState();
      return true;
    },

    hireOrAssign(i) {
      if (this.state.levels[i] <= 0 || this.state.managers[i] > 0) return;
      if (this.state.cultists < 1) {
        const cost = this.getRecruitCost();
        if (this.state.cash < cost) return;
        this.state.cash -= cost; this.state.cultistsRecruited += 1;
      } else this.state.cultists -= 1;
      this.state.managers[i] = 1;
      global.AudioFX.playMilestone(); this.engine.triggerVFX(i, true);
      this.spawnSpeechBubble(global.I18N.workerBubble(), true, i);
      this.buildPopoverDOM(); this.updateHUD(); this.evaluateGuide(); this.saveState();
    },

    hireSpareDev() {
      const cost = this.getRecruitCost();
      if (this.state.cash < cost) return;
      this.state.cash -= cost; this.state.cultists += 1; this.state.cultistsRecruited += 1;
      global.AudioFX.playBuy(); this.engine.triggerVFX(-1, false);
      this.updatePopoverLive(); this.updateHUD(); this.saveState();
    },
    distillDev() {
      if (this.state.cultists < 1) return;
      this.state.cultists -= 1; this.state.sacrificedTotal += 1; this.state.params += 1;
      global.AudioFX.playPrestige(); this.engine.triggerSacrifice();
      this.showToast(`⚡ +1 🔮 · ×${(1 + this.state.sacrificedTotal * 0.25).toFixed(2)}`);
      this.updatePopoverLive(); this.updateHUD(); this.checkStoryTriggers(); this.saveState();
    },
    sellTokens() {
      const q = Math.floor(this.state.tokens); if (q < 1) return;
      const g = q * this.getTokenUnitCash(); this.state.tokens -= q; this.addCash(g);
      global.AudioFX.playBuy(); this.showToast(`🪙 ${fmtInt(q)} $AI → +${fmtMoney(g)}`);
      this.updatePopoverLive(); this.updateHUD(); this.saveState();
    },
    burnTokens() {
      const c = this.getTokenBurnCost(); if (this.state.tokens < c) return;
      this.state.tokens -= c; this.state.tokensBurnedCount = (this.state.tokensBurnedCount || 0) + 1; this.state.params += 1;
      global.AudioFX.playPrestige(); this.engine.triggerSacrifice();
      this.showToast(`🔥 -${c} $AI → +1 🔮`);
      this.updatePopoverLive(); this.updateHUD(); this.saveState();
    },
    flushCool() {
      this.state.tempBoostOffset = Math.min(28, (this.state.tempBoostOffset || 0) + 18);
      global.AudioFX.playTap(); this.engine.triggerVFX(-3, false);
      this.showToast("❄️ -18°C!"); this.updatePopoverLive(); this.updateHUD();
    },
    boostPr() {
      this.state.prBoostOffset = Math.min(35, (this.state.prBoostOffset || 0) + 20);
      global.AudioFX.playMilestone(); this.spawnSpeechBubble(global.I18N.ecoBubble(), true, 0);
      this.updatePopoverLive(); this.updateHUD();
    },
    buyOpsTech(id) {
      const ct = COOLING_TECH.find((x) => x.id === id);
      if (!ct || this.state.opsTech[id] || this.state.cash < ct.cost) return;
      this.state.cash -= ct.cost; this.state.opsTech[id] = true;
      global.AudioFX.playBuy(); this.engine.triggerVFX(-3, true);
      this.buildPopoverDOM(); this.updateHUD(); this.saveState();
    },
    shipModel() {
      const g = this.getPendingGrandCores(); if (g < 1) return;
      this.state.params += g; this.state.prestigeCount += 1;
      this.state.cash = 4; this.state.runEarned = 4; this.state.compute = 0; this.state.data = 0;
      this.state.levels = [1,0,0,0,0,0]; this.state.managers = [0,0,0,0,0,0]; this.state.progress = [0,0,0,0,0,0];
      global.AudioFX.playPrestige(); this.engine.triggerSacrifice();
      this.showToast(`🚀 v${this.state.prestigeCount + 1}.0 (+${g} 🔮)`);
      this.closePopover(); this.updateHUD(); this.saveState();
    },

    /* ==================== World-Space Map Pins (Zones + Buildings + Merge) ==================== */
    buildMapPins() {
      const layer = document.getElementById("map-pins");
      layer.innerHTML = "";
      this._pins = {};

      for (let i = 0; i < TIERS.length; i++) {
        const b = document.createElement("button");
        b.type = "button"; b.className = "map-pin"; b.dataset.pin = `pad-${i}`;
        b.innerHTML = `<span class="pin-row"><span class="pin-dot"></span><span class="pin-txt tabular"></span><span class="pin-badge"></span></span><span class="pin-bar"><span class="pin-bar-fill"></span></span>`;
        b.addEventListener("click", (e) => {
          e.stopPropagation();
          if (this.state.levels[i] === 0) {
            if (this.state.cash >= this.getUpgradeCost(i)) this.buildOrUpgrade(i);
            else this.openPopover({ kind: "pad", i });
          } else {
            this.tapStation(i, e.clientX, e.clientY);
            if (!this.selectedNode || this.selectedNode.kind !== "pad" || this.selectedNode.i !== i) this.openPopover({ kind: "pad", i });
          }
        });
        layer.appendChild(b);
        this._pins[`p${i}`] = { el: b, dot: b.querySelector(".pin-dot"), txt: b.querySelector(".pin-txt"), badge: b.querySelector(".pin-badge"), bar: b.querySelector(".pin-bar"), fill: b.querySelector(".pin-bar-fill") };
      }

      const mkSimple = (key, cls, onClick) => {
        const b = document.createElement("button");
        b.type = "button"; b.className = `map-pin ${cls}`; b.dataset.pin = key;
        b.innerHTML = `<span class="pin-row"><span class="pin-txt tabular"></span><span class="pin-badge"></span></span>`;
        b.addEventListener("click", (e) => { e.stopPropagation(); onClick(); });
        layer.appendChild(b);
        this._pins[key] = { el: b, txt: b.querySelector(".pin-txt"), badge: b.querySelector(".pin-badge") };
      };

      mkSimple("merge", "merge-pin", () => this.openMergeModal());
      mkSimple("core", "core-pin", () => this.openPopover({ kind: "core" }));
      mkSimple("cool", "cool-pin", () => this.openPopover({ kind: "cool" }));

      // Locked Zone Pins for Zones 1, 2, 3
      for (let z = 1; z < 4; z++) {
        mkSimple(`zlock-${z}`, "zone-lock-pin", () => this.selectZone(z));
      }
    },

    updateMapPins() {
      const sel = this.selectedNode, uz = this.state.unlockedZones, isTr = global.I18N.current === "tr";
      const stageH = window.innerHeight || 720;
      const inSafe = (s) => s && s.visible && s.y > 60 && s.y < stageH - 66;

      // Building pins (only visible when their zone is unlocked!)
      for (let i = 0; i < TIERS.length; i++) {
        const p = this._pins[`p${i}`], scr = this.engine.padScreens[i], lv = this.state.levels[i];
        if (TIERS[i].zone >= uz || !inSafe(scr)) { p.el.style.display = "none"; continue; }
        p.el.style.display = "inline-flex";
        p.el.style.left = `${Math.round(scr.x)}px`; p.el.style.top = `${Math.round(scr.y)}px`;
        const cost = this.getUpgradeCost(i), canBuy = this.state.cash >= cost;
        const isSel = sel && sel.kind === "pad" && sel.i === i;

        if (lv === 0) {
          p.el.className = "map-pin locked" + (canBuy ? " affordable" : "") + (isSel ? " selected" : "");
          p.dot.style.display = "none"; p.bar.style.display = "none";
          p.txt.textContent = `${TIERS[i].icon} +${fmtMoney(cost)}`; p.badge.textContent = "";
        } else {
          const auto = this.state.managers[i] > 0;
          const starved = TIERS[i].need && !this.isTierFed(i);
          p.el.className = "map-pin " + (i === 0 ? "garage" : "active-node") + (starved ? " starved" : (canBuy ? " can-upg" : "")) + (isSel ? " selected" : "");
          p.dot.style.display = "inline-block"; p.dot.className = "pin-dot" + (auto ? "" : " manual");
          p.txt.textContent = `${TIERS[i].icon} Lv.${lv}`;
          p.badge.textContent = starved ? "⚠️" : (canBuy ? "▲" : "");
          p.bar.style.display = auto ? "block" : "none";
          if (auto) p.fill.style.width = `${Math.min(100, (this.state.progress[i] / this.getTierCycle(i)) * 100).toFixed(0)}%`;
        }
      }

      // Merge Bench pin in Zone 0
      const ms = this.engine.mergeScreen, mp = this._pins.merge;
      if (inSafe(ms)) {
        mp.el.style.display = "inline-flex";
        mp.el.style.left = `${Math.round(ms.x)}px`; mp.el.style.top = `${Math.round(ms.y)}px`;
        const readyFeed = this.state.ariaOrders.some((o) => this.state.mergeGrid.includes(o.lv));
        mp.txt.textContent = isTr ? "🔧 Merge & A.R.I.A." : "🔧 Merge & A.R.I.A.";
        mp.badge.textContent = readyFeed ? "●" : "";
      } else mp.el.style.display = "none";

      // Cooling Tower pin (Zone 2)
      const ks = this.engine.coolingScreen, kp = this._pins.cool;
      if (uz >= 3 && inSafe(ks)) {
        const temp = Math.round(this.getCurrentTemp());
        kp.el.style.display = "inline-flex";
        kp.el.style.left = `${Math.round(ks.x)}px`; kp.el.style.top = `${Math.round(ks.y)}px`;
        kp.el.className = "map-pin cool-pin" + (temp > 80 ? " hot" : "") + (sel && sel.kind === "cool" ? " selected" : "");
        kp.txt.textContent = `🌡️ ${temp}°C · ${this.getPrRating()}%`;
      } else kp.el.style.display = "none";

      // AI Core pin (Zone 3)
      const cs = this.engine.coreScreen, cp = this._pins.core;
      if (uz >= 4 && inSafe(cs)) {
        cp.el.style.display = "inline-flex";
        cp.el.style.left = `${Math.round(cs.x)}px`; cp.el.style.top = `${Math.round(cs.y)}px`;
        cp.el.className = "map-pin core-pin" + (sel && sel.kind === "core" ? " selected" : "");
        cp.txt.textContent = "🔮 AI Core";
        cp.badge.textContent = (this.state.cultists > 0 || this.state.tokens >= this.getTokenBurnCost()) ? "●" : "";
      } else cp.el.style.display = "none";

      // Locked Zone Pins on locked islands
      for (let z = 1; z < 4; z++) {
        const zp = this._pins[`zlock-${z}`], zs = this.engine.zoneScreens[z];
        if (z < uz || !inSafe(zs)) { zp.el.style.display = "none"; continue; }
        const cfg = ZONES[z], isNext = z === uz, canUnlock = isNext && this.state.cash >= cfg.cost;
        zp.el.style.display = "inline-flex";
        zp.el.style.left = `${Math.round(zs.x)}px`; zp.el.style.top = `${Math.round(zs.y)}px`;
        zp.el.className = "map-pin zone-lock-pin" + (canUnlock ? " affordable" : "");
        zp.txt.textContent = `${canUnlock ? "🔓" : "🔒"} ${isTr ? cfg.nameTr : cfg.nameEn} · ${fmtMoney(cfg.cost)}`;
      }
    },

    /* ==================== Contextual Popover ==================== */
    openPopover(node) {
      this.selectedNode = node;
      document.getElementById("map-popover").classList.add("open");
      this.buildPopoverDOM(); this.updatePopoverLive(); this.evaluateGuide();
    },
    closePopover() {
      this.selectedNode = null;
      document.getElementById("map-popover").classList.remove("open");
      this.evaluateGuide();
    },
    getSparklinePoints() {
      const pts = this.tokenHistory, min = 0.65, max = 2.45, w = 260, h = 40;
      return pts.map((v, i) => `${((i / (pts.length - 1)) * w).toFixed(1)},${(h - ((v - min) / (max - min)) * (h - 6) - 3).toFixed(1)}`).join(" ");
    },

    buildPopoverDOM() {
      const n = this.selectedNode; if (!n) return;
      const T = global.I18N, isTr = T.current === "tr";
      const titleEl = document.getElementById("pop-title"), body = document.getElementById("pop-body");

      if (n.kind === "pad") {
        const i = n.i, lv = this.state.levels[i], auto = this.state.managers[i] > 0;
        titleEl.textContent = `${TIERS[i].icon} ${T.tierName(i)}`;
        body.innerHTML = `
          <div class="chain-pill" id="pop-chain"></div>
          <div class="pop-stat"><span>${isTr ? "Seviye" : "Level"}</span><strong id="pop-lv"></strong></div>
          <div class="pop-stat"><span>${isTr ? "Gelir" : "Output"}</span><strong class="tabular" id="pop-out"></strong></div>
          <button class="btn tabular" id="pop-upg" type="button"></button>
          ${lv > 0 && !auto ? `<button class="btn tabular" id="pop-mgr" type="button"></button>` : ""}
          ${lv > 0 ? `<button class="btn tabular" id="pop-tap" type="button"></button>` : ""}`;
        bindHoldAction(document.getElementById("pop-upg"), () => this.buildOrUpgrade(i), 140);
        const bm = document.getElementById("pop-mgr"); if (bm) bm.addEventListener("click", () => this.hireOrAssign(i));
        bindHoldAction(document.getElementById("pop-tap"), () => this.tapStation(i), 130);
      } else if (n.kind === "core") {
        titleEl.textContent = isTr ? "🔮 Nöral Çekirdek & $AI" : "🔮 Neural Core & $AI";
        body.innerHTML = `
          <div class="pop-stat"><span>$AI Piyasa</span><strong class="tabular" id="pop-tok-stat"></strong></div>
          <svg class="sparkline-svg" viewBox="0 0 260 40" preserveAspectRatio="none">
            <polyline id="pop-spark-line" fill="none" stroke="#2ee59d" stroke-width="2.5" points="${this.getSparklinePoints()}"/>
          </svg>
          <div style="display:flex;gap:6px;">
            <button class="btn tabular" id="pop-sell" type="button" style="flex:1;"></button>
            <button class="btn tabular" id="pop-burn" type="button" style="flex:1;"></button>
          </div>
          <div style="display:flex;gap:6px;">
            <button class="btn tabular" id="pop-hire" type="button" style="flex:1;"></button>
            <button class="btn tabular" id="pop-distill" type="button" style="flex:1;"></button>
          </div>
          <button class="btn btn-gold" id="pop-ship" type="button" style="display:none;"></button>`;
        document.getElementById("pop-sell").addEventListener("click", () => this.sellTokens());
        document.getElementById("pop-burn").addEventListener("click", () => this.burnTokens());
        bindHoldAction(document.getElementById("pop-hire"), () => this.hireSpareDev(), 160);
        document.getElementById("pop-distill").addEventListener("click", () => this.distillDev());
        document.getElementById("pop-ship").addEventListener("click", () => this.shipModel());
      } else if (n.kind === "cool") {
        titleEl.textContent = isTr ? "🌡️ Soğutma & Çevre PR" : "🌡️ Cooling & Eco PR";
        let html = `
          <div class="pop-stat"><span>${isTr ? "Sıcaklık / Su" : "Temp / Water"}</span><strong class="tabular" id="pop-temp-stat"></strong></div>
          <div class="pop-stat"><span>${isTr ? "Halk PR / Verim" : "Eco PR / Mult"}</span><strong class="tabular" id="pop-pr-stat"></strong></div>
          <div style="display:flex;gap:6px;">
            <button class="btn btn-primary" id="pop-cool" type="button" style="flex:1;">❄️ -18°C</button>
            <button class="btn btn-ad" id="pop-pr" type="button" style="flex:1;">🌱 +20% PR</button>
          </div>`;
        COOLING_TECH.forEach((ct) => {
          if (this.state.opsTech[ct.id]) return;
          html += `<button class="btn tabular" data-ops="${ct.id}" type="button">${isTr ? ct.nameTr : ct.name} · ${fmtMoney(ct.cost)}</button>`;
        });
        body.innerHTML = html;
        document.getElementById("pop-cool").addEventListener("click", () => this.flushCool());
        document.getElementById("pop-pr").addEventListener("click", () => this.boostPr());
        body.querySelectorAll("[data-ops]").forEach((b) => b.addEventListener("click", () => this.buyOpsTech(b.dataset.ops)));
      }
      this.updatePopoverLive();
    },

    updatePopoverLive() {
      const n = this.selectedNode; if (!n) return;
      const isTr = global.I18N.current === "tr";
      if (n.kind === "pad") {
        const i = n.i, lv = this.state.levels[i], auto = this.state.managers[i] > 0;
        const cost = this.getUpgradeCost(i), canBuy = this.state.cash >= cost;
        const ch = this.getChainBadgeText(i), elCh = document.getElementById("pop-chain");
        if (elCh) { elCh.textContent = ch.text; elCh.className = "chain-pill" + (ch.ok ? "" : " starved"); }
        const elLv = document.getElementById("pop-lv"); if (elLv) elLv.textContent = `Lv.${lv} (${auto ? "AUTO" : "TAP"})`;
        const elOut = document.getElementById("pop-out");
        if (elOut) { const syn = TIERS[i].need ? (this.isTierFed(i) ? 2.5 : 0.35) : 1.0; elOut.textContent = `${fmtMoney((this.getTierPayout(i) * syn) / this.getTierCycle(i))}/s`; }
        const elUpg = document.getElementById("pop-upg");
        if (elUpg) { elUpg.textContent = `${lv === 0 ? (isTr ? "İNŞA ET" : "BUILD") : (isTr ? "YÜKSELT +1" : "UPGRADE +1")} · ${fmtMoney(cost)}`; elUpg.disabled = !canBuy; elUpg.className = "btn tabular" + (canBuy ? " btn-primary" : ""); }
        const elMgr = document.getElementById("pop-mgr");
        if (elMgr) {
          const mgrCost = this.state.cultists >= 1 ? 0 : this.getRecruitCost(), canMgr = this.state.cultists >= 1 || this.state.cash >= mgrCost;
          elMgr.textContent = `🧑‍💻 ${isTr ? "MÜHENDİS ATA" : "ASSIGN DEV"} ${mgrCost === 0 ? (isTr ? "(Boşta 1)" : "(1 Free)") : `· ${fmtMoney(mgrCost)}`}`;
          elMgr.disabled = !canMgr; elMgr.className = "btn tabular" + (canMgr ? " btn-ad" : "");
        }
        const elTap = document.getElementById("pop-tap");
        if (elTap) elTap.textContent = `💻 ${isTr ? "ÇALIŞTIR" : "RUN"} (+${fmtMoney(i === 0 ? this.getTapPower() : Math.max(this.getTapPower(), this.getTierPayout(i) * 0.45))})`;
      } else if (n.kind === "core") {
        const tok = Math.floor(this.state.tokens), sellVal = tok * this.getTokenUnitCash(), burn = this.getTokenBurnCost(), recCost = this.getRecruitCost(), grand = this.getPendingGrandCores();
        const ts = document.getElementById("pop-tok-stat"); if (ts) ts.textContent = `${this.tokenPrice.toFixed(2)}× · ${fmtInt(tok)} $AI`;
        const pl = document.getElementById("pop-spark-line"); if (pl) { pl.setAttribute("points", this.getSparklinePoints()); pl.setAttribute("stroke", this.tokenHistory[this.tokenHistory.length - 1] >= this.tokenHistory[this.tokenHistory.length - 2] ? "#2ee59d" : "#fb7185"); }
        const bs = document.getElementById("pop-sell"); if (bs) { bs.textContent = `${isTr ? "SAT" : "SELL"} ${fmtMoney(sellVal)}`; bs.disabled = tok < 1; bs.className = "btn tabular" + (tok >= 1 ? " btn-ad" : ""); }
        const bb = document.getElementById("pop-burn"); if (bb) { bb.textContent = `🔥 ${burn} → 🔮`; bb.disabled = this.state.tokens < burn; bb.className = "btn tabular" + (this.state.tokens >= burn ? " btn-gold" : ""); }
        const bh = document.getElementById("pop-hire"); if (bh) { bh.textContent = `+1 🧑‍💻 ${fmtMoney(recCost)}`; bh.disabled = this.state.cash < recCost; bh.className = "btn tabular" + (this.state.cash >= recCost ? " btn-primary" : ""); }
        const bd = document.getElementById("pop-distill"); if (bd) { bd.textContent = `⚡ ${isTr ? "DAMIT" : "DISTILL"} (${this.state.cultists})`; bd.disabled = this.state.cultists < 1; bd.className = "btn tabular" + (this.state.cultists >= 1 ? " btn-gold" : ""); }
        const bp = document.getElementById("pop-ship"); if (bp) { bp.style.display = grand >= 1 ? "inline-flex" : "none"; bp.textContent = `🚀 v${this.state.prestigeCount + 2}.0 (+${grand} 🔮)`; }
      } else if (n.kind === "cool") {
        const temp = Math.round(this.getCurrentTemp()), pr = this.getPrRating(), w = this.getWaterUsage();
        const ts = document.getElementById("pop-temp-stat"); if (ts) ts.textContent = `${temp}°C · ${w.toFixed(1)} L/s`;
        const ps = document.getElementById("pop-pr-stat"); if (ps) ps.textContent = `${pr}% · ×${this.getOpsMult().toFixed(2)}`;
        document.querySelectorAll("#pop-body [data-ops]").forEach((b) => {
          const ct = COOLING_TECH.find((x) => x.id === b.dataset.ops); if (!ct) return;
          const ok = this.state.cash >= ct.cost; b.disabled = !ok; b.className = "btn tabular" + (ok ? " btn-primary" : "");
        });
      }
    },

    /* ==================== Objectives & Drone ==================== */
    getCurrentObjective() {
      const idx = Math.min(this.state.missionIdx || 0, OBJECTIVES.length - 1);
      const o = OBJECTIVES[idx];
      let cur = 0;
      if (o.kind === "taps") cur = this.state.tapsTotal;
      else if (o.kind === "merges") cur = this.state.mergesTotal;
      else if (o.kind === "feeds") cur = this.state.feedsTotal;
      else if (o.kind === "zone") cur = this.state.unlockedZones;
      else if (o.kind === "tier") cur = this.state.levels[o.tier] || 0;
      else if (o.kind === "mgr") cur = this.state.managers[o.tier] || 0;
      return { ...o, cur, ready: cur >= o.target };
    },
    claimObjective() {
      const o = this.getCurrentObjective();
      if (!o.ready) {
        if (o.kind === "merges" || o.kind === "feeds") this.openMergeModal();
        else if (o.kind === "zone") this.selectZone(o.target - 1);
        else if (o.kind === "tier" || o.kind === "mgr") { this.selectZone(TIERS[o.tier].zone); this.openPopover({ kind: "pad", i: o.tier }); }
        else this.tapStation(0);
        return;
      }
      this.addCash(o.reward);
      this.state.missionIdx = (this.state.missionIdx || 0) + 1;
      global.AudioFX.playMission(); this.showToast(`🎯 +${fmtMoney(o.reward)}!`);
      this.updateHUD(); this.updateZoneNav(); this.updatePopoverLive(); this.saveState();
    },

    spawnDrone() { if (this.droneActive) return; this.droneActive = true; this.droneLife = 28; document.getElementById("drone-alert").classList.add("visible"); global.AudioFX.playDrone(); },
    openDroneModal() {
      if (!this.droneActive) return;
      this.droneActive = false; this.droneTimer = 42 + Math.random() * 20;
      document.getElementById("drone-alert").classList.remove("visible"); document.getElementById("drone-hitbox").classList.remove("visible");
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
      global.AudioFX.playMilestone(); this.engine.triggerVFX(-1, true);
      this.updateHUD(); this.updateZoneNav(); this.saveState();
    },

    /* ==================== VFX & Bubbles ==================== */
    spawnFloatPop(x, y, text, crit) {
      const layer = document.getElementById("vfx-layer"); if (!layer || layer.childElementCount > 18) return;
      const el = document.createElement("div"); el.className = "float-pop tabular" + (crit ? " crit" : "");
      el.textContent = text; el.style.left = `${x}px`; el.style.top = `${y}px`;
      layer.appendChild(el); setTimeout(() => el.remove(), 900);
    },
    spawnSpeechBubble(text, isWorker, tierIdx) {
      const layer = document.getElementById("bubble-layer"); if (!layer || layer.childElementCount > 3) return;
      const s = tierIdx === 0 ? this.engine.playerScreen : this.engine.workerScreens[tierIdx];
      let x = Math.max(115, Math.min(window.innerWidth - 115, s && s.visible ? s.x : window.innerWidth * 0.5));
      let y = Math.max(100, Math.min(window.innerHeight - 160, s && s.visible ? s.y - 38 : window.innerHeight * 0.45));
      const el = document.createElement("div"); el.className = "speech-bubble" + (isWorker ? " worker" : "");
      el.textContent = text; el.style.left = `${x}px`; el.style.top = `${y}px`;
      layer.appendChild(el); setTimeout(() => el.remove(), 3200);
    },
    showToast(msg) {
      const stack = document.getElementById("toast-stack"); if (!stack) return;
      if (stack.childElementCount > 2) stack.firstElementChild.remove();
      const el = document.createElement("div"); el.className = "toast"; el.textContent = msg;
      stack.appendChild(el); setTimeout(() => el.remove(), 2600);
    },
    showNextJoke(initial) {
      const list = global.I18N.jokes(); if (!list || !list.length) return;
      this.jokeIdx = initial ? Math.floor(Math.random() * list.length) : (this.jokeIdx + 1) % list.length;
      document.getElementById("ticker-text").textContent = list[this.jokeIdx];
    },

    /* ==================== Main Loop ==================== */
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
            const syn = this.consumeAndProduceChain(i, c);
            this.addCash(this.getTierPayout(i) * syn * c);
            this.state.cyclesTotal += c;
          }
        }
      }
      this.state.tokens += this.getTokenMintRate() * dt;
      if (this.state.tempBoostOffset > 0) this.state.tempBoostOffset = Math.max(0, this.state.tempBoostOffset - dt * 0.45);
      if (this.state.prBoostOffset > 0) this.state.prBoostOffset = Math.max(0, this.state.prBoostOffset - dt * 0.35);

      // Passive Merge Energy recharge (1 per 3.5s)
      this.energyAccum += dt;
      if (this.energyAccum >= 3.5) {
        this.energyAccum = 0;
        if (this.state.mergeEnergy < this.state.mergeMaxEnergy) {
          this.state.mergeEnergy += 1;
          if (document.getElementById("modal-merge").classList.contains("open")) {
            document.getElementById("merge-energy-txt").textContent = `${Math.floor(this.state.mergeEnergy)}/${this.state.mergeMaxEnergy}`;
          }
        }
      }

      this.tokenAccum += dt;
      if (this.tokenAccum >= 2.5) {
        this.tokenAccum = 0; this.tokenPhase += 0.5;
        this.tokenPrice = Math.max(0.7, Math.min(2.4, 1.35 + Math.sin(this.tokenPhase) * 0.55 + (Math.random() - 0.5) * 0.3));
        this.tokenHistory.push(this.tokenPrice); if (this.tokenHistory.length > 20) this.tokenHistory.shift();
      }

      if (!this.droneActive) { this.droneTimer -= dt; if (this.droneTimer <= 0) this.spawnDrone(); }
      else { this.droneLife -= dt; if (this.droneLife <= 0) { this.droneActive = false; this.droneTimer = 45; document.getElementById("drone-alert").classList.remove("visible"); } }

      this.bubbleAccum += dt;
      if (this.bubbleAccum >= 7.5) {
        this.bubbleAccum = 0;
        if (this.state.unlockedZones >= 3 && this.getPrRating() < 75 && Math.random() < 0.6) this.spawnSpeechBubble(global.I18N.ecoBubble(), true, 0);
        else {
          const w = []; for (let i = 1; i < TIERS.length; i++) if (this.state.levels[i] > 0 && this.state.managers[i] > 0) w.push(i);
          if (w.length > 0 && Math.random() < 0.7) this.spawnSpeechBubble(global.I18N.workerBubble(), true, w[Math.floor(Math.random() * w.length)]);
        }
      }

      this.jokeTimer += dt;
      if (this.jokeTimer >= 7.0) { this.jokeTimer = 0; this.showNextJoke(false); }

      this.engine.updateState({
        levels: this.state.levels, managers: this.state.managers,
        unlockedZones: this.state.unlockedZones,
        overclock: false, prestigeTier: this.state.prestigeCount,
        droneActive: this.droneActive,
        heatLevel: Math.max(0, Math.min(1, (this.getCurrentTemp() - 35) / 60)),
        prLevel: this.getPrRating() / 100
      });
      this.engine.render(ts);
      this.updateMapPins();

      const hb = document.getElementById("drone-hitbox");
      if (this.droneActive && this.engine.droneScreen.visible) {
        hb.classList.add("visible"); hb.style.left = `${Math.round(this.engine.droneScreen.x)}px`; hb.style.top = `${Math.round(this.engine.droneScreen.y)}px`;
      } else hb.classList.remove("visible");

      if (this._canvasHold && this._canvasHold.active && !this._canvasHold.moved && !this.selectedNode) {
        this._canvasHold.accum += dt;
        if (this._canvasHold.accum >= 0.14) {
          this._canvasHold.accum = 0; this._canvasHold.didHold = true;
          this.tapStation(0, this._canvasHold.x, this._canvasHold.y);
        }
      }

      this.uiAccum += dt;
      if (this.uiAccum >= 0.18) {
        this.uiAccum = 0;
        this.updateHUD(); this.updateZoneNav();
        if (this.selectedNode) this.updatePopoverLive();
        this.checkStoryTriggers();
      }
      this.saveAccum += dt;
      if (this.saveAccum >= 5) { this.saveAccum = 0; this.saveState(); }
    },

    updateHUD() {
      const isTr = global.I18N.current === "tr";
      document.getElementById("pill-cash").textContent = fmtMoney(this.state.cash);
      document.getElementById("pill-compute").textContent = `⚡ ${fmtInt(this.state.compute)}`;
      document.getElementById("pill-data").textContent = `📦 ${fmtInt(this.state.data)}`;
      document.getElementById("pill-tokens").textContent = `🪙 ${fmtInt(this.state.tokens)}`;
      document.getElementById("pill-weights").textContent = `🔮 ${fmtInt(this.state.params)}`;
      document.getElementById("pill-rate").textContent = `${fmtMoney(this.getAutoRate())}/s`;

      const o = this.getCurrentObjective(), pill = document.getElementById("objective-pill");
      pill.classList.toggle("claimable", o.ready);
      document.getElementById("obj-title").textContent = `${isTr ? o.labelTr : o.labelEn} (${Math.min(o.cur, o.target)}/${o.target})`;
      document.getElementById("obj-reward").textContent = o.ready ? (isTr ? "TOPLA!" : "CLAIM!") : `+${fmtMoney(o.reward)}`;
    },

    /* ==================== Canvas Panning & Bindings ==================== */
    bindCanvas(canvas) {
      this._canvasHold = { active: false, moved: false, didHold: false, x: 0, y: 0, accum: 0 };
      canvas.addEventListener("pointerdown", (e) => {
        this._canvasHold = { active: true, moved: false, didHold: false, x: e.clientX, y: e.clientY, accum: 0 };
        try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
      });
      canvas.addEventListener("pointermove", (e) => {
        const h = this._canvasHold; if (!h.active) return;
        const dx = e.clientX - h.x, dy = e.clientY - h.y;
        if (Math.hypot(dx, dy) > 7) h.moved = true;
        if (h.moved) {
          // Smooth overworld map panning (Idle Cult Empire style!)
          const panSpeed = 0.024 * (this.engine.dist / 12);
          this.engine.targetCamTarget[0] = Math.max(-13, Math.min(13, this.engine.targetCamTarget[0] - dx * panSpeed));
          this.engine.targetCamTarget[2] = Math.max(-9, Math.min(9, this.engine.targetCamTarget[2] - dy * panSpeed));
          h.x = e.clientX; h.y = e.clientY;
        }
      });
      canvas.addEventListener("pointerup", (e) => {
        const h = this._canvasHold;
        if (h.active && !h.moved && !h.didHold) {
          if (this.selectedNode) this.closePopover();
          else this.tapStation(0, e.clientX, e.clientY);
        }
        h.active = false;
      });
      canvas.addEventListener("pointercancel", () => { this._canvasHold.active = false; });
      canvas.addEventListener("wheel", (e) => {
        e.preventDefault();
        this.engine.targetDist = Math.max(8.0, Math.min(24, this.engine.targetDist + e.deltaY * 0.012));
      }, { passive: false });
    },

    bindUI() {
      document.querySelectorAll("[data-zone]").forEach((b) => b.addEventListener("click", () => this.selectZone(Number(b.dataset.zone))));
      document.getElementById("btn-overview").addEventListener("click", () => this.engine.focusOverview());
      document.getElementById("pop-close").addEventListener("click", () => this.closePopover());
      document.getElementById("objective-pill").addEventListener("click", () => this.claimObjective());
      document.getElementById("news-ticker").addEventListener("click", () => { this.showNextJoke(false); this.jokeTimer = 0; });

      // Merge modal buttons
      document.getElementById("btn-close-merge").addEventListener("click", () => this.closeMergeModal());
      document.getElementById("btn-merge-spawn").addEventListener("click", () => this.spawnMergeItem());
      document.getElementById("btn-merge-trash").addEventListener("click", () => this.trashSelectedMerge());

      document.getElementById("drone-hitbox").addEventListener("click", () => this.openDroneModal());
      document.getElementById("drone-alert").addEventListener("click", () => this.openDroneModal());
      document.getElementById("btn-close-drone").addEventListener("click", () => document.getElementById("modal-drone").classList.remove("open"));
      document.getElementById("btn-drone-claim").addEventListener("click", () => this.claimDrone(false));
      document.getElementById("btn-drone-ad").addEventListener("click", async () => { if (await global.PortalSDK.showRewardedAd("Drone 3x")) this.claimDrone(true); });

      document.getElementById("btn-story-ok").addEventListener("click", () => { document.getElementById("modal-story").classList.remove("open"); this.evaluateGuide(); });
      document.getElementById("btn-story-log").addEventListener("click", () => this.openLatestStory());
      document.getElementById("btn-guide-skip").addEventListener("click", () => { this.state.guideDone = true; this.evaluateGuide(); this.saveState(); });
      document.getElementById("btn-replay-guide").addEventListener("click", () => {
        this.state.guideDone = false; this.state.guideStep = 0; this._lastGuideKey = null;
        document.getElementById("modal-settings").classList.remove("open"); this.evaluateGuide(); this.saveState();
      });

      document.getElementById("btn-mute").addEventListener("click", () => {
        this.state.muted = !this.state.muted; global.AudioFX.setMuted(this.state.muted);
        document.getElementById("btn-mute").textContent = this.state.muted ? "🔇" : "🔊"; this.saveState();
      });
      document.getElementById("btn-lang").addEventListener("click", () => document.getElementById("modal-settings").classList.add("open"));
      document.getElementById("btn-settings").addEventListener("click", () => document.getElementById("modal-settings").classList.add("open"));
      document.getElementById("btn-close-settings").addEventListener("click", () => document.getElementById("modal-settings").classList.remove("open"));
      document.querySelectorAll("[data-quality]").forEach((b) => {
        b.addEventListener("click", () => {
          this.state.quality = b.dataset.quality; this.engine.setQuality(this.state.quality);
          document.querySelectorAll("[data-quality]").forEach((x) => x.classList.toggle("active", x === b)); this.saveState();
        });
      });
      document.getElementById("btn-ad-2x").addEventListener("click", async () => {
        if (await global.PortalSDK.showRewardedAd("2x Profit")) { this.state.ad2xEnd = Date.now() + AD_2X_MS; this.showToast("⚡ 2× Kâr (4s)!"); this.saveState(); }
      });
      document.getElementById("btn-reset-save").addEventListener("click", () => {
        if (!confirm(global.I18N.t("gfxResetConfirm"))) return;
        const lang = this.state.lang; this.state = createDefaultState(); this.state.lang = lang; this._lastGuideKey = null;
        this.closePopover(); this.closeMergeModal(); document.getElementById("modal-settings").classList.remove("open");
        this.engine.focusZone(0); this.updateZoneNav(); this.updateHUD(); this.checkStoryTriggers(); this.evaluateGuide(); this.saveState();
      });
    },

    applyLang() {
      const T = global.I18N;
      document.documentElement.lang = T.current;
      document.getElementById("btn-lang-label").textContent = T.current.toUpperCase();
      document.getElementById("btn-mute").textContent = this.state.muted ? "🔇" : "🔊";
      const grid = document.getElementById("lang-grid");
      grid.innerHTML = T.languages.map((l) => `<button class="btn lang-btn ${l.code === T.current ? "active" : ""}" data-l="${l.code}" type="button" style="min-height:36px;padding:0 8px;font-size:12px;">${l.flag} ${l.label}</button>`).join("");
      grid.querySelectorAll("[data-l]").forEach((b) => {
        b.addEventListener("click", () => {
          this.state.lang = b.dataset.l; T.setLang(this.state.lang); this._lastGuideKey = null;
          this.applyLang(); this.showNextJoke(true); this.updateZoneNav(); this.buildPopoverDOM(); this.evaluateGuide(); this.updateHUD(); this.saveState();
        });
      });
    },

    saveState() { try { this.state.lastSaved = Date.now(); localStorage.setItem(SAVE_KEY, JSON.stringify(this.state)); } catch (_) {} },
    loadState() {
      try {
        const s = JSON.parse(localStorage.getItem(SAVE_KEY) || "null");
        if (s && typeof s === "object") {
          this.state = { ...createDefaultState(), ...s };
          if (!Array.isArray(this.state.levels) || this.state.levels.length < 6) this.state.levels = [1,0,0,0,0,0];
          if (!Array.isArray(this.state.managers) || this.state.managers.length < 6) this.state.managers = [0,0,0,0,0,0];
          if (!Array.isArray(this.state.progress) || this.state.progress.length < 6) this.state.progress = [0,0,0,0,0,0];
          if (!Array.isArray(this.state.mergeGrid) || this.state.mergeGrid.length !== 16) { this.state.mergeGrid = createDefaultState().mergeGrid; }
          if (!Array.isArray(this.state.ariaOrders) || this.state.ariaOrders.length < 2) { this.state.ariaOrders = createDefaultState().ariaOrders; }
          if (typeof this.state.unlockedZones !== "number" || this.state.unlockedZones < 1) this.state.unlockedZones = 1;
          if (!this.state.opsTech || typeof this.state.opsTech !== "object") this.state.opsTech = {};
          if (!this.state.storySeen || typeof this.state.storySeen !== "object") this.state.storySeen = {};
        }
      } catch (_) {}
    }
  };

  window.addEventListener("DOMContentLoaded", () => Game.init());
  global.AIEmpireGame = Game;
})(window);
