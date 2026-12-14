import { HoloPack } from './HoloPack';
import { PACK_PRESETS, PACK_THEMES } from './presets';
import type { PackState } from './types';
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

const shineGroup = document.createElement('div');
shineGroup.className = 'hud-group shine-control';
shineGroup.title = 'Reflection intensity';
shineGroup.innerHTML = `
  <span class="shine-icon" aria-hidden="true">
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/>
    </svg>
  </span>
`;

const shineSlider = document.createElement('input');
shineSlider.type = 'range';
shineSlider.className = 'shine-slider';
shineSlider.min = '0';
shineSlider.max = '100';
shineSlider.value = String(Math.round(pack.getShineIntensity() * 100));
shineSlider.setAttribute('aria-label', 'Reflection intensity');

const shineVal = document.createElement('span');
shineVal.className = 'shine-val';
shineVal.textContent = `${shineSlider.value}%`;

shineSlider.addEventListener('input', () => {
  const pct = Number(shineSlider.value);
  pack.setShineIntensity(pct / 100);
  shineVal.textContent = `${pct}%`;
});

shineGroup.appendChild(shineSlider);
shineGroup.appendChild(shineVal);

hudTop.appendChild(presetGroup);
hudTop.appendChild(shineGroup);
hudTop.appendChild(rightGroup);
app.appendChild(hudTop);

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
