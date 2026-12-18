import { HoloPack } from './HoloPack';
import { PACK_PRESETS, PACK_THEMES } from './presets';
import type { CardLayout, PackState } from './types';
import './styles/pack.css';
import './styles/demo.css';

const app = document.getElementById('app');
if (!app) {
  throw new Error('Root #app element not found');
}

const stageHost = document.createElement('div');
stageHost.style.width = '100%';
stageHost.style.height = '100%';
app.appendChild(stageHost);

let currentState: PackState = 'sealed';
let hasFocus = false;

const pack = new HoloPack(stageHost, {
  themeId: 'ember',
  presetId: 'vocab',
  soundEnabled: true,
  shineIntensity: 0.65,
  flipDuration: 1250,
  revealDuration: 1050,
  cardLayout: 'embossed',
  onStateChange(state) {
    currentState = state;
    if (state !== 'revealed') hasFocus = false;
    syncBottomHud();
    syncThemeDots();
  },
  onCardSelect(card) {
    hasFocus = card !== null;
    syncBottomHud();
  },
});

// Top HUD bar
const hudTop = document.createElement('header');
hudTop.className = 'hud-top';

const presetGroup = document.createElement('div');
presetGroup.className = 'hud-group';
presetGroup.setAttribute('role', 'tablist');
presetGroup.setAttribute('aria-label', 'Card pack presets');

const presetButtons = new Map<string, HTMLButtonElement>();
PACK_PRESETS.forEach((preset) => {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'hud-pill';
  btn.textContent = preset.name;
  btn.classList.toggle('is-active', preset.id === pack.getPreset().id);
  btn.addEventListener('click', () => {
    pack.setPreset(preset.id);
    syncPresetButtons();
  });
  presetButtons.set(preset.id, btn);
  presetGroup.appendChild(btn);
});

const rightGroup = document.createElement('div');
rightGroup.className = 'hud-group';

const themeButtons = new Map<string, HTMLButtonElement>();
PACK_THEMES.forEach((theme) => {
  const dot = document.createElement('button');
  dot.type = 'button';
  dot.className = 'theme-dot';
  dot.title = `${theme.name} colorway`;
  dot.setAttribute('aria-label', `${theme.name} colorway`);
  dot.style.background = theme.packColor;
  dot.classList.toggle('is-active', theme.id === pack.getTheme().id);
  dot.addEventListener('click', () => {
    pack.setTheme(theme.id);
    syncThemeDots();
  });
  themeButtons.set(theme.id, dot);
  rightGroup.appendChild(dot);
});

const soundBtn = document.createElement('button');
soundBtn.type = 'button';
soundBtn.className = 'sound-btn';
soundBtn.setAttribute('aria-label', 'Mute sound');
soundBtn.title = 'Toggle sound';
soundBtn.addEventListener('click', () => {
  pack.setMuted(!pack.isMuted());
  syncSoundIcon();
});
rightGroup.appendChild(soundBtn);

const tuneBtn = document.createElement('button');
tuneBtn.type = 'button';
tuneBtn.className = 'tune-btn';
tuneBtn.title = 'Visual & flip settings';
tuneBtn.setAttribute('aria-label', 'Visual & flip settings');
tuneBtn.setAttribute('aria-expanded', 'false');
tuneBtn.innerHTML = `
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
    <line x1="4" y1="7" x2="20" y2="7"/>
    <circle cx="9" cy="7" r="2.2" fill="currentColor"/>
    <line x1="4" y1="17" x2="20" y2="17"/>
    <circle cx="15" cy="17" r="2.2" fill="currentColor"/>
  </svg>
`;
rightGroup.appendChild(tuneBtn);

const hudSep = document.createElement('span');
hudSep.className = 'hud-sep';
hudSep.setAttribute('aria-hidden', 'true');
rightGroup.appendChild(hudSep);

const githubLink = document.createElement('a');
githubLink.className = 'hud-link';
githubLink.href = 'https://github.com/Singmin/study-card-pack';
githubLink.target = '_blank';
githubLink.rel = 'noopener noreferrer';
githubLink.setAttribute('aria-label', 'View project on GitHub');
githubLink.title = 'View on GitHub';
githubLink.innerHTML = `
  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z"/>
  </svg>
  <span>GitHub</span>
`;
rightGroup.appendChild(githubLink);

const tunePanel = document.createElement('div');
tunePanel.className = 'tune-panel is-collapsed';

// Card layout style switcher (works live on open cards)
const styleRow = document.createElement('div');
styleRow.className = 'tune-styles';
const styleLabel = document.createElement('span');
styleLabel.className = 'tune-label';
styleLabel.textContent = 'Style';

