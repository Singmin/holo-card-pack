# Study Card Pack

[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-brightgreen.svg)](#features--核心特性)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178c6.svg)](#api-reference--api-参考)
[![Pure CSS 3D](https://img.shields.io/badge/rendering-Pure%20CSS%203D-ff6b35.svg)](#features--核心特性)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](#license)

A zero-dependency, interactive **3D holographic foil study card booster pack** and bilingual flashcard library built with **pure CSS 3D + TypeScript + 2D Canvas + Web Audio API**.

零运行依赖的 **3D 铝箔学习卡包抽卡与双语闪卡展示组件库**，基于 **纯 CSS 3D + 原生 TypeScript + 2D Canvas 礼花 + Web Audio 合成音效** 构建，专为词汇记忆、学习盲盒、游戏化复习等场景设计。

- **Live Demo / 在线体验**: [https://holo-card-pack.vercel.app](https://holo-card-pack.vercel.app)
- **Repository / GitHub 仓库**: [https://github.com/Singmin/study-card-pack](https://github.com/Singmin/study-card-pack)

---

## Features / 核心特性

- **Studio-Lit 3D Foil Pouch / 棚拍质感 3D 铝箔卡包**：26 齿热封锯齿轮廓、立体鼓包腰线、连续 3D 侧壁、背面热封鳍片与条形码，以及眼神会随指针追踪的 3D 星星吉祥物。
- **Separated Tear & Spin Zones / 撕扯与旋转分区交互**：拖拽（或轻点）卡包顶部 1/3 即可沿锯齿撕口掀起 18 分片金属卷曲撕条并触发彩虹漏光；拖拽卡包下半部分可 360° 自由旋转查看背面封口。
- **180° Flippable Bilingual Study Back / 180° 翻转双语学习背面**：聚焦单卡后再次点击，即可在 3D 空间翻至背面学习面板，内置 Web Speech API 语音朗读（单词 + 例句）、中英双语例句对照、词根助记（`mnemonic`）、近义词标签（`synonyms`）与 5 格熟练度一键标记（`mastery`）。
- **4 Switchable Card Layouts / 4 套卡牌版式实时切换**：支持在不重新拆包的情况下原地热切换 `embossed`（3 层水晶视窗浮雕）、`editorial`（极简瑞士风）、`plaque`（典藏铭牌），以及带 3D 悬浮 SVG 角色与表情切换的 `illustrated`（原版插画卡）。
- **7-Tier Rarity & Live Palette Editor / 7 档稀有度光效与实时调色板**：内置 `n` / `r` / `sr` / `ssr` / `gr` / `fa` / `ur` 七档视觉材质（并保留 `common` / `rare` / `holo` / `ultra` 经典别名），覆盖棉纸哑光、珠光扫光、皇家紫蓝全息、炽焰琥珀星芒、24K 纯金、极光水彩与黑曜石棱镜，支持 `setCardColors()` 与 `shineIntensity`（`0..1`）实时微调。
- **Zero-Dependency & Embeddable / 零依赖可嵌入架构**：输出 ES + UMD 双格式与完整 `.d.ts` 类型声明；支持 `embedded: true` 锚定到任意业务容器，不会污染宿主页面样式。

---

## Interactions / 交互方式

| Stage / 阶段 | Action / 操作 | Effect / 效果 |
| :--- | :--- | :--- |
| **Sealed / 封包态** | Swipe across or tap top third / 划过或点击顶部 1/3 | Peel 18-slice metallic tear strip and burst open pack / 掀起 18 分片金属撕条并开包 |
| **Sealed / 封包态** | Drag lower pouch / 拖拽下半部 | Spin 360° in 3D to inspect back heat-seal fin & barcode / 360° 旋转查看背面细节 |
| **Sealed / 封包态** | `Enter` or `Space` / 回车或空格 | Trigger animated tear-open / 键盘触发开包 |
| **Revealed / 扇形展开** | Hover card / 悬停卡片 | 3D tilt, studio clear-coat glare & parallax foil / 3D 倾角追踪与全息反光 |
| **Revealed / 扇形展开** | Click a card / 点击卡片 | 360° spin zoom into centered focus mode / 360° 旋转放大至居中聚焦 |
| **Focused / 聚焦精读** | Click focused card / 再次点击聚焦卡 | Flip 180° to reveal bilingual study back (pronunciation, mnemonics, mastery) / 翻转至双语学习背面 |
| **Focused / 聚焦精读** | `←` / `→` / `Esc` | Switch previous/next card or dismiss focus / 切换上下张卡牌或退出聚焦 |

---

## Card Layouts & Rarity Tiers / 版式与稀有度体系

### 4 Card Layouts (`CardLayout`)

| Layout ID | Style / 风格 | Description / 说明 |
| :--- | :--- | :--- |
| `'embossed'` | **浮雕视窗（默认）** | Top POS + number, 3-layer shadowbox crystal window with floating word & depth parallax, bottom definition & 5-bar mastery. |
| `'editorial'` | **极简瑞士风** | Solid circular POS badge, low-contrast geometric motif watermark, Swiss typography & glare-free readability for long study sessions. |
| `'plaque'` | **典藏铭牌** | Architectural inner border, centered geometric halo, extruded 3D word title and symmetric mastery meter. |
| `'illustrated'` | **原版插画卡** | 56% standalone artwork window with layered SVG parallax and hover expression swap (used by the `critters` preset). |

### 7-Tier Vocab Rarity System (`CardRarity`)

The default `vocab` preset (`7-Tier Vocab`) showcases 7 vocabulary cards across all 7 rarity tiers, while the `critters` preset (`Holo Critters`) showcases 5 illustrated cards using classic tiers (`common`, `rare`, `holo`, `ultra`):

| Tier | Label | Visual Material / 视觉材质 |
| :--- | :--- | :--- |
| `'n'` | **N · 普通** | Warm cotton-paper matte finish (holographic layer disabled for crisp legibility). |
| `'r'` | **R · 稀有** | Glacier porcelain silver-blue base with directional pearlescent sweep. |
| `'sr'` | **SR · 史诗** | Royal violet-sapphire gradient with indigo-violet holo foil and fine glitter dust. |
| `'ssr'` | **SSR · 传说** | Ember amber-orange gradient with warm gold inner frame and rose-gold sunburst glare. |
| `'gr'` | **GR · 金卡** | Full 24K brushed champagne gold card & inner window with antique bronze typography. |
| `'fa'` | **FA · 彩绘** | Full-bleed aurora watercolor silk canvas with multi-layer strokes and iridescent shimmer. |
| `'ur'` | **UR · 神话** | Deep obsidian black base with pointer-reactive prismatic border, diamond sparkles and luminous white relief. |

> For detailed visual design notes and animation state machine internals, see [VERSIONS.md](VERSIONS.md) and [INTERACTION_SPEC.md](INTERACTION_SPEC.md).

---

## Quick Start (Local Demo) / 本地演示

```bash
git clone https://github.com/Singmin/study-card-pack.git
cd study-card-pack
npm install
npm run dev
```

Build both the **npm library** (`dist/`) and the **static demo site** (`dist-demo/`):

```bash
npm run build
npm run preview
```

---

## Library Usage / 组件库引入

### Install / 安装

```bash
# Once published to npm
npm install study-card-pack

# Or install directly from GitHub
npm install github:Singmin/study-card-pack

# Or link from a local sibling directory
npm install ../study-card-pack
```

> Both `HoloPack` and `StudyCardPack` are exported from the package root and reference the same class.

### Vanilla TypeScript / JavaScript

```ts
import { StudyCardPack } from 'study-card-pack';
import 'study-card-pack/style.css';

const container = document.getElementById('pack-stage')!;

const pack = new StudyCardPack(container, {
  embedded: true, // scope inside container instead of fullscreen fixed overlay
  themeId: 'cobalt', // 'ember' | 'pine' | 'cobalt' | 'grape' | 'bubblegum' | 'night'
  cardLayout: 'embossed', // 'embossed' | 'editorial' | 'plaque' | 'illustrated'
  shineIntensity: 0.65,
  soundEnabled: true,
  customPack: {
    id: 'daily-vocab',
    name: 'Daily Vocab',
    packTitle: 'Vocab pack',
    packSubtitle: '5 word cards',
    cards: [
      {
        id: 'serendipity',
        layout: 'embossed',
        number: 'No.0088',
        title: 'serendipity',
        subtitle: '/ˌser.ənˈdɪp.ə.ti/',
        badge: 'n.',
        rarity: 'ssr',
        mastery: 3,
        motif: 'diamond',
        description: 'n. 意外发现珍宝的运气；机缘巧合',
        example: '"Finding this quiet bookshop was pure serendipity."',
        exampleZh: '偶然发现这家安静的书店真是意外的惊喜。',
        mnemonic: '源自童话《锡兰三王子》(Serendip)，三王子总能意外发现未曾寻找的美好事物。',
        synonyms: ['fortuity', 'fluke', 'windfall'],
        edgeColor: '#8f3b0d',
        frameBg: 'linear-gradient(158deg, #ff9d3b 0%, #c95214 54%, #6a2106 100%)',
        textColor: '#fff8ef',
        windowBg: 'radial-gradient(circle at 50% 40%, #ffe69e 0%, #ff9933 44%, #6b2406 100%)',
      },
      // ...more cards
    ],
  },
  onStateChange(state) {
    console.log('Pack state:', state); // 'sealed' | 'tearing' | 'burst' | 'revealed'
  },
  onCardSelect(card) {
    console.log('Focused card:', card);
  },
});
```

### Vue 3 Example

```vue
<template>
  <div ref="stageRef" style="width: 100%; height: 600px" />
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { StudyCardPack } from 'study-card-pack';
import 'study-card-pack/style.css';

const stageRef = ref<HTMLElement | null>(null);
let pack: StudyCardPack | null = null;

onMounted(() => {
  if (!stageRef.value) return;
  pack = new StudyCardPack(stageRef.value, {
    embedded: true,
    themeId: 'ember',
    presetId: 'vocab',
    cardLayout: 'embossed',
    shineIntensity: 0.65,
  });
});

onBeforeUnmount(() => pack?.destroy());
</script>
```

### React Example

```tsx
import { useEffect, useRef } from 'react';
import { StudyCardPack } from 'study-card-pack';
import 'study-card-pack/style.css';

export function StudyPackStage() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!hostRef.current) return;
    const pack = new StudyCardPack(hostRef.current, {
      embedded: true,
      themeId: 'pine',
      presetId: 'vocab',
      cardLayout: 'editorial',
      shineIntensity: 0.65,
    });
    return () => pack.destroy();
  }, []);

  return <div ref={hostRef} style={{ width: '100%', height: 600 }} />;
}
```

---

## API Reference / API 参考

### `HoloPackOptions`

| Option | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `themeId` | `string` | `'ember'` | Built-in pack colorway: `'ember' \| 'pine' \| 'cobalt' \| 'grape' \| 'bubblegum' \| 'night'` |
| `presetId` | `string` | `'vocab'` | Built-in card preset: `'vocab'` (7 study cards) or `'critters'` (5 illustrated cards) |
| `customPack` | `PackPreset` | `undefined` | Custom pack title, subtitle, and `cards` array (overrides `presetId`) |
| `customTheme` | `PackTheme` | `undefined` | Custom colorway object (overrides `themeId`) |
| `cardLayout` | `CardLayout` | `undefined` | Override card layout: `'embossed' \| 'editorial' \| 'plaque' \| 'illustrated'` |
| `embedded` | `boolean` | `false` | `true` scopes stage to its parent container; `false` fills viewport (`position: fixed`) |
| `soundEnabled` | `boolean` | `true` | Enable procedural Web Audio tear, burst, and card chimes |
| `shineIntensity` | `number` | `0.65` | Reflection, starburst & holo foil intensity (`0..1`) |
| `flipDuration` | `number` | `1250` | Card flip & focus rotation duration in ms (`450..2400`) |
| `revealDuration` | `number` | `1050` | Card rise & fan-out choreography duration in ms (`400..2200`) |
| `onStateChange` | `(state: PackState) => void` | `undefined` | Callback fired on `'sealed' \| 'tearing' \| 'burst' \| 'revealed'` |
| `onCardSelect` | `(card: CardItem \| null) => void` | `undefined` | Callback fired when focusing or dismissing a card |

### `CardItem`

| Field | Type | Required | Description |
| :--- | :--- | :--- | :--- |
| `id` | `string` | Yes | Unique card identifier |
| `number` | `string` | Yes | Card index label (e.g. `'No.0088'`) |
| `title` | `string` | Yes | Word or card title |
| `subtitle` | `string` | Yes | Phonetic transcription or subtitle |
| `badge` | `string` | Yes | POS tag or badge (e.g. `'n.'`, `'v.'`, `'adj.'`) |
| `rarity` | `CardRarity` | Yes | `'n' \| 'r' \| 'sr' \| 'ssr' \| 'gr' \| 'fa' \| 'ur' \| 'common' \| 'rare' \| 'holo' \| 'ultra'` |
| `description` | `string` | Yes | Concise definition or card description |
| `edgeColor` | `string` | Yes | 3-slab physical edge thickness tint |
| `frameBg` | `string` | Yes | Card frame CSS color or gradient |
| `textColor` | `string` | Yes | Foreground ink color |
| `example` | `string` | No | Example sentence shown on front & back |
| `exampleZh` | `string` | No | Chinese translation of the example sentence (study back) |
| `mnemonic` | `string` | No | Etymology / memory hook shown on the study back |
| `synonyms` | `string[]` | No | Synonym chips shown on the study back |
| `mastery` | `number` | No | Initial mastery level (`0..5`, interactive toggle on study back) |
| `layout` | `CardLayout` | No | Per-card layout (`'embossed' \| 'editorial' \| 'plaque' \| 'illustrated'`) |
| `motif` | `EditorialMotif` | No | Geometric background motif (`'circle' \| 'rings' \| 'arc' \| 'grid' \| 'diamond' \| 'aurora' \| 'celestial'`) |
| `windowBg` | `string` | No | Recessed crystal / artwork window CSS background |
| `artworkSvg` | `string` | No | Inline SVG artwork used by `'illustrated'` layout |

### Instance Methods (`HoloPack` / `StudyCardPack`)

- `open()`: Programmatically tear open the sealed pack.
- `reset(cycleTheme?: boolean)`: Reset back to a sealed pack (optionally cycling to the next built-in colorway).
- `setTheme(themeId: string)` / `setCustomTheme(theme: PackTheme)`
- `setPreset(presetId: string)` / `setCustomPack(pack: PackPreset)`
- `setCardLayout(layout: CardLayout | null)` / `getCardLayout()`
- `setCardColors(rarity: CardRarity, colors: { frameBg?: string; windowBg?: string; textColor?: string; edgeColor?: string } | null)` / `resetAllCardColors()`
- `setShineIntensity(value: number)` / `getShineIntensity()`
- `setFlipDuration(ms: number)` / `getFlipDuration()`
- `setRevealDuration(ms: number)` / `getRevealDuration()`
- `setMuted(muted: boolean)` / `isMuted()`
- `getState()` / `getTheme()` / `getPreset()`
- `destroy()`: Remove window listeners, canvas, audio context, speech synthesis, and DOM.

---

## License

[MIT](LICENSE)
