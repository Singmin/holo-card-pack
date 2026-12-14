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
tuneBtn.className = 'tune-btn is-active';
tuneBtn.title = 'Visual & flip settings';
tuneBtn.setAttribute('aria-label', 'Visual & flip settings');
tuneBtn.setAttribute('aria-expanded', 'true');
tuneBtn.innerHTML = `
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
    <line x1="4" y1="7" x2="20" y2="7"/>
    <circle cx="9" cy="7" r="2.2" fill="currentColor"/>
    <line x1="4" y1="17" x2="20" y2="17"/>
    <circle cx="15" cy="17" r="2.2" fill="currentColor"/>
  </svg>
`;
rightGroup.appendChild(tuneBtn);

const tunePanel = document.createElement('div');
tunePanel.className = 'tune-panel';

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
tunePanel.append(styleRow, shineRow, popRow, flipRow);

let tuneOpen = true;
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
      ? 'Move pointer to inspect holo · ← → switch · Click or Esc to close'
      : 'Hover to tilt · Click card to inspect · ← → switch';
    reopenBtn.style.display = hasFocus ? 'none' : 'inline-flex';
  } else {
    hintEl.textContent = 'Swipe or tap top to tear open · Drag bottom to spin';
    reopenBtn.style.display = 'none';
  }
}

syncSoundIcon();
syncBottomHud();
