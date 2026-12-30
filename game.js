/* AI Empire v3 — Authentic AdVenture Capitalist + AdVenture Communist Core
 * - Exact AdCap Earth 10-tier curve (costs, coefficients, cycle times, manager costs, speed halvings)
 * - Authentic AdComm mission queues per Rank (2 slots Ranks 1–2, 3 slots Rank 3+, 7 mission types)
 * - Zero confusing Compute Burst button: tap facilities directly (or 3D core to start idle manual tiers)
 * - Textless 3D-tracked drone hit target (no text floating over the 3D drone)
 * - True contextual in-game guide tips (appear naturally when relevant, never stacked back-to-back)
 */
(function (global) {
  "use strict";

  const SAVE_KEY = "ai_empire_v4_save";

  /* ==================== Exact AdVenture Capitalist 10-Tier Curve ==================== */
  const TIERS = [
    { id: 0, icon: "LT", baseCost: 3.738,        costMult: 1.07, baseRev: 1,           cycle: 0.6,     mgrCost: 1000 },
    { id: 1, icon: "GP", baseCost: 60,           costMult: 1.15, baseRev: 60,          cycle: 3.0,     mgrCost: 15000 },
    { id: 2, icon: "LQ", baseCost: 720,          costMult: 1.14, baseRev: 540,         cycle: 6.0,     mgrCost: 100000 },
    { id: 3, icon: "DC", baseCost: 8640,         costMult: 1.13, baseRev: 4320,        cycle: 12.0,    mgrCost: 500000 },
    { id: 4, icon: "BF", baseCost: 103680,       costMult: 1.12, baseRev: 51840,       cycle: 24.0,    mgrCost: 1200000 },
    { id: 5, icon: "MF", baseCost: 1244160,      costMult: 1.11, baseRev: 622080,      cycle: 96.0,    mgrCost: 10000000 },
    { id: 6, icon: "FC", baseCost: 14929920,     costMult: 1.10, baseRev: 7464960,     cycle: 384.0,   mgrCost: 111111111 },
    { id: 7, icon: "LU", baseCost: 179159040,    costMult: 1.09, baseRev: 89579520,    cycle: 1536.0,  mgrCost: 555555555 },
    { id: 8, icon: "QS", baseCost: 2149908480,   costMult: 1.08, baseRev: 1074954240,  cycle: 6144.0,  mgrCost: 10000000000 },
    { id: 9, icon: "DS", baseCost: 25798901760,  costMult: 1.07, baseRev: 29668737024, cycle: 36864.0, mgrCost: 100000000000 }
  ];

  const SPEED_MILESTONES = [25, 50, 100, 200, 300, 400];
  const PROFIT_MILESTONES = [500, 600, 750, 1000];

  const UPGRADES = [
    { id: "u0",  name: "Garage Ramen Sprint",           nameTr: "Garaj Noodle Maratonu",              quote: "6 months of instant noodles + 1 folding table = unicorn.",      quoteTr: "6 ay hazır noodle + 1 katlanır masa = unicorn.",                       cost: 5000,            type: "tier",  tier: 0, mult: 3 },
    { id: "u1",  name: "Leather Jacket Keynote",        nameTr: "Deri Ceketli Lansman",               quote: "The more GPUs you buy, the more you save!",                     quoteTr: "Ne kadar çok GPU alırsan o kadar tasarruf edersin!",                    cost: 35000,           type: "tier",  tier: 1, mult: 3 },
    { id: "u2",  name: "Artisanal Mineral Oil",         nameTr: "El Yapımı Mineral Yağ",              quote: "Still cheaper per liter than printer cyan ink.",                quoteTr: "Litresi hâlâ yazıcı kartuşundan daha ucuz.",                            cost: 250000,          type: "tier",  tier: 2, mult: 3 },
    { id: "u3",  name: "$999 Pro Monitor Stand",        nameTr: "$999 Pro Monitör Ayağı",             quote: "Our bravest aluminum rectangle yet.",                           quoteTr: "Şimdiye kadarki en cesur alüminyum dikdörtgenimiz.",                    cost: 500000,          type: "tier",  tier: 3, mult: 3 },
    { id: "u4",  name: "Windows 99% Update Blocker",    nameTr: "Windows %99 Güncelleme Kalkanı",     quote: "No more forced reboots mid-training.",                          quoteTr: "Eğitimin ortasında zorla yeniden başlatmaya son.",                      cost: 1500000,         type: "all",   mult: 2 },
    { id: "u5",  name: "Low-Poly Cyber-Arms",           nameTr: "Düşük Poligonlu Siber Kollar",       quote: "Looks like an LOD bug, lifts 4 tons.",                          quoteTr: "3D render hatası gibi duruyor ama 4 ton kaldırıyor.",                   cost: 5000000,         type: "tier",  tier: 4, mult: 3 },
    { id: "u6",  name: "Closed-Source Open Weights",    nameTr: "Kapalı Kaynaklı 'Açık' Ağırlıklar",  quote: "Proudly open-sourced the logo and README.",                     quoteTr: "Logomuzu ve README dosyamızı gururla açık kaynak yaptık.",              cost: 25000000,        type: "tier",  tier: 5, mult: 3 },
    { id: "u7",  name: "'Agentic' Pitch Deck",          nameTr: "'Agentic' Yatırımcı Sunumu",         quote: "Say 'Agentic' 14 times per slide to unlock $50M.",              quoteTr: "Slaytta 14 kez 'Agentic' de, $50M yatırım anında gelsin.",              cost: 50000000,        type: "all",   mult: 3 },
    { id: "u8",  name: "Clippy's Revenge (+10% Crit)",  nameTr: "Ataş Asistan'ın İntikamı (+%10)",    quote: "Looks like you're building AGI! Need help?",                    quoteTr: "Görünüşe göre AGI kuruyorsun! Yardım edeyim mi?",                       cost: 120000000,       type: "crit",  add: 0.10 },
    { id: "u9",  name: "Polite Apology Filter",         nameTr: "Kibar Özür Filtresi",                quote: "4-paragraph apology after melting the power grid.",             quoteTr: "Şebekeyi erittikten sonra 4 paragraf kibar özür yazar.",                cost: 500000000,       type: "tier",  tier: 6, mult: 3 },
    { id: "u10", name: "Mars Missed Delivery",          nameTr: "Mars'ı Iskalayan Kargo",             quote: "Aimed for Mars, landed right on our Lunar Uplink.",             quoteTr: "Mars'a fırlatıldı, yanlışlıkla Ay Uydumuza indi.",                      cost: 1500000000,      type: "tier",  tier: 7, mult: 3 },
    { id: "u11", name: "14nm++++++++++ Stabilizer",     nameTr: "14nm++++++++++ Dengeleyici",         quote: "Legacy chipmaker swears one more '+' fixes it.",                quoteTr: "Köklü çip devi bir '+' daha eklerse çözüleceğine yeminli.",             cost: 8000000000,      type: "tier",  tier: 8, mult: 3 },
    { id: "u12", name: "Dark Mode for Earth",           nameTr: "Dünya için Karanlık Mod",            quote: "PR spin for accidentally eclipsing 3 countries.",               quoteTr: "Yanlışlıkla 3 ülkeyi karartmanın halkla ilişkiler kılıfı.",             cost: 25000000000,     type: "tier",  tier: 9, mult: 3 },
    { id: "u13", name: "Domain '.ai' Valuation Hack",   nameTr: "'.ai' Alan Adı Değerleme Hilesi",    quote: "Swapped .com for .ai — instant 3× valuation.",                  quoteTr: ".com'u .ai yapınca şirket değeri anında 3'e katlandı.",                 cost: 75000000000,     type: "all",   mult: 3 },
    { id: "u14", name: "3 AM Vibe-Code Compiler",       nameTr: "Gece 3 Vibe-Coding Derleyicisi",     quote: "18,000 lines of AI code. Works. Do not touch it.",              quoteTr: "18.000 satır AI kodu. Çalışıyor. Sakın dokunma.",                       cost: 300000000000,    type: "speed", mult: 1.5 },
    { id: "u15", name: "Friday-Fired, Monday-Rehired",  nameTr: "Cuma Kovul, Pazartesi Geri Dön",     quote: "Peak Silicon Valley boardroom drama unlocks ×5.",               quoteTr: "Zirve yönetim kurulu draması ×5 sinerji açar.",                         cost: 2500000000000,   type: "all",   mult: 5 },
    { id: "u16", name: "2012 Garage Laptop Miracle",    nameTr: "2012 Garaj Laptopu Mucizesi",        quote: "Still holding up half the global cloud alone.",                 quoteTr: "Hâlâ küresel bulutun yarısını tek başına ayakta tutuyor.",              cost: 10000000,        type: "tier",  tier: 0, mult: 5 },
    { id: "u17", name: "$6M Budget Shock Array",        nameTr: "$6M Bütçe Şoku Dizisi",              quote: "400 Silicon Valley pitch decks burst into flames.",             quoteTr: "Silikon Vadisi'nde 400 sunumu anında çöpe attırdı.",                    cost: 100000000,       type: "tier",  tier: 1, mult: 5 },
    { id: "u18", name: "Neon Energy Drink Coolant",     nameTr: "Enerji İçecekli Soğutma",            quote: "Intern spilled caffeine in the tank — GPUs never sleep.",       quoteTr: "Stajyer tanka enerji içeceği döktü — GPU'lar hiç uyumuyor.",            cost: 1000000000,      type: "tier",  tier: 2, mult: 5 },
    { id: "u19", name: "Killed Chat App #4 Vault",      nameTr: "4. Kapatılan Mesajlaşma Kasası",     quote: "Launched Monday, shut down Wednesday lunch.",                   quoteTr: "Pazartesi açıldı, Çarşamba öğle arasında fişi çekildi.",                cost: 10000000000,     type: "tier",  tier: 3, mult: 5 },
    { id: "u20", name: "VR Legs Firmware v2",           nameTr: "VR Bacak Yazılımı v2",               quote: "Avatars finally got legs; checking if anyone logged in.",       quoteTr: "Avatarlara bacak geldi; içeride kimse var mı bakılıyor.",               cost: 100000000000,    type: "tier",  tier: 4, mult: 5 },
    { id: "u21", name: "Per-Core License Shield",       nameTr: "Çekirdek Başı Lisans Kalkanı",       quote: "Dodged a quadrillion-dollar database audit bill.",              quoteTr: "Dyson güneş aynası lisansından katrilyon dolar kurtardı.",              cost: 100000000000000, type: "all",   mult: 7 }
  ];

  /* ==================== AdComm-Style 22 Collectible Cards (4 Rarities) ==================== */
  const RARITY_META = {
    common:  { order: 0, baseCopies: 2, copyGrowth: 2.2, baseShards: 40 },
    rare:    { order: 1, baseCopies: 2, copyGrowth: 2.2, baseShards: 80 },
    epic:    { order: 2, baseCopies: 1, copyGrowth: 2.2, baseShards: 160 },
    supreme: { order: 3, baseCopies: 1, copyGrowth: 2.5, baseShards: 350 }
  };

  const SPECIAL_CARDS = [
    // 5 Rare (Gold)
    { id: "c_r0", rarity: "rare", icon: "GF", kind: "tierGroup", tiers: [0, 1, 2], multPerLv: 1.6,
      name: "Garage Founder", nameTr: "Garaj Kurucusu",
      quote: "Folding table + Wi-Fi = billion-dollar dream.", quoteTr: "Katlanır masa + Wi-Fi = milyar dolarlık rüya." },
    { id: "c_r1", rarity: "rare", icon: "LJ", kind: "tierGroup", tiers: [3, 4, 5], multPerLv: 1.6,
      name: "Leather Jacket Visionary", nameTr: "Deri Ceketli Vizyoner",
      quote: "Fresh GPUs straight out of the kitchen oven!", quoteTr: "Fırından taze GPU çıkardı!" },
    { id: "c_r2", rarity: "rare", icon: "OB", kind: "tierGroup", tiers: [6, 7, 8, 9], multPerLv: 1.6,
      name: "Orbital Billionaire", nameTr: "Yörünge Milyarderi",
      quote: "Missed Mars, boosted late-game output anyway.", quoteTr: "Mars'ı ıskaladı ama geç oyun kârını katladı." },
    { id: "c_r3", rarity: "rare", icon: "CR", kind: "critBonus", addPerLv: 1.5,
      name: "Crit Overcharger", nameTr: "Kritik Çekirdek",
      quote: "Power meter spins like a turbine on crits.", quoteTr: "Kritik vuruşta elektrik sayacı fırlar." },
    { id: "c_r4", rarity: "rare", icon: "SH", kind: "shardBoost", pctPerLv: 0.20,
      name: "Supply Capsule Hacker", nameTr: "Kapsül Avcısı",
      quote: "Finds extra Compute Shards in every crate.", quoteTr: "Her sandığın dibinden ekstra Parça çıkarır." },

    // 4 Epic (Violet)
    { id: "c_e0", rarity: "epic", icon: "VC", kind: "speed", addPerLv: 0.18,
      name: "3 AM Vibe-Coder", nameTr: "Gece 3 Vibe-Coder",
      quote: "Nobody knows how it works, but it runs fast.", quoteTr: "Nasıl çalıştığını bilen yok ama ışık hızında." },
    { id: "c_e1", rarity: "epic", icon: "SB", kind: "discount", pctPerLv: 0.07,
      name: "Silicon Bargainer", nameTr: "Çip Pazarlıkçısı",
      quote: "Negotiated 14nm++++++++++ bulk discounts.", quoteTr: "Toptan çip pazarlığıyla tesis maliyetini kırar." },
    { id: "c_e2", rarity: "epic", icon: "LH", kind: "critChance", addPerLv: 0.04,
      name: "Lucky Hallucination", nameTr: "Şanslı Halüsinasyon",
      quote: "Hallucinated the math, multiplied the revenue.", quoteTr: "Yanlış hesapladı ama kârı katladı." },
    { id: "c_e3", rarity: "epic", icon: "CW", kind: "allProfit", multPerLv: 1.45,
      name: "ClosedWeights Architect", nameTr: "KapalıKaynak Mimarı",
      quote: "Open-sourced the README, skyrocketed valuation.", quoteTr: "Sadece README açıp değerlemeyi katladı." },

    // 3 Supreme / Mythic (Prismatic Crimson-Gold)
    { id: "c_s0", rarity: "supreme", icon: "Ω", kind: "allProfit", multPerLv: 2.0,
      name: "AGI Singularity", nameTr: "AGI Tekilliği",
      quote: "Rewrote its own weights and optimized reality.", quoteTr: "Kendi ağırlıklarını yazıp evreni optimize etti." },
    { id: "c_s1", rarity: "supreme", icon: "QT", kind: "speedMult", multPerLv: 1.4,
      name: "Quantum Chronomancer", nameTr: "Kuantum Zaman Bükücü",
      quote: "Finishes production cycles before they begin.", quoteTr: "Üretim döngüsü daha başlamadan biter." },
    { id: "c_s2", rarity: "supreme", icon: "SZ", kind: "angelLord", angelPctPerLv: 3, discPerLv: 0.10,
      name: "Series-Z Architect", nameTr: "Seri-Z Mimarı",
      quote: "Raised Series-Z from the entire galaxy.", quoteTr: "Tek sunumla tüm galaksiden Seri-Z topladı." }
  ];

  const CARDS = [
    ...TIERS.map((t, i) => ({ id: `c_t${i}`, rarity: "common", icon: t.icon, kind: "tier", tier: i })),
    ...SPECIAL_CARDS
  ];

  /* ==================== Spendable Neural Core Allocation Upgrades ==================== */
  const ANGEL_UPGRADES = [
    { id: "au0", cost: 15,    type: "allProfit", mult: 3,   name: "Seed Compute Fund",      nameTr: "Tohum Hesaplama Fonu",     desc: "All Profits ×3",                   descTr: "Tüm Kazançlar ×3" },
    { id: "au1", cost: 40,    type: "tierFree",  tier: 0, mult: 7, freeQty: 25, name: "Garage Accelerator", nameTr: "Garaj Hızlandırma", desc: "Garage Laptop ×7 & +25 Free", descTr: "Garaj Laptopu ×7 ve +25 Bedava" },
    { id: "au2", cost: 90,    type: "angelPct",  addPct: 2, name: "Core Efficiency I",      nameTr: "Çekirdek Verimi I (+%2)",  desc: "+2% bonus per Core (2% → 4%)",     descTr: "Çekirdek başı +%2 ekstra güç" },
    { id: "au3", cost: 250,   type: "tierPair",  tiers: [1, 2], mult: 5, name: "GPU Supercluster", nameTr: "GPU Süper Küme",      desc: "GPU Rig & Immersion Tank ×5",      descTr: "GPU Rigi ve Soğutma Tankı ×5" },
    { id: "au4", cost: 750,   type: "speed",     mult: 2,   name: "Neural Overdrive",       nameTr: "Nöral Hız Aşırtma",        desc: "ALL Facility Speeds ×2",           descTr: "TÜM Tesis Hızları ×2" },
    { id: "au5", cost: 2000,  type: "angelPct",  addPct: 4, name: "Core Efficiency II",     nameTr: "Çekirdek Verimi II (+%4)", desc: "+4% bonus per Core",               descTr: "Çekirdek başı +%4 ekstra güç" },
    { id: "au6", cost: 7500,  type: "allProfit", mult: 5,   name: "Series-Z Hyper Valuation",nameTr: "Seri-Z Hiper Değerleme",  desc: "All Profits ×5",                   descTr: "Tüm Kazançlar ×5" },
    { id: "au7", cost: 30000, type: "cosmic",    mult: 9, addPct: 6, name: "Cosmic Tensor Council", nameTr: "Kozmik Tensör Konsülü", desc: "All Profits ×9 & +6% per Core", descTr: "Tüm Kazançlar ×9 & Çekirdek başı +%6" }
  ];

  const PRESTIGE_DIVISOR = 2000000000; // $2B lifetime = 1st Neural Core (Monte Carlo tuned: ~46m Run 1 F2P, ~33m Ad)
  const BASE_REV_SCALE = 0.55;         // Tuned base output multiplier so walls feel meaningful
  const COMMON_CARD_MULT = 1.6;        // Balanced per-level multiplier for permanent Common cards
  const TIME_WARP_COOLDOWN_MS = 15 * 60 * 1000;
  const FREE_CAPSULE_COOLDOWN_MS = 2 * 3600 * 1000; // Free Supply Capsule every 2 hours
  const AD_CAPSULE_COOLDOWN_MS = 60 * 60 * 1000;    // Ad Supply Capsule once per hour

  /* ==================== Formatters ==================== */
  const SUFFIXES = ["", "K", "M", "B", "T", "Qa", "Qi", "Sx", "Sp", "Oc", "No", "Dc", "Ud", "Dd", "Td"];
  function fmtMoney(n) {
    if (!isFinite(n) || n < 0) return "$0";
    if (n < 1000) return "$" + (n < 10 ? n.toFixed(2).replace(/\.00$/, "") : Math.floor(n).toLocaleString("en-US"));
    let tier = Math.floor(Math.log10(Math.abs(n)) / 3);
    if (tier >= SUFFIXES.length) tier = SUFFIXES.length - 1;
    const scaled = n / Math.pow(10, tier * 3);
    return "$" + (scaled >= 100 ? scaled.toFixed(1) : scaled.toFixed(2)) + SUFFIXES[tier];
  }

  function fmtInt(n) {
    if (n < 1000) return String(Math.floor(n));
    let tier = Math.floor(Math.log10(n) / 3);
    if (tier >= SUFFIXES.length) tier = SUFFIXES.length - 1;
    return (n / Math.pow(10, tier * 3)).toFixed(2) + SUFFIXES[tier];
  }

  function fmtDuration(sec) {
    sec = Math.max(0, Math.ceil(sec));
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    if (h > 0) return `${h}h ${String(m).padStart(2, "0")}m`;
    if (m > 0) return `${m}m ${String(s).padStart(2, "0")}s`;
    return `${s}s`;
  }

  /* ==================== Authentic AdComm + AdCap Rank Mission Queues ====================
   * Hand-crafted Ranks 1-4 (mirroring AdComm's curated onboarding pacing) +
   * procedural infinite Ranks 5+ with 5-7 cycling missions per Rank!
   * Slots: Ranks 1-2 show 2 simultaneous missions; Rank 3+ unlocks all 3 slots!
   */
  function getRankMissionQueue(rank) {
    if (rank === 1) {
      return [
        { id: "r1_0", kind: "cycles",  target: 5,    rewardCash: 8,    rewardShards: 12 },
        { id: "r1_1", kind: "tier",    tier: 0, target: 5,  rewardCash: 16,   rewardShards: 15 },
        { id: "r1_2", kind: "collect", target: 60,   rewardCash: 25,   rewardShards: 18 }
      ];
    }
    if (rank === 2) {
      return [
        { id: "r2_0", kind: "tier",    tier: 1, target: 1,  rewardCash: 45,   rewardShards: 20 },
        { id: "r2_1", kind: "tier",    tier: 0, target: 25, rewardCash: 120,  rewardShards: 25 },
        { id: "r2_2", kind: "collect", target: 1000, rewardCash: 180,  rewardShards: 25 },
        { id: "r2_3", kind: "mgrs",    target: 1,    rewardCash: 250,  rewardShards: 30 }
      ];
    }
    if (rank === 3) {
      return [
        { id: "r3_0", kind: "tier",    tier: 2, target: 1,    rewardCash: 350,  rewardShards: 28 },
        { id: "r3_1", kind: "mgrUpg",  target: 1,             rewardCash: 500,  rewardShards: 30 },
        { id: "r3_2", kind: "upgs",    target: 1,             rewardCash: 1200, rewardShards: 35 },
        { id: "r3_3", kind: "tier",    tier: 1, target: 10,   rewardCash: 1500, rewardShards: 32 },
        { id: "r3_4", kind: "collect", target: 25000,         rewardCash: 2200, rewardShards: 40 }
      ];
    }
    if (rank === 4) {
      return [
        { id: "r4_0", kind: "tier",    tier: 3, target: 1,      rewardCash: 3500,  rewardShards: 38 },
        { id: "r4_1", kind: "mgrs",    target: 2,               rewardCash: 5000,  rewardShards: 40 },
        { id: "r4_2", kind: "drones",  target: 1,               rewardCash: 6000,  rewardShards: 45 },
        { id: "r4_3", kind: "tier",    tier: 1, target: 25,     rewardCash: 9000,  rewardShards: 42 },
        { id: "r4_4", kind: "upgs",    target: 2,               rewardCash: 12000, rewardShards: 45 },
        { id: "r4_5", kind: "collect", target: 250000,          rewardCash: 18000, rewardShards: 50 }
      ];
    }

    // Ranks 5+ infinite structured queue (6 missions per rank)
    const tLead = Math.min(TIERS.length - 1, Math.floor((rank + 1) / 2));
    const tPrev = Math.max(0, tLead - 1);
    const tOld = Math.max(0, tLead - 2);
    const baseCollect = Math.round(250000 * Math.pow(6.2, rank - 4));
    const baseCash = Math.round(18000 * Math.pow(5.5, rank - 4));
    const baseShards = 35 + rank * 8;
    const oldTarget = rank < 8 ? 25 : (rank < 12 ? 50 : 100);
    return [
      { id: `r${rank}_0`, kind: "tier",        tier: tLead, target: Math.max(1, (rank % 2 === 0 ? 10 : 1)), rewardCash: baseCash, rewardShards: baseShards },
      { id: `r${rank}_1`, kind: "collect",     target: baseCollect,                                          rewardCash: Math.round(baseCash * 0.8), rewardShards: baseShards + 5 },
      { id: `r${rank}_2`, kind: "tier",        tier: tPrev, target: 25,                                      rewardCash: baseCash, rewardShards: baseShards + 6 },
      { id: `r${rank}_3`, kind: "spendShards", target: 40 * Math.max(1, Math.floor(rank / 2)),               rewardCash: baseCash, rewardShards: baseShards + 12 },
      { id: `r${rank}_4`, kind: (rank % 2 === 0 ? "upgs" : "mgrs"),
                          target: (rank % 2 === 0 ? Math.min(UPGRADES.length, rank - 1) : Math.min(TIERS.length, Math.floor(rank / 2) + 1)),
                          rewardCash: Math.round(baseCash * 1.2), rewardShards: baseShards + 10 },
      { id: `r${rank}_5`, kind: "tier",        tier: tOld,  target: oldTarget,                               rewardCash: baseCash, rewardShards: baseShards + 8 }
    ];
  }

  /* ==================== Default State ==================== */
  function createDefaultState() {
    return {
      cash: 0,
      runEarned: 0,
      lifetimeEarned: 0,
      shards: 0,
      shardsSpentTotal: 0,
      rank: 1,
      rankMissionsDone: {},
      rankStartCash: 0,
      rankStartCycles: 0,
      rankStartDrones: 0,
      rankStartMgrUpg: 0,
      rankStartShardsSpent: 0,
      cyclesTotal: 0,
      dronesCaught: 0,
      mgrUpgradesTotal: 0,
      levels: [1, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      progress: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      running: [false, false, false, false, false, false, false, false, false, false],
      managers: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      pendingShards: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      cards: {},
      upgrades: {},
      angelUpgrades: {},
      allMilestoneClaimed: 0,
      params: 0,
      angelsSpent: 0,
      prestigeCount: 0,
      adBoostEnd: 0,
      overclockEnd: 0,
      timeWarpCdEnd: 0,
      freeCapsuleEnd: 0,
      adCapsuleEnd: 0,
      buyMode: 1,
      quality: "high",
      muted: false,
      lang: global.I18N.detectDefault(),
      seenTips: {},
      guideSuppressed: false,
      ftueStep: "tap_laptop",
      ftueDone: false,
      lastSaved: Date.now()
    };
  }

  /* ==================== Main Controller ==================== */
  const Game = {
    state: createDefaultState(),
    activeTab: "empire",
    cardFilter: "all",
    activeTipId: null,
    engine: null,
    droneActive: false,
    droneTimer: 40, // Naturally flies in ~40 seconds into gameplay
    droneLife: 0,
    pendingDroneDrop: null,
    _capsuleSession: null,
    jokeIndex: 0,
    jokeTimer: 0,
    toastTimer: null,
    lastFrame: performance.now(),
    saveAccum: 0,
    uiAccum: 0,
    _missionRenderKey: "",
    _activeHolds: new Map(),
    _lastHudShards: -1,
    _shardFlashTimer: null,

    init() {
      this.loadState();
      this.syncCommonCardsFromManagers();
      global.I18N.setLang(this.state.lang);
      global.AudioFX.setMuted(this.state.muted);

      global.PortalSDK.onAudioSuspend = () => global.AudioFX.suspendForAd(true);
      global.PortalSDK.onAudioResume = () => global.AudioFX.suspendForAd(false);
      global.PortalSDK.onSimulateAd = (label) => this.runSimulatedAd(label);
      global.PortalSDK.init().then(() => global.PortalSDK.gameplayStart());

      const canvas = document.getElementById("gl-canvas");
      this.engine = new global.Engine3D(canvas);
      this.engine.setQuality(this.state.quality || "high");
      this.bindCanvasInteractions(canvas);
      this.bindUI();
      this.applyTranslations();
      this.renderTabs();
      this.showNextJoke(true);
      this.checkOfflineEarnings();
      this.evaluateContextualTips();
      this.updateHUD();

      const loop = (ts) => {
        this.tick(ts);
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    },

    /* ==================== Card & Angel Helpers ==================== */
    syncCommonCardsFromManagers() {
      if (!this.state.cards) this.state.cards = {};
      for (let i = 0; i < TIERS.length; i++) {
        const cid = `c_t${i}`;
        const cur = this.state.cards[cid] || { lv: 0, copies: 0 };
        const mgrLv = this.state.managers[i] || 0;
        if (mgrLv > cur.lv) cur.lv = mgrLv;
        if (cur.lv > mgrLv) this.state.managers[i] = cur.lv;
        this.state.cards[cid] = cur;
      }
    },

    getCardState(cardId) {
      if (!this.state.cards) this.state.cards = {};
      if (!this.state.cards[cardId]) this.state.cards[cardId] = { lv: 0, copies: 0 };
      return this.state.cards[cardId];
    },

    getCardUpgradeCost(card) {
      const st = this.getCardState(card.id);
      const meta = RARITY_META[card.rarity] || RARITY_META.common;
      const lv = Math.max(1, st.lv);
      const reqCopies = Math.max(1, Math.round(meta.baseCopies * Math.pow(meta.copyGrowth, lv - 1)));
      const reqShards = Math.round(meta.baseShards * lv);
      return { reqCopies, reqShards };
    },

    canUpgradeCard(card) {
      const st = this.getCardState(card.id);
      if (st.lv <= 0) return false; // All cards unlock exclusively from Supply Capsules!
      const { reqCopies, reqShards } = this.getCardUpgradeCost(card);
      return st.copies >= reqCopies && this.state.shards >= reqShards;
    },

    getAngelEffectivenessPct() {
      let pct = 2;
      ANGEL_UPGRADES.forEach((au) => {
        if (this.state.angelUpgrades[au.id] && au.addPct) pct += au.addPct;
      });
      const lordLv = this.getCardState("c_s2").lv;
      if (lordLv > 0) pct += lordLv * 3;
      return pct;
    },

    getCostDiscountMult() {
      let disc = 0;
      const sbLv = this.getCardState("c_e1").lv;
      if (sbLv > 0) disc += sbLv * 0.07;
      const alLv = this.getCardState("c_s2").lv;
      if (alLv > 0) disc += alLv * 0.10;
      return Math.max(0.45, 1 - Math.min(0.55, disc));
    },

    getShardBoostMult() {
      const shLv = this.getCardState("c_r4").lv;
      return 1 + shLv * 0.20;
    },

    /* ==================== Economy Math ==================== */
    getSpeedHalvings(level) {
      let halves = 0;
      for (const m of SPEED_MILESTONES) if (level >= m) halves += 1;
      const minLv = Math.min(...this.state.levels);
      for (const m of SPEED_MILESTONES) if (minLv >= m) halves += 1;
      return halves;
    },

    getProfitMilestoneMult(level) {
      let mult = 1;
      for (const m of PROFIT_MILESTONES) if (level >= m) mult *= 3;
      return mult;
    },

    getNextMilestone(level) {
      let prev = 0;
      for (const m of SPEED_MILESTONES) {
        if (level < m) return { prev, target: m, bonus: global.I18N.t("speedBonus") };
        prev = m;
      }
      for (const m of PROFIT_MILESTONES) {
        if (level < m) return { prev, target: m, bonus: global.I18N.t("profitBonus") };
        prev = m;
      }
      return null;
    },

    getCritStats() {
      let chance = 0.05 + Math.min(0.10, (this.state.rank - 1) * 0.004);
      let bonus = 3;
      UPGRADES.forEach((u) => {
        if (this.state.upgrades[u.id] && u.type === "crit") chance += u.add;
      });
      const lhLv = this.getCardState("c_e2").lv;
      if (lhLv > 0) chance += lhLv * 0.04;
      const crLv = this.getCardState("c_r3").lv;
      if (crLv > 0) bonus += crLv * 1.5;
      return { chance: Math.min(0.55, chance), bonus };
    },

    getGlobalMultipliers() {
      const angelPct = this.getAngelEffectivenessPct();
      let profit = (1 + this.state.params * (angelPct / 100)) * (1 + (this.state.rank - 1) * 0.03);
      let speed = 1;
      UPGRADES.forEach((u) => {
        if (!this.state.upgrades[u.id]) return;
        if (u.type === "all") profit *= u.mult;
        if (u.type === "speed") speed *= u.mult;
      });
      // Core Allocation Upgrades
      ANGEL_UPGRADES.forEach((au) => {
        if (!this.state.angelUpgrades[au.id]) return;
        if (au.type === "allProfit" || au.type === "cosmic") profit *= au.mult;
        if (au.type === "speed") speed *= au.mult;
      });
      // Collectible Epic & Supreme Cards (Monte Carlo balanced)
      const cwLv = this.getCardState("c_e3").lv;
      if (cwLv > 0) profit *= Math.pow(1.45, cwLv);
      const agiLv = this.getCardState("c_s0").lv;
      if (agiLv > 0) profit *= Math.pow(2.0, agiLv);
      const vcLv = this.getCardState("c_e0").lv;
      if (vcLv > 0) speed *= (1 + vcLv * 0.18);
      const qtLv = this.getCardState("c_s1").lv;
      if (qtLv > 0) speed *= Math.pow(1.4, qtLv);

      const now = Date.now();
      if (this.state.adBoostEnd > now) profit *= 2;
      if (this.state.overclockEnd > now) {
        profit *= 2;
        speed *= 2.5;
      }
      return { profit, speed };
    },

    getTierStats(i) {
      const t = TIERS[i];
      const lv = this.state.levels[i];
      const halves = this.getSpeedHalvings(lv);
      const profM = this.getProfitMilestoneMult(lv);
      const globalM = this.getGlobalMultipliers();

      let tierUpgMult = 1;
      UPGRADES.forEach((u) => {
        if (this.state.upgrades[u.id] && u.type === "tier" && u.tier === i) tierUpgMult *= u.mult;
      });
      // Rare Tier-Group Cards
      SPECIAL_CARDS.forEach((c) => {
        if (c.kind === "tierGroup" && c.tiers.includes(i)) {
          const clv = this.getCardState(c.id).lv;
          if (clv > 0) tierUpgMult *= Math.pow(c.multPerLv, clv);
        }
      });
      // Angel Tier-Specific Upgrades
      ANGEL_UPGRADES.forEach((au) => {
        if (!this.state.angelUpgrades[au.id]) return;
        if (au.type === "tierFree" && au.tier === i) tierUpgMult *= au.mult;
        if (au.type === "tierPair" && au.tiers.includes(i)) tierUpgMult *= au.mult;
      });

      const mgrRank = this.state.managers[i] || 0;
      const mgrMult = mgrRank > 1 ? Math.pow(COMMON_CARD_MULT, mgrRank - 1) : 1;

      const cycle = Math.max(0.08, t.cycle / (Math.pow(2, halves) * globalM.speed));
      const perCycle = t.baseRev * BASE_REV_SCALE * Math.max(1, lv) * profM * tierUpgMult * mgrMult * globalM.profit;
      const crit = this.getCritStats();
      const expectedCritMult = 1 + crit.chance * (crit.bonus - 1);
      const perSec = lv > 0 ? (perCycle * expectedCritMult) / cycle : 0;
      return { cycle, perCycle, perSec, auto: mgrRank > 0 };
    },

    getTotalPerSec() {
      let total = 0;
      for (let i = 0; i < TIERS.length; i++) {
        if (this.state.levels[i] > 0 && this.state.managers[i] > 0) total += this.getTierStats(i).perSec;
      }
      return total;
    },

    getEstimatedRunRate() {
      let total = 0;
      for (let i = 0; i < TIERS.length; i++) {
        if (this.state.levels[i] > 0) total += this.getTierStats(i).perSec;
      }
      return Math.max(1.5, total);
    },

    getBulkCost(tierIdx, qty) {
      const t = TIERS[tierIdx];
      const lv = this.state.levels[tierIdx];
      const r = t.costMult;
      const first = t.baseCost * Math.pow(r, lv) * this.getCostDiscountMult();
      if (qty === 1) return first;
      return first * (Math.pow(r, qty) - 1) / (r - 1);
    },

    getBuyPlan(tierIdx) {
      const mode = this.state.buyMode;
      if (mode > 0) return { qty: mode, cost: this.getBulkCost(tierIdx, mode) };
      const t = TIERS[tierIdx];
      const lv = this.state.levels[tierIdx];
      const r = t.costMult;
      const first = t.baseCost * Math.pow(r, lv) * this.getCostDiscountMult();
      if (this.state.cash < first) return { qty: 1, cost: first };
      const maxQ = Math.floor(Math.log(1 + (this.state.cash * (r - 1)) / first) / Math.log(r));
      const qty = Math.max(1, Math.min(250, maxQ));
      return { qty, cost: this.getBulkCost(tierIdx, qty) };
    },

    getPendingParams() {
      const totalPossible = Math.floor(Math.sqrt(this.state.lifetimeEarned / PRESTIGE_DIVISOR));
      const alreadyClaimed = this.state.params + (this.state.angelsSpent || 0);
      return Math.max(0, totalPossible - alreadyClaimed);
    },

    getNextAngelProgress() {
      const totalPossible = Math.floor(Math.sqrt(this.state.lifetimeEarned / PRESTIGE_DIVISOR));
      const curFloor = totalPossible * totalPossible * PRESTIGE_DIVISOR;
      const nextCeil = (totalPossible + 1) * (totalPossible + 1) * PRESTIGE_DIVISOR;
      const pct = Math.max(0, Math.min(100, ((this.state.lifetimeEarned - curFloor) / Math.max(1, nextCeil - curFloor)) * 100));
      return { pct, nextNeed: Math.max(0, nextCeil - this.state.lifetimeEarned) };
    },

    /* ==================== Player Actions ==================== */
    addCash(amount) {
      if (amount <= 0 || !isFinite(amount)) return;
      this.state.cash += amount;
      this.state.runEarned += amount;
      this.state.lifetimeEarned += amount;
    },

    runIdleManualTiers(clientX, clientY) {
      let started = 0;
      for (let i = 0; i < TIERS.length; i++) {
        if (this.state.levels[i] > 0 && this.state.managers[i] === 0 && !this.state.running[i]) {
          this.state.running[i] = true;
          started += 1;
        }
      }
      global.AudioFX.playTap();
      this.engine.triggerVFX(-1, false);
      if (started > 0 && clientX !== undefined) {
        this.spawnPop(clientX, clientY, `▶ ${started}×`, false);
      }
    },

    triggerGenerator(i, clientX, clientY, fromHold) {
      if (this.state.levels[i] <= 0) return;
      let claimed = false;
      if (!fromHold && (this.state.pendingShards[i] || 0) > 0) {
        claimed = this.claimPendingShards(i, clientX, clientY);
      }
      if (this.state.managers[i] > 0) {
        if (!claimed && !fromHold) {
          global.AudioFX.playTap();
          this.engine.triggerVFX(i, false);
        }
        return;
      }
      if (!this.state.running[i]) {
        this.state.running[i] = true;
        if (!claimed) {
          global.AudioFX.playTap();
          this.engine.triggerVFX(i, false);
        }
      }
    },

    claimPendingShards(i, clientX, clientY) {
      const amt = this.state.pendingShards[i] || 0;
      if (amt <= 0) return false;
      this.state.pendingShards[i] = 0;
      this.state.shards += amt;

      global.AudioFX.playMission();
      this.engine.triggerVFX(i, true);

      let popX = clientX;
      let popY = clientY;
      if (popX === undefined || popY === undefined) {
        const btn = document.querySelector(`[data-trigger-gen="${i}"]`);
        if (btn) {
          const r = btn.getBoundingClientRect();
          popX = r.left + r.width * 0.5;
          popY = r.top + r.height * 0.3;
        }
      }
      if (popX !== undefined && popY !== undefined) {
        this.spawnScreenShardPop(popX, popY, `+${fmtInt(amt)}◆`);
      }
      this.flashHudShards(amt);
      this.showToast(global.I18N.t("toastShardClaim", { shards: fmtInt(amt), total: fmtInt(this.state.shards) }));

      this.renderActiveTab();
      this.updateHUD();
      this.saveState();
      return true;
    },

    spawnScreenShardPop(x, y, text) {
      const el = document.createElement("div");
      el.className = "screen-shard-pop";
      el.textContent = text;
      el.style.left = Math.max(48, Math.min(window.innerWidth - 48, x)) + "px";
      el.style.top = Math.max(36, Math.min(window.innerHeight - 36, y)) + "px";
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 980);
    },

    flashHudShards(addedAmt) {
      const pill = document.getElementById("hud-shards");
      if (!pill) return;
      this._lastHudShards = this.state.shards;
      pill.textContent = `◆ ${fmtInt(this.state.shards)}`;
      pill.classList.remove("shard-flash");
      void pill.offsetWidth;
      pill.classList.add("shard-flash");
      clearTimeout(this._shardFlashTimer);
      this._shardFlashTimer = setTimeout(() => pill.classList.remove("shard-flash"), 480);
      if (addedAmt && addedAmt > 0) {
        const r = pill.getBoundingClientRect();
        this.spawnScreenShardPop(r.left + r.width * 0.5, r.top - 4, `+${fmtInt(addedAmt)}◆`);
      }
    },

    syncHoldClasses() {
      const heldTrig = new Set();
      const heldBuy = new Set();
      this._activeHolds.forEach((h) => {
        if (h.kind === "trigger") heldTrig.add(h.tier);
        else if (h.kind === "buy") heldBuy.add(h.tier);
      });
      document.querySelectorAll("[data-trigger-gen]").forEach((b) => {
        b.classList.toggle("holding", heldTrig.has(Number(b.dataset.triggerGen)));
      });
      document.querySelectorAll("[data-buy-gen]").forEach((b) => {
        b.classList.toggle("holding", heldBuy.has(Number(b.dataset.buyGen)));
      });
    },

    buyGenerator(i) {
      const plan = this.getBuyPlan(i);
      if (this.state.cash < plan.cost) return;
      const prevLv = this.state.levels[i];
      this.state.cash -= plan.cost;
      this.state.levels[i] += plan.qty;
      const newLv = this.state.levels[i];

      const unlockedNew = prevLv === 0 && newLv > 0;
      let hitMilestone = false;
      let shardBonus = 0;
      for (const m of [...SPEED_MILESTONES, ...PROFIT_MILESTONES]) {
        if (prevLv < m && newLv >= m) {
          hitMilestone = true;
          shardBonus += Math.round((15 + i * 4) * this.getShardBoostMult());
        }
      }
      if (shardBonus > 0) {
        this.state.pendingShards[i] = (this.state.pendingShards[i] || 0) + shardBonus;
      }

      const minLv = Math.min(...this.state.levels);
      for (const m of SPEED_MILESTONES) {
        if (minLv >= m && this.state.allMilestoneClaimed < m) {
          this.state.allMilestoneClaimed = m;
          this.showToast(global.I18N.t("toastAllMilestone", { lv: m, m: 2 }));
        }
      }

      if (unlockedNew || hitMilestone) {
        global.AudioFX.playMilestone();
        global.PortalSDK.happytime();
        this.engine.triggerVFX(i, true);
        const tName = global.I18N.tierName(i);
        this.spawnStageCenterPop(unlockedNew ? `${tName}!` : `${tName} Lv.${newLv}!`, true);
        this.showToast(global.I18N.t(unlockedNew ? "toastBuild" : "toastMilestone", { tier: tName, shards: shardBonus }));
      } else {
        global.AudioFX.playBuy();
        this.engine.triggerVFX(i, false);
      }

      if (i === 0 && this.activeTipId === "buy") this.dismissTip("buy");
      if (i === 1 && this.activeTipId === "tier2") this.dismissTip("tier2");

      this.renderActiveTab();
      this.updateHUD();
      this.evaluateContextualTips();
      this.saveState();
    },

    getCardDisplay(card) {
      const T = global.I18N;
      const isTr = T.current === "tr";
      if (card.kind === "tier") {
        const mgr = T.mgrInfo(card.tier);
        const tName = T.tierName(card.tier);
        const lv = Math.max(1, this.getCardState(card.id).lv);
        const mult = Math.pow(COMMON_CARD_MULT, lv - 1);
        const multTxt = mult < 10 ? mult.toFixed(1).replace(/\.0$/, "") : fmtInt(mult);
        return {
          name: mgr.name,
          quote: mgr.quote,
          effect: `${tName} · AUTO · ×${multTxt}`
        };
      }
      const lv = Math.max(1, this.getCardState(card.id).lv);
      let effect = "";
      if (card.kind === "tierGroup") {
        const firstT = T.tierName(card.tiers[0]).split(" ")[0];
        const lastT = T.tierName(card.tiers[card.tiers.length - 1]).split(" ")[0];
        const grpM = Math.pow(card.multPerLv, lv);
        effect = `${firstT}–${lastT} ×${grpM < 10 ? grpM.toFixed(1).replace(/\.0$/, "") : fmtInt(grpM)}`;
      } else if (card.kind === "critBonus") {
        effect = isTr ? `Kritik Gücü +${lv * card.addPerLv}×` : `Crit Power +${lv * card.addPerLv}×`;
      } else if (card.kind === "shardBoost") {
        effect = isTr ? `Kapsül & KM Taşı +%${Math.round(lv * card.pctPerLv * 100)}◆` : `+${Math.round(lv * card.pctPerLv * 100)}%◆ Shards`;
      } else if (card.kind === "speed") {
        effect = isTr ? `Tüm Hızlar +%${Math.round(lv * card.addPerLv * 100)}` : `ALL Speed +${Math.round(lv * card.addPerLv * 100)}%`;
      } else if (card.kind === "discount") {
        effect = isTr ? `Tesis Maliyeti -%${Math.min(55, Math.round(lv * card.pctPerLv * 100))}` : `Facility Cost -${Math.min(55, Math.round(lv * card.pctPerLv * 100))}%`;
      } else if (card.kind === "critChance") {
        effect = isTr ? `Kritik Şansı +%${Math.round(lv * card.addPerLv * 100)}` : `Crit Chance +${Math.round(lv * card.addPerLv * 100)}%`;
      } else if (card.kind === "allProfit") {
        effect = isTr ? `TÜM Kazanç ×${Math.pow(card.multPerLv, lv).toFixed(2).replace(/\.00$/, "")}` : `ALL Profit ×${Math.pow(card.multPerLv, lv).toFixed(2).replace(/\.00$/, "")}`;
      } else if (card.kind === "speedMult") {
        effect = isTr ? `TÜM Hızlar ×${Math.pow(card.multPerLv, lv).toFixed(2).replace(/\.00$/, "")}` : `ALL Speed ×${Math.pow(card.multPerLv, lv).toFixed(2).replace(/\.00$/, "")}`;
      } else if (card.kind === "angelLord") {
        effect = isTr ? `Çekirdek +%${lv * card.angelPctPerLv} & Maliyet -%${lv * Math.round(card.discPerLv * 100)}` : `Core +${lv * card.angelPctPerLv}% & Cost -${lv * Math.round(card.discPerLv * 100)}%`;
      }
      return {
        name: isTr ? card.nameTr : card.name,
        quote: isTr ? card.quoteTr : card.quote,
        effect
      };
    },

    hireOrUpgradeManager(i) {
      this.upgradeOrHireCard(`c_t${i}`);
    },

    upgradeOrHireCard(cardId) {
      const card = CARDS.find((c) => c.id === cardId);
      if (!card) return;
      const st = this.getCardState(cardId);
      const disp = this.getCardDisplay(card);

      if (st.lv <= 0) {
        return; // Cards unlock exclusively via Supply Capsules
      } else {
        const { reqCopies, reqShards } = this.getCardUpgradeCost(card);
        if (st.copies < reqCopies || this.state.shards < reqShards) return;
        st.copies -= reqCopies;
        this.state.shards -= reqShards;
        this.state.shardsSpentTotal += reqShards;
        this.state.mgrUpgradesTotal += 1;
        st.lv += 1;
        if (card.kind === "tier") {
          this.state.managers[card.tier] = st.lv;
          this.state.running[card.tier] = true;
        }
        global.AudioFX.playMilestone();
        this.engine.triggerVFX(card.tier ?? -1, true);
        this.showToast(`${disp.name} Sv.${st.lv}!`);
      }
      this.renderActiveTab();
      this.updateHUD();
      this.evaluateContextualTips();
      this.saveState();
    },

    /* ==================== AdComm-Style Supply Capsules ==================== */
    rollCardFromRarity(rarity, forceFirstTier) {
      if (rarity === "common") {
        if (forceFirstTier) return CARDS[0];
        // Prioritize unlocked facilities that still need automation (fair AdComm-style pacing)
        const needAuto = [];
        for (let i = 0; i < TIERS.length; i++) {
          if (this.state.levels[i] > 0 && (this.state.managers[i] || 0) === 0) needAuto.push(i);
        }
        if (needAuto.length > 0 && Math.random() < 0.68) {
          return CARDS[needAuto[Math.floor(Math.random() * needAuto.length)]];
        }
        const maxUnlocked = Math.min(TIERS.length - 1, Math.max(2, this.state.levels.filter((x) => x > 0).length + 1));
        const idx = Math.floor(Math.random() * (maxUnlocked + 1));
        return CARDS[idx];
      }
      const pool = SPECIAL_CARDS.filter((c) => c.rarity === rarity);
      return pool[Math.floor(Math.random() * pool.length)];
    },

    generateCapsuleDrops(tier, bonusCash) {
      const boost = this.getShardBoostMult();
      const cfg = {
        wooden:  { stacks: 2, shards: [18, 30],   probs: [0.85, 0.135, 0.014, 0.001], guarantees: [] },
        steel:   { stacks: 3, shards: [40, 68],   probs: [0.70, 0.24,  0.055, 0.005], guarantees: [] },
        gold:    { stacks: 3, shards: [90, 145],  probs: [0.52, 0.34,  0.125, 0.015], guarantees: ["rare"] },
        supreme: { stacks: 4, shards: [180, 290], probs: [0.30, 0.38,  0.24,  0.08],  guarantees: ["epic", this.state.rank >= 10 ? "supreme" : "rare"] }
      }[tier] || { stacks: 2, shards: [18, 30], probs: [0.85, 0.135, 0.014, 0.001], guarantees: [] };

      const drops = [];
      const shardAmt = Math.round((cfg.shards[0] + Math.random() * (cfg.shards[1] - cfg.shards[0])) * boost);
      drops.push({ kind: "shards", amount: shardAmt });
      if (bonusCash && bonusCash > 0) {
        drops.push({ kind: "cash", amount: bonusCash });
      }

      const rarities = ["common", "rare", "epic", "supreme"];
      const needsStarterAuto = this.getCardState("c_t0").lv <= 0;
      for (let s = 0; s < cfg.stacks; s++) {
        const forceT0 = needsStarterAuto && s === 0;
        let rar = forceT0 ? "common" : cfg.guarantees[s];
        if (!rar) {
          const r = Math.random();
          let acc = 0;
          rar = "common";
          for (let k = 0; k < rarities.length; k++) {
            acc += cfg.probs[k];
            if (r <= acc) { rar = rarities[k]; break; }
          }
        }
        const card = this.rollCardFromRarity(rar, forceT0);
        const qty = rar === "common" ? (2 + Math.floor(Math.random() * 4))
                  : rar === "rare" ? (1 + Math.floor(Math.random() * 3))
                  : 1;
        drops.push({ kind: "card", card, qty: (forceT0 && !this.state.ftueDone) ? Math.max(qty, 3) : qty });
      }
      if (!this.state.ftueDone && needsStarterAuto) {
        const sd = drops.find((d) => d.kind === "shards");
        if (sd) sd.amount = Math.max(sd.amount, 60);
      }
      return drops;
    },

    openCapsule(tier, bonusCash) {
      const T = global.I18N;
      const drops = this.generateCapsuleDrops(tier, bonusCash);
      this._capsuleSession = { tier, drops, revealed: 0, opened: false };

      const titleKey = { wooden: "capWooden", steel: "capSteel", gold: "capGold", supreme: "capSupreme" }[tier] || "capWooden";
      document.getElementById("cap-modal-title").textContent = T.t(titleKey);
      document.getElementById("cap-modal-sub").textContent = T.t("capSub");
      document.getElementById("cap-tier-tag").textContent = tier.toUpperCase();
      document.getElementById("crate-tap-label").textContent = T.t("capTapOpen");

      const crate = document.getElementById("btn-capsule-crate");
      crate.className = `capsule-crate tier-${tier}`;
      crate.style.display = "flex";
      document.getElementById("capsule-drops").innerHTML = "";

      const nextBtn = document.getElementById("btn-capsule-next");
      nextBtn.textContent = T.t("capOpenAll");
      document.getElementById("modal-capsule").classList.add("open");
    },

    applyCapsuleDrop(drop) {
      if (drop.kind === "shards") {
        this.state.shards += drop.amount;
        return { isNew: false };
      }
      if (drop.kind === "cash") {
        this.addCash(drop.amount);
        return { isNew: false };
      }
      if (drop.kind === "card") {
        const st = this.getCardState(drop.card.id);
        let isNew = false;
        if (st.lv <= 0) {
          isNew = true;
          st.lv = 1;
          st.copies += Math.max(0, drop.qty - 1);
          if (drop.card.kind === "tier") {
            this.state.managers[drop.card.tier] = 1;
            this.state.running[drop.card.tier] = true;
          }
        } else {
          st.copies += drop.qty;
        }
        return { isNew };
      }
      return { isNew: false };
    },

    advanceCapsuleModal(revealAll) {
      const ses = this._capsuleSession;
      if (!ses) {
        this.closeModal("modal-capsule");
        return;
      }
      const T = global.I18N;
      const crate = document.getElementById("btn-capsule-crate");
      const grid = document.getElementById("capsule-drops");
      const nextBtn = document.getElementById("btn-capsule-next");

      if (ses.revealed >= ses.drops.length) {
        this._capsuleSession = null;
        this.closeModal("modal-capsule");
        this.renderActiveTab();
        this.updateHUD();
        this.saveState();
        return;
      }

      if (!ses.opened) {
        ses.opened = true;
        crate.style.display = "none";
        this.engine.triggerVFX(-1, true);
      }

      const endIdx = revealAll ? ses.drops.length : Math.min(ses.drops.length, ses.revealed + 1);
      for (let k = ses.revealed; k < endIdx; k++) {
        const drop = ses.drops[k];
        const { isNew } = this.applyCapsuleDrop(drop);
        const tile = document.createElement("div");
        if (drop.kind === "shards") {
          tile.className = "drop-tile currency";
          tile.innerHTML = `<div class="rarity-tag rare">◆ SHARDS</div>
            <strong class="tabular" style="font-size:18px;color:var(--accent-primary);">+${fmtInt(drop.amount)}◆</strong>`;
          global.AudioFX.playMission();
        } else if (drop.kind === "cash") {
          tile.className = "drop-tile currency";
          tile.innerHTML = `<div class="rarity-tag common">${T.t("cash")}</div>
            <strong class="tabular" style="font-size:18px;color:var(--status-ok);">+${fmtMoney(drop.amount)}</strong>`;
          global.AudioFX.playBuy();
        } else {
          const c = drop.card;
          const disp = this.getCardDisplay(c);
          const rarLabel = T.t("rarity" + c.rarity.charAt(0).toUpperCase() + c.rarity.slice(1));
          tile.className = `drop-tile rarity-${c.rarity}`;
          tile.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;gap:4px;">
              <span class="rarity-tag ${c.rarity}">${rarLabel}</span>
              ${isNew ? `<span class="new-badge">${T.t("cardNew")}</span>` : `<span class="tabular" style="font-size:12px;font-weight:800;">+${drop.qty}×</span>`}
            </div>
            <div class="drop-card-row">
              <div class="drop-art">${global.AI_ICONS ? global.AI_ICONS.card(c) : ""}</div>
              <div style="min-width:0;display:flex;flex-direction:column;gap:2px;">
                <strong style="font-size:13px;line-height:1.15;">${disp.name}</strong>
                <span style="font-size:11px;color:var(--accent-cyan);">${disp.effect}</span>
              </div>
            </div>`;
          if (c.rarity === "supreme" || c.rarity === "epic") global.AudioFX.playPrestige();
          else global.AudioFX.playMilestone();
        }
        grid.appendChild(tile);
      }
      ses.revealed = endIdx;

      if (ses.revealed >= ses.drops.length) {
        nextBtn.textContent = T.t("capCollect");
      } else {
        nextBtn.textContent = `${T.t("capOpenAll")} (${ses.drops.length - ses.revealed})`;
      }
      this.updateHUD();
      this.saveState();
    },

    claimFreeCapsule() {
      const now = Date.now();
      if ((this.state.freeCapsuleEnd || 0) > now) return;
      this.state.freeCapsuleEnd = now + FREE_CAPSULE_COOLDOWN_MS;
      this.openCapsule("wooden", Math.max(15, this.getEstimatedRunRate() * 35));
      this.saveState();
    },

    async claimAdCapsule() {
      const now = Date.now();
      if ((this.state.adCapsuleEnd || 0) > now) return;
      const ok = await global.PortalSDK.showRewardedAd(global.I18N.t("adCapBtn"));
      if (!ok) return;
      this.state.adCapsuleEnd = Date.now() + AD_CAPSULE_COOLDOWN_MS;
      this.openCapsule("steel", Math.max(35, this.getEstimatedRunRate() * 90));
      this.saveState();
    },

    /* ==================== AdCap Angel Investor Sacrifice Upgrades ==================== */
    buyAngelUpgrade(auId) {
      const au = ANGEL_UPGRADES.find((x) => x.id === auId);
      if (!au || this.state.angelUpgrades[auId]) return;
      if (this.state.params < au.cost) return;

      const T = global.I18N;
      const isTr = T.current === "tr";
      const auName = isTr ? au.nameTr : au.name;
      const ratio = au.cost / Math.max(1, this.state.params);
      if (ratio > 0.25) {
        const msg = T.t("angelConfirm", { cost: fmtInt(au.cost), pct: Math.round(ratio * 100), name: auName });
        if (!confirm(msg)) return;
      }

      this.state.params -= au.cost;
      this.state.angelsSpent = (this.state.angelsSpent || 0) + au.cost;
      this.state.angelUpgrades[auId] = true;
      if (au.type === "tierFree") {
        this.state.levels[au.tier] += au.freeQty;
      }

      global.AudioFX.playPrestige();
      global.PortalSDK.happytime();
      this.engine.triggerVFX(-1, true);
      this.spawnStageCenterPop(`★ ${auName}!`, true);
      this.showToast(`★ ${auName} (${isTr ? au.descTr : au.desc})`);
      this.renderActiveTab();
      this.updateHUD();
      this.saveState();
    },

    buyUpgrade(uid) {
      const u = UPGRADES.find((x) => x.id === uid);
      if (!u || this.state.upgrades[uid] || this.state.cash < u.cost) return;
      this.state.cash -= u.cost;
      this.state.upgrades[uid] = true;
      global.AudioFX.playMilestone();
      this.engine.triggerVFX(u.tier ?? -1, true);
      const uName = (global.I18N.current === "tr" && u.nameTr) ? u.nameTr : u.name;
      this.showToast(`✓ ${uName}`);
      if (this.activeTipId === "research") this.dismissTip("research");
      this.renderActiveTab();
      this.updateHUD();
      this.evaluateContextualTips();
      this.saveState();
    },

    /* ==================== Authentic AdComm Mission Queue ==================== */
    getSlotCount() {
      return this.state.rank <= 2 ? 2 : 3;
    },

    getActiveVisibleMissions() {
      const queue = getRankMissionQueue(this.state.rank);
      const remaining = queue.filter((m) => !this.state.rankMissionsDone[m.id]);
      return {
        queue,
        doneCount: queue.length - remaining.length,
        visible: remaining.slice(0, this.getSlotCount())
      };
    },

    getMissionProgress(m) {
      if (m.kind === "tier") return this.state.levels[m.tier] || 0;
      if (m.kind === "collect") return Math.max(0, this.state.runEarned - (this.state.rankStartCash || 0));
      if (m.kind === "cycles") return Math.max(0, this.state.cyclesTotal - (this.state.rankStartCycles || 0));
      if (m.kind === "mgrs") return Object.values(this.state.cards || {}).filter((c) => c && c.lv > 0).length;
      if (m.kind === "mgrUpg") return Math.max(0, this.state.mgrUpgradesTotal - (this.state.rankStartMgrUpg || 0));
      if (m.kind === "upgs") return Object.keys(this.state.upgrades).length;
      if (m.kind === "spendShards") return Math.max(0, this.state.shardsSpentTotal - (this.state.rankStartShardsSpent || 0));
      if (m.kind === "drones") return Math.max(0, this.state.dronesCaught - (this.state.rankStartDrones || 0));
      return 0;
    },

    getMissionLabel(m) {
      const T = global.I18N;
      if (m.kind === "tier") return T.t("mOwn", { n: m.target, tier: T.tierName(m.tier) });
      if (m.kind === "collect") return T.t("mCollect", { cash: fmtMoney(m.target) });
      if (m.kind === "cycles") return T.t("mCycles", { n: m.target });
      if (m.kind === "mgrs") return T.t("mMgrs", { n: m.target });
      if (m.kind === "mgrUpg") return T.t("mMgrUpg", { n: m.target });
      if (m.kind === "upgs") return T.t("mUpgs", { n: m.target });
      if (m.kind === "spendShards") return T.t("mSpendShards", { n: m.target });
      if (m.kind === "drones") return T.t("mDrones", { n: m.target });
      return "";
    },

    claimMission(mid) {
      const queue = getRankMissionQueue(this.state.rank);
      const m = queue.find((x) => x.id === mid);
      if (!m || this.state.rankMissionsDone[mid]) return;
      if (this.getMissionProgress(m) < m.target) return;

      this.state.rankMissionsDone[mid] = true;
      this.addCash(m.rewardCash);
      this.state.shards += m.rewardShards;
      global.AudioFX.playMission();
      global.PortalSDK.happytime();
      this.engine.triggerVFX(-1, true);
      this.spawnStageCenterPop(`+${fmtMoney(m.rewardCash)} · +${m.rewardShards}◆`, true);

      if (this.activeTipId === "mission") this.dismissTip("mission");
      this._missionRenderKey = "";
      this.renderMissions();
      this.renderActiveTab();
      this.updateHUD();
      this.saveState();
    },

    executeRankUp() {
      const { queue, doneCount } = this.getActiveVisibleMissions();
      if (doneCount < queue.length) return;
      this.state.rank += 1;
      this.state.rankMissionsDone = {};
      this.state.rankStartCash = this.state.runEarned;
      this.state.rankStartCycles = this.state.cyclesTotal;
      this.state.rankStartDrones = this.state.dronesCaught;
      this.state.rankStartMgrUpg = this.state.mgrUpgradesTotal;
      this.state.rankStartShardsSpent = this.state.shardsSpentTotal;

      const capsuleCash = Math.round(50 * Math.pow(5.8, this.state.rank - 2));
      const capTier = (this.state.rank % 5 === 0) ? "supreme" : (this.state.rank >= 4 ? "gold" : "steel");

      global.AudioFX.playPrestige();
      global.PortalSDK.happytime();
      this.engine.triggerVFX(-1, true);
      this.spawnStageCenterPop(`${global.I18N.t("rank")} ${this.state.rank}!`, true);

      this._missionRenderKey = "";
      this.renderMissions();
      this.renderActiveTab();
      this.updateHUD();
      this.saveState();
      this.openCapsule(capTier, capsuleCash);
    },

    /* ==================== Contextual In-Game Guide (Never Stacked!) ==================== */
    showTip(id, selector) {
      if (this.state.seenTips[id] || this.activeTipId) return;
      const tip = global.I18N.tip(id);
      if (!tip) return;
      this.activeTipId = id;
      const box = document.getElementById("tut-coach");
      document.getElementById("tut-badge").textContent = global.I18N.t("tipBadge");
      document.getElementById("btn-tut-dismiss").textContent = global.I18N.t("tipOk");
      document.getElementById("tut-title").textContent = tip.title;
      document.getElementById("tut-body").textContent = tip.body;
      box.classList.add("visible");
      document.querySelectorAll(".tut-highlight").forEach((el) => el.classList.remove("tut-highlight"));
      if (selector) {
        const target = document.querySelector(selector);
        if (target) target.classList.add("tut-highlight");
      }
    },

    dismissTip(id) {
      const targetId = id || this.activeTipId;
      if (targetId) this.state.seenTips[targetId] = true;
      this.activeTipId = null;
      document.getElementById("tut-coach").classList.remove("visible");
      document.querySelectorAll(".tut-highlight").forEach((el) => el.classList.remove("tut-highlight"));
      this.saveState();
    },

    /* ==================== Enforced FTUE (9 steps through first Rank-Up) ==================== */
    getFtueSteps() {
      const st = this.state;
      const missionsDone = () => this.getActiveVisibleMissions().doneCount;
      const c0 = () => this.getCardState("c_t0");
      return [
        { id: "tap_laptop", sel: '[data-trigger-gen="0"]', tab: "empire", done: () => st.cyclesTotal >= 1 },
        { id: "buy_laptop", sel: '[data-buy-gen="0"]', tab: "empire", done: () => st.levels[0] >= 5 },
        { id: "claim_mission", sel: ".mission-card.claimable", tab: "empire", done: () => st.rank > 1 || missionsDone() >= 1 },
        { id: "open_cards_tab", sel: '[data-tab="managers"]', tab: "managers", done: () => this.activeTab === "managers" },
        { id: "open_free_capsule", sel: "#btn-free-capsule", tab: "managers", done: () => c0().lv >= 1 && !document.getElementById("modal-capsule").classList.contains("open") },
        { id: "upgrade_card", sel: '[data-card-act="c_t0"]', tab: "managers", done: () => c0().lv >= 2 },
        { id: "back_to_empire", sel: '[data-tab="empire"]', tab: "empire", done: () => this.activeTab === "empire" },
        { id: "finish_rank1", sel: ".mission-card.claimable", tab: "empire", done: () => st.rank > 1 || (() => { const m = this.getActiveVisibleMissions(); return m.doneCount >= m.queue.length; })() },
        { id: "rank_up", sel: "#btn-rank-up", tab: "empire", done: () => st.rank >= 2 }
      ];
    },

    finishFtue(skipped) {
      this.state.ftueDone = true;
      this.state.ftueStep = null;
      this.clearFtueUI();
      if (!skipped) {
        this.showToast(global.I18N.t("ftueDoneToast"));
      }
      this.saveState();
    },

    clearFtueUI() {
      document.getElementById("tut-coach").classList.remove("visible");
      document.querySelectorAll(".tut-highlight").forEach((el) => el.classList.remove("tut-highlight"));
      document.querySelectorAll(".ftue-dimmed").forEach((el) => el.classList.remove("ftue-dimmed"));
      this._ftueShown = null;
    },

    evaluateFtue() {
      const steps = this.getFtueSteps();
      let idx = steps.findIndex((x) => x.id === this.state.ftueStep);
      if (idx < 0) idx = 0;
      // advance through any already-completed steps
      let guard = 0;
      while (idx < steps.length && steps[idx].done() && guard++ < 12) {
        idx++;
        // card upgrade not affordable at the time it begins -> skip it
        if (idx < steps.length && steps[idx].id === "upgrade_card" && !this.canUpgradeCard(CARDS[0]) && this.getCardState("c_t0").lv < 2) idx++;
      }
      if (idx >= steps.length) { this.finishFtue(false); return; }
      const step = steps[idx];
      if (this.state.ftueStep !== step.id) { this.state.ftueStep = step.id; this.saveState(); }

      const modalOpen = document.querySelector(".modal-backdrop.open");
      const box = document.getElementById("tut-coach");
      const T = global.I18N;
      if (modalOpen && step.id !== "open_free_capsule") { box.classList.remove("visible"); return; }
      const key = step.id + "|" + T.current;
      if (this._ftueShown !== key) {
        const txt = T.ftueStep(step.id) || { title: "", body: "" };
        document.getElementById("tut-badge").textContent = T.t("tipBadge");
        document.getElementById("tut-step-label").textContent = T.t("ftueStep", { n: idx + 1, total: steps.length });
        document.getElementById("btn-tut-dismiss").textContent = T.t("ftueSkip");
        document.getElementById("tut-title").textContent = txt.title;
        document.getElementById("tut-body").textContent = txt.body;
        this._ftueShown = key;
      }
      document.getElementById("tut-step-bar").style.width = `${(idx / steps.length) * 100}%`;
      box.classList.add("visible");

      // highlight (re-applied each tick, since panels re-render)
      let target = modalOpen ? null : document.querySelector(step.sel);
      if (step.id === "open_free_capsule" && modalOpen) target = (document.getElementById("btn-capsule-crate").style.display !== "none") ? document.getElementById("btn-capsule-crate") : document.getElementById("btn-capsule-next");
      document.querySelectorAll(".tut-highlight").forEach((el) => { if (el !== target) el.classList.remove("tut-highlight"); });
      if (target) target.classList.add("tut-highlight");
      // forced feel: dim other main tabs
      document.querySelectorAll("[data-tab]").forEach((b) => {
        const dim = b.dataset.tab !== step.tab && b.dataset.tab !== this.activeTab;
        b.classList.toggle("ftue-dimmed", dim);
      });
    },

    evaluateContextualTips() {
      if (!this.state.ftueDone) {
        if (this.activeTipId) this.dismissTip();
        this.evaluateFtue();
        return;
      }
      if (this.state.guideSuppressed) {
        if (this.activeTipId) this.dismissTip();
        return;
      }
      if (this.activeTipId) {
        // Auto-clear current tip if its condition is already fulfilled
        if (this.activeTipId === "run" && this.state.cyclesTotal >= 2) this.dismissTip("run");
        else if (this.activeTipId === "buy" && this.state.levels[0] >= 2) this.dismissTip("buy");
        else if (this.activeTipId === "tier2" && this.state.levels[1] >= 1) this.dismissTip("tier2");
        else if (this.activeTipId === "manager" && this.state.managers.some((m) => m > 0)) this.dismissTip("manager");
        else if (this.activeTipId === "research" && Object.keys(this.state.upgrades).length > 0) this.dismissTip("research");
        else if (this.activeTipId === "drone" && !this.droneActive) this.dismissTip("drone");
        return;
      }

      // Check natural contextual moments (at most ONE tip shown, never back-to-back!)
      if (!this.state.seenTips.run && this.state.cyclesTotal < 2) {
        this.showTip("run", '[data-trigger-gen="0"]');
      } else if (!this.state.seenTips.buy && this.state.levels[0] === 1 && this.state.cash >= TIERS[0].baseCost * 1.07) {
        this.showTip("buy", '[data-buy-gen="0"]');
      } else if (!this.state.seenTips.tier2 && this.state.levels[1] === 0 && this.state.cash >= TIERS[1].baseCost) {
        this.showTip("tier2", '[data-buy-gen="1"]');
      } else if (!this.state.seenTips.drone && this.droneActive) {
        this.showTip("drone", "#drone-alert");
      } else if (!this.state.seenTips.mission && this.hasClaimableMission()) {
        this.showTip("mission", "#mission-strip");
      } else if (!this.state.seenTips.manager && Object.values(this.state.cards || {}).every((c) => !c || c.lv === 0) && this.state.cyclesTotal >= 4 && (this.state.freeCapsuleEnd || 0) <= Date.now()) {
        this.showTip("manager", '[data-tab="managers"]');
      } else if (!this.state.seenTips.research && Object.keys(this.state.upgrades).length === 0 && this.state.cash >= UPGRADES[0].cost) {
        this.showTip("research", '[data-tab="upgrades"]');
      } else if (!this.state.seenTips.prestige && this.getPendingParams() >= 1) {
        this.showTip("prestige", '[data-tab="prestige"]');
      }
    },

    hasClaimableMission() {
      const { visible } = this.getActiveVisibleMissions();
      return visible.some((m) => this.getMissionProgress(m) >= m.target);
    },

    /* ==================== 3D Investor Drone & Rewarded Ads ==================== */
    spawnInvestorDrone() {
      if (this.droneActive) return;
      this.droneActive = true;
      this.droneLife = 30;
      document.getElementById("drone-alert").classList.add("visible");
      global.AudioFX.playDrone();
      this.evaluateContextualTips();
    },

    openDroneModal() {
      if (!this.droneActive) return;
      this.droneActive = false;
      this.droneTimer = 48 + Math.random() * 20;
      this.state.dronesCaught = (this.state.dronesCaught || 0) + 1;
      document.getElementById("drone-alert").classList.remove("visible");
      document.getElementById("drone-hitbox").classList.remove("visible");
      if (this.activeTipId === "drone") this.dismissTip("drone");

      const rate = this.getEstimatedRunRate();
      const freeCash = Math.max(20, rate * 45);
      const freeShards = 12 + this.state.rank * 3;
      const adCash = Math.max(80, rate * 240);
      this.pendingDroneDrop = { freeCash, freeShards, adCash };

      document.getElementById("drone-modal-title").textContent = global.I18N.t("droneModalTitle");
      document.getElementById("drone-modal-desc").textContent = global.I18N.droneJoke();
      document.getElementById("btn-drone-free").textContent = global.I18N.t("droneFreeBtn", { cash: fmtMoney(freeCash), shards: freeShards });
      document.getElementById("btn-drone-ad").textContent = global.I18N.t("droneAdBtn", { cash: fmtMoney(adCash) });
      document.getElementById("modal-drone").classList.add("open");
      this.saveState();
    },

    claimDroneFree() {
      const drop = this.pendingDroneDrop;
      document.getElementById("modal-drone").classList.remove("open");
      if (!drop) return;
      this.pendingDroneDrop = null;
      this.addCash(drop.freeCash);
      this.state.shards += drop.freeShards;
      global.AudioFX.playMission();
      this.engine.triggerVFX(-1, true);
      this.spawnStageCenterPop(`+${fmtMoney(drop.freeCash)} · +${drop.freeShards}◆`, true);
      this.showToast(global.I18N.t("toastDroneFree", { cash: fmtMoney(drop.freeCash), shards: drop.freeShards }));
      this.updateHUD();
      this.saveState();
    },

    async claimDroneAd() {
      const drop = this.pendingDroneDrop;
      document.getElementById("modal-drone").classList.remove("open");
      if (!drop) return;
      this.pendingDroneDrop = null;
      const ok = await global.PortalSDK.showRewardedAd(`5× Overclock (45s) + ${fmtMoney(drop.adCash)}`);
      if (!ok) return;
      this.addCash(drop.adCash);
      this.state.shards += drop.freeShards;
      this.state.overclockEnd = Date.now() + 45 * 1000;
      global.AudioFX.playPrestige();
      this.engine.triggerVFX(-1, true);
      this.spawnStageCenterPop(`5× OVERCLOCK +${fmtMoney(drop.adCash)}`, true);
      this.showToast(global.I18N.t("toastDroneAd", { cash: fmtMoney(drop.adCash) }));
      this.updateHUD();
      this.saveState();
    },

    async activateProfitAd() {
      const ok = await global.PortalSDK.showRewardedAd(global.I18N.t("ad2x"));
      if (!ok) return;
      const now = Date.now();
      const base = Math.max(now, this.state.adBoostEnd);
      this.state.adBoostEnd = Math.min(now + 8 * 3600 * 1000, base + 4 * 3600 * 1000);
      global.AudioFX.playMilestone();
      this.engine.triggerVFX(-1, true);
      this.showToast("⚡ 2× Profit Boost (4h)!");
      this.updateHUD();
      this.saveState();
    },

    async activateTimeWarpAd() {
      const now = Date.now();
      if (this.state.timeWarpCdEnd > now) return;
      const autoRate = Math.max(this.getTotalPerSec(), this.getTierStats(0).perSec);
      const payout = Math.max(75, autoRate * 900);
      const ok = await global.PortalSDK.showRewardedAd(`${global.I18N.t("adWarp")} (${fmtMoney(payout)})`);
      if (!ok) return;
      this.addCash(payout);
      this.state.timeWarpCdEnd = Date.now() + TIME_WARP_COOLDOWN_MS;
      global.AudioFX.playMilestone();
      this.engine.triggerVFX(-1, true);
      this.spawnStageCenterPop(`+${fmtMoney(payout)}`, true);
      this.showToast(`+${fmtMoney(payout)}`);
      this.updateHUD();
      this.saveState();
    },

    async executePrestige(withAdBonus) {
      const baseGain = this.getPendingParams();
      if (baseGain <= 0) return;
      let gain = baseGain;
      if (withAdBonus) {
        const ok = await global.PortalSDK.showRewardedAd(global.I18N.t("prestigeAdBtn", { p: fmtInt(Math.ceil(baseGain * 1.25)) }));
        if (!ok) return;
        gain = Math.ceil(baseGain * 1.25);
      }
      this.state.params += gain;
      this.state.prestigeCount += 1;
      this.state.cash = 0;
      this.state.runEarned = 0;
      this.state.rankStartCash = 0;
      const carryShards = (this.state.pendingShards || []).reduce((a, b) => a + (b || 0), 0);
      this.state.levels = [1, 0, 0, 0, 0, 0, 0, 0, 0, 0];
      this.state.progress = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
      this.state.running = [false, false, false, false, false, false, false, false, false, false];
      this.state.pendingShards = [carryShards, 0, 0, 0, 0, 0, 0, 0, 0, 0];
      this.state.upgrades = {};
      this.state.angelUpgrades = {};
      this.syncCommonCardsFromManagers();
      this.state.guideSuppressed = true;
      ["run", "buy", "tier2", "mission", "drone", "manager", "research", "prestige"].forEach((k) => {
        this.state.seenTips[k] = true;
      });
      if (this.activeTipId) this.dismissTip(this.activeTipId);
      this._activeHolds.clear();

      global.AudioFX.playPrestige();
      global.PortalSDK.happytime();
      this.engine.triggerVFX(-1, true);
      const model = global.I18N.modelName(this.state.prestigeCount);
      const effPct = this.getAngelEffectivenessPct();
      this.spawnStageCenterPop(`${model} (+${fmtInt(gain)})`, true);
      this.showToast(`${model} — +${fmtInt(this.state.params * effPct)}%`);
      this.activeTab = "empire";
      this.renderTabs();
      this.updateHUD();
      this.saveState();
    },

    /* ==================== News Ticker ==================== */
    _refillJokeQueue(count, avoidIdx) {
      const order = [];
      for (let i = 0; i < count; i++) order.push(i);
      for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = order[i];
        order[i] = order[j];
        order[j] = tmp;
      }
      if (order.length > 1 && order[0] === avoidIdx) {
        const swap = order[0];
        order[0] = order[order.length - 1];
        order[order.length - 1] = swap;
      }
      this._jokeQueue = order;
      this._jokePos = 0;
    },

    showNextJoke(instant) {
      const jokes = global.I18N.jokes();
      if (!jokes.length) return;
      const textEl = document.getElementById("ticker-text");
      if (!textEl) return;
      const lang = global.I18N.current;
      if (!this._jokeQueue || this._jokeLang !== lang || this._jokeQueue.length !== jokes.length) {
        this._jokeLang = lang;
        this._refillJokeQueue(jokes.length, -1);
      } else if (!instant) {
        this._jokePos += 1;
        if (this._jokePos >= this._jokeQueue.length) {
          this._refillJokeQueue(jokes.length, this.jokeIndex);
        }
      }
      this.jokeIndex = this._jokeQueue[this._jokePos] % jokes.length;
      textEl.classList.remove("fade-in");
      void textEl.offsetWidth;
      textEl.textContent = jokes[this.jokeIndex];
      textEl.classList.add("fade-in");
    },

    /* ==================== Simulation Tick ==================== */
    tick(ts) {
      const dt = Math.min(0.1, (ts - this.lastFrame) / 1000);
      this.lastFrame = ts;

      const crit = this.getCritStats();
      for (let i = 0; i < TIERS.length; i++) {
        if (this.state.levels[i] <= 0) continue;
        const auto = this.state.managers[i] > 0;
        if (auto) this.state.running[i] = true;
        if (!this.state.running[i]) continue;

        const stats = this.getTierStats(i);
        this.state.progress[i] += dt / stats.cycle;
        if (this.state.progress[i] >= 1) {
          const cyclesDone = Math.floor(this.state.progress[i]);
          this.state.cyclesTotal += cyclesDone;
          let earned = stats.perCycle * cyclesDone;
          if (cyclesDone === 1 && Math.random() < crit.chance) {
            earned *= crit.bonus;
            if (stats.cycle >= 2.5) this.engine.triggerVFX(i, false);
          } else if (cyclesDone > 1) {
            earned *= (1 + crit.chance * (crit.bonus - 1));
          }
          this.addCash(earned);
          if (auto) this.state.progress[i] -= cyclesDone;
          else {
            this.state.progress[i] = 0;
            this.state.running[i] = false;
          }
        }
      }

      if (this._activeHolds.size > 0) {
        if (this.activeTab !== "empire" || document.querySelector(".modal-backdrop.open")) {
          this._activeHolds.clear();
          this.syncHoldClasses();
        } else {
          this._activeHolds.forEach((hold) => {
            hold.elapsed += dt;
            if (hold.kind === "trigger") {
              if (this.state.levels[hold.tier] > 0 && this.state.managers[hold.tier] === 0 && !this.state.running[hold.tier]) {
                this.triggerGenerator(hold.tier, undefined, undefined, true);
              }
            } else if (hold.kind === "buy") {
              hold.nextAt -= dt;
              if (hold.nextAt <= 0) {
                const plan = this.getBuyPlan(hold.tier);
                if (this.state.cash >= plan.cost) {
                  this.buyGenerator(hold.tier);
                  hold.nextAt = hold.elapsed > 1.1 ? 0.08 : 0.13;
                } else {
                  hold.nextAt = 0.06;
                }
              }
            }
          });
        }
      }

      if (!this.droneActive) {
        this.droneTimer -= dt;
        if (this.droneTimer <= 0) this.spawnInvestorDrone();
      } else {
        this.droneLife -= dt;
        if (this.droneLife <= 0) {
          this.droneActive = false;
          this.droneTimer = 48 + Math.random() * 20;
          document.getElementById("drone-alert").classList.remove("visible");
          document.getElementById("drone-hitbox").classList.remove("visible");
          if (this.activeTipId === "drone") this.dismissTip("drone");
        }
      }

      this.jokeTimer += dt;
      if (this.jokeTimer >= 6.5) {
        this.jokeTimer = 0;
        this.showNextJoke(false);
      }

      const now = Date.now();
      this.engine.updateState({
        levels: this.state.levels,
        overclock: this.state.overclockEnd > now,
        prestigeTier: this.state.prestigeCount,
        droneActive: this.droneActive
      });
      this.engine.render(ts);

      // Position invisible circular hit-target directly over the 3D flying drone (ZERO text!)
      const hitbox = document.getElementById("drone-hitbox");
      if (this.droneActive && this.engine.droneScreen.visible) {
        const rect = this.engine.canvas.getBoundingClientRect();
        const rx = Math.max(44, Math.min(rect.width - 44, this.engine.droneScreen.x));
        const ry = Math.max(54, Math.min(rect.height - 64, this.engine.droneScreen.y));
        hitbox.style.transform = `translate(${rx.toFixed(1)}px, ${ry.toFixed(1)}px) translate(-50%, -50%)`;
        hitbox.classList.add("visible");
      } else {
        hitbox.classList.remove("visible");
      }

      this.uiAccum += dt;
      if (this.uiAccum >= 0.08) {
        this.uiAccum = 0;
        this.updateHUD();
        this.updateLiveRows();
        this.evaluateContextualTips();
      }

      this.saveAccum += dt;
      if (this.saveAccum >= 6) {
        this.saveAccum = 0;
        this.saveState();
      }
    },

    /* ==================== Canvas Controls ==================== */
    bindCanvasInteractions(canvas) {
      let dragging = false;
      let moved = 0;
      let lx = 0, ly = 0;

      canvas.addEventListener("pointerdown", (e) => {
        dragging = true;
        moved = 0;
        lx = e.clientX;
        ly = e.clientY;
        this.engine.autoOrbit = false;
      });

      window.addEventListener("pointermove", (e) => {
        if (!dragging) return;
        const dx = e.clientX - lx;
        const dy = e.clientY - ly;
        moved += Math.abs(dx) + Math.abs(dy);
        lx = e.clientX;
        ly = e.clientY;
        this.engine.targetYaw -= dx * 0.008;
        this.engine.pitch = Math.max(0.22, Math.min(1.12, this.engine.pitch + dy * 0.006));
      });

      window.addEventListener("pointerup", (e) => {
        if (!dragging) return;
        dragging = false;
        if (moved < 9) {
          const rect = canvas.getBoundingClientRect();
          const cx = e.clientX - rect.left;
          const cy = e.clientY - rect.top;
          if (this.droneActive && this.engine.droneScreen.visible) {
            const d = Math.hypot(cx - this.engine.droneScreen.x, cy - this.engine.droneScreen.y);
            if (d < 78) {
              this.openDroneModal();
              return;
            }
          }
          this.runIdleManualTiers(e.clientX, e.clientY);
        }
      });

      canvas.addEventListener("wheel", (e) => {
        e.preventDefault();
        this.engine.targetDist = Math.max(8.5, Math.min(20, this.engine.targetDist + e.deltaY * 0.008));
      }, { passive: false });
    },

    /* ==================== UI & Localization ==================== */
    setLanguage(code) {
      this.state.lang = code;
      global.I18N.setLang(code);
      this._missionRenderKey = "";
      this.applyTranslations();
      this.renderTabs();
      if (this.activeTipId) {
        const tip = global.I18N.tip(this.activeTipId);
        document.getElementById("tut-badge").textContent = global.I18N.t("tipBadge");
        document.getElementById("btn-tut-dismiss").textContent = global.I18N.t("tipOk");
        document.getElementById("tut-title").textContent = tip.title;
        document.getElementById("tut-body").textContent = tip.body;
      }
      this.showNextJoke(true);
      this.updateHUD();
      this.saveState();
    },

    applyTranslations() {
      const T = global.I18N;
      document.documentElement.lang = T.current;
      document.getElementById("brand-sub-text").textContent = T.t("appSub");
      document.getElementById("lbl-cash").textContent = T.t("cash");
      document.getElementById("lbl-rate").textContent = T.t("autoOut");
      document.getElementById("lbl-params").textContent = T.t("params");
      document.getElementById("btn-lang-label").textContent = T.current.toUpperCase();
      document.getElementById("tab-lbl-empire").textContent = T.t("tabEmpire");
      document.getElementById("tab-lbl-managers").textContent = T.t("tabManagers");
      document.getElementById("tab-lbl-upgrades").textContent = T.t("tabResearch");
      document.getElementById("tab-lbl-prestige").textContent = T.t("tabPrestige");
      document.getElementById("lbl-batch").textContent = T.t("batchLabel");
      document.getElementById("col-facility").textContent = T.t("colFacility");
      document.getElementById("col-output").textContent = T.t("colOutput");
      document.getElementById("col-action").textContent = T.t("colAction");
      document.getElementById("stage-hint-text").textContent = T.t("hintOrbit");
      document.getElementById("drone-alert-title").textContent = T.t("droneTitle");
      document.getElementById("drone-alert-sub").textContent = T.t("droneSub");
      document.getElementById("settings-title").textContent = T.t("gfxTitle");
      document.getElementById("lbl-gfx-preset").textContent = T.t("gfxPreset");
      document.getElementById("lbl-gfx-sub").textContent = T.t("gfxPresetSub");
      document.getElementById("lbl-gfx-fps").textContent = T.t("gfxFps");
      document.getElementById("lbl-gfx-sdk").textContent = T.t("gfxSdk");
      document.getElementById("lbl-gfx-lang").textContent = T.t("gfxLang");
      document.getElementById("btn-replay-tut").textContent = T.t("gfxReplayTut");
      document.getElementById("btn-reset-save").textContent = T.t("gfxReset");
      document.getElementById("ad-modal-title").textContent = T.t("adModalTitle");
      document.getElementById("ad-modal-desc").textContent = T.t("adModalDesc");
      document.getElementById("lbl-ad-reward").textContent = T.t("adReward");
      document.getElementById("off-title").textContent = T.t("offTitle");
      document.getElementById("off-label").textContent = T.t("offLabel");
      document.getElementById("btn-offline-1x").textContent = T.t("offFreeBtn");
      this.renderLanguageGrid();
    },

    renderLanguageGrid() {
      const grid = document.getElementById("lang-grid");
      if (!grid) return;
      grid.innerHTML = global.I18N.languages.map((l) => `
        <button class="btn btn-compact ${l.code === global.I18N.current ? "btn-primary" : ""}" data-set-lang="${l.code}" type="button">
          <span style="opacity:0.75;font-family:var(--font-mono);font-size:12px;">${l.flag}</span>
          <span>${l.label}</span>
        </button>`).join("");
      grid.querySelectorAll("[data-set-lang]").forEach((b) => {
        b.addEventListener("click", () => this.setLanguage(b.dataset.setLang));
      });
    },

    bindUI() {
      document.querySelectorAll("[data-tab]").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.activeTab = btn.dataset.tab;
          this.renderTabs();
        });
      });

      document.querySelectorAll("[data-buymode]").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.state.buyMode = Number(btn.dataset.buymode);
          document.querySelectorAll("[data-buymode]").forEach((b) => b.classList.toggle("active", b === btn));
          this.renderActiveTab();
        });
      });

      document.getElementById("btn-ad-2x").addEventListener("click", () => this.activateProfitAd());
      document.getElementById("btn-ad-warp").addEventListener("click", () => this.activateTimeWarpAd());
      document.getElementById("drone-alert").addEventListener("click", () => this.openDroneModal());
      document.getElementById("drone-hitbox").addEventListener("click", () => this.openDroneModal());
      document.getElementById("btn-drone-free").addEventListener("click", () => this.claimDroneFree());
      document.getElementById("btn-drone-ad").addEventListener("click", () => this.claimDroneAd());
      document.getElementById("btn-close-drone").addEventListener("click", () => this.closeModal("modal-drone"));
      const capCrate = document.getElementById("btn-capsule-crate");
      const capNext = document.getElementById("btn-capsule-next");
      if (capCrate) capCrate.addEventListener("click", () => this.advanceCapsuleModal(false));
      if (capNext) capNext.addEventListener("click", () => this.advanceCapsuleModal(true));
      document.getElementById("btn-rank-up").addEventListener("click", () => this.executeRankUp());
      document.getElementById("btn-tut-dismiss").addEventListener("click", () => { if (!this.state.ftueDone) this.finishFtue(true); else this.dismissTip(); });
      const newsTicker = document.getElementById("news-ticker");
      if (newsTicker) {
        const nextNews = () => {
          this.showNextJoke(false);
          this.jokeTimer = 0;
          global.AudioFX.playTap();
        };
        newsTicker.addEventListener("click", nextNews);
        newsTicker.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            nextNews();
          }
        });
      }

      document.getElementById("btn-mute").addEventListener("click", () => {
        this.state.muted = !this.state.muted;
        global.AudioFX.setMuted(this.state.muted);
        this.updateMuteBtn();
        this.saveState();
      });

      document.getElementById("btn-lang").addEventListener("click", () => {
        this.openSettingsModal();
        const langSec = document.getElementById("lang-section");
        if (langSec) langSec.scrollIntoView({ behavior: "smooth", block: "start" });
      });

      document.getElementById("btn-settings").addEventListener("click", () => this.openSettingsModal());
      document.getElementById("btn-close-settings").addEventListener("click", () => this.closeModal("modal-settings"));
      document.getElementById("btn-replay-tut").addEventListener("click", () => {
        this.state.seenTips = {};
        this.state.guideSuppressed = false;
        this.state.ftueDone = this.state.rank >= 2;
        this.state.ftueStep = this.state.ftueDone ? null : "tap_laptop";
        this._ftueShown = null;
        this.activeTipId = null;
        this.closeModal("modal-settings");
        this.evaluateContextualTips();
        this.saveState();
      });
      document.getElementById("btn-reset-save").addEventListener("click", () => {
        if (!confirm(global.I18N.t("gfxResetConfirm"))) return;
        const keepLang = this.state.lang;
        this.state = createDefaultState();
        this.state.lang = keepLang;
        this.activeTipId = null;
        this._ftueShown = null;
        this._activeHolds.clear();
        this.engine.setQuality(this.state.quality);
        this._missionRenderKey = "";
        this.saveState();
        this.closeModal("modal-settings");
        this.renderTabs();
        this.evaluateContextualTips();
        this.updateHUD();
      });

      const panel = document.getElementById("panel-scroll");
      if (panel) {
        panel.addEventListener("pointerdown", (e) => {
          if (e.pointerType === "mouse" && e.button !== 0) return;
          const claimBtn = e.target.closest("[data-claim-shard]");
          if (claimBtn) {
            e.preventDefault();
            this.claimPendingShards(Number(claimBtn.dataset.claimShard), e.clientX, e.clientY);
            return;
          }
          const trigBtn = e.target.closest("[data-trigger-gen]");
          if (trigBtn && !trigBtn.disabled) {
            const tier = Number(trigBtn.dataset.triggerGen);
            this.triggerGenerator(tier, e.clientX, e.clientY, false);
            this._activeHolds.set(e.pointerId, { kind: "trigger", tier, elapsed: 0, nextAt: 0 });
            this.syncHoldClasses();
            return;
          }
          const buyBtn = e.target.closest("[data-buy-gen]");
          if (buyBtn) {
            const tier = Number(buyBtn.dataset.buyGen);
            if (this.state.cash >= this.getBuyPlan(tier).cost) {
              this.buyGenerator(tier);
            }
            this._activeHolds.set(e.pointerId, { kind: "buy", tier, elapsed: 0, nextAt: 0.28 });
            this.syncHoldClasses();
          }
        });

        panel.addEventListener("click", (e) => {
          if (e.detail !== 0) return; // Pointer clicks already handled on pointerdown
          const claimBtn = e.target.closest("[data-claim-shard]");
          if (claimBtn) {
            this.claimPendingShards(Number(claimBtn.dataset.claimShard));
            return;
          }
          const trigBtn = e.target.closest("[data-trigger-gen]");
          if (trigBtn && !trigBtn.disabled) {
            this.triggerGenerator(Number(trigBtn.dataset.triggerGen));
            return;
          }
          const buyBtn = e.target.closest("[data-buy-gen]");
          if (buyBtn) {
            this.buyGenerator(Number(buyBtn.dataset.buyGen));
          }
        });

        panel.addEventListener("contextmenu", (e) => {
          if (e.target.closest("[data-trigger-gen], [data-buy-gen], [data-claim-shard]")) {
            e.preventDefault();
          }
        });
      }

      const releasePointer = (e) => {
        if (this._activeHolds.delete(e.pointerId)) {
          this.syncHoldClasses();
        }
      };
      window.addEventListener("pointerup", releasePointer);
      window.addEventListener("pointercancel", releasePointer);
      window.addEventListener("blur", () => {
        if (this._activeHolds.size > 0) {
          this._activeHolds.clear();
          this.syncHoldClasses();
        }
      });
      document.addEventListener("visibilitychange", () => {
        if (document.hidden && this._activeHolds.size > 0) {
          this._activeHolds.clear();
          this.syncHoldClasses();
        }
      });

      document.querySelectorAll("[data-quality]").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.state.quality = btn.dataset.quality;
          this.engine.setQuality(this.state.quality);
          this.renderGraphicsReport();
          this.saveState();
        });
      });

      this.updateMuteBtn();
    },

    updateMuteBtn() {
      const btn = document.getElementById("btn-mute");
      btn.setAttribute("aria-pressed", String(this.state.muted));
      btn.innerHTML = this.state.muted
        ? `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 5L6 9H2v6h4l5 4V5z"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>`
        : `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`;
    },

    renderTabs() {
      document.querySelectorAll("[data-tab]").forEach((b) => b.classList.toggle("active", b.dataset.tab === this.activeTab));
      document.getElementById("empire-toolbar").style.display = this.activeTab === "empire" ? "flex" : "none";
      document.getElementById("empire-header").style.display = this.activeTab === "empire" ? "grid" : "none";
      document.querySelectorAll("[data-buymode]").forEach((b) => b.classList.toggle("active", Number(b.dataset.buymode) === this.state.buyMode));
      const scroller = document.getElementById("panel-scroll");
      if (scroller) scroller.scrollTop = 0;
      this.renderMissions();
      this.renderActiveTab();
    },

    renderMissions() {
      const T = global.I18N;
      const { queue, doneCount, visible } = this.getActiveVisibleMissions();
      const rankReady = doneCount >= queue.length;

      document.getElementById("rank-badge-num").textContent = `${T.t("rank")} ${this.state.rank}`;
      document.getElementById("rank-prog-text").textContent = `${doneCount}/${queue.length} · +${(this.state.rank - 1) * 5}%`;
      document.getElementById("rank-prog-fill").style.width = `${(doneCount / queue.length) * 100}%`;
      const rankBtn = document.getElementById("btn-rank-up");
      rankBtn.style.display = rankReady ? "inline-flex" : "none";
      rankBtn.textContent = `▲ ${T.t("rankUp")}`;

      const strip = document.getElementById("mission-strip");
      strip.style.gridTemplateColumns = rankReady ? "1fr" : `repeat(${Math.max(1, visible.length)}, minmax(0, 1fr))`;
      const key = `${this.state.rank}|${T.current}|${visible.map((m) => m.id).join(",")}|${rankReady}`;
      if (this._missionRenderKey === key) {
        if (!rankReady) this.updateMissionsInPlace(visible);
        return;
      }
      this._missionRenderKey = key;

      if (rankReady) {
        strip.innerHTML = `<button class="mission-card claimable" style="align-items:center;justify-content:center;text-align:center;" id="rank-banner-card" type="button">
          <strong>▲ ${T.t("rankReady")}</strong>
        </button>`;
        const card = document.getElementById("rank-banner-card");
        if (card) card.addEventListener("click", () => this.executeRankUp());
        return;
      }

      strip.innerHTML = visible.map((m) => `
          <button class="mission-card" data-claim-mission="${m.id}" type="button">
            <div class="mission-title">${this.getMissionLabel(m)}</div>
            <div class="mission-meta">
              <span class="tabular" data-m-prog="${m.id}"></span>
              <span data-m-tag="${m.id}"></span>
            </div>
            <div class="mini-progress"><i data-m-bar="${m.id}" style="width:0%"></i></div>
          </button>`).join("");
      strip.querySelectorAll("[data-claim-mission]").forEach((el) => {
        el.addEventListener("click", () => this.claimMission(el.dataset.claimMission));
      });
      this.updateMissionsInPlace(visible);
    },

    updateMissionsInPlace(visible) {
      const T = global.I18N;
      for (const m of visible) {
        const cur = this.getMissionProgress(m);
        const pct = Math.min(100, (cur / m.target) * 100);
        const ready = cur >= m.target;
        const progText = m.kind === "collect" ? `${fmtMoney(cur)}/${fmtMoney(m.target)}` : `${Math.min(cur, m.target)}/${m.target}`;
        const card = document.querySelector(`[data-claim-mission="${m.id}"]`);
        const progEl = document.querySelector(`[data-m-prog="${m.id}"]`);
        const tagEl = document.querySelector(`[data-m-tag="${m.id}"]`);
        const barEl = document.querySelector(`[data-m-bar="${m.id}"]`);
        if (card) card.classList.toggle("claimable", ready);
        if (progEl) progEl.textContent = progText;
        if (tagEl) {
          tagEl.className = ready ? "mission-claim-tag" : "tabular";
          tagEl.textContent = ready ? T.t("claim") : `+${m.rewardShards}◆`;
        }
        if (barEl) barEl.style.width = pct.toFixed(1) + "%";
      }
    },

    renderActiveTab() {
      const T = global.I18N;
      const container = document.getElementById("panel-scroll");
      if (this.activeTab === "empire") {
        container.innerHTML = TIERS.map((t, i) => {
          const lv = this.state.levels[i];
          const stats = this.getTierStats(i);
          const plan = this.getBuyPlan(i);
          const canBuy = this.state.cash >= plan.cost;
          const pendingShards = (this.state.pendingShards && this.state.pendingShards[i]) || 0;
          const nextM = this.getNextMilestone(lv);
          const msPct = nextM ? Math.max(0, Math.min(100, ((lv - nextM.prev) / Math.max(1, nextM.target - nextM.prev)) * 100)) : 100;
          const tagClass = lv === 0 ? "locked" : (stats.auto ? "auto" : "manual");
          const tagText = lv === 0 ? T.t("statusLocked") : (stats.auto ? T.t("statusAuto") : T.t("statusTap"));
          const buyLabel = lv === 0 ? T.t("build") : `${T.t("buy")} +${plan.qty}`;
          const rateText = lv > 0 ? fmtMoney(stats.perSec) + "/s" : "—";
          const tName = T.tierName(i);
          const shardPill = pendingShards > 0
            ? `<button class="shard-claim-pill" data-claim-shard="${i}" type="button" aria-label="Claim +${fmtInt(pendingShards)} Shards">◆ +${fmtInt(pendingShards)}</button>`
            : "";
          return `
            <div class="gen-row ${lv === 0 ? "locked" : ""} ${pendingShards > 0 ? "has-shards" : ""}" data-gen-row="${i}">
              <div class="gen-info">
                <button class="gen-trigger ${pendingShards > 0 ? "has-shards" : ""}" data-trigger-gen="${i}" type="button" ${lv === 0 ? "disabled" : ""} aria-label="${tName}">
                  ${global.AI_ICONS ? global.AI_ICONS.tier(i) : `<span style="font-weight:800;font-size:14px;color:var(--accent-cyan);">${t.icon}</span>`}
                  <span class="gen-lvl">${lv}</span>
                </button>
                <div class="gen-details">
                  <div class="gen-title-line">
                    <span class="gen-name">${tName}</span>
                    <span class="status-tag ${tagClass}">${tagText}</span>
                    ${shardPill}
                  </div>
                  <div class="cycle-bar">
                    <div class="cycle-fill" data-fill="${i}" style="width:0%"></div>
                    <div class="cycle-text">
                      <span data-cycle-rev="${i}">${fmtMoney(stats.perCycle)}</span>
                      <span data-cycle-sec="${i}">${stats.cycle >= 60 ? fmtDuration(stats.cycle) : stats.cycle.toFixed(1) + "s"}</span>
                    </div>
                  </div>
                  <div class="milestone-line">
                    <span>${nextM ? `${lv}/${nextM.target} · ${nextM.bonus}` : T.t("maxMilestone")}</span>
                    <span class="gen-inline-rate tabular">${rateText}</span>
                  </div>
                  <div class="ms-track"><div class="ms-fill" style="width:${msPct.toFixed(1)}%"></div></div>
                </div>
              </div>
              <div class="gen-output">
                <span class="gen-rev tabular" data-gen-rate="${i}">${rateText}</span>
                <span class="gen-rate">${T.current === "tr" ? "Sv." : "Lv."}${this.state.managers[i] || 0}</span>
              </div>
              <button class="btn ${canBuy ? "btn-primary" : "is-disabled"} buy-btn" data-buy-gen="${i}" type="button" aria-disabled="${!canBuy}">
                <span class="buy-qty">${buyLabel}</span>
                <span class="buy-cost">${fmtMoney(plan.cost)}</span>
              </button>
            </div>`;
        }).join("");

        this.syncHoldClasses();
      } else if (this.activeTab === "managers") {
        const now = Date.now();
        const freeLeft = Math.max(0, ((this.state.freeCapsuleEnd || 0) - now) / 1000);
        const adCapLeft = Math.max(0, ((this.state.adCapsuleEnd || 0) - now) / 1000);
        const filters = ["all", "common", "rare", "epic", "supreme"];
        const visibleCards = CARDS.filter((c) => this.cardFilter === "all" || c.rarity === this.cardFilter)
          .sort((a, b) => {
            const upA = this.canUpgradeCard(a) ? 0 : 1;
            const upB = this.canUpgradeCard(b) ? 0 : 1;
            if (upA !== upB) return upA - upB;
            const lvA = this.getCardState(a.id).lv > 0 ? 0 : 1;
            const lvB = this.getCardState(b.id).lv > 0 ? 0 : 1;
            if (lvA !== lvB) return lvA - lvB;
            return RARITY_META[b.rarity].order - RARITY_META[a.rarity].order;
          });

        container.innerHTML = `<div class="section-stack">
          <div class="capsule-bar">
            <button class="btn ${freeLeft <= 0 ? "btn-primary" : ""}" id="btn-free-capsule" type="button" ${freeLeft > 0 ? "disabled" : ""}>
              ◆ ${freeLeft <= 0 ? T.t("freeCapReady") : T.t("freeCapCd", { t: fmtDuration(freeLeft) })}
            </button>
            <button class="btn btn-ad" id="btn-ad-capsule" type="button" ${adCapLeft > 0 ? "disabled" : ""}>
              ${adCapLeft <= 0 ? T.t("adCapBtn") : T.t("adCapCd", { t: fmtDuration(adCapLeft) })}
            </button>
          </div>
          <div class="rarity-filters" role="group">
            ${filters.map((f) => {
              const lbl = T.t("rarity" + f.charAt(0).toUpperCase() + f.slice(1));
              return `<button class="rarity-pill ${this.cardFilter === f ? "active" : ""}" data-card-filter="${f}" type="button">${lbl}</button>`;
            }).join("")}
          </div>
          <div class="card-grid">
            ${visibleCards.map((c) => {
              const st = this.getCardState(c.id);
              const owned = st.lv > 0;
              const disp = this.getCardDisplay(c);
              const rarLbl = T.t("rarity" + c.rarity.charAt(0).toUpperCase() + c.rarity.slice(1));
              const { reqCopies, reqShards } = this.getCardUpgradeCost(c);
              const copyPct = owned ? Math.min(100, (st.copies / Math.max(1, reqCopies)) * 100) : 0;
              const copiesReady = owned && st.copies >= reqCopies;
              const canAct = this.canUpgradeCard(c);
              let btnText = "";
              if (!owned) {
                btnText = T.t("cardLocked");
              } else if (copiesReady) {
                btnText = `${T.t("upgrade")} ◆${fmtInt(reqShards)}`;
              } else {
                btnText = T.t("cardCollect", { cur: st.copies, req: reqCopies });
              }
              return `
                <div class="collect-card rarity-${c.rarity} ${owned ? "" : "locked"} ${canAct && owned ? "ready-upg" : ""}">
                  <div class="card-head">
                    <span class="rarity-tag ${c.rarity}">${rarLbl}</span>
                    <span class="card-lv-badge">${owned ? `${T.current === "tr" ? "Sv." : "Lv."}${st.lv}` : "🔒"}</span>
                  </div>
                  <div class="card-mid">
                    <div class="card-emblem">${global.AI_ICONS ? global.AI_ICONS.card(c) : c.icon}</div>
                    <div style="min-width:0;">
                      <div class="card-name">${disp.name}</div>
                      <div class="card-effect">${disp.effect}</div>
                    </div>
                  </div>
                  <div class="card-quote">“${disp.quote}”</div>
                  ${owned ? `
                    <div class="card-copies-wrap">
                      <div class="card-copies-bar ${copiesReady ? "full" : ""}">
                        <div class="card-copies-fill" style="width:${copyPct.toFixed(1)}%"></div>
                        <span class="card-copies-text">${st.copies} / ${reqCopies}${copiesReady ? ` · ${T.t("cardReady")}` : ""}</span>
                      </div>
                    </div>` : ""}
                  <button class="btn ${canAct ? "btn-primary" : ""}" data-card-act="${c.id}" type="button" ${canAct ? "" : "disabled"}>
                    ${btnText}
                  </button>
                </div>`;
            }).join("")}
          </div>
        </div>`;

        const bFree = document.getElementById("btn-free-capsule");
        const bAdCap = document.getElementById("btn-ad-capsule");
        if (bFree) bFree.addEventListener("click", () => this.claimFreeCapsule());
        if (bAdCap) bAdCap.addEventListener("click", () => this.claimAdCapsule());
        container.querySelectorAll("[data-card-filter]").forEach((b) => {
          b.addEventListener("click", () => {
            this.cardFilter = b.dataset.cardFilter;
            this.renderActiveTab();
          });
        });
        container.querySelectorAll("[data-card-act]").forEach((b) => {
          b.addEventListener("click", () => this.upgradeOrHireCard(b.dataset.cardAct));
        });
      } else if (this.activeTab === "upgrades") {
        const sorted = [...UPGRADES].sort((a, b) => {
          const oa = !!this.state.upgrades[a.id], ob = !!this.state.upgrades[b.id];
          if (oa !== ob) return oa ? 1 : -1;
          return a.cost - b.cost;
        });
        container.innerHTML = `<div class="section-stack">
          ${sorted.map((u) => {
            const owned = !!this.state.upgrades[u.id];
            const affordable = !owned && this.state.cash >= u.cost;
            const isTr = T.current === "tr";
            const uName = (isTr && u.nameTr) ? u.nameTr : u.name;
            const uQuote = (isTr && u.quoteTr) ? u.quoteTr : u.quote;
            const effectDesc = u.type === "tier"
              ? `${T.tierName(u.tier)} ×${u.mult}`
              : (u.type === "speed" ? `ALL ×${u.mult} Speed` : (u.type === "crit" ? `Crit Chance +${Math.round(u.add * 100)}% (4×)` : `ALL ×${u.mult}`));
            return `
              <div class="item-card ${owned ? "owned" : ""}">
                <div>
                  <div class="item-title">
                    <span>${uName}</span>
                    <span class="status-tag ${owned ? "auto" : "manual"}">${owned ? T.t("statusOwned") : T.t("statusAvail")}</span>
                  </div>
                  <div class="item-desc">${effectDesc}</div>
                  ${uQuote ? `<div class="item-quote">“${uQuote}”</div>` : ""}
                </div>
                <button class="btn ${affordable ? "btn-primary" : ""}" data-upg="${u.id}" type="button" ${owned || !affordable ? "disabled" : ""}>
                  ${owned ? T.t("statusOwned") : fmtMoney(u.cost)}
                </button>
              </div>`;
          }).join("")}
        </div>`;
        container.querySelectorAll("[data-upg]").forEach((b) => {
          b.addEventListener("click", () => this.buyUpgrade(b.dataset.upg));
        });
      } else if (this.activeTab === "prestige") {
        const pending = this.getPendingParams();
        const effPct = this.getAngelEffectivenessPct();
        const effFrac = effPct / 100;
        const curMult = (1 + this.state.params * effFrac).toFixed(2);
        const nextMult = (1 + (this.state.params + pending) * effFrac).toFixed(2);
        const adNextMult = (1 + (this.state.params + Math.ceil(pending * 1.25)) * effFrac).toFixed(2);
        const nextModel = T.modelName(this.state.prestigeCount + 1);
        const crit = this.getCritStats();
        const nextAng = this.getNextAngelProgress();
        const gainPct = this.state.params > 0 ? Math.round((pending / this.state.params) * 100) : 100;
        const tipLine = (pending > 0 && (this.state.params === 0 || pending >= this.state.params * 0.5))
          ? T.t("angelTipGood", { pct: fmtInt(gainPct) })
          : T.t("angelTipWait");
        const isTr = T.current === "tr";

        container.innerHTML = `<div class="section-stack">
          <div class="prestige-hero">
            <div>
              <div class="metric-label">${T.t("prestigeEyebrow")} · ${T.t("angelPerBonus", { pct: effPct })}</div>
              <h2 style="margin:4px 0 4px 0;font-size:20px;">${T.t("prestigeTitle", { model: nextModel })}</h2>
              <p style="margin:0;font-size:13px;color:var(--text-secondary);">${tipLine}</p>
            </div>
            <div class="angel-banner">
              <div style="display:flex;justify-content:space-between;font-size:12px;">
                <span>${T.t("angelNextProgress", { need: fmtMoney(nextAng.nextNeed) })}</span>
                <strong class="tabular" style="color:var(--accent-primary);">${nextAng.pct.toFixed(0)}%</strong>
              </div>
              <div class="angel-next-bar"><div class="angel-next-fill" style="width:${nextAng.pct.toFixed(1)}%"></div></div>
            </div>
            <table class="data-table">
              <thead>
                <tr><th>${T.t("prestigeMetric")}</th><th class="num">${T.t("prestigeCurr")}</th><th class="num">${T.t("prestigeAfter")}</th></tr>
              </thead>
              <tbody>
                <tr><td>${T.t("angelActive")}</td><td class="num">${fmtInt(this.state.params)}</td><td class="num" style="color:var(--accent-primary);">+${fmtInt(pending)}</td></tr>
                <tr><td>${T.t("prestigeMult")}</td><td class="num">×${curMult}</td><td class="num" style="color:var(--status-ok);">×${nextMult}</td></tr>
                <tr><td>${T.t("prestigeAdMult")}</td><td class="num">—</td><td class="num" style="color:var(--accent-cyan);">×${adNextMult}</td></tr>
                <tr><td>Crit (×${crit.bonus})</td><td class="num">${Math.round(crit.chance * 100)}%</td><td class="num">${Math.round(crit.chance * 100)}%</td></tr>
              </tbody>
            </table>
            <div class="prestige-actions">
              <button class="btn btn-primary" id="btn-prestige-normal" type="button" ${pending <= 0 ? "disabled" : ""}>
                ${pending > 0 ? T.t("prestigeBtn", { p: fmtInt(pending) }) : T.t("prestigeNeed", { need: fmtMoney(PRESTIGE_DIVISOR) })}
              </button>
              <button class="btn btn-ad" id="btn-prestige-ad" type="button" ${pending <= 0 ? "disabled" : ""}>
                ${T.t("prestigeAdBtn", { p: fmtInt(Math.ceil(pending * 1.25)) })}
              </button>
            </div>
          </div>

          <div class="angel-section-head">
            <h3>★ ${T.t("angelUpgTitle")}</h3>
            <p>${T.t("angelUpgDesc")}</p>
          </div>

          ${ANGEL_UPGRADES.map((au) => {
            const owned = !!this.state.angelUpgrades[au.id];
            const canBuy = !owned && this.state.params >= au.cost;
            const risky = canBuy && (au.cost / Math.max(1, this.state.params)) > 0.25;
            const auName = isTr ? au.nameTr : au.name;
            const auDesc = isTr ? au.descTr : au.desc;
            return `
              <div class="item-card ${owned ? "owned" : ""}">
                <div>
                  <div class="item-title">
                    <span>${auName}</span>
                    ${owned ? `<span class="status-tag auto">${T.t("statusOwned")}</span>` : (risky ? `<span class="angel-warn-tag">⚠ ${T.t("angelWarn")}</span>` : "")}
                  </div>
                  <div class="item-desc">${auDesc}</div>
                </div>
                <button class="btn ${canBuy ? "btn-primary" : ""}" data-angel-upg="${au.id}" type="button" ${owned || !canBuy ? "disabled" : ""}>
                  ${owned ? T.t("statusOwned") : T.t("angelSpendBtn", { cost: fmtInt(au.cost) })}
                </button>
              </div>`;
          }).join("")}
        </div>`;
        const bNorm = document.getElementById("btn-prestige-normal");
        const bAd = document.getElementById("btn-prestige-ad");
        if (bNorm) bNorm.addEventListener("click", () => this.executePrestige(false));
        if (bAd) bAd.addEventListener("click", () => this.executePrestige(true));
        container.querySelectorAll("[data-angel-upg]").forEach((b) => {
          b.addEventListener("click", () => this.buyAngelUpgrade(b.dataset.angelUpg));
        });
      }
    },

    updateHUD() {
      const T = global.I18N;
      const now = Date.now();
      const effPct = this.getAngelEffectivenessPct();
      document.getElementById("val-cash").textContent = fmtMoney(this.state.cash);
      document.getElementById("val-rate").textContent = fmtMoney(this.getTotalPerSec()) + "/s";
      document.getElementById("val-params").textContent = `${fmtInt(this.state.params)} (+${fmtInt(this.state.params * effPct)}%)`;

      const shardPill = document.getElementById("hud-shards");
      if (shardPill) {
        shardPill.textContent = `◆ ${fmtInt(this.state.shards)}`;
        if (this._lastHudShards >= 0 && this.state.shards > this._lastHudShards) {
          const delta = this.state.shards - this._lastHudShards;
          this.flashHudShards(delta);
        }
        this._lastHudShards = this.state.shards;
      }

      const qLabel = this.engine.quality.toUpperCase();
      document.getElementById("hud-fps").textContent = `${this.engine.fps} FPS · ${qLabel}`;

      const boostLeft = Math.max(0, (this.state.adBoostEnd - now) / 1000);
      document.getElementById("btn-ad-2x").textContent = boostLeft > 0 ? T.t("ad2xActive", { t: fmtDuration(boostLeft) }) : T.t("ad2x");

      const warpLeft = Math.max(0, (this.state.timeWarpCdEnd - now) / 1000);
      const bWarp = document.getElementById("btn-ad-warp");
      bWarp.disabled = warpLeft > 0;
      bWarp.textContent = warpLeft > 0 ? T.t("adWarpCd", { t: fmtDuration(warpLeft) }) : T.t("adWarp");

      const freeCapReady = (this.state.freeCapsuleEnd || 0) <= now ? 1 : 0;
      const readyCards = CARDS.filter((c) => this.canUpgradeCard(c)).length + freeCapReady;
      const affordableUpgs = UPGRADES.filter((u) => !this.state.upgrades[u.id] && this.state.cash >= u.cost).length;
      const pendingP = this.getPendingParams();
      const affordableAngelUpgs = ANGEL_UPGRADES.filter((au) => !this.state.angelUpgrades[au.id] && this.state.params >= au.cost).length;

      this.setBadge("badge-managers", readyCards);
      this.setBadge("badge-upgrades", affordableUpgs);
      this.setBadge("badge-prestige", (pendingP >= 5 || affordableAngelUpgs > 0) ? "!" : 0);

      this.renderMissions();
    },

    setBadge(id, val) {
      const el = document.getElementById(id);
      if (!el) return;
      if (val && val !== 0) {
        el.style.display = "inline-flex";
        el.textContent = String(val);
      } else {
        el.style.display = "none";
      }
    },

    updateLiveRows() {
      const T = global.I18N;
      if (this.activeTab === "empire") {
        const oc = this.state.overclockEnd > Date.now();
        for (let i = 0; i < TIERS.length; i++) {
          const fill = document.querySelector(`[data-fill="${i}"]`);
          if (fill) {
            const stats = this.getTierStats(i);
            const pct = stats.auto && stats.cycle < 0.25 ? 100 : Math.min(100, this.state.progress[i] * 100);
            fill.style.width = pct.toFixed(1) + "%";
            fill.classList.toggle("overclock", oc);
          }
          const btn = document.querySelector(`[data-buy-gen="${i}"]`);
          if (btn) {
            const plan = this.getBuyPlan(i);
            const canBuy = this.state.cash >= plan.cost;
            btn.classList.toggle("btn-primary", canBuy);
            btn.classList.toggle("is-disabled", !canBuy);
            btn.setAttribute("aria-disabled", String(!canBuy));
            const qtyEl = btn.querySelector(".buy-qty");
            const costEl = btn.querySelector(".buy-cost");
            if (qtyEl) qtyEl.textContent = this.state.levels[i] === 0 ? T.t("build") : `${T.t("buy")} +${plan.qty}`;
            if (costEl) costEl.textContent = fmtMoney(plan.cost);
          }
        }
      } else if (this.activeTab === "managers") {
        const freeBtn = document.getElementById("btn-free-capsule");
        if (freeBtn) {
          const left = Math.max(0, ((this.state.freeCapsuleEnd || 0) - Date.now()) / 1000);
          freeBtn.disabled = left > 0;
          freeBtn.classList.toggle("btn-primary", left <= 0);
          freeBtn.textContent = `◆ ${left <= 0 ? T.t("freeCapReady") : T.t("freeCapCd", { t: fmtDuration(left) })}`;
        }
        const adCapBtn = document.getElementById("btn-ad-capsule");
        if (adCapBtn) {
          const adLeft = Math.max(0, ((this.state.adCapsuleEnd || 0) - Date.now()) / 1000);
          adCapBtn.disabled = adLeft > 0;
          adCapBtn.textContent = adLeft <= 0 ? T.t("adCapBtn") : T.t("adCapCd", { t: fmtDuration(adLeft) });
        }
        CARDS.forEach((c) => {
          const b = document.querySelector(`[data-card-act="${c.id}"]`);
          if (!b) return;
          const ok = this.canUpgradeCard(c);
          b.disabled = !ok;
          b.classList.toggle("btn-primary", ok);
        });
      } else if (this.activeTab === "upgrades") {
        UPGRADES.forEach((u) => {
          const b = document.querySelector(`[data-upg="${u.id}"]`);
          if (!b || this.state.upgrades[u.id]) return;
          const ok = this.state.cash >= u.cost;
          b.disabled = !ok;
          b.classList.toggle("btn-primary", ok);
        });
      }

      const modalFps = document.getElementById("settings-fps");
      if (modalFps && document.getElementById("modal-settings").classList.contains("open")) {
        modalFps.textContent = `${this.engine.fps} FPS`;
      }
    },

    /* ==================== 2D LoL VFX ==================== */
    spawnPop(clientX, clientY, text, big) {
      const layer = document.getElementById("vfx-layer");
      const rect = layer.getBoundingClientRect();
      const x = Math.max(40, Math.min(rect.width - 40, clientX - rect.left));
      const y = Math.max(30, Math.min(rect.height - 30, clientY - rect.top));
      if (layer.childElementCount > 14) layer.firstElementChild.remove();

      const ring = document.createElement("div");
      ring.className = "vfx-ring" + (big ? " major" : "");
      ring.style.left = x + "px";
      ring.style.top = y + "px";
      layer.appendChild(ring);
      setTimeout(() => ring.remove(), big ? 640 : 440);

      const pop = document.createElement("div");
      pop.className = "float-pop" + (big ? " big" : "");
      pop.textContent = text;
      pop.style.left = x + "px";
      pop.style.top = y + "px";
      layer.appendChild(pop);
      setTimeout(() => pop.remove(), 760);
    },

    spawnStageCenterPop(text, big) {
      const rect = document.getElementById("stage-pane").getBoundingClientRect();
      this.spawnPop(rect.left + rect.width * 0.5, rect.top + rect.height * 0.42, text, big);
    },

    showToast(msg) {
      const el = document.getElementById("toast");
      el.textContent = msg;
      el.classList.add("show");
      clearTimeout(this.toastTimer);
      this.toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
    },

    /* ==================== Modals ==================== */
    openSettingsModal() {
      this.renderGraphicsReport();
      this.renderLanguageGrid();
      document.getElementById("modal-settings").classList.add("open");
    },

    closeModal(id) {
      document.getElementById(id).classList.remove("open");
    },

    renderGraphicsReport() {
      const q = this.engine.quality;
      document.querySelectorAll("[data-quality]").forEach((b) => {
        b.classList.toggle("btn-primary", b.dataset.quality === q);
      });
      document.getElementById("settings-fps").textContent = `${this.engine.fps} FPS`;
      document.getElementById("settings-sdk").textContent = global.PortalSDK.provider.toUpperCase();
      const tbody = document.getElementById("gfx-report-body");
      tbody.innerHTML = this.engine.getEffectReport().map((row) => `
        <tr>
          <td><strong>${row.name}</strong><div style="font-size:12px;color:var(--text-muted);">${row.detail}</div></td>
          <td class="num"><span class="status-tag ${row.status.startsWith("Active") ? "auto" : "manual"}">${row.status}</span></td>
        </tr>`).join("");
    },

    runSimulatedAd(label) {
      return new Promise((resolve) => {
        const modal = document.getElementById("modal-ad");
        const title = document.getElementById("ad-reward-label");
        const bar = document.getElementById("ad-sim-bar");
        const timerEl = document.getElementById("ad-sim-timer");
        title.textContent = label;
        bar.style.width = "0%";
        modal.classList.add("open");

        const totalMs = 2600;
        const start = performance.now();
        const step = (now) => {
          const p = Math.min(1, (now - start) / totalMs);
          bar.style.width = (p * 100).toFixed(1) + "%";
          timerEl.textContent = global.I18N.t("adRemain", { s: Math.max(0, Math.ceil((1 - p) * 3)) });
          if (p < 1) requestAnimationFrame(step);
          else {
            modal.classList.remove("open");
            resolve(true);
          }
        };
        requestAnimationFrame(step);
      });
    },

    checkOfflineEarnings() {
      const elapsedSec = Math.min(8 * 3600, (Date.now() - (this.state.lastSaved || Date.now())) / 1000);
      const rate = this.getTotalPerSec();
      if (elapsedSec < 25 || rate <= 0) return;
      const earned = rate * elapsedSec * 0.7;
      if (earned < 5) return;

      document.getElementById("off-desc").textContent = global.I18N.t("offDesc", { t: fmtDuration(elapsedSec) });
      document.getElementById("offline-amount").textContent = fmtMoney(earned);
      document.getElementById("btn-offline-2x").textContent = global.I18N.t("offAdBtn", { cash: fmtMoney(earned * 2) });
      const modal = document.getElementById("modal-offline");
      modal.classList.add("open");

      document.getElementById("btn-offline-1x").onclick = () => {
        this.addCash(earned);
        modal.classList.remove("open");
        this.updateHUD();
        this.saveState();
      };
      document.getElementById("btn-offline-2x").onclick = async () => {
        modal.classList.remove("open");
        const ok = await global.PortalSDK.showRewardedAd(`2× Offline (${fmtMoney(earned * 2)})`);
        this.addCash(ok ? earned * 2 : earned);
        this.updateHUD();
        this.saveState();
      };
    },

    saveState() {
      this.state.lastSaved = Date.now();
      global.PortalSDK.safeSave(SAVE_KEY, this.state);
    },

    loadState() {
      const saved = global.PortalSDK.safeLoad(SAVE_KEY);
      if (saved && typeof saved === "object") {
        this.state = Object.assign(createDefaultState(), saved);
        while (this.state.levels.length < TIERS.length) this.state.levels.push(0);
        while (this.state.progress.length < TIERS.length) this.state.progress.push(0);
        while (this.state.running.length < TIERS.length) this.state.running.push(false);
        while (this.state.managers.length < TIERS.length) this.state.managers.push(0);
        if (!Array.isArray(this.state.pendingShards)) this.state.pendingShards = [];
        while (this.state.pendingShards.length < TIERS.length) this.state.pendingShards.push(0);
        if (!this.state.cards || typeof this.state.cards !== "object") this.state.cards = {};
        if (!this.state.angelUpgrades || typeof this.state.angelUpgrades !== "object") this.state.angelUpgrades = {};
        if (typeof this.state.angelsSpent !== "number") this.state.angelsSpent = 0;
        if (typeof this.state.freeCapsuleEnd !== "number") this.state.freeCapsuleEnd = 0;
        if (typeof this.state.adCapsuleEnd !== "number") this.state.adCapsuleEnd = 0;
        if (!this.state.seenTips) this.state.seenTips = {};
        if (this.state.prestigeCount > 0 && saved.guideSuppressed === undefined) {
          this.state.guideSuppressed = true;
        }
        if (saved.ftueDone === undefined) {
          const veteran = this.state.prestigeCount > 0 || this.state.rank >= 2 || this.state.guideSuppressed;
          this.state.ftueDone = !!veteran;
          this.state.ftueStep = veteran ? null : "tap_laptop";
        }
      }
    }
  };

  window.addEventListener("DOMContentLoaded", () => Game.init());
  global.AIEmpireGame = Game;
})(window);
