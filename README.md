# Holo Card Pack

A zero-dependency, interactive **3D holographic foil booster pack** and card reveal library built with **pure CSS 3D + TypeScript + 2D Canvas + Web Audio API**.

轻量级、零三方运行依赖的 **3D 铝箔卡包撕开与全息闪卡展示组件库**（纯 CSS 3D + 原生 TypeScript + 2D Canvas 礼花 + Web Audio 合成音效）。

---

## Features / 特性

- **Studio-Lit 3D Foil Pouch**: 26-tooth crimped silhouette, pinched waist, continuous 3D side walls, back heat-seal fin & barcode, and an interactive star mascot whose eyes track your pointer.
- **Separated Tear & Spin Zones**: Swipe across (or tap) the top third to peel a 12-slice curled metallic foil strip with a jagged inner lip and prismatic light waterfall; drag the lower body to spin 360° and inspect the back seam.
- **3-Slab Physical Cards & Studio Glaze**: 4 rarity tiers (`common`, `rare`, `holo`, `ultra`) with stacked edge thickness, pop-out artwork parallax, hover happy-expression swap, dual diagonal studio-window reflections, and keyboard-navigable (`←` / `→` / `Esc`) focus inspection.
- **Adjustable Reflection Intensity**: Built-in `shineIntensity` (`0..1`) option & live setter controlling pack glare, sunburst, holo foil, and clear-coat reflections.
- **Framework-Agnostic & Embeddable**: Ships as ES + UMD bundles + `.d.ts` declarations (`embedded: true` scopes cleanly inside any container without hijacking host `body` styles).

---

## Quick Start (Demo) / 本地演示

```bash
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
npm install holo-card-pack

# Or link / install from local sibling folder
npm install ../holo-card-pack
```

### Vanilla TypeScript / JavaScript (with Custom Cards)

```ts
import { HoloPack } from 'holo-card-pack';
import 'holo-card-pack/style.css';

const container = document.getElementById('pack-stage')!;

const pack = new HoloPack(container, {
  embedded: true, // render inside container instead of fullscreen fixed overlay
  themeId: 'cobalt', // 'ember' | 'pine' | 'cobalt' | 'grape' | 'bubblegum' | 'night'
  shineIntensity: 0.65,
  soundEnabled: true,
  customPack: {
    id: 'my-gacha',
    name: 'Daily Vocab',
    packTitle: 'Vocab pack',
    packSubtitle: '5 word cards',
    cards: [
      {
        id: 'w1',
        number: '001/120',
        title: 'Resilient',
        subtitle: '/rɪˈzɪl.i.ənt/',
        badge: 'Adj',
        rarity: 'ultra',
        description: 'Able to recover quickly from setbacks — 有韧性的；适应力强的。',
        edgeColor: '#94661a',
        frameBg: 'linear-gradient(135deg, #f9e7a8, #d6a43a 28%, #fff2c4 50%, #c38a26 72%, #f4d57e)',
        textColor: '#231707',
        windowBg: 'radial-gradient(circle at 50% 44%, #fff7d4 0%, #f5b942 46%, #4a2308 100%)',
        artworkSvg: '<svg viewBox="0 0 180 180" xmlns="http://www.w3.org/2000/svg"><circle cx="90" cy="90" r="46" fill="#fef08a"/></svg>',
      },
      // ...4 more cards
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
import { HoloPack } from 'holo-card-pack';
import 'holo-card-pack/style.css';

const stageRef = ref<HTMLElement | null>(null);
let pack: HoloPack | null = null;

onMounted(() => {
  if (!stageRef.value) return;
  pack = new HoloPack(stageRef.value, {
    embedded: true,
    themeId: 'ember',
    presetId: 'vocab',
    shineIntensity: 0.65,
  });
});

onBeforeUnmount(() => pack?.destroy());
</script>
```

### React Example

```tsx
import { useEffect, useRef } from 'react';
import { HoloPack } from 'holo-card-pack';
import 'holo-card-pack/style.css';

export function BoosterPackStage() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!hostRef.current) return;
    const pack = new HoloPack(hostRef.current, {
      embedded: true,
      themeId: 'pine',
      presetId: 'vocab',
      shineIntensity: 0.65,
    });
    return () => pack.destroy();
  }, []);

  return <div ref={hostRef} style={{ width: '100%', height: 600 }} />;
}
```

---

## API Reference / 参数与方法

### `HoloPackOptions`

| Option | Type | Default | Description |
|---|---|---|---|
| `themeId` | `string` | `'ember'` | Built-in colorway: `'ember' \| 'pine' \| 'cobalt' \| 'grape' \| 'bubblegum' \| 'night'` |
| `presetId` | `string` | `'vocab'` | Built-in 5-card preset: `'vocab' \| 'critters'` |
| `customPack` | `PackPreset` | `undefined` | Custom pack title, subtitle, and cards array (overrides `presetId`) |
| `customTheme` | `PackTheme` | `undefined` | Custom colorway object (overrides `themeId`) |
| `embedded` | `boolean` | `false` | `true` scopes stage to its parent element; `false` fills viewport (`position: fixed`) |
| `soundEnabled` | `boolean` | `true` | Enable procedural Web Audio tear, burst, and card chimes |
| `shineIntensity` | `number` | `0.65` | Reflection & holo foil intensity (`0..1`) |
| `flipDuration` | `number` | `1250` | Card flip rotation duration in ms (`450..2400`) |
| `revealDuration` | `number` | `1050` | Card rise & fan-out choreography duration in ms (`400..2200`) |
| `onStateChange` | `(state: PackState) => void` | `undefined` | Callback fired on `'sealed' \| 'tearing' \| 'burst' \| 'revealed'` |
| `onCardSelect` | `(card: CardItem \| null) => void` | `undefined` | Callback fired when focusing or dismissing a card |

### Instance Methods

- `open()`: Programmatically tear open the sealed pack.
- `reset(cycleTheme?: boolean)`: Reset back to a sealed pack (optionally cycling to the next built-in colorway).
- `setTheme(themeId: string)` / `setCustomTheme(theme: PackTheme)`
- `setPreset(presetId: string)` / `setCustomPack(pack: PackPreset)`
- `setShineIntensity(value: number)` / `getShineIntensity()`
- `setFlipDuration(ms: number)` / `getFlipDuration()`
- `setRevealDuration(ms: number)` / `getRevealDuration()`
- `setMuted(muted: boolean)` / `isMuted()`
- `getState()` / `getTheme()` / `getPreset()`
- `destroy()`: Remove window listeners, canvas, audio context, and DOM.

---

## License

MIT
