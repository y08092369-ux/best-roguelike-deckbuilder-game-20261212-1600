// Original SVG figures drawn in code: the storm-cartographer and her
// sky-beasts. Flat shapes, glowing eyes, readable silhouettes at a glance.
const eye = (x, y, r = 4, c = '#ffd166') =>
  `<circle cx="${x}" cy="${y}" r="${r + 3}" fill="${c}" opacity=".25"/><circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;

export function heroFigure(size = 190) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 200 200">
    <path d="M100 30 L138 150 L100 132 L62 150 Z" fill="#2e6f6a"/>
    <path d="M100 30 L138 150 L100 132 Z" fill="#1f4f4c"/>
    <path d="M62 150 Q100 172 138 150 L146 178 Q100 196 54 178 Z" fill="#173c3a"/>
    <circle cx="100" cy="52" r="24" fill="#e8b98a"/>
    <path d="M72 46 Q100 8 128 46 L136 40 Q100 -6 64 40 Z" fill="#ffb347"/>
    <rect x="62" y="42" width="76" height="8" rx="4" fill="#c97a16"/>
    ${eye(91, 52, 3.4, '#26303a')}${eye(109, 52, 3.4, '#26303a')}
    <path d="M92 66 Q100 71 108 66" stroke="#8a5a30" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M126 92 L168 62" stroke="#e8b98a" stroke-width="11" stroke-linecap="round"/>
    <circle cx="176" cy="54" r="17" fill="#ffd166" opacity=".3"/>
    <rect x="166" y="40" width="20" height="28" rx="5" fill="#ffb347" stroke="#7a4a08" stroke-width="3"/>
    <circle cx="176" cy="54" r="6" fill="#fff3c4"/>
    <path d="M74 92 L44 118" stroke="#e8b98a" stroke-width="11" stroke-linecap="round"/>
    <rect x="18" y="104" width="42" height="32" rx="4" fill="#f3e5c3" stroke="#8a6d3b" stroke-width="3" transform="rotate(-12 39 120)"/>
    <path d="M26 116 q10 -8 18 0 q8 7 14 -1" stroke="#39d0c4" stroke-width="3" fill="none" transform="rotate(-12 39 120)"/>
    <circle cx="100" cy="102" r="10" fill="none" stroke="#ffd166" stroke-width="4"/>
    <path d="M100 94 L104 102 L100 110 L96 102 Z" fill="#ff6b81"/>
  </svg>`;
}

