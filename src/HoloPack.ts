import { ConfettiCanvas } from './confetti';
import { PACK_PRESETS, PACK_THEMES } from './presets';
import { PackSoundEngine } from './sound';
import type {
  CardItem,
  CardLayout,
  EditorialMotif,
  HoloPackOptions,
  PackPreset,
  PackState,
  PackTheme,
} from './types';

const SLICE_COUNT = 18;
const SUB_STEPS = 3;
const TEAR_COMMIT_THRESHOLD = 0.85;

const RARITY_LABELS: Record<CardItem['rarity'], string> = {
  common: '● Common',
  rare: '◆ Rare',
  holo: '◆◆ Holo rare',
  ultra: '★ Ultra rare',
  n: 'N · 普通',
  r: 'R · 稀有',
  sr: 'SR · 史诗',
  ssr: 'SSR · 传说',
  gr: 'GR · 金卡',
  fa: 'FA · 彩绘',
  ur: '★ UR · 神话',
};

interface TearPoint {
  x: number; // 0..100%
  y: number; // ~9.5..12.8%
}

export class HoloPack {
  private container: HTMLElement;
  private options: HoloPackOptions;
  private theme: PackTheme;
  private preset: PackPreset;
  private state: PackState = 'sealed';
  private focusedCardId: string | null = null;
  private flippedBackCardId: string | null = null;
  private cardOrder: CardItem[] = [];

  private sound: PackSoundEngine;
  private confetti: ConfettiCanvas;

  private stageEl!: HTMLElement;
  private sceneEl!: HTMLElement;
  private groundEl!: HTMLElement;
  private packEl!: HTMLElement;
  private frontSkinEl!: HTMLElement;
  private lipEl!: HTMLElement;
  private flapEl!: HTMLElement;
  private flowEl!: HTMLElement;
  private peekStackEl!: HTMLElement;
  private hitBtnEl!: HTMLButtonElement;
  private pupilEls: HTMLElement[] = [];
  private plyEls: HTMLElement[] = [];
  private cardsFanEl!: HTMLElement;
  private focusBackdropEl!: HTMLElement;

  private tearPoints: TearPoint[] = [];
  private tearProgress = 0;
  private tearDirection: 'ltr' | 'rtl' = 'ltr';

  // Interaction state
  private dragMode: 'none' | 'tear' | 'spin' = 'none';
  private activePointerId: number | null = null;
  private dragStartX = 0;
  private dragStartY = 0;
  private dragStartTime = 0;
  private dragMoved = false;
  private isAutoTearing = false;
  private shineIntensity: number;
  private flipDuration: number;
  private revealDuration: number;
  private cardLayoutOverride: CardLayout | null;
  private rarityColorOverrides = new Map<
    CardItem['rarity'],
    { frameBg?: string; windowBg?: string; textColor?: string; edgeColor?: string }
  >();
  private embedded: boolean;

  // Spin / inspect angles
  private spinRx = 0;
  private spinRy = 0;
  private targetRx = 0;
  private targetRy = 0;
  private spinRafId: number | null = null;

  private autoTearRafId: number | null = null;
  private timers: number[] = [];
  private onKeyDownBound: (e: KeyboardEvent) => void;
  private onWindowPointerMoveBound: (e: PointerEvent) => void;
  private onWindowPointerUpBound: (e: PointerEvent) => void;

  constructor(container: HTMLElement, options: HoloPackOptions = {}) {
    this.container = container;
    this.options = options;

    this.theme =
      options.customTheme ??
      PACK_THEMES.find((t) => t.id === options.themeId) ??
      PACK_THEMES[0];
    this.preset =
      options.customPack ??
      PACK_PRESETS.find((p) => p.id === options.presetId) ??
      PACK_PRESETS[0];
    this.embedded = Boolean(options.embedded);
    this.shineIntensity = Math.max(0, Math.min(1, options.shineIntensity ?? 0.65));
    this.flipDuration = Math.max(450, Math.min(2400, options.flipDuration ?? 1250));
    this.revealDuration = Math.max(400, Math.min(2200, options.revealDuration ?? 1050));
    this.cardLayoutOverride = options.cardLayout ?? null;

    this.sound = new PackSoundEngine(!(options.soundEnabled ?? true));
    this.confetti = new ConfettiCanvas();
    this.cardOrder = [...this.preset.cards];
    this.tearPoints = this.generateTearContour();

    this.onKeyDownBound = (e: KeyboardEvent) => {
      if (this.state !== 'revealed' || !this.focusedCardId) return;
      if (e.key === 'Escape') {
        this.setFocusedCard(null);
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const currentIdx = this.cardOrder.findIndex((c) => c.id === this.focusedCardId);
        if (currentIdx === -1) return;
        const delta = e.key === 'ArrowRight' ? 1 : -1;
        const nextIdx = (currentIdx + delta + this.cardOrder.length) % this.cardOrder.length;
        this.sound.playCardFocus();
        this.setFocusedCard(this.cardOrder[nextIdx].id);
      }
    };
    window.addEventListener('keydown', this.onKeyDownBound);

    this.onWindowPointerMoveBound = (e: PointerEvent) => this.handleWindowPointerMove(e);
    this.onWindowPointerUpBound = (e: PointerEvent) => this.handleWindowPointerUp(e);
    window.addEventListener('pointermove', this.onWindowPointerMoveBound);
    window.addEventListener('pointerup', this.onWindowPointerUpBound);
    window.addEventListener('pointercancel', this.onWindowPointerUpBound);

    this.render();
  }

  public getState(): PackState {
    return this.state;
  }

  public getTheme(): PackTheme {
    return this.theme;
  }

  public getPreset(): PackPreset {
    return this.preset;
  }

  public isMuted(): boolean {
    return this.sound.isMuted();
  }

  public setMuted(muted: boolean): void {
    this.sound.setMuted(muted);
  }

  public getShineIntensity(): number {
    return this.shineIntensity;
  }

  public setShineIntensity(value: number): void {
    this.shineIntensity = Math.max(0, Math.min(1, value));
    if (this.stageEl) {
      this.stageEl.style.setProperty('--shine-power', this.shineIntensity.toFixed(2));
    }
  }

  public getFlipDuration(): number {
    return this.flipDuration;
  }

  public setFlipDuration(ms: number): void {
    this.flipDuration = Math.max(450, Math.min(2400, Math.round(ms)));
    if (this.stageEl) {
      this.stageEl.style.setProperty('--flip-dur', `${this.flipDuration}ms`);
      this.stageEl.style.setProperty('--spin-dur', `${Math.round(this.flipDuration * 1.2)}ms`);
    }
  }

  public getRevealDuration(): number {
    return this.revealDuration;
  }

  public setRevealDuration(ms: number): void {
    this.revealDuration = Math.max(400, Math.min(2200, Math.round(ms)));
    this.applyRevealVars();
  }

  public getCardLayout(): CardLayout | null {
    return this.cardLayoutOverride;
  }

  public setCardLayout(layout: CardLayout | null): void {
    this.cardLayoutOverride = layout;
    if (!this.cardsFanEl) return;
    this.renderCards();
    if (this.state === 'revealed') {
      this.cardsFanEl.querySelectorAll<HTMLElement>('.card').forEach((el) => {
        el.classList.add('is-flipped', 'flip-done');
        if (this.focusedCardId && el.dataset.cardId === this.focusedCardId) {
          el.classList.add('is-focused');
          if (this.flippedBackCardId === el.dataset.cardId) {
            el.classList.add('is-back-shown');
          }
        }
      });
    }
  }

  public setCardColors(
    rarity: CardItem['rarity'],
    colors: { frameBg?: string; windowBg?: string; textColor?: string; edgeColor?: string } | null
  ): void {
    if (colors === null) {
      this.rarityColorOverrides.delete(rarity);
    } else {
      const prev = this.rarityColorOverrides.get(rarity) ?? {};
      this.rarityColorOverrides.set(rarity, { ...prev, ...colors });
    }
    if (!this.cardsFanEl) return;
    const override = this.rarityColorOverrides.get(rarity);
    this.cardOrder.forEach((card) => {
      if (card.rarity !== rarity) return;
      const el = this.cardsFanEl.querySelector<HTMLElement>(`.card[data-card-id="${card.id}"]`);
      if (!el) return;
      el.style.setProperty('--edge', override?.edgeColor ?? card.edgeColor);
      el.style.setProperty('--face-bg', override?.frameBg ?? card.frameBg);
      el.style.setProperty('--text', override?.textColor ?? card.textColor);
      el.style.setProperty('--win-bg', override?.windowBg ?? card.windowBg ?? 'transparent');
    });
  }

  public resetAllCardColors(): void {
    this.rarityColorOverrides.clear();
    if (!this.cardsFanEl) return;
    this.cardOrder.forEach((card) => {
      const el = this.cardsFanEl.querySelector<HTMLElement>(`.card[data-card-id="${card.id}"]`);
      if (!el) return;
      el.style.setProperty('--edge', card.edgeColor);
      el.style.setProperty('--face-bg', card.frameBg);
      el.style.setProperty('--text', card.textColor);
      el.style.setProperty('--win-bg', card.windowBg ?? 'transparent');
    });
  }

  public setTheme(themeId: string): void {
    const next = PACK_THEMES.find((t) => t.id === themeId);
    if (!next) return;
    this.setCustomTheme(next);
  }

