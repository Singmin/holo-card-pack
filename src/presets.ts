import type { PackPreset, PackTheme } from './types';

export const PACK_THEMES: PackTheme[] = [
  {
    id: 'ember',
    name: 'Ember',
    seriesLabel: 'EMBER',
    packColor: '#f0542c',
    accentColor: '#ffe07d',
  },
  {
    id: 'pine',
    name: 'Pine',
    seriesLabel: 'PINE',
    packColor: '#0e9c79',
    accentColor: '#b7ffdf',
  },
  {
    id: 'cobalt',
    name: 'Cobalt',
    seriesLabel: 'COBALT',
    packColor: '#2b3ff0',
    accentColor: '#98c7ff',
  },
  {
    id: 'grape',
    name: 'Grape',
    seriesLabel: 'GRAPE',
    packColor: '#7a42f0',
    accentColor: '#f3beff',
  },
  {
    id: 'bubblegum',
    name: 'Bubblegum',
    seriesLabel: 'BUBBLEGUM',
    packColor: '#e85298',
    accentColor: '#ffd4ea',
  },
  {
    id: 'night',
    name: 'Night',
    seriesLabel: 'NIGHT',
    packColor: '#23273d',
    accentColor: '#c4ccff',
  },
];

export const PACK_PRESETS: PackPreset[] = [
  {
    id: 'vocab',
    name: 'Vocab Pack',
    packTitle: 'Vocab pack',
    packSubtitle: '5 word cards',
    cards: [
      {
        id: 'ephemeral',
        number: '120/120',
        title: 'Ephemeral',
        subtitle: '/ɪˈfem.ər.əl/',
        badge: 'Adj',
        rarity: 'ultra',
        description: 'Lasting for a very short time — 朝生暮死的；转瞬即逝的。',
        edgeColor: '#94661a',
        frameBg:
          'linear-gradient(135deg, #f9e7a8, #d6a43a 28%, #fff2c4 50%, #c38a26 72%, #f4d57e)',
        textColor: '#231707',
        windowBg:
          'radial-gradient(circle at 50% 44%, #fff7d4 0%, #f5b942 46%, #4a2308 100%)',
        artworkSvg: `<svg viewBox="0 0 180 180" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="vEphGold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#fffef6"/>
              <stop offset="45%" stop-color="#ffe082"/>
              <stop offset="100%" stop-color="#f59e0b"/>
            </linearGradient>
          </defs>
          <circle cx="90" cy="90" r="64" fill="none" stroke="rgba(255,250,220,0.45)" stroke-width="1.5" stroke-dasharray="5 5"/>
          <path d="M56 42 H124 L98 90 L124 138 H56 L82 90 Z" fill="rgba(255,248,220,0.22)" stroke="#fff8dc" stroke-width="3.2" stroke-linejoin="round"/>
          <path d="M50 40 H130 M50 140 H130" stroke="#fffbef" stroke-width="5" stroke-linecap="round"/>
          <polygon points="90,98 69,133 111,133" fill="url(#vEphGold)"/>
          <circle cx="90" cy="64" r="10" fill="url(#vEphGold)"/>
          <g class="expr-normal">
            <circle cx="86.5" cy="63" r="1.7" fill="#3a1c04"/>
            <circle cx="93.5" cy="63" r="1.7" fill="#3a1c04"/>
            <path d="M87.5 67.5 Q90 70 92.5 67.5" fill="none" stroke="#3a1c04" stroke-width="1.4" stroke-linecap="round"/>
          </g>
          <g class="expr-glad">
            <path d="M84 63 L86.5 59 L89 63 L86.5 67 Z" fill="#3a1c04"/>
            <path d="M91 63 L93.5 59 L96 63 L93.5 67 Z" fill="#3a1c04"/>
            <path d="M87 68 Q90 72 93 68" fill="none" stroke="#3a1c04" stroke-width="1.6" stroke-linecap="round"/>
          </g>
          <path d="M36 62 L40 52 L44 62 L54 66 L44 70 L40 80 L36 70 L26 66 Z" fill="#fffbeb"/>
          <path d="M140 106 L143 99 L146 106 L153 109 L146 112 L143 119 L140 112 L133 109 Z" fill="#fef08a"/>
        </svg>`,
      },
      {
        id: 'serendipity',
        number: '088/120',
        title: 'Serendipity',
        subtitle: '/ˌser.ənˈdɪp.ə.ti/',
        badge: 'Noun',
        rarity: 'holo',
        description: 'Finding something valuable by happy chance — 机缘巧合；意外之喜。',
        edgeColor: '#0b0d20',
        frameBg: 'linear-gradient(165deg, #272d63, #11142e)',
        textColor: '#eef0ff',
        windowBg:
          'radial-gradient(circle at 50% 45%, #5b3df5 0%, #24195e 56%, #0c0e22 100%)',
        artworkSvg: `<svg viewBox="0 0 180 180" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="vSerOrb" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#f9a8d4"/>
              <stop offset="50%" stop-color="#c084fc"/>
              <stop offset="100%" stop-color="#60a5fa"/>
            </linearGradient>
          </defs>
          <ellipse cx="90" cy="92" rx="64" ry="22" transform="rotate(-18 90 92)" fill="none" stroke="rgba(224,231,255,0.62)" stroke-width="3"/>
          <circle cx="90" cy="92" r="34" fill="url(#vSerOrb)" stroke="#ffffff" stroke-width="2.5"/>
          <circle cx="38" cy="112" r="7" fill="#67e8f9"/>
          <circle cx="144" cy="68" r="6" fill="#fde047"/>
          <path d="M90 30 L94 42 L106 46 L94 50 L90 62 L86 50 L74 46 L86 42 Z" fill="#fef08a"/>
          <g class="expr-normal">
            <circle cx="80" cy="89" r="3.4" fill="#120c2b"/>
            <circle cx="100" cy="89" r="3.4" fill="#120c2b"/>
            <circle cx="79" cy="87.6" r="1.2" fill="#ffffff"/>
            <circle cx="99" cy="87.6" r="1.2" fill="#ffffff"/>
            <path d="M84 99 Q90 105 96 99" fill="none" stroke="#120c2b" stroke-width="2.4" stroke-linecap="round"/>
          </g>
          <g class="expr-glad">
            <path d="M76 89 C76 85 80 85 80 88 C80 85 84 85 84 89 C84 92 80 95 80 95 C80 95 76 92 76 89 Z" fill="#be185d"/>
            <path d="M96 89 C96 85 100 85 100 88 C100 85 104 85 104 89 C104 92 100 95 100 95 C100 95 96 92 96 89 Z" fill="#be185d"/>
            <path d="M83 100 Q90 107 97 100" fill="none" stroke="#120c2b" stroke-width="2.6" stroke-linecap="round"/>
          </g>
        </svg>`,
      },
      {
        id: 'luminous',
        number: '063/120',
        title: 'Luminous',
        subtitle: '/ˈluː.mɪ.nəs/',
        badge: 'Adj',
        rarity: 'rare',
        description: 'Full of or shedding steady light — 发光的；晶莹透亮的。',
        edgeColor: '#0b0d20',
        frameBg: 'linear-gradient(165deg, #272d63, #11142e)',
        textColor: '#eef0ff',
        windowBg:
          'radial-gradient(circle at 50% 48%, #38bdf8 0%, #1d3a8a 52%, #0a1026 100%)',
        artworkSvg: `<svg viewBox="0 0 180 180" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="vLumPrism" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#e0f2fe"/>
              <stop offset="55%" stop-color="#38bdf8"/>
              <stop offset="100%" stop-color="#1d4ed8"/>
            </linearGradient>
          </defs>
          <circle cx="90" cy="88" r="56" fill="rgba(125,211,252,0.16)"/>
          <polygon points="90,30 136,88 90,148 44,88" fill="url(#vLumPrism)" stroke="#f0f9ff" stroke-width="2.5" stroke-linejoin="round"/>
          <polygon points="90,30 136,88 90,88" fill="rgba(255,255,255,0.34)"/>
          <polygon points="90,88 136,88 90,148" fill="rgba(2,132,199,0.45)"/>
          <g class="expr-normal">
            <circle cx="79" cy="86" r="3.4" fill="#082f49"/>
            <circle cx="101" cy="86" r="3.4" fill="#082f49"/>
            <path d="M84 96 Q90 100 96 96" fill="none" stroke="#082f49" stroke-width="2.4" stroke-linecap="round"/>
          </g>
          <g class="expr-glad">
            <path d="M75 87 Q79 81 83 87" fill="none" stroke="#082f49" stroke-width="2.8" stroke-linecap="round"/>
            <path d="M97 87 Q101 81 105 87" fill="none" stroke="#082f49" stroke-width="2.8" stroke-linecap="round"/>
            <path d="M83 96 Q90 103 97 96" fill="none" stroke="#082f49" stroke-width="2.6" stroke-linecap="round"/>
          </g>
        </svg>`,
      },
      {
        id: 'crisp',
        number: '027/120',
        title: 'Crisp',
        subtitle: '/krɪsp/',
        badge: 'Adj',
        rarity: 'common',
        description: 'Briskly fresh, clean, and decisive — 清脆的；清爽利落的。',
        edgeColor: '#b7cca0',
        frameBg: 'linear-gradient(165deg, #ecf8cd, #c9e6a2)',
        textColor: '#181816',
        windowBg:
          'radial-gradient(circle at 50% 46%, #bbf7d0 0%, #34d399 58%, #065f46 100%)',
        artworkSvg: `<svg viewBox="0 0 180 180" xmlns="http://www.w3.org/2000/svg">
          <rect x="46" y="48" width="88" height="88" rx="22" fill="#34d399" stroke="#ecfdf5" stroke-width="3"/>
          <path d="M78 48 Q90 22 108 32 Q100 48 78 48 Z" fill="#a7f3d0"/>
          <g class="expr-normal">
            <circle cx="75" cy="90" r="4" fill="#052e16"/>
            <circle cx="105" cy="90" r="4" fill="#052e16"/>
            <path d="M83 104 H97" stroke="#052e16" stroke-width="2.8" stroke-linecap="round"/>
          </g>
          <g class="expr-glad">
            <path d="M70 90 Q75 83 80 90" fill="none" stroke="#052e16" stroke-width="3" stroke-linecap="round"/>
            <path d="M100 90 Q105 83 110 90" fill="none" stroke="#052e16" stroke-width="3" stroke-linecap="round"/>
            <path d="M82 102 Q90 110 98 102" fill="none" stroke="#052e16" stroke-width="3" stroke-linecap="round"/>
          </g>
        </svg>`,
      },
      {
        id: 'drift',
        number: '014/120',
        title: 'Drift',
        subtitle: '/drɪft/',
        badge: 'Verb',
        rarity: 'common',
        description: 'Be carried gently by air or current — 漂流；漫无目的地飘移。',
        edgeColor: '#e0b39e',
        frameBg: 'linear-gradient(165deg, #ffe8dc, #f9c9b3)',
        textColor: '#181816',
        windowBg:
          'radial-gradient(circle at 50% 45%, #fed7aa 0%, #fb7185 60%, #881337 100%)',
        artworkSvg: `<svg viewBox="0 0 180 180" xmlns="http://www.w3.org/2000/svg">
          <circle cx="90" cy="94" r="40" fill="#fb7185" stroke="#fff1f2" stroke-width="3"/>
          <path d="M88 32 L72 56 H90 L80 76" fill="none" stroke="#fde047" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
          <g class="expr-normal">
            <circle cx="77" cy="92" r="3.8" fill="#4c0519"/>
            <circle cx="103" cy="92" r="3.8" fill="#4c0519"/>
            <path d="M83 105 Q90 111 97 105" fill="none" stroke="#4c0519" stroke-width="2.6" stroke-linecap="round"/>
          </g>
          <g class="expr-glad">
            <path d="M72 93 Q77 86 82 93" fill="none" stroke="#4c0519" stroke-width="2.8" stroke-linecap="round"/>
            <path d="M98 93 Q103 86 108 93" fill="none" stroke="#4c0519" stroke-width="2.8" stroke-linecap="round"/>
            <path d="M82 104 Q90 113 98 104" fill="none" stroke="#4c0519" stroke-width="2.8" stroke-linecap="round"/>
          </g>
        </svg>`,
      },
    ],
  },
  {
    id: 'critters',
    name: 'Holo Critters',
    packTitle: 'Card pack',
    packSubtitle: '5 cards',
    cards: [
      {
        id: 'nova',
        number: '120/120',
        title: 'Nova',
        subtitle: 'Starlight Spirit',
        badge: 'Star',
        rarity: 'ultra',
        description: 'Born in a quiet nebula. Scatters warm stardust every time a pack pops open.',
        edgeColor: '#94661a',
        frameBg:
          'linear-gradient(135deg, #f9e7a8, #d6a43a 28%, #fff2c4 50%, #c38a26 72%, #f4d57e)',
        textColor: '#231707',
        windowBg:
          'radial-gradient(circle at 50% 45%, #fff5cc 0%, #f59e0b 52%, #451a03 100%)',
        artworkSvg: `<svg viewBox="0 0 180 180" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="cNovaBody" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#fffef5"/>
              <stop offset="50%" stop-color="#fde047"/>
              <stop offset="100%" stop-color="#f59e0b"/>
            </linearGradient>
          </defs>
          <path d="M90 24 L108 70 L156 88 L108 106 L90 156 L72 106 L24 88 L72 70 Z" fill="url(#cNovaBody)" stroke="#fffbeb" stroke-width="3" stroke-linejoin="round"/>
          <g class="expr-normal">
            <circle cx="77" cy="86" r="4.2" fill="#291506"/>
            <circle cx="103" cy="86" r="4.2" fill="#291506"/>
            <circle cx="75.5" cy="84.5" r="1.4" fill="#ffffff"/>
            <circle cx="101.5" cy="84.5" r="1.4" fill="#ffffff"/>
            <path d="M82 98 Q90 105 98 98" fill="none" stroke="#291506" stroke-width="2.6" stroke-linecap="round"/>
          </g>
          <g class="expr-glad">
            <path d="M77 80 L80 86 L86 88 L80 90 L77 96 L74 90 L68 88 L74 86 Z" fill="#291506"/>
            <path d="M103 80 L106 86 L112 88 L106 90 L103 96 L100 90 L94 88 L100 86 Z" fill="#291506"/>
            <path d="M81 98 Q90 107 99 98" fill="none" stroke="#291506" stroke-width="2.8" stroke-linecap="round"/>
          </g>
        </svg>`,
      },
      {
        id: 'ringo',
        number: '088/120',
        title: 'Ringo',
        subtitle: 'Orbital Juggler',
        badge: 'Orbit',
        rarity: 'holo',
        description: 'Keeps three luminous moons spinning in low orbit to sense hidden rarities.',
        edgeColor: '#0b0d20',
        frameBg: 'linear-gradient(165deg, #272d63, #11142e)',
        textColor: '#eef0ff',
        windowBg:
          'radial-gradient(circle at 50% 45%, #7c3aed 0%, #312e81 56%, #0c0e22 100%)',
        artworkSvg: `<svg viewBox="0 0 180 180" xmlns="http://www.w3.org/2000/svg">
          <ellipse cx="90" cy="90" rx="66" ry="22" transform="rotate(-18 90 90)" fill="none" stroke="#ddd6fe" stroke-width="3.2"/>
          <circle cx="90" cy="90" r="34" fill="#a855f7" stroke="#f5f3ff" stroke-width="2.8"/>
          <circle cx="34" cy="108" r="8" fill="#38bdf8"/>
          <circle cx="146" cy="70" r="7" fill="#f472b6"/>
          <g class="expr-normal">
            <circle cx="80" cy="87" r="3.6" fill="#131036"/>
            <circle cx="100" cy="87" r="3.6" fill="#131036"/>
            <path d="M84 98 Q90 103 96 98" fill="none" stroke="#131036" stroke-width="2.4" stroke-linecap="round"/>
          </g>
          <g class="expr-glad">
            <path d="M76 87 C76 83 80 83 80 86 C80 83 84 83 84 87 C84 90 80 93 80 93 C80 93 76 90 76 87 Z" fill="#fdf2f8"/>
            <path d="M96 87 C96 83 100 83 100 86 C100 83 104 83 104 87 C104 90 100 93 100 93 C100 93 96 90 96 87 Z" fill="#fdf2f8"/>
            <path d="M83 98 Q90 105 97 98" fill="none" stroke="#131036" stroke-width="2.6" stroke-linecap="round"/>
          </g>
        </svg>`,
      },
      {
        id: 'facet',
        number: '063/120',
        title: 'Facet',
        subtitle: 'Crystal Sentinel',
        badge: 'Prism',
        rarity: 'rare',
        description: 'Refracts stray studio light into crisp geometric prisms across the table.',
        edgeColor: '#0b0d20',
        frameBg: 'linear-gradient(165deg, #272d63, #11142e)',
        textColor: '#eef0ff',
        windowBg:
          'radial-gradient(circle at 50% 45%, #38bdf8 0%, #1e40af 56%, #090d21 100%)',
        artworkSvg: `<svg viewBox="0 0 180 180" xmlns="http://www.w3.org/2000/svg">
          <polygon points="90,26 138,88 90,152 42,88" fill="#38bdf8" stroke="#e0f2fe" stroke-width="3" stroke-linejoin="round"/>
          <polygon points="90,26 138,88 90,88" fill="rgba(255,255,255,0.32)"/>
          <polygon points="90,88 138,88 90,152" fill="rgba(2,132,199,0.45)"/>
          <g class="expr-normal">
            <circle cx="79" cy="86" r="3.6" fill="#082f49"/>
            <circle cx="101" cy="86" r="3.6" fill="#082f49"/>
            <line x1="84" y1="98" x2="96" y2="98" stroke="#082f49" stroke-width="2.5" stroke-linecap="round"/>
          </g>
          <g class="expr-glad">
            <path d="M75 87 Q79 81 83 87" fill="none" stroke="#082f49" stroke-width="2.8" stroke-linecap="round"/>
            <path d="M97 87 Q101 81 105 87" fill="none" stroke="#082f49" stroke-width="2.8" stroke-linecap="round"/>
            <path d="M83 97 Q90 103 97 97" fill="none" stroke="#082f49" stroke-width="2.6" stroke-linecap="round"/>
          </g>
        </svg>`,
      },
      {
        id: 'cubit',
        number: '027/120',
        title: 'Cubit',
        subtitle: 'Moss Block',
        badge: 'Block',
        rarity: 'common',
        description: 'Stacks cleanly beside books and hums softly whenever you finish a session.',
        edgeColor: '#b7cca0',
        frameBg: 'linear-gradient(165deg, #ecf8cd, #c9e6a2)',
        textColor: '#181816',
        windowBg:
          'radial-gradient(circle at 50% 46%, #bbf7d0 0%, #10b981 58%, #064e3b 100%)',
        artworkSvg: `<svg viewBox="0 0 180 180" xmlns="http://www.w3.org/2000/svg">
          <rect x="46" y="48" width="88" height="86" rx="22" fill="#34d399" stroke="#ecfdf5" stroke-width="3"/>
          <path d="M82 48 Q90 24 106 32 Q98 48 82 48 Z" fill="#a7f3d0"/>
          <g class="expr-normal">
            <circle cx="76" cy="89" r="4" fill="#052e16"/>
            <circle cx="104" cy="89" r="4" fill="#052e16"/>
            <path d="M83 102 H97" stroke="#052e16" stroke-width="2.8" stroke-linecap="round"/>
          </g>
          <g class="expr-glad">
            <path d="M71 90 Q76 83 81 90" fill="none" stroke="#052e16" stroke-width="3" stroke-linecap="round"/>
            <path d="M99 90 Q104 83 109 90" fill="none" stroke="#052e16" stroke-width="3" stroke-linecap="round"/>
            <path d="M82 101 Q90 109 98 101" fill="none" stroke="#052e16" stroke-width="3" stroke-linecap="round"/>
          </g>
        </svg>`,
      },
      {
        id: 'blip',
        number: '014/120',
        title: 'Blip',
        subtitle: 'Pocket Spark',
        badge: 'Spark',
        rarity: 'common',
        description: 'Zips through crimped foil seals in milliseconds, leaving tiny static crackles.',
        edgeColor: '#e0b39e',
        frameBg: 'linear-gradient(165deg, #ffe8dc, #f9c9b3)',
        textColor: '#181816',
        windowBg:
          'radial-gradient(circle at 50% 46%, #fde68a 0%, #fb7185 60%, #881337 100%)',
        artworkSvg: `<svg viewBox="0 0 180 180" xmlns="http://www.w3.org/2000/svg">
          <circle cx="90" cy="94" r="40" fill="#fb7185" stroke="#fff1f2" stroke-width="3"/>
          <polygon points="88,28 70,56 88,56 78,76 106,48 88,48" fill="#fde047"/>
          <g class="expr-normal">
            <circle cx="77" cy="92" r="3.8" fill="#4c0519"/>
            <circle cx="103" cy="92" r="3.8" fill="#4c0519"/>
            <path d="M83 105 Q90 111 97 105" fill="none" stroke="#4c0519" stroke-width="2.6" stroke-linecap="round"/>
          </g>
          <g class="expr-glad">
            <path d="M72 93 Q77 86 82 93" fill="none" stroke="#4c0519" stroke-width="2.8" stroke-linecap="round"/>
            <path d="M98 93 Q103 86 108 93" fill="none" stroke="#4c0519" stroke-width="2.8" stroke-linecap="round"/>
            <path d="M82 104 Q90 113 98 104" fill="none" stroke="#4c0519" stroke-width="2.8" stroke-linecap="round"/>
          </g>
        </svg>`,
      },
    ],
  },
];