const BEASTS = {
  moth: `<ellipse cx="70" cy="78" rx="52" ry="30" fill="#5b4a72" transform="rotate(-24 70 78)"/>
    <ellipse cx="150" cy="78" rx="52" ry="30" fill="#6d5a88" transform="rotate(24 150 78)"/>
    <circle cx="62" cy="70" r="11" fill="#ffd166" opacity=".8"/><circle cx="158" cy="70" r="11" fill="#ffd166" opacity=".8"/>
    <ellipse cx="110" cy="112" rx="30" ry="46" fill="#3c2f52"/>
    <path d="M96 66 Q84 38 64 30 M124 66 Q136 38 156 30" stroke="#cbb8e8" stroke-width="5" fill="none" stroke-linecap="round"/>
    ${eye(98, 96)}${eye(122, 96)}
    <path d="M98 122 q12 8 24 0" stroke="#e8ddff" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  eel: `<path d="M30 150 Q70 70 118 96 Q160 118 150 58 Q146 30 172 22" stroke="#2e8f86" stroke-width="34" fill="none" stroke-linecap="round"/>
    <path d="M30 150 Q70 70 118 96 Q160 118 150 58" stroke="#39d0c4" stroke-width="10" fill="none" stroke-linecap="round" opacity=".55"/>
    <circle cx="176" cy="24" r="24" fill="#2e8f86"/>
    <path d="M188 36 L206 28 L190 18 Z" fill="#f3e5c3"/>
    ${eye(178, 18, 5)}
    <path d="M60 108 l-16 -22 M96 92 l-8 -26 M132 104 l4 -26" stroke="#ffb347" stroke-width="6" stroke-linecap="round"/>`,
  crab: `<ellipse cx="110" cy="122" rx="64" ry="44" fill="#8a4a2e"/>
    <ellipse cx="110" cy="108" rx="52" ry="32" fill="#a85f38"/>
    <circle cx="34" cy="82" r="30" fill="#c96a3a"/><circle cx="186" cy="82" r="30" fill="#c96a3a"/>
    <path d="M34 58 L48 84 L22 86 Z M186 58 L172 84 L198 86 Z" fill="#f3e5c3"/>
    <path d="M56 152 l-24 22 M84 160 l-12 24 M136 160 l12 24 M164 152 l24 22" stroke="#7a3f24" stroke-width="10" stroke-linecap="round"/>
    <path d="M94 78 L90 52 M126 78 L130 52" stroke="#7a3f24" stroke-width="7" stroke-linecap="round"/>
    ${eye(90, 46, 6)}${eye(130, 46, 6)}
    <path d="M88 126 q22 12 44 0" stroke="#3a1e0c" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  wisp: `<path d="M110 22 Q152 74 140 122 Q132 162 110 176 Q88 162 80 122 Q68 74 110 22Z" fill="#e8734a"/>
    <path d="M110 58 Q136 94 128 128 Q122 152 110 160 Q98 152 92 128 Q84 94 110 58Z" fill="#ffb347"/>
    <path d="M110 96 Q124 118 118 138 Q114 150 110 152 Q106 150 102 138 Q96 118 110 96Z" fill="#fff3c4"/>
    ${eye(96, 108, 4.6, '#5a2408')}${eye(124, 108, 4.6, '#5a2408')}
    <circle cx="52" cy="70" r="7" fill="#ffb347"/><circle cx="170" cy="92" r="6" fill="#ff8c42"/><circle cx="158" cy="40" r="5" fill="#ffd166"/>`,
  golem: `<rect x="58" y="66" width="104" height="96" rx="18" fill="#5a6472"/>
    <rect x="58" y="66" width="104" height="30" rx="15" fill="#6d7887"/>
    <rect x="78" y="22" width="64" height="52" rx="14" fill="#78838f"/>
    <path d="M84 40 h52 M84 56 h34" stroke="#39d0c4" stroke-width="4" stroke-linecap="round" opacity=".8"/>
    ${eye(96, 48, 4.6, '#39d0c4')}${eye(124, 48, 4.6, '#39d0c4')}
    <rect x="24" y="78" width="34" height="78" rx="16" fill="#4c5563"/>
    <rect x="162" y="78" width="34" height="78" rx="16" fill="#4c5563"/>
    <path d="M78 104 q32 -16 64 0 M78 130 q32 14 64 0" stroke="#ffd166" stroke-width="4" fill="none" opacity=".85"/>
    <circle cx="110" cy="117" r="11" fill="none" stroke="#ffd166" stroke-width="4"/>`,
  roc: `<path d="M104 96 Q40 30 12 44 Q44 104 92 122 Z" fill="#3a5a8c"/>
    <path d="M116 96 Q180 30 208 44 Q176 104 128 122 Z" fill="#46689e"/>
    <ellipse cx="110" cy="118" rx="34" ry="48" fill="#5a7fb0"/>
    <circle cx="110" cy="62" r="27" fill="#dfe9f5"/>
    <path d="M96 78 L110 104 L124 78 Q110 88 96 78Z" fill="#ffb347"/>
    ${eye(99, 58, 4.4, '#26303a')}${eye(121, 58, 4.4, '#26303a')}
    <path d="M92 162 l-8 20 M128 162 l8 20" stroke="#ffb347" stroke-width="7" stroke-linecap="round"/>
    <path d="M84 170 q26 12 52 0" stroke="#39d0c4" stroke-width="5" fill="none"/>`,
  harpy: `<path d="M96 100 Q36 66 20 96 Q54 132 92 126 Z" fill="#7a4a5e"/>
    <path d="M124 100 Q184 66 200 96 Q166 132 128 126 Z" fill="#8c5a70"/>
    <path d="M110 84 L140 168 L110 152 L80 168 Z" fill="#5e3a4a"/>
    <circle cx="110" cy="58" r="25" fill="#e8c39a"/>
    <path d="M84 52 Q110 14 136 52 Q124 34 110 36 Q96 34 84 52Z" fill="#3c2f3a"/>
    ${eye(101, 58, 3.6, '#7a1030')}${eye(119, 58, 3.6, '#7a1030')}
    <path d="M102 72 q8 5 16 0" stroke="#7a1030" stroke-width="3.4" fill="none" stroke-linecap="round"/>
    <path d="M92 168 l-10 16 M128 168 l10 16" stroke="#ffb347" stroke-width="6" stroke-linecap="round"/>`,
  sentinel: `<path d="M110 14 L150 66 L138 176 L82 176 L70 66 Z" fill="#4a3a5e"/>
    <path d="M110 14 L150 66 L110 84 L70 66 Z" fill="#5e4a78"/>
    <rect x="86" y="92" width="48" height="58" rx="10" fill="#ffb347" stroke="#7a4a08" stroke-width="4"/>
    <circle cx="110" cy="121" r="15" fill="#fff3c4"/>
    ${eye(96, 52, 5)}${eye(124, 52, 5)}
    <path d="M70 84 L34 128 M150 84 L186 128" stroke="#4a3a5e" stroke-width="17" stroke-linecap="round"/>
    <circle cx="30" cy="136" r="13" fill="#ffd166"/><circle cx="190" cy="136" r="13" fill="#ffd166"/>`,
  boss: `<path d="M16 168 Q60 60 120 84 Q176 106 168 40 Q164 8 196 4" stroke="#3a2f52" stroke-width="46" fill="none" stroke-linecap="round"/>
    <path d="M16 168 Q60 60 120 84 Q176 106 168 40" stroke="#ff6b81" stroke-width="9" fill="none" stroke-linecap="round" opacity=".7"/>
    <circle cx="198" cy="6" r="0" fill="none"/>
    <ellipse cx="176" cy="34" rx="34" ry="27" fill="#4a3a68"/>
    <path d="M196 48 L220 38 L202 24 Z M192 56 L212 58 L196 44 Z" fill="#f3e5c3"/>
    ${eye(178, 26, 6, '#ff8296')}${eye(196, 20, 4.4, '#ff8296')}
    <path d="M150 10 L140 0 M168 6 L166 0" stroke="#ffd166" stroke-width="7" stroke-linecap="round"/>
    <path d="M52 116 l-20 -30 M92 92 l-10 -36 M134 98 l6 -36" stroke="#b388ff" stroke-width="8" stroke-linecap="round"/>
    <circle cx="70" cy="140" r="9" fill="#ffd166" opacity=".85"/><circle cx="116" cy="112" r="7" fill="#39d0c4" opacity=".85"/>`,
};

export function beastFigure(kind, size = 200) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 220 200">${BEASTS[kind] || BEASTS.moth}</svg>`;
}

/** Contour-line atlas backdrop, drawn once behind everything. */
export function backdropSvg() {
  let paths = '';
  for (let i = 0; i < 9; i++) {
    const y = 60 + i * 95;
    paths += `<path d="M-40 ${y} Q 320 ${y - 70} 640 ${y} T 1320 ${y - 30}" fill="none" stroke="rgba(120,200,190,.16)" stroke-width="1.6"/>`;
  }
  let stars = '';
  for (let i = 0; i < 70; i++) {
    const x = (i * 173) % 1280, y = (i * 97) % 800, r = 1 + (i % 3) * 0.7;
    stars += `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffe9b0" opacity="${0.25 + (i % 5) * 0.13}"/>`;
  }
  return `<svg viewBox="0 0 1280 800" preserveAspectRatio="xMidYMid slice">${paths}${stars}
    <circle cx="1120" cy="110" r="52" fill="#ffd166" opacity=".16"/><circle cx="1120" cy="110" r="34" fill="#ffe9b0" opacity=".22"/></svg>`;
}