const styleGroup = document.createElement('div');
styleGroup.className = 'tune-style-group';
styleGroup.setAttribute('role', 'group');
styleGroup.setAttribute('aria-label', 'Vocab card style');

const styleOptions: Array<{ id: CardLayout; label: string }> = [
  { id: 'embossed', label: '浮雕' },
  { id: 'editorial', label: '极简' },
  { id: 'plaque', label: '铭牌' },
];
const styleBtns = new Map<CardLayout, HTMLButtonElement>();
styleOptions.forEach(({ id, label }) => {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'tune-style-btn';
  btn.textContent = label;
  btn.classList.toggle('is-active', (pack.getCardLayout() ?? 'embossed') === id);
  btn.addEventListener('click', () => {
    pack.setCardLayout(id);
    styleBtns.forEach((b, key) => b.classList.toggle('is-active', key === id));
  });
  styleBtns.set(id, btn);
  styleGroup.appendChild(btn);
});
styleRow.append(styleLabel, styleGroup);

// Shine intensity control
const shineRow = document.createElement('label');
shineRow.className = 'tune-row';
const shineLabel = document.createElement('span');
shineLabel.className = 'tune-label';
shineLabel.textContent = 'Shine';

const shineSlider = document.createElement('input');
shineSlider.type = 'range';
shineSlider.className = 'tune-slider';
shineSlider.min = '0';
shineSlider.max = '100';
shineSlider.value = String(Math.round(pack.getShineIntensity() * 100));
shineSlider.setAttribute('aria-label', 'Reflection intensity');

const shineVal = document.createElement('span');
shineVal.className = 'tune-val';
shineVal.textContent = `${shineSlider.value}%`;

shineSlider.addEventListener('input', () => {
  const pct = Number(shineSlider.value);
  pack.setShineIntensity(pct / 100);
  shineVal.textContent = `${pct}%`;
});

shineRow.append(shineLabel, shineSlider, shineVal);

// Pop / reveal choreography speed control
const popRow = document.createElement('label');
popRow.className = 'tune-row';
const popLabel = document.createElement('span');
popLabel.className = 'tune-label';
popLabel.textContent = 'Pop';

const formatSec = (ms: number): string => `${(ms / 1000).toFixed(2).replace(/0$/, '')}s`;

const popSlider = document.createElement('input');
popSlider.type = 'range';
popSlider.className = 'tune-slider';
popSlider.min = '450';
popSlider.max = '2000';
popSlider.step = '50';
popSlider.value = String(pack.getRevealDuration());
popSlider.setAttribute('aria-label', 'Card pop and fan duration');

const popVal = document.createElement('span');
popVal.className = 'tune-val';
popVal.textContent = formatSec(pack.getRevealDuration());

popSlider.addEventListener('input', () => {
  const ms = Number(popSlider.value);
  pack.setRevealDuration(ms);
  popVal.textContent = formatSec(ms);
});

popRow.append(popLabel, popSlider, popVal);

// Flip duration control
const flipRow = document.createElement('label');
flipRow.className = 'tune-row';
const flipLabel = document.createElement('span');
flipLabel.className = 'tune-label';
flipLabel.textContent = 'Flip';

const flipSlider = document.createElement('input');
flipSlider.type = 'range';
flipSlider.className = 'tune-slider';
flipSlider.min = '500';
flipSlider.max = '2200';
flipSlider.step = '50';
flipSlider.value = String(pack.getFlipDuration());
flipSlider.setAttribute('aria-label', 'Card flip duration');

const flipVal = document.createElement('span');
flipVal.className = 'tune-val';
flipVal.textContent = formatSec(pack.getFlipDuration());

flipSlider.addEventListener('input', () => {
  const ms = Number(flipSlider.value);
  pack.setFlipDuration(ms);
  flipVal.textContent = formatSec(ms);
});

flipRow.append(flipLabel, flipSlider, flipVal);

// 7-tier Live Color Palette Editor
type TierKey = 'n' | 'r' | 'sr' | 'ssr' | 'gr' | 'fa' | 'ur';
interface TierHex {
  bg: string;
  win: string;
  ink: string;
}

const DEFAULT_TIER_HEX: Record<TierKey, TierHex> = {
  n: { bg: '#efeee9', win: '#e2e0d7', ink: '#1a1a18' },
  r: { bg: '#e8eff8', win: '#d5e4f5', ink: '#162234' },
  sr: { bg: '#2d2169', win: '#6346ff', ink: '#f2f3ff' },
  ssr: { bg: '#d9651c', win: '#ffba52', ink: '#fff8ef' },
  gr: { bg: '#e3be58', win: '#f2d374', ink: '#2a1b05' },
  fa: { bg: '#f2ecfa', win: '#d8ecff', ink: '#1c2038' },
  ur: { bg: '#15182e', win: '#24294d', ink: '#ffffff' },
};

