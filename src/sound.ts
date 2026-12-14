import type { CardRarity } from './types';

export class PackSoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private lastTearTick = 0;

  constructor(initialMuted = false) {
    this.muted = initialMuted;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => undefined);
    }
    return this.ctx;
  }

  /**
   * Simulates crisp metallic foil crinkle/tear ticks along the drag seam.
   */
  public playTear(progress = 0.5, force = false): void {
    const nowMs = performance.now();
    if (!force && nowMs - this.lastTearTick < 48) return;
    this.lastTearTick = nowMs;

    const ctx = this.ensureContext();
    if (!ctx) return;

    const duration = force ? 0.28 : 0.06;
    const sampleCount = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < sampleCount; i++) {
      const env = Math.pow(1 - i / sampleCount, 1.45);
      // Slight granular crinkle spikes for foil texture
      const spike = i % 19 === 0 ? 1.5 : 0.85;
      data[i] = (Math.random() * 2 - 1) * env * spike;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const highpass = ctx.createBiquadFilter();
    highpass.type = 'highpass';
    highpass.frequency.setValueAtTime(1100, ctx.currentTime);

    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.setValueAtTime(1900 + progress * 2800, ctx.currentTime);
    bandpass.Q.setValueAtTime(2.1, ctx.currentTime);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(force ? 0.16 : 0.085, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    noise.connect(highpass);
    highpass.connect(bandpass);
    bandpass.connect(gain);
    gain.connect(ctx.destination);

    noise.start();
    noise.stop(ctx.currentTime + duration);
  }

  /**
   * Snappy seal pop + bright sparkling chord on pack burst.
   */
  public playBurst(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // Soft pneumatic pop
    const popOsc = ctx.createOscillator();
    const popGain = ctx.createGain();
    popOsc.type = 'sine';
    popOsc.frequency.setValueAtTime(210, now);
    popOsc.frequency.exponentialRampToValueAtTime(68, now + 0.09);
    popGain.gain.setValueAtTime(0.16, now);
    popGain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    popOsc.connect(popGain);
    popGain.connect(ctx.destination);
    popOsc.start(now);
    popOsc.stop(now + 0.11);

    // Rising crystal shimmer chord
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const start = now + idx * 0.032;
      osc.frequency.setValueAtTime(freq, start);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.015, start + 0.34);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.068, start + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.42);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.44);
    });
  }

  /**
   * Warm marimba/bell chime ascending per card, shimmering harmonic for holo/ultra.
   */
  public playCardPop(index: number, rarity: CardRarity): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const scale = [392.0, 440.0, 523.25, 587.33, 659.25, 783.99, 880.0];
    const baseFreq = scale[index % scale.length];

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.04, now + 0.16);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.075, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.3);

    const hasShimmer =
      rarity === 'holo' ||
      rarity === 'ultra' ||
      rarity === 'sr' ||
      rarity === 'ssr' ||
      rarity === 'gr' ||
      rarity === 'fa' ||
      rarity === 'ur';

    if (hasShimmer) {
      const harmonic = ctx.createOscillator();
      const hGain = ctx.createGain();
      harmonic.type = 'sine';
      harmonic.frequency.setValueAtTime(baseFreq * 2, now + 0.025);
      hGain.gain.setValueAtTime(0.001, now + 0.025);
      hGain.gain.linearRampToValueAtTime(0.045, now + 0.045);
      hGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);

      harmonic.connect(hGain);
      hGain.connect(ctx.destination);
      harmonic.start(now + 0.025);
      harmonic.stop(now + 0.38);
    }

    if (rarity === 'gr' || rarity === 'fa' || rarity === 'ur') {
      const bell = ctx.createOscillator();
      const bGain = ctx.createGain();
      bell.type = 'triangle';
      bell.frequency.setValueAtTime(baseFreq * 2.5, now + 0.05);
      bGain.gain.setValueAtTime(0.001, now + 0.05);
      bGain.gain.linearRampToValueAtTime(0.024, now + 0.07);
      bGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.44);

      bell.connect(bGain);
      bGain.connect(ctx.destination);
      bell.start(now + 0.05);
      bell.stop(now + 0.46);
    }
  }

  /**
   * Soft tactile glass click when focusing/switching a card.
   */
  public playCardFocus(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(720, now);
    osc.frequency.exponentialRampToValueAtTime(980, now + 0.055);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.05, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  public destroy(): void {
    if (this.ctx) {
      void this.ctx.close().catch(() => undefined);
      this.ctx = null;
    }
  }
}
