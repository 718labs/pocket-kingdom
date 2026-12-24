// Original SVG tile art (no emoji, no third-party assets).
const S={
farm:`<path d="M12 44 Q32 30 52 44 L52 54 L12 54Z" fill="#D97706"/><path d="M20 44 Q32 34 44 44" stroke="#FDE68A" stroke-width="3" fill="none"/><path d="M32 38 V18 M32 24 L22 16 M32 24 L42 16 M32 30 L23 23 M32 30 L41 23" stroke="#F59E0B" stroke-width="4" stroke-linecap="round"/>`,
forest:`<path d="M32 6 L46 30 H38 L50 46 H14 L26 30 H18Z" fill="#15803D"/><rect x="29" y="44" width="6" height="10" rx="2" fill="#92400E"/>`,
village:`<path d="M14 34 L32 18 L50 34Z" fill="#B45309"/><rect x="19" y="33" width="26" height="20" rx="3" fill="#FEF3C7"/><rect x="28" y="41" width="8" height="12" rx="3" fill="#92400E"/><circle cx="24" cy="39" r="2.5" fill="#F59E0B"/><circle cx="40" cy="39" r="2.5" fill="#F59E0B"/>`,
castle:`<path d="M16 54 V22 h7v-7h7v7h4v-7h7v7h7v32Z" fill="#8B5CF6"/><rect x="27" y="38" width="10" height="16" rx="5" fill="#312E81"/><circle cx="32" cy="29" r="3" fill="#FDE68A"/>`,
river:`<path d="M8 22 Q20 12 32 22 T56 22" stroke="#0284C7" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M8 38 Q20 28 32 38 T56 38" stroke="#38BDF8" stroke-width="7" fill="none" stroke-linecap="round"/>`,
road:`<path d="M24 56 L30 8 H34 L40 56Z" fill="#78716C"/><path d="M32 14v7M32 27v7M32 40v7" stroke="#FDE68A" stroke-width="3" stroke-linecap="round"/>`,
mine:`<path d="M10 52 L28 22 L40 38 L46 28 L56 52Z" fill="#57534E"/><path d="M24 34 L32 22 L38 32 L32 38Z" fill="#FACC15"/><circle cx="45" cy="44" r="3" fill="#FDE68A"/>`,
shrine:`<path d="M14 18 H50 M20 18 V52 M44 18 V52 M16 30 H48" stroke="#DB2777" stroke-width="6" stroke-linecap="round"/><circle cx="32" cy="42" r="5" fill="#FBCFE8"/>`,
};
export function tileSVG(tile){return `<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">${S[tile]||""}</svg>`}