const cloneTierHex = (): Record<TierKey, TierHex> =>
  Object.fromEntries(
    (Object.keys(DEFAULT_TIER_HEX) as TierKey[]).map((k) => [k, { ...DEFAULT_TIER_HEX[k] }])
  ) as Record<TierKey, TierHex>;

let tierHex = cloneTierHex();
let activeTier: TierKey = 'ssr';

const shadeHex = (hex: string, factor: number): string => {
  const clean = hex.replace('#', '');
  const n = parseInt(clean, 16);
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  const r = clamp(((n >> 16) & 255) * factor);
  const g = clamp(((n >> 8) & 255) * factor);
  const b = clamp((n & 255) * factor);
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
};

const applyTierColors = (tier: TierKey, hex: TierHex) => {
  pack.setCardColors(tier, {
    edgeColor: shadeHex(hex.bg, 0.72),
    frameBg: `linear-gradient(155deg, ${hex.bg} 0%, ${shadeHex(hex.bg, 0.56)} 100%)`,
    windowBg: `radial-gradient(circle at 50% 40%, ${shadeHex(hex.win, 1.24)} 0%, ${hex.win} 52%, ${shadeHex(hex.win, 0.42)} 100%)`,
    textColor: hex.ink,
  });
};

const paletteDivider = document.createElement('div');
paletteDivider.className = 'tune-divider';

const tierRow = document.createElement('div');
tierRow.className = 'tune-tier-row';
const tierBtns = new Map<TierKey, HTMLButtonElement>();

const colorRow = document.createElement('div');
colorRow.className = 'tune-color-row';

const makePicker = (labelText: string, field: keyof TierHex) => {
  const wrap = document.createElement('label');
  wrap.className = 'tune-color-item';
  const input = document.createElement('input');
  input.type = 'color';
  input.className = 'tune-color-input';
  input.setAttribute('aria-label', `${labelText} color`);
  const txt = document.createElement('span');
  txt.textContent = labelText;
  input.addEventListener('input', () => {
    tierHex[activeTier][field] = input.value;
    applyTierColors(activeTier, tierHex[activeTier]);
  });
  wrap.append(input, txt);
  return { wrap, input };
};

const bgPicker = makePicker('底色', 'bg');
const winPicker = makePicker('视窗', 'win');
const inkPicker = makePicker('文字', 'ink');
colorRow.append(bgPicker.wrap, winPicker.wrap, inkPicker.wrap);

const syncPickers = () => {
  const cur = tierHex[activeTier];
  bgPicker.input.value = cur.bg;
  winPicker.input.value = cur.win;
  inkPicker.input.value = cur.ink;
  tierBtns.forEach((b, k) => b.classList.toggle('is-active', k === activeTier));
};

(Object.keys(DEFAULT_TIER_HEX) as TierKey[]).forEach((tier) => {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'tune-tier-btn';
  btn.textContent = tier.toUpperCase();
  btn.addEventListener('click', () => {
    activeTier = tier;
    syncPickers();
  });
  tierBtns.set(tier, btn);
  tierRow.appendChild(btn);
});

const swatchRow = document.createElement('div');
swatchRow.className = 'tune-swatch-row';
const jewelSwatches: Array<{ name: string; hex: TierHex }> = [
  { name: '炽焰橙金', hex: { bg: '#e85d24', win: '#ff9b42', ink: '#fff7ef' } },
  { name: '正红宝石', hex: { bg: '#c81e2b', win: '#ff4747', ink: '#fff5f2' } },
  { name: '翡翠绿', hex: { bg: '#0f6b56', win: '#34d399', ink: '#ecfdf5' } },
  { name: '霓虹洋红', hex: { bg: '#86198f', win: '#f472b6', ink: '#fdf4ff' } },
  { name: '电光紫蓝', hex: { bg: '#2d2169', win: '#6346ff', ink: '#f2f3ff' } },
  { name: '玫瑰香槟', hex: { bg: '#b86b77', win: '#f7b2be', ink: '#fff5f7' } },
];

jewelSwatches.forEach(({ name, hex }) => {
  const sw = document.createElement('button');
  sw.type = 'button';
  sw.className = 'tune-swatch';
  sw.title = name;
  sw.setAttribute('aria-label', name);
  sw.style.background = `linear-gradient(135deg, ${hex.win}, ${hex.bg})`;
  sw.addEventListener('click', () => {
    tierHex[activeTier] = { ...hex };
    syncPickers();
    applyTierColors(activeTier, tierHex[activeTier]);
  });
  swatchRow.appendChild(sw);
});

