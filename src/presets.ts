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
    name: '7-Tier Vocab',
    packTitle: 'Vocab pack',
    packSubtitle: '7 rarity tiers',
    cards: [
      {
        id: 'centre',
        layout: 'embossed',
        number: 'No.1844',
        title: 'centre',
        subtitle: "/'sentər/",
        badge: 'n.',
        rarity: 'n',
        mastery: 1,
        motif: 'circle',
        description: 'n./adj. 中心；中心点；中央的',
        example: '"The garden sits at the very centre of the old town."',
        exampleZh: '花园就坐落在老城区的正中心。',
        mnemonic: '来自拉丁语 centrum（圆规的中心针尖）→ 引申为“正中心、核心区域”。',
        synonyms: ['core', 'heart', 'hub'],
        edgeColor: '#c8c6bd',
        frameBg: 'linear-gradient(160deg, #f1f0eb 0%, #e6e4dc 100%)',
        textColor: '#1a1a18',
        windowBg: 'linear-gradient(155deg, #e7e5dd 0%, #dad7cc 100%)',
      },
      {
        id: 'cascade',
        layout: 'embossed',
        number: 'No.0936',
        title: 'cascade',
        subtitle: '/kæˈskeɪd/',
        badge: 'v.',
        rarity: 'r',
        mastery: 2,
        motif: 'arc',
        description: 'v./n. 倾泻；层叠；小瀑布',
        example: '"Warm light began to cascade across the wooden floor."',
        exampleZh: '温暖的日光顺着木地板倾泻而下。',
        mnemonic: '词根 cas-（落下）+ -cade（连续动作）→ 像阶梯瀑布一样“一泻而下、层层叠落”。',
        synonyms: ['waterfall', 'pour', 'tumble'],
        edgeColor: '#bac8d8',
        frameBg: 'linear-gradient(160deg, #f0f4f9 0%, #dde7f2 100%)',
        textColor: '#162234',
        windowBg: 'radial-gradient(circle at 50% 42%, #fafcff 0%, #dce7f5 54%, #c2d4ea 100%)',
      },
      {
        id: 'luminous',
        layout: 'embossed',
        number: 'No.0642',
        title: 'luminous',
        subtitle: '/ˈluː.mɪ.nəs/',
        badge: 'adj.',
        rarity: 'sr',
        mastery: 3,
        motif: 'grid',
        description: 'adj. 发光的；晶莹透亮的',
        example: '"Her luminous smile brightened the quiet hallway."',
        exampleZh: '她明亮的笑容一下子点亮了安静的走廊。',
        mnemonic: '词根 lumin-（光）+ -ous（…的）→ 自身散发柔光的，同源词：illuminate（照亮）。',
        synonyms: ['radiant', 'glowing', 'brilliant'],
        edgeColor: '#2a1f66',
        frameBg: 'linear-gradient(158deg, #2d2169 0%, #17123b 100%)',
        textColor: '#f2f3ff',
        windowBg: 'radial-gradient(circle at 50% 40%, #6346ff 0%, #2e1f78 54%, #120d33 100%)',
      },
      {
        id: 'serendipity',
        layout: 'embossed',
        number: 'No.0088',
        title: 'serendipity',
        subtitle: '/ˌser.ənˈdɪp.ə.ti/',
        badge: 'n.',
        rarity: 'ssr',
        mastery: 4,
        motif: 'rings',
        description: 'n. 机缘巧合；意外之喜',
        example: '"Meeting an old friend in Tokyo was pure serendipity."',
        exampleZh: '在东京偶遇一位老友，真是纯粹的机缘巧合。',
        mnemonic: '源自波斯童话《锡兰三王子》——旅途中总在意外发现本没在找的美好事物。',
        synonyms: ['fortune', 'fluke', 'blessing'],
        edgeColor: '#9c4310',
        frameBg: 'linear-gradient(155deg, #d9651c 0%, #752a08 100%)',
        textColor: '#fff8ef',
        windowBg: 'radial-gradient(circle at 50% 40%, #ffba52 0%, #d45b13 52%, #4a1904 100%)',
      },
      {
        id: 'solstice',
        layout: 'embossed',
        number: 'No.0024',
        title: 'solstice',
        subtitle: '/ˈsɒl.stɪs/',
        badge: 'n.',
        rarity: 'gr',
        mastery: 5,
        motif: 'diamond',
        description: 'n. 至日；夏至；冬至',
        example: '"Bonfires burned late into the summer solstice night."',
        exampleZh: '夏至夜的篝火一直燃到深夜。',
        mnemonic: 'sol（太阳）+ stice（站立不动）→ 太阳仿佛在天空停驻的一天，即“夏至 / 冬至”。',
        synonyms: ['midsummer', 'equinox', 'zenith'],
        edgeColor: '#9b7b1e',
        frameBg:
          'linear-gradient(140deg, #f5e5b0 0%, #d8ae48 34%, #faefc8 56%, #c49228 100%)',
        textColor: '#2a1b05',
        windowBg: 'radial-gradient(circle at 50% 40%, #fffbe6 0%, #f2d374 54%, #cfa134 100%)',
      },
      {
        id: 'aurora',
        layout: 'embossed',
        number: 'No.0009',
        title: 'aurora',
        subtitle: '/ɔːˈrɔː.rə/',
        badge: 'n.',
        rarity: 'fa',
        mastery: 5,
        motif: 'aurora',
        description: 'n. 极光；曙光',
        example: '"Ribbons of green aurora danced across the Arctic sky."',
        exampleZh: '一缕缕翠绿的极光在北极夜空轻盈起舞。',
        mnemonic: '罗马神话里的“黎明女神”Aurora，手指点过天际便洒下晨光与极光。',
        synonyms: ['dawn', 'daybreak', 'glow'],
        edgeColor: '#757da8',
        frameBg:
          'radial-gradient(circle at 20% 14%, #fce4ec 0%, transparent 46%), radial-gradient(circle at 84% 26%, #d9f3ef 0%, transparent 44%), radial-gradient(circle at 50% 90%, #e4e0fa 0%, transparent 50%), linear-gradient(155deg, #f8f6fa 0%, #edf4fa 52%, #f4effa 100%)',
        textColor: '#1c2038',
        windowBg:
          'radial-gradient(circle at 28% 30%, #ffeaf2 0%, transparent 54%), radial-gradient(circle at 76% 70%, #d6f5f0 0%, transparent 52%), linear-gradient(140deg, #e7e2ff 0%, #d8ecff 52%, #fce4ef 100%)',
      },
      {
        id: 'ephemeral',
        layout: 'embossed',
        number: 'No.0001',
        title: 'ephemeral',
        subtitle: '/ɪˈfem.ər.əl/',
        badge: 'adj.',
        rarity: 'ur',
        mastery: 5,
        motif: 'celestial',
        description: 'adj. 转瞬即逝的；朝生暮死的',
        example: '"Cherry blossoms are famously ephemeral."',
        exampleZh: '樱花向来以转瞬即逝的花期闻名。',
        mnemonic: 'epi-（在…上）+ hemera（一天）→ 生命只有一日的，形容美好而短暂。',
        synonyms: ['fleeting', 'transient', 'brief'],
        edgeColor: '#111424',
        frameBg:
          'radial-gradient(circle at 50% 24%, #1a1e38 0%, #0d0f1c 56%, #07080f 100%)',
        textColor: '#ffffff',
        windowBg:
          'radial-gradient(circle at 50% 42%, #24294d 0%, #101226 56%, #05060c 100%)',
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