  public setCustomTheme(theme: PackTheme): void {
    this.theme = theme;
    this.applyThemeVars();
    if (this.stageEl) {
      this.stageEl.querySelectorAll('.series').forEach((el) => {
        el.textContent = this.theme.seriesLabel;
      });
    }
  }

  public setPreset(presetId: string): void {
    const next = PACK_PRESETS.find((p) => p.id === presetId);
    if (!next) return;
    this.setCustomPack(next);
  }

  public setCustomPack(pack: PackPreset): void {
    this.preset = pack;
    this.reset(false);
  }

  public open(): void {
    if (this.state === 'sealed' && !this.isAutoTearing) {
      this.animateAutoTear();
    }
  }

  public reset(cycleTheme = false): void {
    this.clearTimers();
    this.cancelAutoTear();
    this.cancelSpinLoop();
    this.dragMode = 'none';
    this.activePointerId = null;
    this.isAutoTearing = false;
    this.tearProgress = 0;
    this.tearDirection = 'ltr';
    this.flippedBackCardId = null;
    this.spinRx = 0;
    this.spinRy = 0;
    this.targetRx = 0;
    this.targetRy = 0;
    this.focusedCardId = null;

    if (cycleTheme) {
      const idx = PACK_THEMES.findIndex((t) => t.id === this.theme.id);
      this.theme = PACK_THEMES[(idx + 1) % PACK_THEMES.length];
    }

    this.cardOrder = [...this.preset.cards].sort(() => Math.random() - 0.5);
    this.tearPoints = this.generateTearContour();
    if (this.stageEl) {
      delete this.stageEl.dataset.phase;
    }
    this.setState('sealed');
    this.render();
  }

  public destroy(): void {
    this.clearTimers();
    this.cancelAutoTear();
    this.cancelSpinLoop();
    window.removeEventListener('keydown', this.onKeyDownBound);
    window.removeEventListener('pointermove', this.onWindowPointerMoveBound);
    window.removeEventListener('pointerup', this.onWindowPointerUpBound);
    window.removeEventListener('pointercancel', this.onWindowPointerUpBound);
    this.confetti.destroy();
    this.sound.destroy();
    this.container.innerHTML = '';
  }

  private setState(next: PackState): void {
    this.state = next;
    if (this.stageEl) {
      this.stageEl.dataset.state = next;
    }
    if (this.sceneEl) {
      this.sceneEl.classList.toggle('flat', next === 'revealed');
    }
    this.options.onStateChange?.(next);
  }

  private clearTimers(): void {
    for (const id of this.timers) {
      window.clearTimeout(id);
    }
    this.timers = [];
  }

  private cancelAutoTear(): void {
    this.isAutoTearing = false;
    if (this.autoTearRafId !== null) {
      cancelAnimationFrame(this.autoTearRafId);
      this.autoTearRafId = null;
    }
  }

  private cancelSpinLoop(): void {
    if (this.spinRafId !== null) {
      cancelAnimationFrame(this.spinRafId);
      this.spinRafId = null;
    }
  }

  private generateTearContour(): TearPoint[] {
    const totalPts = SLICE_COUNT * SUB_STEPS;
    const pts: TearPoint[] = [];
    const phase = Math.random() * Math.PI * 2;
    for (let i = 0; i <= totalPts; i++) {
      const t = i / totalPts;
      const x = Number((t * 100).toFixed(2));
      const macroWave = Math.sin(t * Math.PI * 3.4 + phase) * 0.72;
      const microFiber = (Math.random() - 0.5) * 0.95 + (i % 2 === 0 ? 0.22 : -0.22);
      const y = Number(Math.max(9.6, Math.min(12.4, 10.95 + macroWave + microFiber)).toFixed(2));
      pts.push({ x, y });
    }
    return pts;
  }

  private buildPackTextures(): { shadeUri: string; shineUri: string } {
    // Bottom crumpled scallops SVG
    const scallops: string[] = [];
    for (let i = 0; i < 18; i++) {
      const x0 = i * 5.6;
      const xMid = x0 + 2.8;
      const x1 = x0 + 5.8;
      const yPeak = (87.2 + (i % 3) * 1.1).toFixed(1);
      scallops.push(
        `<path d="M${x0.toFixed(1)} 92 Q${xMid.toFixed(1)} ${yPeak} ${x1.toFixed(1)} 92 L${x1.toFixed(1)} 95 L${x0.toFixed(1)} 95 Z" fill="#000" fill-opacity="${(0.08 + (i % 2) * 0.04).toFixed(2)}"/>`
      );
    }
    const shadeSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="none"><defs><filter id="b"><feGaussianBlur stdDeviation=".45 .3"/></filter></defs><g filter="url(#b)">${scallops.join('')}</g></svg>`;

    // Top-swell vertical specular ripples SVG (soft heat-seal shimmer)
    const bars: string[] = [];
    for (let i = 0; i < 36; i++) {
      const x = (3.5 + i * 2.58 + ((i * 7) % 3) * 0.35).toFixed(2);
      const w = (0.7 + ((i * 5) % 4) * 0.52).toFixed(2);
      const h = (3.2 + ((i * 3) % 5) * 1.15).toFixed(2);
      const op = (0.06 + ((i * 11) % 6) * 0.042).toFixed(2);
      bars.push(`<rect x="${x}" y="6.8" width="${w}" height="${h}" rx=".5" fill="#fff" fill-opacity="${op}"/>`);
    }
    const shineSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="none"><defs><filter id="s"><feGaussianBlur stdDeviation=".45 .65"/></filter></defs><g filter="url(#s)">${bars.join('')}</g></svg>`;

    return {
      shadeUri: `url("data:image/svg+xml,${encodeURIComponent(shadeSvg)}")`,
      shineUri: `url("data:image/svg+xml,${encodeURIComponent(shineSvg)}")`,
    };
  }

  private buildFlowSvg(): string {
    // Smooth spatial spectrum stops ordered across the tear opening
    const spectrum: [string, string][] = [
      ['#e9d5ff', '#a855f7'], // soft violet
      ['#f5d0fe', '#d946ef'], // orchid
      ['#fecdd3', '#f43f5e'], // rose
      ['#fed7aa', '#fb923c'], // warm peach
      ['#fef08a', '#f59e0b'], // butter gold
      ['#d9f99d', '#4ade80'], // sunlit lime
      ['#a7f3d0', '#14b8a6'], // mint aqua
      ['#bae6fd', '#38bdf8'], // sky cyan
      ['#c7d2fe', '#6366f1'], // periwinkle
      ['#e9d5ff', '#9333ea'], // iris
    ];

    const defs: string[] = [
      `<filter id="flowHalo" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="5.5"/></filter>`,
      `<radialGradient id="coreGlow" cx="50%" cy="100%" r="55%"><stop offset="0%" stop-color="#ffffff" stop-opacity="0.95"/><stop offset="45%" stop-color="#fef3c7" stop-opacity="0.65"/><stop offset="100%" stop-color="#ffffff" stop-opacity="0"/></radialGradient>`,
      `<linearGradient id="fadeGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fff" stop-opacity="0"/><stop offset="26%" stop-color="#fff" stop-opacity="0.9"/><stop offset="88%" stop-color="#fff" stop-opacity="1"/><stop offset="100%" stop-color="#fff" stop-opacity="0"/></linearGradient>`,
      `<mask id="flowFade"><rect width="360" height="260" fill="url(#fadeGrad)"/></mask>`,
    ];

    const softBands: string[] = [];
    const highlightThreads: string[] = [];
    const total = 20;

    for (let i = 0; i < total; i++) {
      const t = i / (total - 1);
      const specIdx = Math.min(spectrum.length - 1, Math.floor(t * spectrum.length));
      const [c0, c1] = spectrum[specIdx];
      defs.push(
        `<linearGradient id="rb${i}" x1="0" y1="1" x2="0" y2="0"><stop offset="0%" stop-color="#ffffff" stop-opacity="0.9"/><stop offset="28%" stop-color="${c0}" stop-opacity="0.95"/><stop offset="100%" stop-color="${c1}" stop-opacity="0.85"/></linearGradient>`
      );

      const startX = 96 + t * 168;
      const spread = (t - 0.5) * 108;
      const wave = Math.sin(t * Math.PI * 2.2) * 10;
      const ctrlX1 = startX + spread * 0.24 + wave;
      const ctrlX2 = startX + spread * 0.68 - wave * 0.8;
      const endX = startX + spread * 0.96;
      const archLift = Math.sin(t * Math.PI) * 26;
      const endY = 74 - archLift;
      const d = `M${startX.toFixed(1)} 252 C${ctrlX1.toFixed(1)} 188, ${ctrlX2.toFixed(1)} 124, ${endX.toFixed(1)} ${endY.toFixed(1)}`;

      const softW = (8.5 + (i % 3) * 2.4).toFixed(1);
      const thinW = (2.2 + (i % 2) * 1.1).toFixed(1);
      softBands.push(
        `<path class="band" d="${d}" fill="none" stroke="url(#rb${i})" stroke-width="${softW}" stroke-linecap="round" opacity="0.56"/>`
      );
      highlightThreads.push(
        `<path class="band-thread" style="--delay:${(i * 0.14).toFixed(2)}s" d="${d}" fill="none" stroke="url(#rb${i})" stroke-width="${thinW}" stroke-linecap="round" opacity="0.88"/>`
      );
    }

    const motes: string[] = [];
    for (let m = 0; m < 12; m++) {
      const cx = 92 + ((m * 41) % 176);
      const cy = 62 + ((m * 31) % 138);
      const r = 3.2 + (m % 3) * 1.4;
      const d = `M${cx} ${cy - r} L${cx + r * 0.28} ${cy - r * 0.28} L${cx + r} ${cy} L${cx + r * 0.28} ${cy + r * 0.28} L${cx} ${cy + r} L${cx - r * 0.28} ${cy + r * 0.28} L${cx - r} ${cy} L${cx - r * 0.28} ${cy - r * 0.28} Z`;
      motes.push(
        `<path class="mote" style="--delay:${(m * 0.18).toFixed(2)}s" d="${d}" fill="#ffffff" opacity="0.92"/>`
      );
    }

    return `<svg class="rays" viewBox="0 0 360 260" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
      <defs>${defs.join('')}</defs>
      <g mask="url(#flowFade)">
        <ellipse cx="180" cy="244" rx="108" ry="38" fill="url(#coreGlow)"/>
        <g filter="url(#flowHalo)">${softBands.join('')}</g>
        <g>${highlightThreads.join('')}${motes.join('')}</g>
      </g>
    </svg>`;
  }