const actionRow = document.createElement('div');
actionRow.className = 'tune-actions';

const resetOneBtn = document.createElement('button');
resetOneBtn.type = 'button';
resetOneBtn.className = 'tune-action-btn';
resetOneBtn.textContent = '还原当前';
resetOneBtn.addEventListener('click', () => {
  tierHex[activeTier] = { ...DEFAULT_TIER_HEX[activeTier] };
  pack.setCardColors(activeTier, null);
  syncPickers();
});

const resetAllBtn = document.createElement('button');
resetAllBtn.type = 'button';
resetAllBtn.className = 'tune-action-btn is-primary';
resetAllBtn.textContent = '一键还原';
resetAllBtn.addEventListener('click', () => {
  tierHex = cloneTierHex();
  pack.resetAllCardColors();
  pack.setCardLayout('embossed');
  styleBtns.forEach((b, key) => b.classList.toggle('is-active', key === 'embossed'));
  pack.setShineIntensity(0.65);
  shineSlider.value = '65';
  shineVal.textContent = '65%';
  pack.setRevealDuration(1050);
  popSlider.value = '1050';
  popVal.textContent = formatSec(1050);
  pack.setFlipDuration(1250);
  flipSlider.value = '1250';
  flipVal.textContent = formatSec(1250);
  syncPickers();
});

const copyBtn = document.createElement('button');
copyBtn.type = 'button';
copyBtn.className = 'tune-action-btn';
copyBtn.textContent = '复制色值';
copyBtn.addEventListener('click', () => {
  const text = JSON.stringify(tierHex, null, 2);
  navigator.clipboard?.writeText(text).then(() => {
    copyBtn.textContent = '已复制';
    window.setTimeout(() => {
      copyBtn.textContent = '复制色值';
    }, 1400);
  }).catch(() => {});
});

actionRow.append(resetOneBtn, resetAllBtn, copyBtn);
syncPickers();

tunePanel.append(
  styleRow,
  shineRow,
  popRow,
  flipRow,
  paletteDivider,
  tierRow,
  colorRow,
  swatchRow,
  actionRow
);

let tuneOpen = false;
tuneBtn.addEventListener('click', () => {
  tuneOpen = !tuneOpen;
  tunePanel.classList.toggle('is-collapsed', !tuneOpen);
  tuneBtn.classList.toggle('is-active', tuneOpen);
  tuneBtn.setAttribute('aria-expanded', String(tuneOpen));
});

hudTop.appendChild(presetGroup);
hudTop.appendChild(rightGroup);
app.appendChild(hudTop);
app.appendChild(tunePanel);

// Bottom HUD bar
const hudBottom = document.createElement('div');
hudBottom.className = 'hud-bottom';

const hintEl = document.createElement('div');
hintEl.className = 'hud-hint';

const reopenBtn = document.createElement('button');
reopenBtn.type = 'button';
reopenBtn.className = 'reopen-btn';
reopenBtn.textContent = 'Open another pack';
reopenBtn.style.display = 'none';
reopenBtn.addEventListener('click', () => {
  pack.reset(true);
  syncThemeDots();
});

hudBottom.appendChild(reopenBtn);
hudBottom.appendChild(hintEl);
app.appendChild(hudBottom);

function syncPresetButtons(): void {
  const activeId = pack.getPreset().id;
  presetButtons.forEach((btn, id) => {
    btn.classList.toggle('is-active', id === activeId);
  });
}

function syncThemeDots(): void {
  const activeId = pack.getTheme().id;
  themeButtons.forEach((btn, id) => {
    btn.classList.toggle('is-active', id === activeId);
  });
}

function syncSoundIcon(): void {
  const muted = pack.isMuted();
  soundBtn.setAttribute('aria-label', muted ? 'Unmute sound' : 'Mute sound');
  soundBtn.innerHTML = muted
    ? `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>`
    : `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`;
}

function syncBottomHud(): void {
  if (currentState === 'revealed') {
    hintEl.textContent = hasFocus
      ? '点击卡片翻面看双语详解 · ← → 切换 · 点击空白处收起'
      : 'Hover to tilt · Click card to inspect · ← → switch';
    reopenBtn.style.display = hasFocus ? 'none' : 'inline-flex';
  } else {
    hintEl.textContent = 'Swipe or tap top to tear open · Drag bottom to spin';
    reopenBtn.style.display = 'none';
  }
}

syncSoundIcon();
syncBottomHud();
