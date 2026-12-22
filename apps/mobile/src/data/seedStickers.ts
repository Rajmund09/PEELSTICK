/**
 * Illustrated die-cut vinyl SVG stickers for offline-first Workshop & Wall showcase.
 * Rendered as transparent SVG data URIs with crisp white vinyl borders.
 */

function svgUri(svg: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg.trim())}`;
}

export const STICKER_ART = {
  goldenDog: svgUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240">
      <defs>
        <filter id="s" x="-15%" y="-15%" width="130%" height="130%">
          <feDropShadow dx="0" dy="6" stdDeviation="6" flood-color="#121C24" flood-opacity="0.18"/>
        </filter>
      </defs>
      <g filter="url(#s)">
        <circle cx="120" cy="126" r="82" fill="#FFFFFF"/>
        <ellipse cx="64" cy="108" rx="28" ry="44" transform="rotate(18 64 108)" fill="#FFFFFF"/>
        <ellipse cx="176" cy="108" rx="28" ry="44" transform="rotate(-18 176 108)" fill="#FFFFFF"/>
        <ellipse cx="66" cy="108" rx="20" ry="36" transform="rotate(18 66 108)" fill="#C98A3D"/>
        <ellipse cx="174" cy="108" rx="20" ry="36" transform="rotate(-18 174 108)" fill="#C98A3D"/>
        <circle cx="120" cy="126" r="70" fill="#F2B857"/>
        <ellipse cx="120" cy="148" rx="42" ry="32" fill="#FDE6B8"/>
        <circle cx="95" cy="112" r="9" fill="#1E1A16"/>
        <circle cx="145" cy="112" r="9" fill="#1E1A16"/>
        <circle cx="98" cy="109" r="3" fill="#FFFFFF"/>
        <circle cx="148" cy="109" r="3" fill="#FFFFFF"/>
        <ellipse cx="120" cy="136" rx="14" ry="10" fill="#231D18"/>
        <ellipse cx="120" cy="133" rx="6" ry="3" fill="#5A4E44"/>
        <path d="M106 154 Q120 168 134 154" stroke="#231D18" stroke-width="4" fill="none" stroke-linecap="round"/>
        <path d="M111 160 Q120 184 129 160 Z" fill="#EC4E79"/>
        <ellipse cx="82" cy="134" rx="10" ry="6" fill="#F59A8B" opacity="0.55"/>
        <ellipse cx="158" cy="134" rx="10" ry="6" fill="#F59A8B" opacity="0.55"/>
      </g>
    </svg>
  `),
  coffee: svgUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240">
      <defs>
        <filter id="s" x="-15%" y="-15%" width="130%" height="130%">
          <feDropShadow dx="0" dy="6" stdDeviation="6" flood-color="#121C24" flood-opacity="0.18"/>
        </filter>
      </defs>
      <g filter="url(#s)">
        <path d="M52 104 h118 a10 10 0 0 1 10 10 v2 a34 34 0 0 1 0 68 h-8 a58 58 0 0 1 -56 36 h-12 a58 58 0 0 1 -58 -58 v-48 a10 10 0 0 1 10 -10 z" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="18" stroke-linejoin="round"/>
        <path d="M168 122 c30 -4 34 44 0 42" fill="none" stroke="#1F2933" stroke-width="12" stroke-linecap="round"/>
        <path d="M58 106 h110 v44 c0 34 -24 58 -55 58 s-55 -24 -55 -58 z" fill="#1F2933"/>
        <ellipse cx="113" cy="108" rx="55" ry="15" fill="#F6F3EE"/>
        <ellipse cx="113" cy="108" rx="45" ry="10" fill="#6F4327"/>
        <path d="M98 106 c4 -4 10 -4 14 0 c4 -4 10 -4 14 0 c0 6 -14 11 -14 11 s-14 -5 -14 -11 z" fill="#F6E5CC"/>
        <path d="M88 76 c-8 -12 8 -18 0 -30" stroke="#00AEEF" stroke-width="6" stroke-linecap="round" fill="none"/>
        <path d="M114 72 c-8 -14 8 -20 0 -34" stroke="#00AEEF" stroke-width="6" stroke-linecap="round" fill="none"/>
        <path d="M140 78 c-8 -12 8 -16 0 -28" stroke="#00AEEF" stroke-width="6" stroke-linecap="round" fill="none"/>
        <rect x="78" y="138" width="70" height="24" rx="12" fill="#EC008C"/>
        <text x="113" y="154" text-anchor="middle" fill="#FFFFFF" font-family="system-ui, sans-serif" font-weight="800" font-size="11" letter-spacing="1">FUEL</text>
      </g>
    </svg>
  `),
  chaoticCat: svgUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240">
      <defs>
        <filter id="s" x="-15%" y="-15%" width="130%" height="130%">
          <feDropShadow dx="0" dy="6" stdDeviation="6" flood-color="#121C24" flood-opacity="0.18"/>
        </filter>
      </defs>
      <g filter="url(#s)">
        <path d="M58 52 L92 84 L148 84 L182 52 L192 126 C192 178 160 202 120 202 C80 202 48 178 48 126 Z" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="18" stroke-linejoin="round"/>
        <path d="M62 56 L94 86 L146 86 L178 56 L186 126 C186 172 158 196 120 196 C82 196 54 172 54 126 Z" fill="#FF8C42"/>
        <path d="M70 72 L90 92 L66 102 Z" fill="#FFD0B0"/>
        <path d="M170 72 L150 92 L174 102 Z" fill="#FFD0B0"/>
        <path d="M108 86 L120 112 L132 86" stroke="#C8531E" stroke-width="7" fill="none" stroke-linecap="round"/>
        <circle cx="94" cy="128" r="18" fill="#FFFDF7" stroke="#16232E" stroke-width="3"/>
        <circle cx="146" cy="128" r="18" fill="#FFFDF7" stroke="#16232E" stroke-width="3"/>
        <circle cx="96" cy="128" r="6" fill="#16232E"/>
        <circle cx="144" cy="128" r="6" fill="#16232E"/>
        <polygon points="113,146 127,146 120,156" fill="#EC008C"/>
        <path d="M100 164 Q110 156 120 164 Q130 156 140 164" stroke="#16232E" stroke-width="4" fill="none" stroke-linecap="round"/>
        <line x1="36" y1="138" x2="72" y2="144" stroke="#16232E" stroke-width="3.5" stroke-linecap="round"/>
        <line x1="34" y1="154" x2="70" y2="152" stroke="#16232E" stroke-width="3.5" stroke-linecap="round"/>
        <line x1="168" y1="144" x2="204" y2="138" stroke="#16232E" stroke-width="3.5" stroke-linecap="round"/>
        <line x1="170" y1="152" x2="206" y2="154" stroke="#16232E" stroke-width="3.5" stroke-linecap="round"/>
        <circle cx="184" cy="64" r="16" fill="#FFD200"/>
        <text x="184" y="70" text-anchor="middle" fill="#16232E" font-family="system-ui, sans-serif" font-weight="900" font-size="18">!</text>
      </g>
    </svg>
  `),
  laughingBadge: svgUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240">
      <defs>
        <filter id="s" x="-15%" y="-15%" width="130%" height="130%">
          <feDropShadow dx="0" dy="6" stdDeviation="6" flood-color="#121C24" flood-opacity="0.18"/>
        </filter>
      </defs>
      <g filter="url(#s)">
        <circle cx="120" cy="120" r="88" fill="#FFFFFF"/>
        <circle cx="120" cy="120" r="76" fill="#FFD200"/>
        <path d="M74 102 Q90 84 106 102" stroke="#16232E" stroke-width="8" fill="none" stroke-linecap="round"/>
        <path d="M134 102 Q150 84 166 102" stroke="#16232E" stroke-width="8" fill="none" stroke-linecap="round"/>
        <path d="M74 130 Q120 190 166 130 Z" fill="#16232E"/>
        <path d="M84 132 Q120 144 156 132" stroke="#FFFFFF" stroke-width="8" fill="none" stroke-linecap="round"/>
        <path d="M100 160 Q120 174 140 160 Q120 148 100 160 Z" fill="#EC008C"/>
        <path d="M62 118 C48 134 52 150 64 146 C74 142 74 128 62 118 Z" fill="#00AEEF"/>
        <path d="M178 118 C192 134 188 150 176 146 C166 142 166 128 178 118 Z" fill="#00AEEF"/>
      </g>
    </svg>
  `),
  noCapText: svgUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240">
      <defs>
        <filter id="s" x="-15%" y="-15%" width="130%" height="130%">
          <feDropShadow dx="0" dy="6" stdDeviation="6" flood-color="#121C24" flood-opacity="0.22"/>
        </filter>
      </defs>
      <g filter="url(#s)" transform="rotate(-7 120 120)">
        <rect x="24" y="68" width="192" height="104" rx="28" fill="#FFFFFF"/>
        <rect x="36" y="80" width="168" height="80" rx="20" fill="#16232E"/>
        <rect x="44" y="88" width="152" height="64" rx="14" fill="none" stroke="#00AEEF" stroke-width="3" stroke-dasharray="8 6"/>
        <text x="120" y="131" text-anchor="middle" fill="#FFFFFF" font-family="system-ui, sans-serif" font-weight="900" font-size="38" letter-spacing="-1">REAL.</text>
      </g>
    </svg>
  `),
  plant: svgUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240">
      <defs>
        <filter id="s" x="-15%" y="-15%" width="130%" height="130%">
          <feDropShadow dx="0" dy="6" stdDeviation="6" flood-color="#121C24" flood-opacity="0.18"/>
        </filter>
      </defs>
      <g filter="url(#s)">
        <path d="M120 34 C92 50 76 80 96 112 C62 96 38 118 54 146 L76 146 L86 206 L154 206 L164 146 L186 146 C202 118 178 96 144 112 C164 80 148 50 120 34 Z" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="18" stroke-linejoin="round"/>
        <path d="M120 44 C100 62 96 96 120 126 C144 96 140 62 120 44 Z" fill="#22A86B"/>
        <path d="M62 104 C82 96 106 106 116 132 C92 138 68 128 62 104 Z" fill="#178A5B"/>
        <path d="M178 104 C158 96 134 106 124 132 C148 138 172 128 178 104 Z" fill="#30C480"/>
        <rect x="74" y="136" width="92" height="18" rx="6" fill="#E06A4B"/>
        <path d="M82 152 L92 198 H148 L158 152 Z" fill="#C95638"/>
        <circle cx="106" cy="172" r="4" fill="#16232E"/>
        <circle cx="134" cy="172" r="4" fill="#16232E"/>
        <path d="M112 182 Q120 189 128 182" stroke="#16232E" stroke-width="3" fill="none" stroke-linecap="round"/>
      </g>
    </svg>
  `),
};