  private render(): void {
    this.container.innerHTML = '';

    const stage = document.createElement('div');
    stage.className = this.embedded ? 'stage is-embedded' : 'stage';
    stage.dataset.state = this.state;
    this.stageEl = stage;
    this.applyThemeVars();

    const scene = document.createElement('div');
    scene.className = 'scene';
    this.sceneEl = scene;

    // Ground studio shadow
    const ground = document.createElement('div');
    ground.className = 'ground';
    this.groundEl = ground;
    scene.appendChild(ground);

    // 3D Booster Pack
    const pack = document.createElement('div');
    pack.className = 'pack';
    pack.id = 'pack';
    pack.setAttribute('aria-label', `Interactive 3D ${this.preset.packTitle}`);
    this.packEl = pack;

    const { shadeUri, shineUri } = this.buildPackTextures();
    pack.style.setProperty('--shade', shadeUri);
    pack.style.setProperty('--shine', shineUri);

    // Rainbow light leak inside pouch (Z = 0px, occluded by .skin.front until torn)
    const flow = document.createElement('div');
    flow.className = 'flow';
    flow.id = 'flow';
    flow.innerHTML = this.buildFlowSvg();
    this.flowEl = flow;
    pack.appendChild(flow);

    // Peeking card tops tucked inside pouch (Z = +1.5px, behind .skin.front at +4px)
    const peekStack = document.createElement('div');
    peekStack.className = 'peek-stack';
    const rarityRank: Record<CardItem['rarity'], number> = {
      ur: 7,
      fa: 6,
      gr: 5,
      ssr: 4,
      sr: 3,
      r: 2,
      n: 1,
      ultra: 4,
      holo: 3,
      rare: 2,
      common: 1,
    };
    const peekCards = [...this.cardOrder]
      .sort((a, b) => rarityRank[b.rarity] - rarityRank[a.rarity])
      .slice(0, 3);
    const peekOrder = [peekCards[1] ?? peekCards[0], peekCards[0], peekCards[2] ?? peekCards[0]].filter(Boolean);
    peekOrder.forEach((card, idx) => {
      const pc = document.createElement('div');
      pc.className = `peek-card p${idx}`;
      pc.style.background = card.frameBg;
      pc.style.borderColor = card.edgeColor;
      peekStack.appendChild(pc);
    });
    this.peekStackEl = peekStack;
    pack.appendChild(peekStack);

    // Smooth continuous pillow side walls (tapered at top/bottom heat seals)
    for (const side of ['left', 'right'] as const) {
      const wall = document.createElement('div');
      wall.className = `rim-wall ${side}`;
      pack.appendChild(wall);
    }

    // Back face (vertical heat-seal fin + blurb + barcode)
    const backSkin = document.createElement('div');
    backSkin.className = 'skin back';
    backSkin.innerHTML = `
      <div class="fin" aria-hidden="true"></div>
      <div class="back-top">
        <span class="mark sm">holo</span>
        <span class="series">${this.escapeHtml(this.theme.seriesLabel)}</span>
      </div>
      <div class="back-mid">
        <p class="blurb">5 collectible cards<br/>One ultra rare inside</p>
      </div>
      <div class="back-foot">
        <div class="code" aria-label="Barcode">
          <div class="bars"></div>
          <span class="code-num">0482 · 120 · HOLO</span>
        </div>
      </div>
    `;
    pack.appendChild(backSkin);

    // Front face
    const frontSkin = document.createElement('div');
    frontSkin.className = 'skin front';
    frontSkin.innerHTML = `
      <span class="tag">TEAR HERE ⟶</span>
      <span class="mark">holo</span>
      <span class="series">${this.escapeHtml(this.theme.seriesLabel)}</span>
      <div class="orb">
        <div class="orb-shade" aria-hidden="true"></div>
        <div class="orb-body" aria-hidden="true">
          <svg viewBox="0 0 180 180" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <clipPath id="orbPillowClip">
                <path d="M90 14 C98 14, 108 55, 118 65 C128 75, 166 82, 166 90 C166 98, 128 106, 118 116 C108 126, 98 166, 90 166 C82 166, 72 126, 62 116 C52 106, 14 98, 14 90 C14 82, 52 75, 62 65 C72 55, 82 14, 90 14 Z"/>
              </clipPath>
              <radialGradient id="orbPearlBase" cx="42%" cy="38%" r="68%">
                <stop offset="0%" stop-color="#fffef9"/>
                <stop offset="30%" stop-color="#fef3c7"/>
                <stop offset="56%" stop-color="#fbcfe8"/>
                <stop offset="78%" stop-color="#bae6fd"/>
                <stop offset="100%" stop-color="#a7f3d0"/>
              </radialGradient>
              <linearGradient id="orbIridescentSheen" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#f9a8d4" stop-opacity="0.62"/>
                <stop offset="36%" stop-color="#fde68a" stop-opacity="0.35"/>
                <stop offset="68%" stop-color="#99f6e4" stop-opacity="0.58"/>
                <stop offset="100%" stop-color="#a5b4fc" stop-opacity="0.68"/>
              </linearGradient>
              <radialGradient id="orbInnerDepth" cx="46%" cy="44%" r="58%">
                <stop offset="68%" stop-color="#ffffff" stop-opacity="0"/>
                <stop offset="100%" stop-color="#1e1b4b" stop-opacity="0.22"/>
              </radialGradient>
              <filter id="orbGlossBlur" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="2.6"/>
              </filter>
            </defs>
            <g transform="rotate(-6 90 90)">
              <g clip-path="url(#orbPillowClip)">
                <rect width="180" height="180" fill="url(#orbPearlBase)"/>
                <rect width="180" height="180" fill="url(#orbIridescentSheen)"/>
                <rect width="180" height="180" fill="url(#orbInnerDepth)"/>
                <path d="M92 26 C100 48, 108 64, 134 76" fill="none" stroke="rgba(255,255,255,0.9)" stroke-width="7" stroke-linecap="round" filter="url(#orbGlossBlur)"/>
                <path d="M90 24 C95 44, 100 56, 114 66" fill="none" stroke="#ffffff" stroke-width="3.2" stroke-linecap="round" opacity="0.92"/>
              </g>
              <path d="M90 14 C98 14, 108 55, 118 65 C128 75, 166 82, 166 90 C166 98, 128 106, 118 116 C108 126, 98 166, 90 166 C82 166, 72 126, 62 116 C52 106, 14 98, 14 90 C14 82, 52 75, 62 65 C72 55, 82 14, 90 14 Z" fill="none" stroke="rgba(255,255,255,0.7)" stroke-width="1.8"/>
            </g>
          </svg>
        </div>
        <div class="orb-face" aria-hidden="true">
          <span class="eye left"><span class="pupil"></span></span>
          <span class="eye right"><span class="pupil"></span></span>
          <span class="cheek left"></span>
          <span class="cheek right"></span>
          <svg class="smile" viewBox="0 0 40 20"><path d="M8 6 Q20 17 32 6" fill="none" stroke="#1b1722" stroke-width="4" stroke-linecap="round"/></svg>
          <svg class="ouch" viewBox="0 0 90 50">
            <path d="M12 10 L26 18 L12 26" fill="none" stroke="#18181b" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M78 10 L64 18 L78 26" fill="none" stroke="#18181b" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M33 36 Q39 30 45 36 Q51 42 57 36" fill="none" stroke="#18181b" stroke-width="3.4" stroke-linecap="round"/>
          </svg>
          <span class="drip"></span>
        </div>
      </div>
      <span class="foot l">${this.escapeHtml(this.preset.packTitle)}</span>
      <span class="foot r">${this.escapeHtml(this.preset.packSubtitle)}</span>
    `;
    this.frontSkinEl = frontSkin;
    this.pupilEls = Array.from(frontSkin.querySelectorAll('.pupil'));
    pack.appendChild(frontSkin);

    // Jagged inner foil lip overlay along tear contour
    const lips = document.createElement('div');
    lips.className = 'lips';
    const lip = document.createElement('div');
    lip.className = 'lip';
    this.lipEl = lip;
    lips.appendChild(lip);
    pack.appendChild(lips);

    // Segmented 18-slice chained kinematic tear flap (with 0.45% overlap to eliminate seams)
    const flap = document.createElement('div');
    flap.className = 'flap';
    flap.id = 'flap';
    this.flapEl = flap;
    this.plyEls = [];

    for (let i = 0; i < SLICE_COUNT; i++) {
      const ply = document.createElement('div');
      ply.className = 'ply';
      const pStart = i * SUB_STEPS;
      const pEnd = (i + 1) * SUB_STEPS;
      const x0 = Math.max(0, Number((this.tearPoints[pStart].x - 0.45).toFixed(2)));
      const x1 = Math.min(100, Number((this.tearPoints[pEnd].x + 0.45).toFixed(2)));

      const frontBottom: string[] = [];
      for (let p = pEnd; p >= pStart; p--) {
        const px = p === pEnd ? x1 : p === pStart ? x0 : this.tearPoints[p].x;
        frontBottom.push(`${px}% ${this.tearPoints[p].y}%`);
      }
      const frontPoly = `polygon(${x0}% 0%, ${x1}% 0%, ${frontBottom.join(', ')})`;

      const foilBottom: string[] = [];
      for (let p = pStart; p <= pEnd; p++) {
        const px = p === pEnd ? x1 : p === pStart ? x0 : this.tearPoints[p].x;
        foilBottom.push(`${(100 - px).toFixed(2)}% ${this.tearPoints[p].y}%`);
      }
      const foilPoly = `polygon(${(100 - x1).toFixed(2)}% 0%, ${(100 - x0).toFixed(2)}% 0%, ${foilBottom.join(', ')})`;

      ply.innerHTML = `
        <div class="skin front" style="clip-path: ${frontPoly};">
          <span class="tag">TEAR HERE ⟶</span>
          <div class="tone"></div>
        </div>
        <div class="skin foil" style="clip-path: ${foilPoly};">
          <div class="tone"></div>
        </div>
      `;
      flap.appendChild(ply);
      this.plyEls.push(ply);
    }
    pack.appendChild(flap);

    // Oversized top tear hitbox
    const hitBtn = document.createElement('button');
    hitBtn.type = 'button';
    hitBtn.className = 'hit';
    hitBtn.setAttribute('aria-label', `Tear open ${this.preset.packTitle}`);
    this.hitBtnEl = hitBtn;
    pack.appendChild(hitBtn);

    scene.appendChild(pack);

    // Fanned cards container (with focus backdrop inside for clean stacking)
    const cardsFan = document.createElement('div');
    cardsFan.className = 'cards-fan';
    this.cardsFanEl = cardsFan;

    const backdrop = document.createElement('div');
    backdrop.className = 'focus-backdrop';
    backdrop.addEventListener('click', () => this.setFocusedCard(null));
    this.focusBackdropEl = backdrop;
    cardsFan.appendChild(backdrop);

    this.renderCards();
    scene.appendChild(cardsFan);

    stage.appendChild(scene);
    this.container.appendChild(stage);

    this.bindPackInteractions();
    this.updateTearVisuals(0);
  }

