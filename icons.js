/* AI Empire — Bespoke Dark-Tech SVG Illustrations for 10 Facilities & 22 Collectible Cards
 * Matches the WebGL2 PBR obsidian / cyan plasma / warm gold / rarity color language.
 * Zero external CDN dependencies, crisp at any DPR.
 */
(function (global) {
  "use strict";

  function wrap(inner, bgA, bgB, rim) {
    return `<svg class="art-svg" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="1" y="1" width="46" height="46" rx="9" fill="${bgA}" stroke="${rim}" stroke-width="1.4"/>
      <rect x="2.5" y="2.5" width="43" height="22" rx="7.5" fill="${bgB}" opacity="0.28"/>
      ${inner}
    </svg>`;
  }

  const TIER_ICONS = [
    // 0: Garage Laptop
    wrap(`
      <circle cx="36" cy="11" r="6" fill="#F5A623" opacity="0.22"/>
      <path d="M34 10 L39 7 L40 10 L36 13 Z" fill="#F5A623"/>
      <rect x="11" y="12" width="24" height="17" rx="2.5" fill="#0B1220" stroke="#22D3EE" stroke-width="1.6"/>
      <line x1="15" y1="17" x2="25" y2="17" stroke="#22D3EE" stroke-width="1.8" stroke-linecap="round"/>
      <line x1="15" y1="21" x2="30" y2="21" stroke="#38BDF8" stroke-width="1.5" stroke-linecap="round"/>
      <line x1="15" y1="25" x2="22" y2="25" stroke="#F5A623" stroke-width="1.5" stroke-linecap="round"/>
      <path d="M7 31 H39 L42 36 H4 Z" fill="#1E293B" stroke="#64748B" stroke-width="1.3"/>
      <line x1="18" y1="33.5" x2="28" y2="33.5" stroke="#22D3EE" stroke-width="1.4" stroke-linecap="round"/>
    `, "#101724", "#22D3EE", "rgba(34,211,238,0.45)"),

    // 1: GPU Mining Rig
    wrap(`
      <rect x="7" y="11" width="34" height="26" rx="3" fill="#0D1524" stroke="#475569" stroke-width="1.6"/>
      <circle cx="17" cy="24" r="7" fill="#08101C" stroke="#22D3EE" stroke-width="1.6"/>
      <circle cx="31" cy="24" r="7" fill="#08101C" stroke="#22D3EE" stroke-width="1.6"/>
      <path d="M17 17 V31 M10 24 H24 M12.5 19.5 L21.5 28.5 M21.5 19.5 L12.5 28.5" stroke="#38BDF8" stroke-width="1.2" opacity="0.85"/>
      <path d="M31 17 V31 M24 24 H38 M26.5 19.5 L35.5 28.5 M35.5 19.5 L26.5 28.5" stroke="#38BDF8" stroke-width="1.2" opacity="0.85"/>
      <circle cx="17" cy="24" r="2.2" fill="#F5A623"/>
      <circle cx="31" cy="24" r="2.2" fill="#F5A623"/>
      <line x1="11" y1="14" x2="37" y2="14" stroke="#F5A623" stroke-width="1.4" stroke-dasharray="3 3"/>
      <rect x="13" y="37" width="22" height="3" rx="1" fill="#F5A623"/>
    `, "#111827", "#38BDF8", "rgba(56,189,248,0.48)"),

    // 2: Liquid Immersion Tank
    wrap(`
      <rect x="9" y="10" width="30" height="29" rx="4" fill="#071826" stroke="#22D3EE" stroke-width="1.6"/>
      <path d="M10.5 21 Q17 18 24 21 T37.5 21 V37.5 H10.5 Z" fill="#06B6D4" opacity="0.35"/>
      <rect x="14" y="16" width="4" height="19" rx="1" fill="#1E293B" stroke="#7DD3FC" stroke-width="1.1"/>
      <rect x="22" y="14" width="4" height="21" rx="1" fill="#1E293B" stroke="#22D3EE" stroke-width="1.1"/>
      <rect x="30" y="16" width="4" height="19" rx="1" fill="#1E293B" stroke="#7DD3FC" stroke-width="1.1"/>
      <circle cx="18" cy="29" r="1.7" fill="#E0F2FE"/>
      <circle cx="28" cy="25" r="2" fill="#E0F2FE" opacity="0.85"/>
      <circle cx="24" cy="33" r="1.3" fill="#BAE6FD"/>
    `, "#0A1924", "#06B6D4", "rgba(34,211,238,0.55)"),

    // 3: Edge Data Center
    wrap(`
      <rect x="8" y="9" width="13" height="30" rx="2" fill="#0F172A" stroke="#64748B" stroke-width="1.5"/>
      <rect x="27" y="9" width="13" height="30" rx="2" fill="#0F172A" stroke="#64748B" stroke-width="1.5"/>
      <line x1="11" y1="14" x2="18" y2="14" stroke="#22D3EE" stroke-width="2" stroke-linecap="round"/>
      <line x1="11" y1="19" x2="18" y2="19" stroke="#38BDF8" stroke-width="2" stroke-linecap="round"/>
      <line x1="11" y1="24" x2="18" y2="24" stroke="#F5A623" stroke-width="2" stroke-linecap="round"/>
      <line x1="11" y1="29" x2="18" y2="29" stroke="#22D3EE" stroke-width="2" stroke-linecap="round"/>
      <line x1="30" y1="14" x2="37" y2="14" stroke="#22D3EE" stroke-width="2" stroke-linecap="round"/>
      <line x1="30" y1="19" x2="37" y2="19" stroke="#F5A623" stroke-width="2" stroke-linecap="round"/>
      <line x1="30" y1="24" x2="37" y2="24" stroke="#38BDF8" stroke-width="2" stroke-linecap="round"/>
      <line x1="30" y1="29" x2="37" y2="29" stroke="#22D3EE" stroke-width="2" stroke-linecap="round"/>
      <path d="M21 16 C23 13 25 13 27 16 M21 26 C23 29 25 29 27 26" stroke="#22D3EE" stroke-width="1.5"/>
    `, "#111622", "#38BDF8", "rgba(56,189,248,0.45)"),

    // 4: Autonomous Bot Foundry
    wrap(`
      <rect x="9" y="34" width="30" height="5" rx="2" fill="#1E293B" stroke="#64748B" stroke-width="1.4"/>
      <path d="M15 34 L18 21 L29 14 L34 21" stroke="#CBD5E1" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="18" cy="21" r="3" fill="#0F172A" stroke="#F5A623" stroke-width="1.6"/>
      <circle cx="29" cy="14" r="2.7" fill="#0F172A" stroke="#22D3EE" stroke-width="1.6"/>
      <path d="M32 21 L36 25 M36 21 L32 25" stroke="#F5A623" stroke-width="1.8" stroke-linecap="round"/>
      <rect x="27" y="27" width="10" height="7" rx="1.5" fill="#0C1726" stroke="#22D3EE" stroke-width="1.4"/>
      <circle cx="32" cy="30.5" r="1.6" fill="#F5A623"/>
    `, "#121824", "#F5A623", "rgba(245,166,35,0.45)"),

    // 5: Neural Megafactory
    wrap(`
      <path d="M8 35 A16 16 0 0 1 40 35 Z" fill="#0F1B2D" stroke="#22D3EE" stroke-width="1.6"/>
      <path d="M14 35 A10 12 0 0 1 34 35 M24 19 V35 M11 28 H37" stroke="#38BDF8" stroke-width="1.1" opacity="0.7"/>
      <circle cx="24" cy="19" r="3" fill="#F5A623"/>
      <circle cx="16" cy="28" r="2" fill="#22D3EE"/>
      <circle cx="32" cy="28" r="2" fill="#22D3EE"/>
      <rect x="7" y="35" width="34" height="4" rx="1.5" fill="#1E293B" stroke="#94A3B8" stroke-width="1.2"/>
      <path d="M12 13 V19 M36 13 V19" stroke="#F5A623" stroke-width="2" stroke-linecap="round"/>
    `, "#0E1726", "#22D3EE", "rgba(34,211,238,0.52)"),

    // 6: Tokamak Fusion Core
    wrap(`
      <ellipse cx="24" cy="24" rx="15" ry="9" fill="none" stroke="#22D3EE" stroke-width="3.2"/>
      <ellipse cx="24" cy="24" rx="15" ry="9" fill="none" stroke="#E0F2FE" stroke-width="1.2"/>
      <ellipse cx="24" cy="24" rx="8" ry="15" fill="none" stroke="#F5A623" stroke-width="1.8" opacity="0.88"/>
      <circle cx="24" cy="24" r="5" fill="#38BDF8" opacity="0.35"/>
      <circle cx="24" cy="24" r="2.8" fill="#FFFFFF"/>
    `, "#0C1424", "#06B6D4", "rgba(34,211,238,0.6)"),

    // 7: Lunar Orbital Uplink
    wrap(`
      <path d="M16 33 A9 9 0 1 0 28 21 A7 7 0 1 1 16 33 Z" fill="#CBD5E1" opacity="0.85"/>
      <rect x="20" y="12" width="8" height="7" rx="1.5" fill="#0F172A" stroke="#22D3EE" stroke-width="1.5"/>
      <rect x="8" y="13" width="10" height="5" rx="1" fill="#F5A623" opacity="0.85"/>
      <rect x="30" y="13" width="10" height="5" rx="1" fill="#F5A623" opacity="0.85"/>
      <line x1="24" y1="19" x2="24" y2="38" stroke="#22D3EE" stroke-width="1.8" stroke-dasharray="3 2"/>
      <circle cx="24" cy="38" r="2.2" fill="#22D3EE"/>
    `, "#0D1526", "#F5A623", "rgba(245,166,35,0.5)"),

    // 8: Quantum Singularity
    wrap(`
      <line x1="12" y1="10" x2="36" y2="10" stroke="#F5A623" stroke-width="2.2" stroke-linecap="round"/>
      <line x1="16" y1="16" x2="32" y2="16" stroke="#F5A623" stroke-width="1.8" stroke-linecap="round"/>
      <line x1="20" y1="10" x2="20" y2="23" stroke="#94A3B8" stroke-width="1.3"/>
      <line x1="28" y1="10" x2="28" y2="23" stroke="#94A3B8" stroke-width="1.3"/>
      <polygon points="24,19 33,28 24,38 15,28" fill="#1E1B4B" stroke="#C084FC" stroke-width="1.8"/>
      <polygon points="24,23 29,28 24,34 19,28" fill="#22D3EE" opacity="0.85"/>
      <circle cx="24" cy="28" r="2.2" fill="#FFFFFF"/>
    `, "#141026", "#C084FC", "rgba(192,132,252,0.58)"),

    // 9: Dyson Matrioshka Sphere
    wrap(`
      <circle cx="24" cy="24" r="7.5" fill="#F5A623"/>
      <circle cx="24" cy="24" r="4.2" fill="#FEF3C7"/>
      <ellipse cx="24" cy="24" rx="17" ry="6.5" transform="rotate(-28 24 24)" stroke="#F5A623" stroke-width="1.8"/>
      <ellipse cx="24" cy="24" rx="17" ry="6.5" transform="rotate(28 24 24)" stroke="#22D3EE" stroke-width="1.8"/>
      <circle cx="24" cy="24" r="14" stroke="#FDE68A" stroke-width="1" stroke-dasharray="4 3" opacity="0.8"/>
    `, "#1C140A", "#F5A623", "rgba(245,166,35,0.72)")
  ];

  const SPECIAL_CARD_ICONS = {
    // Rare (Gold)
    c_r0: wrap(`
      <path d="M8 21 L24 10 L40 21" stroke="#F5A623" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="13" y="22" width="14" height="10" rx="1.8" fill="#0B1320" stroke="#38BDF8" stroke-width="1.5"/>
      <path d="M11 33 H29" stroke="#94A3B8" stroke-width="2" stroke-linecap="round"/>
      <rect x="31" y="25" width="6" height="8" rx="1.2" fill="#F5A623"/>
      <path d="M37 26.5 C39.5 26.5 39.5 31 37 31" stroke="#F5A623" stroke-width="1.4"/>
      <path d="M33 21 Q34 19 35 21" stroke="#FDE68A" stroke-width="1.2" stroke-linecap="round"/>
    `, "#1B150A", "#F5A623", "rgba(245,166,35,0.62)"),

    c_r1: wrap(`
      <path d="M10 38 L14 14 L20 11 L24 18 L28 11 L34 14 L38 38 Z" fill="#18181B" stroke="#71717A" stroke-width="1.5"/>
      <path d="M17 13 L24 23 L31 13" stroke="#A1A1AA" stroke-width="1.4" fill="none"/>
      <rect x="19" y="24" width="10" height="10" rx="2" fill="#0C1420" stroke="#F5A623" stroke-width="1.6"/>
      <rect x="21.5" y="26.5" width="5" height="5" rx="0.8" fill="#22D3EE"/>
    `, "#1B150A", "#F5A623", "rgba(245,166,35,0.62)"),

    c_r2: wrap(`
      <circle cx="34" cy="14" r="6" fill="#EA580C" opacity="0.85"/>
      <path d="M13 35 C17 24 23 17 31 13 C29 22 24 29 17 35 Z" fill="#E2E8F0" stroke="#F5A623" stroke-width="1.4"/>
      <circle cx="23" cy="22" r="2.2" fill="#22D3EE"/>
      <path d="M11 37 L15 33 M14 39 L18 35" stroke="#F5A623" stroke-width="2" stroke-linecap="round"/>
    `, "#1B150A", "#F5A623", "rgba(245,166,35,0.62)"),

    c_r3: wrap(`
      <polygon points="24,8 37,16 37,32 24,40 11,32 11,16" fill="#17120A" stroke="#F5A623" stroke-width="1.7"/>
      <polygon points="26,12 17,26 24,26 21,36 32,22 25,22" fill="#FDE047" stroke="#F5A623" stroke-width="1"/>
    `, "#1B150A", "#F5A623", "rgba(245,166,35,0.65)"),

    c_r4: wrap(`
      <rect x="10" y="19" width="28" height="19" rx="3" fill="#1C1917" stroke="#F5A623" stroke-width="1.6"/>
      <path d="M10 25 H38 M24 19 V38" stroke="#F5A623" stroke-width="1.4" opacity="0.65"/>
      <polygon points="24,8 29,14 24,20 19,14" fill="#FDE047" stroke="#F5A623" stroke-width="1.2"/>
      <polygon points="14,11 17,14 14,17 11,14" fill="#22D3EE"/>
      <polygon points="34,11 37,14 34,17 31,14" fill="#22D3EE"/>
    `, "#1B150A", "#F5A623", "rgba(245,166,35,0.65)"),

    // Epic (Violet)
    c_e0: wrap(`
      <path d="M35 12 A6 6 0 1 0 40 19 A4.5 4.5 0 1 1 35 12 Z" fill="#E9D5FF"/>
      <rect x="9" y="16" width="28" height="21" rx="3" fill="#0F0A1E" stroke="#C084FC" stroke-width="1.6"/>
      <path d="M16 24 L13 27 L16 30 M26 24 L29 27 L26 30 M22 23 L19 31" stroke="#22D3EE" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
      <line x1="13" y1="20" x2="21" y2="20" stroke="#F5A623" stroke-width="1.5" stroke-linecap="round"/>
    `, "#170F26", "#C084FC", "rgba(192,132,252,0.65)"),

    c_e1: wrap(`
      <ellipse cx="24" cy="31" rx="14" ry="6" fill="#1E1B4B" stroke="#C084FC" stroke-width="1.5"/>
      <ellipse cx="24" cy="24" rx="14" ry="6" fill="#2E1065" stroke="#A855F7" stroke-width="1.5"/>
      <ellipse cx="24" cy="17" rx="14" ry="6" fill="#1E1B4B" stroke="#E9D5FF" stroke-width="1.6"/>
      <line x1="16" y1="17" x2="32" y2="17" stroke="#22D3EE" stroke-width="1.4"/>
      <line x1="24" y1="13" x2="24" y2="21" stroke="#22D3EE" stroke-width="1.4"/>
    `, "#170F26", "#C084FC", "rgba(192,132,252,0.65)"),

    c_e2: wrap(`
      <circle cx="24" cy="25" r="11" fill="#1E1038" stroke="#C084FC" stroke-width="1.7"/>
      <path d="M18 22 Q24 16 30 22 Q26 28 24 32 Q22 28 18 22 Z" fill="#A855F7" opacity="0.65"/>
      <circle cx="20" cy="23" r="1.8" fill="#FDE047"/>
      <circle cx="28" cy="23" r="1.8" fill="#22D3EE"/>
      <path d="M24 8 V12 M11 14 L14 17 M37 14 L34 17" stroke="#FDE047" stroke-width="1.8" stroke-linecap="round"/>
    `, "#170F26", "#C084FC", "rgba(192,132,252,0.65)"),

    c_e3: wrap(`
      <path d="M17 21 V15 A7 7 0 0 1 31 15 V21" stroke="#E9D5FF" stroke-width="2.4" fill="none"/>
      <rect x="12" y="20" width="24" height="18" rx="3.5" fill="#170E2E" stroke="#C084FC" stroke-width="1.7"/>
      <circle cx="24" cy="28" r="2.6" fill="#F5A623"/>
      <line x1="24" y1="30" x2="24" y2="34" stroke="#F5A623" stroke-width="2" stroke-linecap="round"/>
    `, "#170F26", "#C084FC", "rgba(192,132,252,0.65)"),

    // Supreme (Prismatic Crimson-Gold)
    c_s0: wrap(`
      <circle cx="24" cy="24" r="16" stroke="#FB7185" stroke-width="1.4" stroke-dasharray="4 3"/>
      <path d="M9 24 Q24 11 39 24 Q24 37 9 24 Z" fill="#240B1A" stroke="#F5A623" stroke-width="1.8"/>
      <circle cx="24" cy="24" r="6" fill="#FB7185"/>
      <circle cx="24" cy="24" r="3" fill="#FEF08A"/>
      <circle cx="24" cy="24" r="1.2" fill="#FFFFFF"/>
    `, "#220D18", "#FB7185", "rgba(251,113,133,0.85)"),

    c_s1: wrap(`
      <ellipse cx="24" cy="24" rx="17" ry="7" transform="rotate(-22 24 24)" stroke="#22D3EE" stroke-width="1.5"/>
      <path d="M15 11 H33 L25.5 24 L33 37 H15 L22.5 24 Z" fill="#261020" stroke="#F5A623" stroke-width="1.7" stroke-linejoin="round"/>
      <polygon points="19,14 29,14 24,22" fill="#FB7185"/>
      <polygon points="19,34 29,34 24,27" fill="#22D3EE"/>
    `, "#220D18", "#FB7185", "rgba(251,113,133,0.85)"),

    c_s2: wrap(`
      <path d="M10 34 L16 26 L23 29 L31 18 L38 12" stroke="#22D3EE" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      <polygon points="24,9 29,16 36,14 33,22 15,22 12,14 19,16" fill="#F5A623" stroke="#FEF08A" stroke-width="1.2" stroke-linejoin="round"/>
      <circle cx="24" cy="31" r="5" fill="#FB7185" stroke="#FEF08A" stroke-width="1.4"/>
      <circle cx="24" cy="31" r="2" fill="#FFFFFF"/>
    `, "#220D18", "#F5A623", "rgba(251,113,133,0.85)")
  };

  global.AI_ICONS = {
    tier(i) {
      return TIER_ICONS[i] || TIER_ICONS[0];
    },
    card(card) {
      if (card.kind === "tier") return TIER_ICONS[card.tier] || TIER_ICONS[0];
      return SPECIAL_CARD_ICONS[card.id] || TIER_ICONS[0];
    }
  };
})(window);