  private renderCards(): void {
    this.cardsFanEl.querySelectorAll('.card').forEach((el) => el.remove());
    const total = this.cardOrder.length;
    const mid = (total - 1) / 2;
    this.cardsFanEl.style.setProperty(
      '--fan-step-x',
      total > 7 ? '0.44' : total > 5 ? '0.50' : '0.69'
    );
    this.cardsFanEl.style.setProperty(
      '--fan-scale',
      total > 7 ? '0.64' : total > 5 ? '0.67' : '0.74'
    );

    this.cardOrder.forEach((card, index) => {
      const offset = index - mid;
      const baseLayout: CardLayout = card.layout ?? 'illustrated';
      const layout: CardLayout =
        baseLayout === 'illustrated' ? 'illustrated' : (this.cardLayoutOverride ?? baseLayout);
      const hasStudyBack = Boolean(card.exampleZh || card.mnemonic || card.synonyms?.length);
      const el = document.createElement('article');
      el.className = `card rarity-${card.rarity} card-${layout}${hasStudyBack ? ' has-study-back' : ''}`;
      el.dataset.cardId = card.id;
      el.setAttribute('tabindex', '0');
      el.setAttribute('role', 'button');
      el.setAttribute('aria-label', `${card.title} (${RARITY_LABELS[card.rarity]})`);

      const flipStep = Math.round(this.flipDuration * 0.14);
      el.style.setProperty('--card-i', String(index));
      el.style.setProperty('--fan-offset', String(offset));
      el.style.setProperty('--pop-order', String(index));
      el.style.setProperty('--flip-delay', `${index * flipStep}ms`);
      const colorOverride = this.rarityColorOverrides.get(card.rarity);
      el.style.setProperty('--edge', colorOverride?.edgeColor ?? card.edgeColor);
      el.style.setProperty('--face-bg', colorOverride?.frameBg ?? card.frameBg);
      el.style.setProperty('--text', colorOverride?.textColor ?? card.textColor);
      el.style.setProperty('--win-bg', colorOverride?.windowBg ?? card.windowBg ?? 'transparent');
      el.style.setProperty('--px', '50');
      el.style.setProperty('--py', '50');
      el.style.setProperty('--rx', '0deg');
      el.style.setProperty('--ry', '0deg');
      el.style.setProperty('--hyp', '0');

      const mastery = Math.max(0, Math.min(5, card.mastery ?? 1));
      const meterHtml = Array.from(
        { length: 5 },
        (_, i) => `<span class="ed-seg${i < mastery ? ' is-on' : ''}"></span>`
      ).join('');
      const exampleHtml = (cls: string) =>
        card.example ? `<p class="${cls}">${this.escapeHtml(card.example)}</p>` : '';

      let faceInner: string;
      if (layout === 'embossed') {
        faceInner = `
          <div class="em-body">
            <div class="em-top">
              <span class="em-pos">${this.escapeHtml(card.badge)}</span>
              <span class="em-no">${this.escapeHtml(card.number)}</span>
            </div>
            <div class="win em-win" style="background: var(--win-bg);">
              <div class="em-win-motif" aria-hidden="true">${this.renderEditorialMotif(card.motif)}</div>
              <div class="drop em-drop" aria-hidden="true"></div>
              <div class="em-deep-shadow" aria-hidden="true">
                <span class="em-deep-word">${this.escapeHtml(card.title)}</span>
                <span class="em-deep-ipa">${this.escapeHtml(card.subtitle)}</span>
              </div>
              <div class="pop em-pop">
                <div class="em-word">${this.escapeHtml(card.title)}</div>
                <div class="em-ipa">${this.escapeHtml(card.subtitle)}</div>
              </div>
              <div class="em-crystal" aria-hidden="true"></div>
            </div>
            <div class="em-meta">
              <p class="em-def">${this.escapeHtml(card.description)}</p>
              ${exampleHtml('em-example')}
              <div class="rule" aria-hidden="true"></div>
              <div class="ed-foot">
                <div class="ed-meter" aria-label="Mastery ${mastery} of 5">${meterHtml}</div>
                <span class="rar">${RARITY_LABELS[card.rarity]}</span>
              </div>
            </div>
          </div>
        `;
      } else if (layout === 'plaque') {
        faceInner = `
          <div class="pl-frame" aria-hidden="true"></div>
          <div class="pl-motif" aria-hidden="true">${this.renderEditorialMotif(card.motif)}</div>
          <div class="pl-body">
            <div class="pl-top">
              <span class="pl-pos">${this.escapeHtml(card.badge)}</span>
              <span class="ed-no">${this.escapeHtml(card.number)}</span>
            </div>
            <div class="pl-hero">
              <div class="pl-word">${this.escapeHtml(card.title)}</div>
              <div class="pl-ipa">${this.escapeHtml(card.subtitle)}</div>
            </div>
            <div class="pl-bottom">
              <p class="pl-def">${this.escapeHtml(card.description)}</p>
              ${exampleHtml('pl-example')}
              <div class="ed-meter pl-meter" aria-label="Mastery ${mastery} of 5">${meterHtml}</div>
              <span class="ed-tier pl-tier">${RARITY_LABELS[card.rarity]}</span>
            </div>
          </div>
        `;
      } else if (layout === 'editorial') {
        faceInner = `
          <div class="ed-motif" aria-hidden="true">${this.renderEditorialMotif(card.motif)}</div>
          <div class="ed-body">
            <div class="ed-head">
              <span class="ed-badge">${this.escapeHtml(card.badge)}</span>
              <span class="ed-tier">${RARITY_LABELS[card.rarity]}</span>
            </div>
            <div class="ed-main">
              <div class="ed-word">${this.escapeHtml(card.title)}</div>
              <div class="ed-ipa">${this.escapeHtml(card.subtitle)}</div>
              <p class="ed-def">${this.escapeHtml(card.description)}</p>
              ${exampleHtml('ed-example')}
            </div>
            <div class="ed-foot">
              <div class="ed-meter" aria-label="Mastery ${mastery} of 5">${meterHtml}</div>
              <span class="ed-no">${this.escapeHtml(card.number)}</span>
            </div>
          </div>
        `;
      } else {
        faceInner = `
          <div class="win" style="background: var(--win-bg);">
            <div class="drop" aria-hidden="true"></div>
            <div class="pop">${card.artworkSvg ?? ''}</div>
          </div>
          <div class="card-meta">
            <div class="card-head">
              <span class="name">${this.escapeHtml(card.title)}</span>
              <span class="type">${this.escapeHtml(card.badge)}</span>
            </div>
            <div class="sub">${this.escapeHtml(card.subtitle)}</div>
            <p class="desc">${this.escapeHtml(card.description)}</p>
            <div class="rule" aria-hidden="true"></div>
            <div class="card-foot">
              <span class="no">${this.escapeHtml(card.number)}</span>
              <span class="rar">${RARITY_LABELS[card.rarity]}</span>
            </div>
          </div>
        `;
      }

      const synonymsHtml = (card.synonyms ?? [])
        .map((s) => `<span class="study-tag">${this.escapeHtml(s)}</span>`)
        .join('');
      const studyBackHtml = hasStudyBack
        ? `
          <div class="back-study">
            <div class="study-head">
              <div class="study-title-wrap">
                <div class="study-title-row">
                  <span class="study-word">${this.escapeHtml(card.title)}</span>
                  <span class="em-pos">${this.escapeHtml(card.badge)}</span>
                </div>
                <span class="study-ipa">${this.escapeHtml(card.subtitle)}</span>
              </div>
              <button type="button" class="study-speak-btn" aria-label="发音 ${this.escapeHtml(card.title)}" title="朗读单词与例句">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
                  <path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>
                  <path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>
                </svg>
              </button>
            </div>
            <div class="study-card-box">
              <span class="study-kicker">双语例句</span>
              <p class="study-ex-en">${this.highlightWordInSentence(card.example ?? card.title, card.title)}</p>
              ${card.exampleZh ? `<p class="study-ex-zh">${this.escapeHtml(card.exampleZh)}</p>` : ''}
            </div>
            ${
              card.mnemonic
                ? `<div class="study-card-box">
                    <span class="study-kicker">记忆助记</span>
                    <p class="study-mnemonic">${this.escapeHtml(card.mnemonic)}</p>
                  </div>`
                : ''
            }
            ${synonymsHtml ? `<div class="study-tags" aria-label="近义词">${synonymsHtml}</div>` : ''}
            <div class="study-foot">
              <div class="ed-meter" aria-label="Mastery ${mastery} of 5">${meterHtml}</div>
              <button type="button" class="study-master-btn">${mastery >= 5 ? '✓ 已掌握' : '熟练度 +1'}</button>
            </div>
          </div>
        `
        : '';

      el.innerHTML = `
        <div class="card-rotator">
          <div class="slab s1" aria-hidden="true"></div>
          <div class="slab s2" aria-hidden="true"></div>
          <div class="slab s3" aria-hidden="true"></div>
          <div class="back">
            <div class="back-crest-wrap" aria-hidden="true">
              <div class="back-frame">
                <div class="back-crest">
                  <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
                    <defs>
                      <linearGradient id="cbGold-${index}" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stop-color="#fff8d6"/>
                        <stop offset="50%" stop-color="#f4d57e"/>
                        <stop offset="100%" stop-color="#c38a26"/>
                      </linearGradient>
                    </defs>
                    <circle cx="60" cy="60" r="44" fill="none" stroke="url(#cbGold-${index})" stroke-width="1.4" stroke-dasharray="3 4" opacity="0.62"/>
                    <circle cx="60" cy="60" r="32" fill="rgba(255,255,255,0.05)" stroke="url(#cbGold-${index})" stroke-width="1.6"/>
                    <path d="M60 28 C64 28, 69 48, 74 53 C79 58, 92 56, 92 60 C92 64, 79 62, 74 67 C69 72, 64 92, 60 92 C56 92, 51 72, 46 67 C41 62, 28 64, 28 60 C28 56, 41 58, 46 53 C51 48, 56 28, 60 28 Z" fill="url(#cbGold-${index})"/>
                  </svg>
                </div>
                <span class="back-wordmark">holo</span>
              </div>
            </div>
            ${studyBackHtml}
          </div>
          <div class="face">
            ${faceInner}
            <div class="sunburst" aria-hidden="true"></div>
            <div class="holo" aria-hidden="true"></div>
            <div class="glare" aria-hidden="true"></div>
            <div class="glaze" aria-hidden="true"></div>
          </div>
        </div>
      `;

      this.bindCardInteractions(el, card);
      this.cardsFanEl.appendChild(el);
    });
  }

  private bindPackInteractions(): void {
    // 1. Pointer hover tilt, specular glint, mascot eye tracking
    this.stageEl.addEventListener('pointermove', (e: PointerEvent) => {
      if (this.state !== 'sealed' || this.dragMode !== 'none') return;
      const rect = this.packEl.getBoundingClientRect();
      if (rect.width === 0) return;

      const nx = Math.max(-1.4, Math.min(1.4, ((e.clientX - (rect.left + rect.width / 2)) / (rect.width * 0.6))));
      const ny = Math.max(-1.4, Math.min(1.4, ((e.clientY - (rect.top + rect.height / 2)) / (rect.height * 0.6))));

      this.targetRx = -ny * 10;
      this.targetRy = nx * 16;
      this.ensureSpinLoop();

      this.packEl.style.setProperty('--gx', `${(nx * 14).toFixed(1)}px`);
      this.packEl.style.setProperty('--gl', `${(0.45 + Math.max(0, -nx) * 0.5).toFixed(2)}`);
      this.packEl.style.setProperty('--gm', `${(50 + nx * 32).toFixed(1)}`);
      this.packEl.style.setProperty('--gt', `${(0.45 + (1 - Math.abs(ny) * 0.4) * 0.5).toFixed(2)}`);
      this.packEl.style.setProperty('--sh', `${Math.round(nx * 28 + ny * 14)}`);

      this.pupilEls.forEach((pupil) => {
        pupil.style.transform = `translate(${(nx * 3.8).toFixed(1)}px, ${(ny * 2.8).toFixed(1)}px)`;
      });
    });

    this.stageEl.addEventListener('pointerleave', () => {
      if (this.state !== 'sealed' || this.dragMode !== 'none') return;
      this.targetRx = 0;
      this.targetRy = 0;
      this.ensureSpinLoop();
      this.pupilEls.forEach((pupil) => {
        pupil.style.transform = 'translate(0px, 0px)';
      });
    });

    // 2. Top tear zone: strictly tear-only via window pointer tracking (never spins)
    this.hitBtnEl.addEventListener('pointerenter', () => {
      this.packEl.classList.add('tear-hover');
    });

    this.hitBtnEl.addEventListener('pointerleave', () => {
      this.packEl.classList.remove('tear-hover');
    });

    const beginTear = (e: PointerEvent) => {
      this.cancelAutoTear();
      this.dragMode = 'tear';
      this.activePointerId = e.pointerId;
      this.dragStartX = e.clientX;
      this.dragStartY = e.clientY;
      this.dragStartTime = performance.now();
      this.dragMoved = false;
      this.targetRx = 0;
      this.targetRy = 0;
      this.ensureSpinLoop();
      this.packEl.classList.add('held', 'hurt');
      this.setState('tearing');
    };

    this.hitBtnEl.addEventListener('pointerdown', (e: PointerEvent) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (this.isAutoTearing || (this.state !== 'sealed' && this.state !== 'tearing')) return;
      e.stopPropagation();
      beginTear(e);
    });

    // Keyboard tear on top hitbox
    this.hitBtnEl.addEventListener('keydown', (e: KeyboardEvent) => {
      if (this.isAutoTearing || this.state !== 'sealed') return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        this.animateAutoTear();
      }
    });

    // Allow starting a horizontal slash from outer margin around the top tear seam
    this.stageEl.addEventListener('pointerdown', (e: PointerEvent) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (this.isAutoTearing || (this.state !== 'sealed' && this.state !== 'tearing')) return;
      if ((e.target as HTMLElement).closest('.hit, .pack')) return;

      const rect = this.packEl.getBoundingClientRect();
      if (rect.width === 0) return;
      const inTopMarginX = e.clientX >= rect.left - 80 && e.clientX <= rect.right + 80;
      const inTopZoneY = e.clientY >= rect.top - 40 && e.clientY <= rect.top + rect.height * 0.36;
      if (inTopMarginX && inTopZoneY) {
        beginTear(e);
      }
    });

    // 3. Lower pack body: 3D spin/inspect (top 36% always routes to tear, never spins)
    this.packEl.addEventListener('pointerdown', (e: PointerEvent) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (this.isAutoTearing || (this.state !== 'sealed' && this.state !== 'tearing')) return;
      if ((e.target as HTMLElement).closest('.hit')) return;

      const rect = this.packEl.getBoundingClientRect();
      if (e.clientY <= rect.top + rect.height * 0.36) {
        beginTear(e);
        return;
      }

      if (this.state !== 'sealed') return;
      this.cancelAutoTear();
      this.dragMode = 'spin';
      this.activePointerId = e.pointerId;
      this.dragStartX = e.clientX;
      this.dragStartY = e.clientY;
      this.dragStartTime = performance.now();
      this.dragMoved = false;
      this.packEl.classList.add('tug');
    });
  }

  private handleWindowPointerMove(e: PointerEvent): void {
    if (e.pointerId !== this.activePointerId) return;

    if (this.dragMode === 'tear') {
      const dx = e.clientX - this.dragStartX;
      const dy = e.clientY - this.dragStartY;
      const dist = Math.hypot(dx, dy);
      if (dist >= 16) {
        this.dragMoved = true;
      }

      if (Math.abs(dx) > 4) {
        this.tearDirection = dx >= 0 ? 'ltr' : 'rtl';
      }

      const packWidth = this.packEl.getBoundingClientRect().width || 290;
      const effectiveSpan = Math.max(Math.abs(dx), dist * 0.85);
      const progress = Math.max(0, Math.min(1, effectiveSpan / (packWidth * 0.92)));
      this.updateTearVisuals(progress);

      if (progress > 0.05) {
        this.sound.playTear(progress, false);
      }

      if (progress >= TEAR_COMMIT_THRESHOLD) {
        this.dragMode = 'none';
        this.activePointerId = null;
        this.completeTearAndBurst();
      }
      return;
    }

    if (this.dragMode === 'spin') {
      const dx = e.clientX - this.dragStartX;
      const dy = e.clientY - this.dragStartY;
      if (Math.hypot(dx, dy) >= 18) {
        this.dragMoved = true;
      }
      this.targetRy = Math.max(-185, Math.min(185, dx * 0.72));
      this.targetRx = Math.max(-22, Math.min(22, -dy * 0.25));
      this.ensureSpinLoop();
    }
  }

  private handleWindowPointerUp(e: PointerEvent): void {
    if (e.pointerId !== this.activePointerId) return;

    if (this.dragMode === 'tear') {
      this.dragMode = 'none';
      this.activePointerId = null;

      if (!this.dragMoved || this.tearProgress >= 0.55) {
        this.animateAutoTear();
        return;
      }

      this.packEl.classList.remove('held', 'hurt');
      this.animateTearSpringBack();
      return;
    }

    if (this.dragMode === 'spin') {
      this.dragMode = 'none';
      this.activePointerId = null;
      this.packEl.classList.remove('tug');

      const dist = Math.hypot(e.clientX - this.dragStartX, e.clientY - this.dragStartY);
      const elapsed = performance.now() - this.dragStartTime;
      const isTap = !this.dragMoved || (elapsed < 220 && dist < 28);

      this.targetRx = 0;
      this.targetRy = 0;
      this.ensureSpinLoop();

      if (isTap) {
        this.animateAutoTear();
      }
    }
  }

  private ensureSpinLoop(): void {
    if (this.spinRafId !== null) return;
    const tick = () => {
      const ease = this.dragMode === 'spin' ? 0.26 : 0.14;
      this.spinRx += (this.targetRx - this.spinRx) * ease;
      this.spinRy += (this.targetRy - this.spinRy) * ease;

      this.packEl.style.setProperty('--rx', `${this.spinRx.toFixed(2)}deg`);
      this.packEl.style.setProperty('--ry', `${this.spinRy.toFixed(2)}deg`);

      const shadowShift = Math.sin((this.spinRy * Math.PI) / 180) * 18;
      this.groundEl.style.setProperty('--gsx', `${shadowShift.toFixed(1)}px`);

      if (
        this.dragMode !== 'spin' &&
        Math.abs(this.targetRx - this.spinRx) < 0.08 &&
        Math.abs(this.targetRy - this.spinRy) < 0.08
      ) {
        this.spinRx = this.targetRx;
        this.spinRy = this.targetRy;
        this.packEl.style.setProperty('--rx', `${this.spinRx.toFixed(2)}deg`);
        this.packEl.style.setProperty('--ry', `${this.spinRy.toFixed(2)}deg`);
        this.spinRafId = null;
        return;
      }

      this.spinRafId = requestAnimationFrame(tick);
    };
    this.spinRafId = requestAnimationFrame(tick);
  }

  private bindCardInteractions(cardEl: HTMLElement, card: CardItem): void {
    cardEl.addEventListener('pointermove', (e: PointerEvent) => {
      if (this.state !== 'revealed') return;
      const rect = cardEl.getBoundingClientRect();
      const xPct = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
      const yPct = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));

      const nx = (xPct - 50) / 50;
      const ny = (yPct - 50) / 50;
      const hyp = Math.min(1, Math.hypot(nx, ny));
      const tiltScale = cardEl.classList.contains('is-focused') ? 13 : 17;

      cardEl.style.setProperty('--px', xPct.toFixed(1));
      cardEl.style.setProperty('--py', yPct.toFixed(1));
      cardEl.style.setProperty('--rx', `${(-ny * tiltScale).toFixed(2)}deg`);
      cardEl.style.setProperty('--ry', `${(nx * tiltScale).toFixed(2)}deg`);
      cardEl.style.setProperty('--hyp', hyp.toFixed(3));
      cardEl.classList.add('glad', 'is-tilting');
    });

    cardEl.addEventListener('pointerleave', () => {
      cardEl.style.setProperty('--px', '50');
      cardEl.style.setProperty('--py', '50');
      cardEl.style.setProperty('--rx', '0deg');
      cardEl.style.setProperty('--ry', '0deg');
      cardEl.style.setProperty('--hyp', '0');
      cardEl.classList.remove('glad', 'is-tilting');
    });

    const activateCard = () => {
      this.sound.playCardFocus();
      if (this.focusedCardId === card.id && cardEl.classList.contains('has-study-back')) {
        this.toggleFocusedCardBack(card.id);
        return;
      }
      const nextId = this.focusedCardId === card.id ? null : card.id;
      this.setFocusedCard(nextId);
    };

    const speakBtn = cardEl.querySelector<HTMLButtonElement>('.study-speak-btn');
    if (speakBtn) {
      speakBtn.addEventListener('pointerdown', (e) => e.stopPropagation());
      speakBtn.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') e.stopPropagation();
      });
      speakBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const phrase = card.example ? `${card.title}. ${card.example.replace(/^"|"$/g, '')}` : card.title;
        this.speakWord(phrase);
      });
    }

    const masterBtn = cardEl.querySelector<HTMLButtonElement>('.study-master-btn');
    if (masterBtn) {
      masterBtn.addEventListener('pointerdown', (e) => e.stopPropagation());
      masterBtn.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') e.stopPropagation();
      });
      masterBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const current = Math.max(0, Math.min(5, card.mastery ?? 1));
        const next = current >= 5 ? 1 : current + 1;
        card.mastery = next;
        cardEl.querySelectorAll('.ed-meter').forEach((meter) => {
          meter.setAttribute('aria-label', `Mastery ${next} of 5`);
          meter.querySelectorAll('.ed-seg').forEach((seg, idx) => {
            seg.classList.toggle('is-on', idx < next);
          });
        });
        masterBtn.textContent = next >= 5 ? '✓ 已掌握' : '熟练度 +1';
        this.sound.playCardFocus();
      });
    }

    cardEl.addEventListener('click', (e: MouseEvent) => {
      if (this.state !== 'revealed') return;
      e.stopPropagation();
      activateCard();
    });

    cardEl.addEventListener('keydown', (e: KeyboardEvent) => {
      if (this.state !== 'revealed') return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activateCard();
      }
    });
  }

  private setFocusedCard(cardId: string | null): void {
    const prevId = this.focusedCardId;
    this.focusedCardId = cardId;
    this.flippedBackCardId = null;
    const cardEls = this.cardsFanEl.querySelectorAll<HTMLElement>('.card');
    cardEls.forEach((el) => {
      const id = el.dataset.cardId ?? '';
      const isMatch = cardId !== null && id === cardId;
      const wasMatch = prevId !== null && id === prevId;
      el.classList.remove('is-back-shown');
      el.classList.toggle('is-focused', isMatch);
      if (isMatch || wasMatch) {
        el.classList.remove('is-tilting');
        el.classList.add('is-focus-spinning');
        const spinMs = Math.round(this.flipDuration * 1.2) + 40;
        const spinTimer = window.setTimeout(() => {
          el.classList.remove('is-focus-spinning');
        }, spinMs);
        this.timers.push(spinTimer);
      }
    });
    this.focusBackdropEl.classList.toggle('is-active', cardId !== null);
    this.cardsFanEl.classList.toggle('has-focus', cardId !== null);

    const selected = cardId
      ? this.cardOrder.find((c) => c.id === cardId) ?? null
      : null;
    this.options.onCardSelect?.(selected);
  }

  private toggleFocusedCardBack(cardId: string): void {
    const nextBack = this.flippedBackCardId === cardId ? null : cardId;
    this.flippedBackCardId = nextBack;
    const el = this.cardsFanEl.querySelector<HTMLElement>(`.card[data-card-id="${cardId}"]`);
    if (!el) return;
    el.classList.remove('is-tilting');
    el.classList.add('is-focus-spinning');
    el.classList.toggle('is-back-shown', nextBack !== null);
    const spinMs = Math.round(this.flipDuration * 0.9) + 40;
    const spinTimer = window.setTimeout(() => {
      el.classList.remove('is-focus-spinning');
    }, spinMs);
    this.timers.push(spinTimer);
  }

  private updateTearVisuals(progress: number): void {
    this.tearProgress = progress;
    this.packEl.style.setProperty('--tear', progress.toFixed(3));

    if (progress <= 0.005) {
      this.frontSkinEl.style.clipPath = 'none';
      this.lipEl.style.clipPath = 'polygon(0 0, 0 0, 0 0)';
      this.lipEl.style.opacity = '0';
      this.flapEl.classList.remove('on');
      this.flowEl.style.opacity = '0';
      this.peekStackEl.style.opacity = '0';
      this.peekStackEl.style.setProperty('--peek-y', '18px');
      this.plyEls.forEach((ply) => {
        ply.style.opacity = '0';
        ply.style.transform = '';
      });
      return;
    }

    const activeFloat = progress * SLICE_COUNT;
    const tornSlices = Math.min(SLICE_COUNT, Math.ceil(activeFloat));
    const clampLipX = (x: number) => Math.min(98.2, Math.max(1.8, x)).toFixed(2);

    if (this.tearDirection === 'ltr') {
      const cutX = Math.min(100, progress * 100);
      const cutY = this.interpolateTearY(cutX);

      // Cut away torn top-left section of .skin.front along high-frequency jagged contour
      const bodyPts: string[] = [`${cutX.toFixed(2)}% 0%`, '100% 0%', '100% 100%', '0% 100%'];
      for (let i = 0; i < this.tearPoints.length; i++) {
        const pt = this.tearPoints[i];
        if (pt.x < cutX) {
          bodyPts.push(`${pt.x}% ${pt.y}%`);
        }
      }
      bodyPts.push(`${cutX.toFixed(2)}% ${cutY.toFixed(2)}%`);
      this.frontSkinEl.style.clipPath = `polygon(${bodyPts.join(', ')})`;

      // Delicate fibrous silver lip band along the torn contour (clamped inside pouch waist)
      const lipTop: string[] = [];
      const lipBot: string[] = [];
      for (let i = 0; i < this.tearPoints.length; i++) {
        const pt = this.tearPoints[i];
        if (pt.x < cutX) {
          const cx = clampLipX(pt.x);
          const thick = 0.28 + ((i * 7) % 4) * 0.11;
          lipTop.push(`${cx}% ${(pt.y - 0.14).toFixed(2)}%`);
          lipBot.unshift(`${cx}% ${(pt.y + thick).toFixed(2)}%`);
        }
      }
      const cutLipX = clampLipX(cutX);
      lipTop.push(`${cutLipX}% ${(cutY - 0.14).toFixed(2)}%`);
      lipBot.unshift(`${cutLipX}% ${(cutY + 0.34).toFixed(2)}%`);
      this.lipEl.style.clipPath = `polygon(${[...lipTop, ...lipBot].join(', ')})`;
      this.lipEl.style.opacity = '1';

      // Chained kinematic curl on #flap slices (0 is loose left tip, tornSlices-1 is hinge)
      this.flapEl.classList.add('on');
      this.flapEl.style.transformOrigin = `${cutX.toFixed(2)}% ${cutY.toFixed(2)}%`;
      this.flapEl.style.transform = `rotateZ(${(progress * 15).toFixed(2)}deg) rotateX(${(-progress * 19).toFixed(2)}deg)`;

      this.plyEls.forEach((ply, i) => {
        if (i >= tornSlices) {
          ply.style.opacity = '0';
          return;
        }
        ply.style.opacity = '1';
        const parts: string[] = [];
        for (let k = tornSlices - 1; k >= i; k--) {
          const hingeX = this.tearPoints[(k + 1) * SUB_STEPS].x;
          const dist = Math.max(0, Math.min(1, activeFloat - k));
          const rotY = (dist * 10.5).toFixed(2);
          const rotZ = (dist * 0.95).toFixed(2);
          parts.push(`translateX(${hingeX}%) rotateY(${rotY}deg) rotateZ(${rotZ}deg) translateX(-${hingeX}%)`);
        }
        ply.style.transform = parts.join(' ');
        const foilTone = ply.querySelector<HTMLElement>('.foil .tone');
        if (foilTone) {
          const rel = (tornSlices - i) / Math.max(1, tornSlices);
          const sheen = Math.sin(rel * Math.PI * 1.15);
          foilTone.style.opacity = Math.max(0.02, 0.24 - sheen * 0.2).toFixed(2);
        }
      });
    } else {
      // Right-to-left tear direction
      const cutX = Math.max(0, 100 - progress * 100);
      const cutY = this.interpolateTearY(cutX);

      const bodyPts: string[] = ['0% 0%', `${cutX.toFixed(2)}% 0%`, `${cutX.toFixed(2)}% ${cutY.toFixed(2)}%`];
      for (let i = 0; i < this.tearPoints.length; i++) {
        const pt = this.tearPoints[i];
        if (pt.x > cutX) {
          bodyPts.push(`${pt.x}% ${pt.y}%`);
        }
      }
      bodyPts.push('100% 100%', '0% 100%');
      this.frontSkinEl.style.clipPath = `polygon(${bodyPts.join(', ')})`;

      const cutLipX = clampLipX(cutX);
      const lipTop: string[] = [`${cutLipX}% ${(cutY - 0.14).toFixed(2)}%`];
      const lipBot: string[] = [`${cutLipX}% ${(cutY + 0.34).toFixed(2)}%`];
      for (let i = 0; i < this.tearPoints.length; i++) {
        const pt = this.tearPoints[i];
        if (pt.x > cutX) {
          const cx = clampLipX(pt.x);
          const thick = 0.28 + ((i * 7) % 4) * 0.11;
          lipTop.push(`${cx}% ${(pt.y - 0.14).toFixed(2)}%`);
          lipBot.unshift(`${cx}% ${(pt.y + thick).toFixed(2)}%`);
        }
      }
      this.lipEl.style.clipPath = `polygon(${[...lipTop, ...lipBot].join(', ')})`;
      this.lipEl.style.opacity = '1';

      const firstActive = SLICE_COUNT - tornSlices;
      this.flapEl.classList.add('on');
      this.flapEl.style.transformOrigin = `${cutX.toFixed(2)}% ${cutY.toFixed(2)}%`;
      this.flapEl.style.transform = `rotateZ(${(-progress * 15).toFixed(2)}deg) rotateX(${(-progress * 19).toFixed(2)}deg)`;

      this.plyEls.forEach((ply, i) => {
        if (i < firstActive) {
          ply.style.opacity = '0';
          return;
        }
        ply.style.opacity = '1';
        const parts: string[] = [];
        for (let k = firstActive; k <= i; k++) {
          const hingeX = this.tearPoints[k * SUB_STEPS].x;
          const dist = Math.max(0, Math.min(1, activeFloat - (SLICE_COUNT - 1 - k)));
          const rotY = (-dist * 10.5).toFixed(2);
          const rotZ = (-dist * 0.95).toFixed(2);
          parts.push(`translateX(${hingeX}%) rotateY(${rotY}deg) rotateZ(${rotZ}deg) translateX(-${hingeX}%)`);
        }
        ply.style.transform = parts.join(' ');
        const foilTone = ply.querySelector<HTMLElement>('.foil .tone');
        if (foilTone) {
          const rel = (i - firstActive + 1) / Math.max(1, tornSlices);
          const sheen = Math.sin(rel * Math.PI * 1.15);
          foilTone.style.opacity = Math.max(0.02, 0.24 - sheen * 0.2).toFixed(2);
        }
      });
    }

    // Rainbow light leak emerges softly from the torn opening
    const revealPct = Math.min(100, progress * 106);
    const softEdge = Math.max(0, revealPct - 20);
    const dir = this.tearDirection === 'ltr' ? 'to right' : 'to left';
    const raysEl = this.flowEl.querySelector<SVGSVGElement>('.rays');
    if (raysEl) {
      const horizMask =
        progress >= 0.96
          ? 'none'
          : `linear-gradient(${dir}, #000 ${softEdge.toFixed(1)}%, transparent ${(revealPct + 6).toFixed(1)}%)`;
      raysEl.style.webkitMaskImage = horizMask;
      raysEl.style.maskImage = horizMask;
    }
    this.flowEl.style.setProperty('--flow-scale', (0.52 + progress * 0.48).toFixed(3));
    this.flowEl.style.opacity = Math.min(1, progress * 1.35).toFixed(2);

    // Peeking card tops rise smoothly under the opened half of the tear seam
    const peekT = Math.max(0, Math.min(1, (progress - 0.08) / 0.92));
    const peekY = 18 - peekT * 30; // +18px hidden -> -12px peeking out
    this.peekStackEl.style.setProperty('--peek-y', `${peekY.toFixed(1)}px`);
    this.peekStackEl.style.opacity = peekT > 0 ? Math.min(1, peekT * 1.45).toFixed(2) : '0';
    const peekMask =
      progress >= 0.94
        ? 'none'
        : `linear-gradient(${dir}, #000 ${Math.max(0, revealPct - 12).toFixed(1)}%, transparent ${(revealPct + 2).toFixed(1)}%)`;
    this.peekStackEl.style.webkitMaskImage = peekMask;
    this.peekStackEl.style.maskImage = peekMask;
  }

  private interpolateTearY(xPct: number): number {
    const segCount = this.tearPoints.length - 1;
    const seg = Math.min(segCount - 1, Math.max(0, Math.floor((xPct / 100) * segCount)));
    const a = this.tearPoints[seg];
    const b = this.tearPoints[seg + 1];
    const span = b.x - a.x || 1;
    const t = Math.max(0, Math.min(1, (xPct - a.x) / span));
    return a.y + (b.y - a.y) * t;
  }

  private animateAutoTear(): void {
    if (this.isAutoTearing) return;
    this.cancelAutoTear();
    this.isAutoTearing = true;
    this.setState('tearing');
    this.packEl.classList.add('held', 'hurt');
    this.sound.playTear(0.55, true);

    const startProgress = this.tearProgress;
    const start = performance.now();
    const duration = Math.max(220, Math.round(520 * (1 - startProgress)));

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      const nextProgress = startProgress + (1 - startProgress) * eased;
      this.updateTearVisuals(nextProgress);

      if (t < 1) {
        this.autoTearRafId = requestAnimationFrame(tick);
      } else {
        this.autoTearRafId = null;
        this.completeTearAndBurst();
      }
    };

    this.autoTearRafId = requestAnimationFrame(tick);
  }

  private animateTearSpringBack(): void {
    this.cancelAutoTear();
    const initial = this.tearProgress;
    if (initial <= 0.01) {
      this.updateTearVisuals(0);
      this.setState('sealed');
      return;
    }

    const start = performance.now();
    const duration = 240;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      this.updateTearVisuals(initial * (1 - t));
      if (t < 1) {
        this.autoTearRafId = requestAnimationFrame(tick);
      } else {
        this.autoTearRafId = null;
        this.updateTearVisuals(0);
        this.setState('sealed');
      }
    };

    this.autoTearRafId = requestAnimationFrame(tick);
  }

  private completeTearAndBurst(): void {
    this.cancelAutoTear();
    this.isAutoTearing = false;
    this.targetRx = 0;
    this.targetRy = 0;
    this.ensureSpinLoop();
    this.updateTearVisuals(1);
    this.packEl.classList.remove('held');
    this.stageEl.dataset.phase = 'rise';
    this.setState('burst');
    this.sound.playBurst();

    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate(18);
      } catch {
        // Ignore vibration permission errors
      }
    }

    const rect = this.packEl.getBoundingClientRect();
    this.confetti.burst(rect.left + rect.width / 2, rect.top + rect.height * 0.12, [
      this.theme.packColor,
      this.theme.accentColor,
      '#ff7aa8',
      '#6be2ff',
      '#a8ff8a',
      '#ffffff',
    ]);

    const revealDelay = Math.round(this.revealDuration * 0.78);
    const flipDelay = Math.round(this.revealDuration * 0.38);

    const revealTimer = window.setTimeout(() => {
      this.stageEl.dataset.phase = 'fan';
      this.setState('revealed');

      const flipTimer = window.setTimeout(() => {
        const flipStep = Math.round(this.flipDuration * 0.14);
        const cardEls = this.cardsFanEl.querySelectorAll<HTMLElement>('.card');
        cardEls.forEach((el) => el.classList.add('is-flipped'));

        this.cardOrder.forEach((card, idx) => {
          const popTimer = window.setTimeout(() => {
            this.sound.playCardPop(idx, card.rarity);
          }, idx * flipStep);
          this.timers.push(popTimer);
        });

        const flipDoneTimer = window.setTimeout(() => {
          cardEls.forEach((el) => el.classList.add('flip-done'));
        }, this.cardOrder.length * flipStep + this.flipDuration + 60);
        this.timers.push(flipDoneTimer);
      }, flipDelay);
      this.timers.push(flipTimer);
    }, revealDelay);

    this.timers.push(revealTimer);
  }

  private applyRevealVars(): void {
    if (!this.stageEl) return;
    this.stageEl.style.setProperty('--pack-drop-dur', `${Math.round(this.revealDuration * 0.82)}ms`);
    this.stageEl.style.setProperty('--rise-dur', `${Math.round(this.revealDuration * 0.9)}ms`);
    this.stageEl.style.setProperty('--rise-step', `${Math.round(this.revealDuration * 0.055)}ms`);
    this.stageEl.style.setProperty('--fan-dur', `${this.revealDuration}ms`);
    this.stageEl.style.setProperty('--fan-step', `${Math.round(this.revealDuration * 0.085)}ms`);
  }

  private applyThemeVars(): void {
    if (!this.stageEl) return;
    this.stageEl.style.setProperty('--pack', this.theme.packColor);
    this.stageEl.style.setProperty('--pack-accent', this.theme.accentColor);
    this.stageEl.style.setProperty('--shine-power', this.shineIntensity.toFixed(2));
    this.stageEl.style.setProperty('--flip-dur', `${this.flipDuration}ms`);
    this.stageEl.style.setProperty('--spin-dur', `${Math.round(this.flipDuration * 1.2)}ms`);
    this.applyRevealVars();
  }

  private renderEditorialMotif(motif: EditorialMotif = 'circle'): string {
    switch (motif) {
      case 'arc':
        return `<svg viewBox="0 0 180 180" xmlns="http://www.w3.org/2000/svg">
          <path d="M180 0 V142 A142 142 0 0 1 38 0 Z" fill="currentColor"/>
          <circle cx="98" cy="64" r="36" fill="none" stroke="currentColor" stroke-width="2" opacity="0.45"/>
        </svg>`;
      case 'grid':
        return `<svg viewBox="0 0 180 180" xmlns="http://www.w3.org/2000/svg">
          <circle cx="106" cy="74" r="64" fill="currentColor" opacity="0.72"/>
          <g stroke="currentColor" stroke-width="1.2" opacity="0.32">
            <line x1="20" y1="36" x2="170" y2="36"/>
            <line x1="20" y1="68" x2="170" y2="68"/>
            <line x1="20" y1="100" x2="170" y2="100"/>
            <line x1="68" y1="10" x2="68" y2="148"/>
            <line x1="100" y1="10" x2="100" y2="148"/>
            <line x1="132" y1="10" x2="132" y2="148"/>
          </g>
        </svg>`;
      case 'rings':
        return `<svg viewBox="0 0 180 180" xmlns="http://www.w3.org/2000/svg">
          <circle cx="108" cy="72" r="62" fill="currentColor" opacity="0.55"/>
          <circle cx="108" cy="72" r="46" fill="none" stroke="currentColor" stroke-width="2" opacity="0.85"/>
          <circle cx="108" cy="72" r="28" fill="none" stroke="currentColor" stroke-width="1.5" opacity="0.65"/>
        </svg>`;
      case 'diamond':
        return `<svg viewBox="0 0 180 180" xmlns="http://www.w3.org/2000/svg">
          <path d="M108 14 C112 14 119 52 126 59 C133 66 168 70 168 74 C168 78 133 82 126 89 C119 96 112 134 108 134 C104 134 97 96 90 89 C83 82 48 78 48 74 C48 70 83 66 90 59 C97 52 104 14 108 14 Z" fill="currentColor" opacity="0.88"/>
          <circle cx="108" cy="74" r="54" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="4 5" opacity="0.5"/>
        </svg>`;
      case 'aurora':
        return `<svg viewBox="0 0 180 180" xmlns="http://www.w3.org/2000/svg">
          <path d="M0 112 Q48 44 96 78 T180 34 V142 Q128 96 76 126 T0 150 Z" fill="currentColor" opacity="0.55"/>
          <path d="M0 78 Q56 18 112 58 T180 12 V88 Q120 44 68 88 T0 108 Z" fill="currentColor" opacity="0.4"/>
          <circle cx="136" cy="48" r="22" fill="currentColor" opacity="0.65"/>
          <circle cx="52" cy="118" r="14" fill="currentColor" opacity="0.5"/>
        </svg>`;
      case 'celestial':
        return `<svg viewBox="0 0 180 180" xmlns="http://www.w3.org/2000/svg">
          <circle cx="96" cy="76" r="64" fill="none" stroke="currentColor" stroke-width="1.2" stroke-dasharray="3 4" opacity="0.62"/>
          <circle cx="96" cy="76" r="44" fill="none" stroke="currentColor" stroke-width="1.4" opacity="0.72"/>
          <ellipse cx="96" cy="76" rx="68" ry="20" transform="rotate(-24 96 76)" fill="none" stroke="currentColor" stroke-width="1.2" opacity="0.58"/>
          <path d="M96 18 L103 66 L154 76 L103 86 L96 134 L89 86 L38 76 L89 66 Z" fill="currentColor" opacity="0.9"/>
          <circle cx="144" cy="34" r="3" fill="currentColor"/>
          <circle cx="46" cy="118" r="2.4" fill="currentColor"/>
        </svg>`;
      case 'circle':
      default:
        return `<svg viewBox="0 0 180 180" xmlns="http://www.w3.org/2000/svg">
          <circle cx="106" cy="74" r="68" fill="currentColor"/>
        </svg>`;
    }
  }

  private speakWord(text: string): void {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'en-US';
      utter.rate = 0.92;
      window.speechSynthesis.speak(utter);
    } catch {
      // Ignore speech synthesis errors on restricted platforms
    }
  }

  private highlightWordInSentence(sentence: string, word: string): string {
    const safeSentence = this.escapeHtml(sentence);
    const safeWord = this.escapeHtml(word).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (!safeWord) return safeSentence;
    return safeSentence.replace(
      new RegExp(`\\b(${safeWord})\\b`, 'gi'),
      '<mark class="study-hl">$1</mark>'
    );
  }

  private escapeHtml(raw: string): string {
    return raw
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;');
  }
}
